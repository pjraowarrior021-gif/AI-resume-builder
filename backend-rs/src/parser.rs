use std::io::{Cursor, Read};
use std::path::Path;
use quick_xml::events::Event;
use quick_xml::Reader;
use thiserror::Error;
use zip::ZipArchive;

#[derive(Debug, Error)]
pub enum ParseError {
    #[error("Uploaded file is empty.")]
    Empty,
    #[error("Unsupported file format '{0}'. Supported formats: PDF, DOCX, TXT, MD.")]
    Unsupported(String),
    #[error("Failed to extract text: {0}")]
    Extract(String),
    #[error("No readable text could be extracted from the uploaded file.")]
    NoText,
}

pub fn extract_text_from_file(filename: &str, content: &[u8]) -> Result<String, ParseError> {
    if content.is_empty() {
        return Err(ParseError::Empty);
    }

    let ext = Path::new(filename)
        .extension()
        .and_then(|s| s.to_str())
        .map(|s| format!(".{}", s.to_lowercase()))
        .unwrap_or_default();

    let text = match ext.as_str() {
        ".pdf" => pdf_extract::extract_text_from_mem(content)
            .map_err(|e| ParseError::Extract(e.to_string()))?,
        ".docx" => extract_docx_text(content)?,
        ".txt" | ".md" | "" => String::from_utf8_lossy(content).into_owned(),
        other => return Err(ParseError::Unsupported(other.to_string())),
    };

    let trimmed = text.trim().to_string();
    if trimmed.is_empty() {
        return Err(ParseError::NoText);
    }
    Ok(trimmed)
}

fn extract_docx_text(content: &[u8]) -> Result<String, ParseError> {
    let reader = Cursor::new(content);
    let mut archive = ZipArchive::new(reader).map_err(|e| ParseError::Extract(e.to_string()))?;
    let mut doc_xml = archive
        .by_name("word/document.xml")
        .map_err(|e| ParseError::Extract(format!("Missing word/document.xml: {e}")))?;

    let mut xml_str = String::new();
    doc_xml
        .read_to_string(&mut xml_str)
        .map_err(|e| ParseError::Extract(e.to_string()))?;

    let mut xml = Reader::from_str(&xml_str);
    xml.config_mut().trim_text(false);

    let mut out = String::new();
    let mut in_text = false;
    let mut buf = Vec::new();

    loop {
        match xml.read_event_into(&mut buf) {
            Ok(Event::Start(ref e)) => {
                let name = e.name();
                if name.as_ref().ends_with(b":t") || name.as_ref() == b"t" {
                    in_text = true;
                }
            }
            Ok(Event::End(ref e)) => {
                let name = e.name();
                if name.as_ref().ends_with(b":t") || name.as_ref() == b"t" {
                    in_text = false;
                } else if (name.as_ref().ends_with(b":p") || name.as_ref() == b"p")
                    && !out.ends_with('\n')
                {
                    out.push('\n');
                }
            }
            Ok(Event::Text(e)) if in_text => {
                if let Ok(txt) = e.unescape() {
                    out.push_str(&txt);
                }
            }
            Ok(Event::Eof) => break,
            Err(e) => return Err(ParseError::Extract(e.to_string())),
            _ => {}
        }
        buf.clear();
    }

    Ok(out)
}
