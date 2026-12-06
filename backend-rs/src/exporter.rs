use std::io::{BufWriter, Cursor, Write};
use base64::Engine;
use image::GenericImageView;
use printpdf::{
    Color, Image as PdfImage, ImageTransform, Line, Mm, PdfDocument, Point, Rgb,
};
use zip::write::SimpleFileOptions;
use zip::ZipWriter;
use crate::models::{ResumeData, ResumeImage};

const PAGE_W_MM: f32 = 215.9; // US Letter 8.5in
const PAGE_H_MM: f32 = 279.4; // US Letter 11in
const MARGIN_MM: f32 = 14.0;
const USABLE_W_MM: f32 = PAGE_W_MM - 2.0 * MARGIN_MM;

fn decode_image(data_url: &str) -> Option<image::DynamicImage> {
    let (_, b64) = data_url.split_once(',')?;
    let raw = base64::engine::general_purpose::STANDARD.decode(b64.trim()).ok()?;
    image::load_from_memory(&raw).ok()
}

fn wrap_text(text: &str, max_chars: usize) -> Vec<String> {
    let mut lines = Vec::new();
    for raw_line in text.lines() {
        let mut current = String::new();
        for word in raw_line.split_whitespace() {
            if current.is_empty() {
                current.push_str(word);
            } else if current.len() + 1 + word.len() <= max_chars {
                current.push(' ');
                current.push_str(word);
            } else {
                lines.push(current);
                current = word.to_string();
            }
        }
        if !current.is_empty() {
            lines.push(current);
        }
    }
    if lines.is_empty() {
        lines.push(String::new());
    }
    lines
}

fn sanitize_pdf_text(text: &str) -> String {
    text.chars()
        .map(|c| match c {
            '•' => '-',
            '–' | '—' => '-',
            '’' | '‘' => '\'',
            '“' | '”' => '"',
            c if c.is_ascii() => c,
            _ => ' ',
        })
        .collect()
}

pub fn export_pdf(resume: &ResumeData) -> Vec<u8> {
    let title = if resume.contact.name.trim().is_empty() {
        "Resume"
    } else {
        resume.contact.name.trim()
    };
    let (doc, page1, layer1) = PdfDocument::new(title, Mm(PAGE_W_MM), Mm(PAGE_H_MM), "Layer 1");
    let font_reg = doc
        .add_builtin_font(printpdf::BuiltinFont::Helvetica)
        .expect("builtin Helvetica");
    let font_bold = doc
        .add_builtin_font(printpdf::BuiltinFont::HelveticaBold)
        .expect("builtin HelveticaBold");

    let mut current_layer = doc.get_page(page1).get_layer(layer1);
    let mut y = PAGE_H_MM - MARGIN_MM;

    let navy = Color::Rgb(Rgb::new(0.118, 0.227, 0.541, None));
    let ink = Color::Rgb(Rgb::new(0.059, 0.09, 0.165, None));
    let muted = Color::Rgb(Rgb::new(0.278, 0.333, 0.412, None));
    let rule_color = Color::Rgb(Rgb::new(0.796, 0.835, 0.882, None));

    let ensure_space = |needed: f32,
                        y_pos: &mut f32,
                        layer: &mut printpdf::PdfLayerReference| {
        if *y_pos - needed < MARGIN_MM {
            let (np, nl) = doc.add_page(Mm(PAGE_W_MM), Mm(PAGE_H_MM), "Layer 1");
            *layer = doc.get_page(np).get_layer(nl);
            *y_pos = PAGE_H_MM - MARGIN_MM;
        }
    };

    // Header + optional avatar
    let avatar = resume
        .images
        .iter()
        .find(|i| i.placement == "header_avatar" && !i.data_url.is_empty());
    if let Some(av) = avatar {
        if let Some(dyn_img) = decode_image(&av.data_url) {
            let (w_px, h_px) = dyn_img.dimensions();
            if w_px > 0 && h_px > 0 {
                let pdf_img = PdfImage::from_dynamic_image(&dyn_img);
                let target_mm = 18.0_f32;
                let dpi_x = (w_px as f32 / target_mm) * 25.4;
                let dpi_y = (h_px as f32 / target_mm) * 25.4;
                pdf_img.add_to_layer(
                    current_layer.clone(),
                    ImageTransform {
                        translate_x: Some(Mm(PAGE_W_MM - MARGIN_MM - target_mm)),
                        translate_y: Some(Mm(y - target_mm + 3.0)),
                        dpi: Some(dpi_x.max(dpi_y)),
                        ..Default::default()
                    },
                );
            }
        }
    }

    if !resume.contact.name.trim().is_empty() {
        current_layer.set_fill_color(ink.clone());
        current_layer.use_text(
            sanitize_pdf_text(&resume.contact.name),
            18.0,
            Mm(MARGIN_MM),
            Mm(y),
            &font_bold,
        );
        y -= 6.5;
    }

    let mut contact_parts: Vec<String> = Vec::new();
    for s in [
        &resume.contact.email,
        &resume.contact.phone,
        &resume.contact.location,
    ] {
        if !s.trim().is_empty() {
            contact_parts.push(s.trim().to_string());
        }
    }
    for link in &resume.contact.links {
        if !link.trim().is_empty() {
            contact_parts.push(link.trim().to_string());
        }
    }
    if !contact_parts.is_empty() {
        current_layer.set_fill_color(muted.clone());
        let line = sanitize_pdf_text(&contact_parts.join("  |  "));
        for wline in wrap_text(&line, 88) {
            current_layer.use_text(wline, 9.0, Mm(MARGIN_MM), Mm(y), &font_reg);
            y -= 4.2;
        }
    }

    // Accent divider
    current_layer.set_outline_color(navy.clone());
    current_layer.set_outline_thickness(1.2);
    current_layer.add_line(Line {
        points: vec![
            (Point::new(Mm(MARGIN_MM), Mm(y)), false),
            (Point::new(Mm(PAGE_W_MM - MARGIN_MM), Mm(y)), false),
        ],
        is_closed: false,
    });
    y -= 6.0;

    let draw_section = |title: &str,
                        y_pos: &mut f32,
                        layer: &mut printpdf::PdfLayerReference| {
        ensure_space(12.0, y_pos, layer);
        *y_pos -= 2.0;
        layer.set_fill_color(navy.clone());
        layer.use_text(title.to_uppercase(), 10.5, Mm(MARGIN_MM), Mm(*y_pos), &font_bold);
        *y_pos -= 2.0;
        layer.set_outline_color(rule_color.clone());
        layer.set_outline_thickness(0.5);
        layer.add_line(Line {
            points: vec![
                (Point::new(Mm(MARGIN_MM), Mm(*y_pos)), false),
                (Point::new(Mm(PAGE_W_MM - MARGIN_MM), Mm(*y_pos)), false),
            ],
            is_closed: false,
        });
        *y_pos -= 4.5;
    };

    let draw_section_images = |placement: &str,
                               y_pos: &mut f32,
                               layer: &mut printpdf::PdfLayerReference| {
        for img_item in resume
            .images
            .iter()
            .filter(|i| i.placement == placement && !i.data_url.is_empty())
        {
            if let Some(dyn_img) = decode_image(&img_item.data_url) {
                let (w_px, h_px) = dyn_img.dimensions();
                if w_px > 0 && h_px > 0 {
                    let target_h = 26.0_f32;
                    ensure_space(target_h + 8.0, y_pos, layer);
                    let pdf_img = PdfImage::from_dynamic_image(&dyn_img);
                    let dpi = (h_px as f32 / target_h) * 25.4;
                    pdf_img.add_to_layer(
                        layer.clone(),
                        ImageTransform {
                            translate_x: Some(Mm(MARGIN_MM)),
                            translate_y: Some(Mm(*y_pos - target_h)),
                            dpi: Some(dpi),
                            ..Default::default()
                        },
                    );
                    *y_pos -= target_h + 4.0;
                    if !img_item.label.trim().is_empty() {
                        layer.set_fill_color(muted.clone());
                        layer.use_text(
                            sanitize_pdf_text(&img_item.label),
                            8.5,
                            Mm(MARGIN_MM),
                            Mm(*y_pos),
                            &font_reg,
                        );
                        *y_pos -= 4.5;
                    }
                }
            }
        }
    };

    if !resume.summary.trim().is_empty() {
        draw_section("Summary", &mut y, &mut current_layer);
        current_layer.set_fill_color(ink.clone());
        for line in wrap_text(&sanitize_pdf_text(&resume.summary), 96) {
            ensure_space(5.0, &mut y, &mut current_layer);
            current_layer.use_text(line, 9.5, Mm(MARGIN_MM), Mm(y), &font_reg);
            y -= 4.2;
        }
    }

    if !resume.experience.is_empty() {
        draw_section("Experience", &mut y, &mut current_layer);
        for exp in &resume.experience {
            ensure_space(10.0, &mut y, &mut current_layer);
            let title = if exp.company.trim().is_empty() {
                exp.role.clone()
            } else {
                format!("{} - {}", exp.role, exp.company)
            };
            let dates = [exp.start_date.trim(), exp.end_date.trim()]
                .into_iter()
                .filter(|s| !s.is_empty())
                .collect::<Vec<_>>()
                .join(" - ");
            let meta = [dates.as_str(), exp.location.trim()]
                .into_iter()
                .filter(|s| !s.is_empty())
                .collect::<Vec<_>>()
                .join(" | ");

            current_layer.set_fill_color(ink.clone());
            current_layer.use_text(
                sanitize_pdf_text(&title),
                10.0,
                Mm(MARGIN_MM),
                Mm(y),
                &font_bold,
            );
            if !meta.is_empty() {
                current_layer.set_fill_color(muted.clone());
                let meta_clean = sanitize_pdf_text(&meta);
                let approx_x = (PAGE_W_MM - MARGIN_MM - (meta_clean.len() as f32 * 1.65))
                    .max(MARGIN_MM + USABLE_W_MM * 0.62);
                current_layer.use_text(meta_clean, 8.8, Mm(approx_x), Mm(y), &font_reg);
            }
            y -= 4.5;

            current_layer.set_fill_color(ink.clone());
            for bullet in &exp.bullets {
                let wrapped = wrap_text(&sanitize_pdf_text(bullet), 90);
                for (idx, wline) in wrapped.into_iter().enumerate() {
                    ensure_space(4.5, &mut y, &mut current_layer);
                    let prefix = if idx == 0 { "- " } else { "  " };
                    current_layer.use_text(
                        format!("{prefix}{wline}"),
                        9.3,
                        Mm(MARGIN_MM + 2.5),
                        Mm(y),
                        &font_reg,
                    );
                    y -= 4.0;
                }
            }
            y -= 1.5;
        }
    }

    if !resume.projects.is_empty() {
        draw_section("Projects", &mut y, &mut current_layer);
        for proj in &resume.projects {
            ensure_space(8.0, &mut y, &mut current_layer);
            let stack = if proj.tech_stack.is_empty() {
                String::new()
            } else {
                format!(" ({})", proj.tech_stack.join(", "))
            };
            let header = format!("{}{}", proj.name, stack);
            current_layer.set_fill_color(ink.clone());
            current_layer.use_text(
                sanitize_pdf_text(&header),
                10.0,
                Mm(MARGIN_MM),
                Mm(y),
                &font_bold,
            );
            y -= 4.3;

            for bullet in &proj.bullets {
                for (idx, wline) in wrap_text(&sanitize_pdf_text(bullet), 90).into_iter().enumerate()
                {
                    ensure_space(4.5, &mut y, &mut current_layer);
                    let prefix = if idx == 0 { "- " } else { "  " };
                    current_layer.use_text(
                        format!("{prefix}{wline}"),
                        9.3,
                        Mm(MARGIN_MM + 2.5),
                        Mm(y),
                        &font_reg,
                    );
                    y -= 4.0;
                }
            }
            y -= 1.0;
        }
        draw_section_images("projects", &mut y, &mut current_layer);
    }

    if !resume.skills.categories.is_empty() {
        draw_section("Skills", &mut y, &mut current_layer);
        current_layer.set_fill_color(ink.clone());
        for cat in &resume.skills.categories {
            if cat.items.is_empty() {
                continue;
            }
            let line = format!("{}: {}", cat.name, cat.items.join(", "));
            for wline in wrap_text(&sanitize_pdf_text(&line), 94) {
                ensure_space(4.5, &mut y, &mut current_layer);
                current_layer.use_text(wline, 9.3, Mm(MARGIN_MM), Mm(y), &font_reg);
                y -= 4.1;
            }
        }
    }

    if !resume.education.is_empty() {
        draw_section("Education", &mut y, &mut current_layer);
        current_layer.set_fill_color(ink.clone());
        for edu in &resume.education {
            let line = [
                edu.degree.trim(),
                edu.institution.trim(),
                edu.year.trim(),
                edu.details.trim(),
            ]
            .into_iter()
            .filter(|s| !s.is_empty())
            .collect::<Vec<_>>()
            .join(" | ");
            for wline in wrap_text(&sanitize_pdf_text(&line), 94) {
                ensure_space(4.5, &mut y, &mut current_layer);
                current_layer.use_text(wline, 9.3, Mm(MARGIN_MM), Mm(y), &font_reg);
                y -= 4.1;
            }
        }
    }

    if !resume.certifications.is_empty() {
        draw_section("Certifications", &mut y, &mut current_layer);
        current_layer.set_fill_color(ink.clone());
        for cert in &resume.certifications {
            for (idx, wline) in wrap_text(&sanitize_pdf_text(cert), 90).into_iter().enumerate() {
                ensure_space(4.5, &mut y, &mut current_layer);
                let prefix = if idx == 0 { "- " } else { "  " };
                current_layer.use_text(
                    format!("{prefix}{wline}"),
                    9.3,
                    Mm(MARGIN_MM + 2.0),
                    Mm(y),
                    &font_reg,
                );
                y -= 4.0;
            }
        }
        draw_section_images("certifications", &mut y, &mut current_layer);
    }

    if !resume.achievements.is_empty() {
        draw_section("Achievements", &mut y, &mut current_layer);
        current_layer.set_fill_color(ink.clone());
        for ach in &resume.achievements {
            for (idx, wline) in wrap_text(&sanitize_pdf_text(ach), 90).into_iter().enumerate() {
                ensure_space(4.5, &mut y, &mut current_layer);
                let prefix = if idx == 0 { "- " } else { "  " };
                current_layer.use_text(
                    format!("{prefix}{wline}"),
                    9.3,
                    Mm(MARGIN_MM + 2.0),
                    Mm(y),
                    &font_reg,
                );
                y -= 4.0;
            }
        }
        draw_section_images("achievements", &mut y, &mut current_layer);
    }

    draw_section_images("footer", &mut y, &mut current_layer);

    let mut out = BufWriter::new(Vec::new());
    doc.save(&mut out).expect("save pdf");
    out.into_inner().expect("pdf bytes")
}

fn xml_escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&apos;")
}

fn docx_paragraph(text: &str, bold: bool, size_half_pt: u32, color_hex: &str) -> String {
    let b_xml = if bold { "<w:b/>" } else { "" };
    format!(
        r#"<w:p><w:r><w:rPr>{b_xml}<w:color w:val="{color_hex}"/><w:sz w:val="{size_half_pt}"/></w:rPr><w:t xml:space="preserve">{}</w:t></w:r></w:p>"#,
        xml_escape(text)
    )
}

fn docx_image_drawing(rel_id: &str, cx: u64, cy: u64, doc_pr_id: usize, name: &str) -> String {
    let safe_name = xml_escape(name);
    format!(
        r#"<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{cx}" cy="{cy}"/><wp:docPr id="{doc_pr_id}" name="{safe_name}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="{doc_pr_id}" name="{safe_name}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="{rel_id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>"#
    )
}

fn append_docx_image(
    img_item: &ResumeImage,
    max_w_emu: u64,
    paragraphs: &mut Vec<String>,
    media_files: &mut Vec<(String, Vec<u8>)>,
    rels_xml: &mut String,
) {
    if let Some(dyn_img) = decode_image(&img_item.data_url) {
        let (w_px, h_px) = dyn_img.dimensions();
        if w_px == 0 || h_px == 0 {
            return;
        }
        let mut png_bytes = Vec::new();
        if dyn_img
            .write_to(&mut Cursor::new(&mut png_bytes), image::ImageOutputFormat::Png)
            .is_err()
        {
            return;
        }
        let idx = media_files.len() + 1;
        let filename = format!("image{idx}.png");
        let rel_id = format!("rId{idx}");
        let cy = (max_w_emu as f64 * (h_px as f64 / w_px as f64)) as u64;
        rels_xml.push_str(&format!(
            r#"<Relationship Id="{rel_id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/{filename}"/>"#
        ));
        media_files.push((filename, png_bytes));
        paragraphs.push(docx_image_drawing(
            &rel_id,
            max_w_emu,
            cy,
            idx,
            if img_item.label.is_empty() {
                "Resume Image"
            } else {
                &img_item.label
            },
        ));
        if !img_item.label.trim().is_empty() {
            paragraphs.push(docx_paragraph(&img_item.label, false, 17, "475569"));
        }
    }
}

pub fn export_docx(resume: &ResumeData) -> Vec<u8> {
    let mut paragraphs = Vec::new();
    let mut media_files: Vec<(String, Vec<u8>)> = Vec::new();
    let mut rels_xml = String::new();

    if let Some(av) = resume
        .images
        .iter()
        .find(|i| i.placement == "header_avatar" && !i.data_url.is_empty())
    {
        append_docx_image(
            av,
            731_520,
            &mut paragraphs,
            &mut media_files,
            &mut rels_xml,
        );
    }

    if !resume.contact.name.trim().is_empty() {
        paragraphs.push(docx_paragraph(&resume.contact.name, true, 36, "0F172A"));
    }

    let contact_parts: Vec<&str> = [
        resume.contact.email.trim(),
        resume.contact.phone.trim(),
        resume.contact.location.trim(),
    ]
    .into_iter()
    .chain(resume.contact.links.iter().map(|s| s.trim()))
    .filter(|s| !s.is_empty())
    .collect();
    if !contact_parts.is_empty() {
        paragraphs.push(docx_paragraph(&contact_parts.join("  |  "), false, 19, "475569"));
    }

    let add_heading = |title: &str, out: &mut Vec<String>| {
        out.push(docx_paragraph(&title.to_uppercase(), true, 22, "1E3A8A"));
    };

    if !resume.summary.trim().is_empty() {
        add_heading("Summary", &mut paragraphs);
        paragraphs.push(docx_paragraph(&resume.summary, false, 20, "0F172A"));
    }

    if !resume.experience.is_empty() {
        add_heading("Experience", &mut paragraphs);
        for exp in &resume.experience {
            let dates = [exp.start_date.trim(), exp.end_date.trim()]
                .into_iter()
                .filter(|s| !s.is_empty())
                .collect::<Vec<_>>()
                .join(" - ");
            let header = [
                format!("{} - {}", exp.role, exp.company),
                dates,
                exp.location.trim().to_string(),
            ]
            .into_iter()
            .filter(|s| !s.trim().is_empty() && s.trim() != "-")
            .collect::<Vec<_>>()
            .join(" | ");
            paragraphs.push(docx_paragraph(&header, true, 20, "0F172A"));
            for b in &exp.bullets {
                paragraphs.push(docx_paragraph(&format!("• {b}"), false, 19, "0F172A"));
            }
        }
    }

    if !resume.projects.is_empty() {
        add_heading("Projects", &mut paragraphs);
        for proj in &resume.projects {
            let stack = if proj.tech_stack.is_empty() {
                String::new()
            } else {
                format!(" ({})", proj.tech_stack.join(", "))
            };
            paragraphs.push(docx_paragraph(
                &format!("{}{}", proj.name, stack),
                true,
                20,
                "0F172A",
            ));
            for b in &proj.bullets {
                paragraphs.push(docx_paragraph(&format!("• {b}"), false, 19, "0F172A"));
            }
        }
        for img in resume
            .images
            .iter()
            .filter(|i| i.placement == "projects" && !i.data_url.is_empty())
        {
            append_docx_image(
                img,
                1_828_800,
                &mut paragraphs,
                &mut media_files,
                &mut rels_xml,
            );
        }
    }

    if !resume.skills.categories.is_empty() {
        add_heading("Skills", &mut paragraphs);
        for cat in &resume.skills.categories {
            if !cat.items.is_empty() {
                paragraphs.push(docx_paragraph(
                    &format!("{}: {}", cat.name, cat.items.join(", ")),
                    false,
                    19,
                    "0F172A",
                ));
            }
        }
    }

    if !resume.education.is_empty() {
        add_heading("Education", &mut paragraphs);
        for edu in &resume.education {
            let line = [
                edu.degree.trim(),
                edu.institution.trim(),
                edu.year.trim(),
                edu.details.trim(),
            ]
            .into_iter()
            .filter(|s| !s.is_empty())
            .collect::<Vec<_>>()
            .join(" | ");
            paragraphs.push(docx_paragraph(&line, false, 19, "0F172A"));
        }
    }

    if !resume.certifications.is_empty() {
        add_heading("Certifications", &mut paragraphs);
        for c in &resume.certifications {
            paragraphs.push(docx_paragraph(&format!("• {c}"), false, 19, "0F172A"));
        }
        for img in resume
            .images
            .iter()
            .filter(|i| i.placement == "certifications" && !i.data_url.is_empty())
        {
            append_docx_image(
                img,
                1_828_800,
                &mut paragraphs,
                &mut media_files,
                &mut rels_xml,
            );
        }
    }

    if !resume.achievements.is_empty() {
        add_heading("Achievements", &mut paragraphs);
        for a in &resume.achievements {
            paragraphs.push(docx_paragraph(&format!("• {a}"), false, 19, "0F172A"));
        }
        for img in resume
            .images
            .iter()
            .filter(|i| i.placement == "achievements" && !i.data_url.is_empty())
        {
            append_docx_image(
                img,
                1_828_800,
                &mut paragraphs,
                &mut media_files,
                &mut rels_xml,
            );
        }
    }

    for img in resume
        .images
        .iter()
        .filter(|i| i.placement == "footer" && !i.data_url.is_empty())
    {
        append_docx_image(
            img,
            1_828_800,
            &mut paragraphs,
            &mut media_files,
            &mut rels_xml,
        );
    }

    let document_xml = format!(
        r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
  <w:body>
    {}
    <w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="792" w:right="864" w:bottom="792" w:left="864"/></w:sectPr>
  </w:body>
</w:document>"#,
        paragraphs.join("\n    ")
    );

    let content_types = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>"#;

    let root_rels = r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>"#;

    let doc_rels = format!(
        r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  {rels_xml}
</Relationships>"#
    );

    let mut buf = Cursor::new(Vec::new());
    {
        let mut zip = ZipWriter::new(&mut buf);
        let opts = SimpleFileOptions::default();

        zip.start_file("[Content_Types].xml", opts).unwrap();
        zip.write_all(content_types.as_bytes()).unwrap();

        zip.start_file("_rels/.rels", opts).unwrap();
        zip.write_all(root_rels.as_bytes()).unwrap();

        zip.start_file("word/document.xml", opts).unwrap();
        zip.write_all(document_xml.as_bytes()).unwrap();

        zip.start_file("word/_rels/document.xml.rels", opts).unwrap();
        zip.write_all(doc_rels.as_bytes()).unwrap();

        for (name, bytes) in media_files {
            zip.start_file(format!("word/media/{name}"), opts).unwrap();
            zip.write_all(&bytes).unwrap();
        }
        zip.finish().unwrap();
    }
    buf.into_inner()
}
