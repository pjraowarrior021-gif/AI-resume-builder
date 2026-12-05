from io import BytesIO
from pathlib import Path
from docx import Document
from pypdf import PdfReader


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt", ".md"}


def extract_text_from_file(filename: str, content: bytes) -> str:
    """Extract plain text from an uploaded PDF, DOCX, or text file."""
    if not content:
        raise ValueError("Uploaded file is empty.")

    ext = Path(filename).suffix.lower()
    if ext not in SUPPORTED_EXTENSIONS:
        raise ValueError(
            f"Unsupported file format '{ext}'. Supported formats: PDF, DOCX, TXT, MD."
        )

    if ext == ".pdf":
        reader = PdfReader(BytesIO(content))
        pages = [page.extract_text() or "" for page in reader.pages]
        text = "\n".join(pages).strip()
    elif ext == ".docx":
        doc = Document(BytesIO(content))
        parts: list[str] = [p.text for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    parts.append(row_text)
        text = "\n".join(parts).strip()
    else:
        text = content.decode("utf-8", errors="replace").strip()

    if not text:
        raise ValueError("No readable text could be extracted from the uploaded file.")

    return text
