import base64
from io import BytesIO
from PIL import Image as PILImage
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    HRFlowable,
    Image as RLImage,
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from app.schemas.resume import ResumeData, ResumeImage

NAVY = colors.HexColor("#1E3A8A")
INK = colors.HexColor("#0F172A")
MUTED = colors.HexColor("#475569")
RULE = colors.HexColor("#CBD5E1")


def _escape_xml(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def _decode_image_bytes(data_url: str, max_px: tuple[int, int] = (600, 600)) -> tuple[BytesIO, int, int] | None:
    if not data_url or "," not in data_url:
        return None
    try:
        _, b64_part = data_url.split(",", 1)
        raw = base64.b64decode(b64_part)
        with PILImage.open(BytesIO(raw)) as img:
            if img.mode not in ("RGB", "RGBA"):
                img = img.convert("RGBA")
            img.thumbnail(max_px, PILImage.Resampling.LANCZOS)
            out = BytesIO()
            img.save(out, format="PNG")
            out.seek(0)
            return out, img.width, img.height
    except Exception:
        return None


def _scaled_rl_image(img_item: ResumeImage, max_w_in: float, max_h_in: float) -> RLImage | None:
    decoded = _decode_image_bytes(img_item.dataUrl)
    if not decoded:
        return None
    buf, w_px, h_px = decoded
    if w_px <= 0 or h_px <= 0:
        return None
    aspect = w_px / h_px
    w_in = max_w_in
    h_in = w_in / aspect
    if h_in > max_h_in:
        h_in = max_h_in
        w_in = h_in * aspect
    return RLImage(buf, width=w_in * inch, height=h_in * inch)


def export_pdf(
    resume: ResumeData,
    template: str = "executive",
    density: str = "balanced",
    font_style: str = "editorial",
) -> bytes:
    """Render an executive, ATS-parseable single-column PDF with optional embedded images."""
    accent_hex = {
        "executive": "#1E3A8A",
        "modern": "#9F1239",
        "compact": "#0F172A",
        "emerald": "#065F46",
    }.get(template, "#1E3A8A")
    accent = colors.HexColor(accent_hex)
    is_compact = template == "compact" or density == "compact"
    is_airy = density == "airy" and template != "compact"
    head_font = "Times-Bold" if font_style in ("editorial", "classic") else "Helvetica-Bold"
    body_font = "Times-Roman" if font_style == "classic" else "Helvetica"
    body_bold = "Times-Bold" if font_style == "classic" else "Helvetica-Bold"
    buffer = BytesIO()
    page_w, _ = letter
    margin = (0.45 if is_compact else 0.62 if is_airy else 0.55) * inch
    usable_w = page_w - 2 * margin

    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=margin,
        rightMargin=margin,
        topMargin=(0.42 if is_compact else 0.58 if is_airy else 0.5) * inch,
        bottomMargin=(0.42 if is_compact else 0.58 if is_airy else 0.5) * inch,
    )

    base = getSampleStyleSheet()
    name_style = ParagraphStyle(
        "ResumeName",
        parent=base["Heading1"],
        fontName=head_font,
        fontSize=19,
        leading=23,
        textColor=INK,
        spaceAfter=3,
        alignment=TA_LEFT,
    )
    contact_style = ParagraphStyle(
        "ResumeContact",
        parent=base["Normal"],
        fontName=body_font,
        fontSize=9.2,
        leading=13,
        textColor=MUTED,
        spaceAfter=4,
    )
    section_style = ParagraphStyle(
        "ResumeSection",
        parent=base["Heading2"],
        fontName=body_bold,
        fontSize=9.8 if is_compact else 10.5,
        leading=12 if is_compact else 13,
        textColor=accent,
        spaceBefore=7 if is_compact else 9,
        spaceAfter=2,
    )
    item_left_style = ParagraphStyle(
        "ItemLeft",
        parent=base["Normal"],
        fontName=body_bold,
        fontSize=10,
        leading=13,
        textColor=INK,
    )
    item_right_style = ParagraphStyle(
        "ItemRight",
        parent=base["Normal"],
        fontName=body_font,
        fontSize=9,
        leading=13,
        textColor=MUTED,
        alignment=TA_RIGHT,
    )
    body_style = ParagraphStyle(
        "ResumeBody",
        parent=base["Normal"],
        fontName=body_font,
        fontSize=9.5,
        leading=13,
        textColor=INK,
        spaceAfter=2,
    )
    bullet_style = ParagraphStyle(
        "ResumeBullet",
        parent=body_style,
        leftIndent=12,
        firstLineIndent=-8,
        spaceAfter=1.8,
    )
    caption_style = ParagraphStyle(
        "ImgCaption",
        parent=base["Normal"],
        fontName="Helvetica-Oblique",
        fontSize=8.5,
        leading=11,
        textColor=MUTED,
        spaceAfter=4,
    )

    story: list = []

    contact_parts = [
        p
        for p in [
            resume.contact.email,
            resume.contact.phone,
            resume.contact.location,
            *resume.contact.links,
        ]
        if p
    ]
    avatar_item = next((i for i in resume.images if i.placement == "header_avatar" and i.dataUrl), None)
    avatar_rl = _scaled_rl_image(avatar_item, 0.78, 0.78) if avatar_item else None

    header_left = []
    if resume.contact.name:
        header_left.append(Paragraph(_escape_xml(resume.contact.name), name_style))
    if contact_parts:
        header_left.append(Paragraph(_escape_xml("  |  ".join(contact_parts)), contact_style))

    if avatar_rl and header_left:
        header_tbl = Table(
            [[header_left, avatar_rl]],
            colWidths=[usable_w - 0.9 * inch, 0.9 * inch],
        )
        header_tbl.setStyle(
            TableStyle(
                [
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ("ALIGN", (1, 0), (1, 0), "RIGHT"),
                    ("LEFTPADDING", (0, 0), (-1, -1), 0),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                    ("TOPPADDING", (0, 0), (-1, -1), 0),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
                ]
            )
        )
        story.append(header_tbl)
    else:
        story.extend(header_left)

    story.append(HRFlowable(width="100%", thickness=1.2, color=accent, spaceBefore=2, spaceAfter=6))

    def section_block(title: str, first_element=None) -> None:
        heading = Paragraph(_escape_xml(title.upper()), section_style)
        rule = HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=4)
        if first_element is not None:
            story.append(KeepTogether([heading, rule, first_element]))
        else:
            story.append(heading)
            story.append(rule)

    def append_section_images(placement: str) -> None:
        imgs = [i for i in resume.images if i.placement == placement and i.dataUrl]
        for img_item in imgs:
            rl_img = _scaled_rl_image(img_item, 2.2, 1.35)
            if rl_img:
                story.append(Spacer(1, 3))
                story.append(rl_img)
                if img_item.label:
                    story.append(Paragraph(_escape_xml(img_item.label), caption_style))

    if resume.summary:
        section_block("Summary", Paragraph(_escape_xml(resume.summary), body_style))

    if resume.experience:
        for idx, exp in enumerate(resume.experience):
            dates = " - ".join(d for d in [exp.startDate, exp.endDate] if d)
            right_meta = " | ".join(p for p in [dates, exp.location] if p)
            left_title = " - ".join(p for p in [exp.role, exp.company] if p)
            row_tbl = Table(
                [[Paragraph(_escape_xml(left_title), item_left_style), Paragraph(_escape_xml(right_meta), item_right_style)]],
                colWidths=[usable_w * 0.68, usable_w * 0.32],
            )
            row_tbl.setStyle(
                TableStyle(
                    [
                        ("VALIGN", (0, 0), (-1, -1), "TOP"),
                        ("LEFTPADDING", (0, 0), (-1, -1), 0),
                        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                        ("TOPPADDING", (0, 0), (-1, -1), 2),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                    ]
                )
            )
            if idx == 0:
                section_block("Experience", row_tbl)
            else:
                story.append(row_tbl)
            for bullet in exp.bullets:
                story.append(Paragraph(f"• {_escape_xml(bullet)}", bullet_style))
            story.append(Spacer(1, 2))

    if resume.projects:
        for idx, proj in enumerate(resume.projects):
            stack = f" ({', '.join(proj.techStack)})" if proj.techStack else ""
            left_p = Paragraph(_escape_xml(f"{proj.name}{stack}"), item_left_style)
            right_p = Paragraph(_escape_xml(proj.link), item_right_style)
            row_tbl = Table(
                [[left_p, right_p]],
                colWidths=[usable_w * 0.68, usable_w * 0.32],
            )
            row_tbl.setStyle(
                TableStyle(
                    [
                        ("VALIGN", (0, 0), (-1, -1), "TOP"),
                        ("LEFTPADDING", (0, 0), (-1, -1), 0),
                        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                        ("TOPPADDING", (0, 0), (-1, -1), 2),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                    ]
                )
            )
            if idx == 0:
                section_block("Projects", row_tbl)
            else:
                story.append(row_tbl)
            for bullet in proj.bullets:
                story.append(Paragraph(f"• {_escape_xml(bullet)}", bullet_style))
        append_section_images("projects")

    if resume.skills.categories:
        skill_lines = [
            Paragraph(f"<b>{_escape_xml(cat.name)}:</b> {_escape_xml(', '.join(cat.items))}", body_style)
            for cat in resume.skills.categories
            if cat.items
        ]
        if skill_lines:
            section_block("Skills", skill_lines[0])
            story.extend(skill_lines[1:])

    if resume.education:
        for idx, edu in enumerate(resume.education):
            left_e = " - ".join(p for p in [edu.degree, edu.institution] if p)
            right_e = " | ".join(p for p in [edu.year, edu.details] if p)
            row_tbl = Table(
                [[Paragraph(_escape_xml(left_e), item_left_style), Paragraph(_escape_xml(right_e), item_right_style)]],
                colWidths=[usable_w * 0.72, usable_w * 0.28],
            )
            row_tbl.setStyle(
                TableStyle(
                    [
                        ("LEFTPADDING", (0, 0), (-1, -1), 0),
                        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                        ("TOPPADDING", (0, 0), (-1, -1), 1),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                    ]
                )
            )
            if idx == 0:
                section_block("Education", row_tbl)
            else:
                story.append(row_tbl)

    if resume.certifications:
        cert_paras = [Paragraph(f"• {_escape_xml(c)}", bullet_style) for c in resume.certifications]
        section_block("Certifications", cert_paras[0])
        story.extend(cert_paras[1:])
        append_section_images("certifications")

    if resume.achievements:
        ach_paras = [Paragraph(f"• {_escape_xml(a)}", bullet_style) for a in resume.achievements]
        section_block("Achievements", ach_paras[0])
        story.extend(ach_paras[1:])
        append_section_images("achievements")

    append_section_images("footer")

    doc.build(story)
    return buffer.getvalue()


def export_docx(
    resume: ResumeData,
    template: str = "executive",
    density: str = "balanced",
    font_style: str = "editorial",
) -> bytes:
    """Render an executive, ATS-safe DOCX document with optional embedded images."""
    accent_rgb = {
        "executive": RGBColor(30, 58, 138),
        "modern": RGBColor(159, 18, 57),
        "compact": RGBColor(15, 23, 42),
        "emerald": RGBColor(6, 95, 70),
    }.get(template, RGBColor(30, 58, 138))
    doc = Document()
    for section in doc.sections:
        section.top_margin = Inches(0.5)
        section.bottom_margin = Inches(0.5)
        section.left_margin = Inches(0.6)
        section.right_margin = Inches(0.6)

    avatar_item = next((i for i in resume.images if i.placement == "header_avatar" and i.dataUrl), None)
    if avatar_item:
        decoded = _decode_image_bytes(avatar_item.dataUrl, max_px=(240, 240))
        if decoded:
            buf, _, _ = decoded
            p_img = doc.add_paragraph()
            p_img.paragraph_format.space_after = Pt(2)
            p_img.add_run().add_picture(buf, width=Inches(0.8))

    if resume.contact.name:
        heading = doc.add_paragraph()
        heading.paragraph_format.space_after = Pt(2)
        run = heading.add_run(resume.contact.name)
        run.bold = True
        run.font.size = Pt(18)
        run.font.color.rgb = RGBColor(15, 23, 42)

    contact_parts = [
        p
        for p in [
            resume.contact.email,
            resume.contact.phone,
            resume.contact.location,
            *resume.contact.links,
        ]
        if p
    ]
    if contact_parts:
        p = doc.add_paragraph("  |  ".join(contact_parts))
        p.paragraph_format.space_after = Pt(6)
        p.runs[0].font.size = Pt(9.5)
        p.runs[0].font.color.rgb = RGBColor(71, 85, 105)

    def add_heading(title: str) -> None:
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(8)
        h.paragraph_format.space_after = Pt(2)
        run = h.add_run(title.upper())
        run.bold = True
        run.font.size = Pt(10.5)
        run.font.color.rgb = accent_rgb

    def add_docx_images(placement: str) -> None:
        for img_item in resume.images:
            if img_item.placement != placement or not img_item.dataUrl:
                continue
            decoded = _decode_image_bytes(img_item.dataUrl, max_px=(500, 350))
            if decoded:
                buf, _, _ = decoded
                pi = doc.add_paragraph()
                pi.paragraph_format.space_before = Pt(3)
                pi.paragraph_format.space_after = Pt(1)
                pi.add_run().add_picture(buf, width=Inches(2.1))
                if img_item.label:
                    cap = doc.add_paragraph(img_item.label)
                    cap.runs[0].italic = True
                    cap.runs[0].font.size = Pt(8.5)
                    cap.runs[0].font.color.rgb = RGBColor(71, 85, 105)

    if resume.summary:
        add_heading("Summary")
        p = doc.add_paragraph(resume.summary)
        p.runs[0].font.size = Pt(9.5)

    if resume.experience:
        add_heading("Experience")
        for exp in resume.experience:
            dates = " - ".join(d for d in [exp.startDate, exp.endDate] if d)
            header = " | ".join(p for p in [f"{exp.role} - {exp.company}".strip(" -"), dates, exp.location] if p)
            hp = doc.add_paragraph()
            hp.paragraph_format.space_after = Pt(1)
            r = hp.add_run(header)
            r.bold = True
            r.font.size = Pt(10)
            for bullet in exp.bullets:
                bp = doc.add_paragraph(bullet, style="List Bullet")
                bp.runs[0].font.size = Pt(9.5)

    if resume.projects:
        add_heading("Projects")
        for proj in resume.projects:
            stack = f" ({', '.join(proj.techStack)})" if proj.techStack else ""
            link = f" - {proj.link}" if proj.link else ""
            hp = doc.add_paragraph()
            hp.paragraph_format.space_after = Pt(1)
            r = hp.add_run(f"{proj.name}{stack}{link}")
            r.bold = True
            r.font.size = Pt(10)
            for bullet in proj.bullets:
                bp = doc.add_paragraph(bullet, style="List Bullet")
                bp.runs[0].font.size = Pt(9.5)
        add_docx_images("projects")

    if resume.skills.categories:
        add_heading("Skills")
        for cat in resume.skills.categories:
            if cat.items:
                sp = doc.add_paragraph()
                sp.paragraph_format.space_after = Pt(2)
                r1 = sp.add_run(f"{cat.name}: ")
                r1.bold = True
                r1.font.size = Pt(9.5)
                r2 = sp.add_run(", ".join(cat.items))
                r2.font.size = Pt(9.5)

    if resume.education:
        add_heading("Education")
        for edu in resume.education:
            line = " | ".join(p for p in [edu.degree, edu.institution, edu.year, edu.details] if p)
            ep = doc.add_paragraph(line)
            ep.runs[0].font.size = Pt(9.5)

    if resume.certifications:
        add_heading("Certifications")
        for cert in resume.certifications:
            bp = doc.add_paragraph(cert, style="List Bullet")
            bp.runs[0].font.size = Pt(9.5)
        add_docx_images("certifications")

    if resume.achievements:
        add_heading("Achievements")
        for ach in resume.achievements:
            bp = doc.add_paragraph(ach, style="List Bullet")
            bp.runs[0].font.size = Pt(9.5)
        add_docx_images("achievements")

    add_docx_images("footer")

    buffer = BytesIO()
    doc.save(buffer)
    return buffer.getvalue()
