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
from app.services.template_registry import get_template_spec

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
    spec = get_template_spec(template)
    accent = colors.HexColor(spec.accent_hex)
    is_compact = spec.default_density == "compact" or density == "compact"
    is_airy = density == "airy" and spec.default_density != "compact"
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

    layout_mode = spec.layout_mode
    is_dark_noir = layout_mode == "dark-noir"
    is_dark_sidebar = layout_mode in ("dark-sidebar", "diagonal-split")
    is_left_sidebar = layout_mode == "left-sidebar"
    is_right_sidebar = layout_mode == "right-sidebar"
    is_sidebar_layout = is_dark_sidebar or is_left_sidebar or is_right_sidebar
    is_banner_layout = layout_mode == "banner-two-col"
    is_swiss_layout = layout_mode == "swiss-grid"

    ink_color = colors.HexColor("#FAFAFA") if is_dark_noir else INK
    muted_color = colors.HexColor("#D4D4D8") if is_dark_noir else MUTED
    rule_color = colors.HexColor("#3F3F46") if is_dark_noir else RULE

    base = getSampleStyleSheet()
    name_style = ParagraphStyle(
        "ResumeName",
        parent=base["Heading1"],
        fontName=head_font,
        fontSize=19,
        leading=23,
        textColor=accent if is_dark_noir else ink_color,
        spaceAfter=3,
        alignment=TA_LEFT,
    )
    contact_style = ParagraphStyle(
        "ResumeContact",
        parent=base["Normal"],
        fontName=body_font,
        fontSize=9.2,
        leading=13,
        textColor=muted_color,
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
        textColor=ink_color,
    )
    item_right_style = ParagraphStyle(
        "ItemRight",
        parent=base["Normal"],
        fontName=body_font,
        fontSize=9,
        leading=13,
        textColor=muted_color,
        alignment=TA_RIGHT,
    )
    body_style = ParagraphStyle(
        "ResumeBody",
        parent=base["Normal"],
        fontName=body_font,
        fontSize=9.5,
        leading=13,
        textColor=ink_color,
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
        textColor=muted_color,
        spaceAfter=4,
    )

    # High-contrast white styles for dark sidebar cells
    sb_section_style = ParagraphStyle(
        "SbSection",
        parent=section_style,
        textColor=colors.white if is_dark_sidebar else accent,
    )
    sb_body_style = ParagraphStyle(
        "SbBody",
        parent=body_style,
        textColor=colors.HexColor("#F4F4F5") if is_dark_sidebar else ink_color,
        fontSize=8.8,
        leading=12,
    )
    sb_bullet_style = ParagraphStyle(
        "SbBullet",
        parent=sb_body_style,
        leftIndent=10,
        firstLineIndent=-7,
    )
    sb_item_style = ParagraphStyle(
        "SbItem",
        parent=item_left_style,
        textColor=colors.white if is_dark_sidebar else ink_color,
        fontSize=9,
    )
    sb_meta_style = ParagraphStyle(
        "SbMeta",
        parent=sb_body_style,
        textColor=colors.HexColor("#E4E4E7") if is_dark_sidebar else MUTED,
        fontSize=8.3,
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

    def build_section_flowables(key: str, col_w: float, in_sidebar: bool = False, in_two_col: bool = False) -> list:
        out: list = []
        s_sec = sb_section_style if in_sidebar else section_style
        s_body = sb_body_style if in_sidebar else body_style
        s_bullet = sb_bullet_style if in_sidebar else bullet_style
        s_left = sb_item_style if in_sidebar else item_left_style
        s_right = sb_meta_style if in_sidebar else item_right_style
        s_rule = colors.HexColor("#71717A") if (in_sidebar and is_dark_sidebar) else rule_color

        def add_sec_header(title: str, first_el=None) -> None:
            if spec.section_divider == "ribbon-bar" and not in_sidebar:
                rib_p = Paragraph(
                    f"<b><font color='#FFFFFF'>{_escape_xml(title.upper())}</font></b>",
                    ParagraphStyle("Rib", parent=s_sec, textColor=colors.white, spaceBefore=0, spaceAfter=0),
                )
                rib_tbl = Table([[rib_p]], colWidths=[col_w])
                rib_tbl.setStyle(
                    TableStyle(
                        [
                            ("BACKGROUND", (0, 0), (-1, -1), accent),
                            ("LEFTPADDING", (0, 0), (-1, -1), 6),
                            ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                            ("TOPPADDING", (0, 0), (-1, -1), 3),
                            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
                        ]
                    )
                )
                out.append(Spacer(1, 5))
                if first_el is not None:
                    if in_two_col:
                        out.extend([rib_tbl, Spacer(1, 3), first_el])
                    else:
                        out.append(KeepTogether([rib_tbl, Spacer(1, 3), first_el]))
                else:
                    out.append(rib_tbl)
            else:
                heading = Paragraph(_escape_xml(title.upper()), s_sec)
                rule = HRFlowable(width="100%", thickness=0.5, color=s_rule, spaceAfter=4)
                if first_el is not None:
                    if in_two_col:
                        out.extend([heading, rule, first_el])
                    else:
                        out.append(KeepTogether([heading, rule, first_el]))
                else:
                    out.append(heading)
                    out.append(rule)

        def add_imgs(placement: str) -> None:
            for img_item in [i for i in resume.images if i.placement == placement and i.dataUrl]:
                rl_img = _scaled_rl_image(img_item, min(2.0, col_w / inch - 0.1), 1.3)
                if rl_img:
                    out.append(Spacer(1, 3))
                    out.append(rl_img)
                    if img_item.label:
                        out.append(Paragraph(_escape_xml(img_item.label), caption_style))

        if key == "summary" and resume.summary:
            add_sec_header("Summary", Paragraph(_escape_xml(resume.summary), s_body))
        elif key == "experience" and resume.experience:
            for idx, exp in enumerate(resume.experience):
                dates = " - ".join(d for d in [exp.startDate, exp.endDate] if d)
                right_meta = " | ".join(p for p in [dates, exp.location] if p)
                left_title = " - ".join(p for p in [exp.role, exp.company] if p)
                if in_sidebar:
                    el = Paragraph(f"<b>{_escape_xml(left_title)}</b><br/>{_escape_xml(right_meta)}", s_left)
                else:
                    el = Table(
                        [[Paragraph(_escape_xml(left_title), s_left), Paragraph(_escape_xml(right_meta), s_right)]],
                        colWidths=[col_w * 0.68, col_w * 0.32],
                    )
                    el.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
                if idx == 0:
                    add_sec_header("Experience", el)
                else:
                    out.append(el)
                for bullet in exp.bullets:
                    out.append(Paragraph(f"• {_escape_xml(bullet)}", s_bullet))
                out.append(Spacer(1, 2))
        elif key == "projects" and resume.projects:
            for idx, proj in enumerate(resume.projects):
                stack = f" ({', '.join(proj.techStack)})" if proj.techStack else ""
                if in_sidebar:
                    el = Paragraph(f"<b>{_escape_xml(proj.name + stack)}</b>", s_left)
                else:
                    el = Table(
                        [[Paragraph(_escape_xml(f"{proj.name}{stack}"), s_left), Paragraph(_escape_xml(proj.link), s_right)]],
                        colWidths=[col_w * 0.68, col_w * 0.32],
                    )
                    el.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 2), ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
                if idx == 0:
                    add_sec_header("Projects", el)
                else:
                    out.append(el)
                for bullet in proj.bullets:
                    out.append(Paragraph(f"• {_escape_xml(bullet)}", s_bullet))
            add_imgs("projects")
        elif key == "skills" and resume.skills.categories:
            skill_lines = [
                Paragraph(f"<b>{_escape_xml(cat.name)}:</b> {_escape_xml(', '.join(cat.items))}", s_body)
                for cat in resume.skills.categories
                if cat.items
            ]
            if skill_lines:
                add_sec_header("Skills", skill_lines[0])
                out.extend(skill_lines[1:])
        elif key == "education" and resume.education:
            for idx, edu in enumerate(resume.education):
                left_e = " - ".join(p for p in [edu.degree, edu.institution] if p)
                right_e = " | ".join(p for p in [edu.year, edu.details] if p)
                if in_sidebar:
                    el = Paragraph(f"<b>{_escape_xml(left_e)}</b><br/>{_escape_xml(right_e)}", s_body)
                else:
                    el = Table(
                        [[Paragraph(_escape_xml(left_e), s_left), Paragraph(_escape_xml(right_e), s_right)]],
                        colWidths=[col_w * 0.72, col_w * 0.28],
                    )
                    el.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 1), ("BOTTOMPADDING", (0, 0), (-1, -1), 1)]))
                if idx == 0:
                    add_sec_header("Education", el)
                else:
                    out.append(el)
        elif key == "certifications" and resume.certifications:
            cert_paras = [Paragraph(f"• {_escape_xml(c)}", s_bullet) for c in resume.certifications]
            add_sec_header("Certifications", cert_paras[0])
            out.extend(cert_paras[1:])
            add_imgs("certifications")
        elif key == "achievements" and resume.achievements:
            ach_paras = [Paragraph(f"• {_escape_xml(a)}", s_bullet) for a in resume.achievements]
            add_sec_header("Achievements", ach_paras[0])
            out.extend(ach_paras[1:])
            add_imgs("achievements")
        return out

    if is_sidebar_layout or is_banner_layout or is_swiss_layout or is_dark_noir:
        sb_w = usable_w * (0.48 if is_swiss_layout else 0.33)
        main_w = usable_w - sb_w - (0.14 * inch)
        sb_keys = set(spec.sidebar_sections) if spec.sidebar_sections else {"skills", "education", "certifications", "achievements"}

        if is_banner_layout:
            banner_bg = colors.HexColor(spec.sidebar_hex or spec.accent_hex)
            b_name = Paragraph(
                f"<b>{_escape_xml(resume.contact.name or 'Candidate Name')}</b>",
                ParagraphStyle("BName", parent=name_style, textColor=colors.white),
            )
            b_contact = Paragraph(
                _escape_xml("  |  ".join(contact_parts)),
                ParagraphStyle("BContact", parent=contact_style, textColor=colors.HexColor("#F4F4F5")),
            )
            b_sum = Paragraph(
                _escape_xml(resume.summary or ""),
                ParagraphStyle("BSum", parent=body_style, textColor=colors.white),
            )
            banner_right = [b_name]
            if contact_parts:
                banner_right.append(b_contact)
            if resume.summary:
                banner_right.append(b_sum)
            banner_cells = [[avatar_rl, banner_right]] if avatar_rl else [[banner_right]]
            banner_widths = [0.9 * inch, usable_w - 0.9 * inch] if avatar_rl else [usable_w]
            banner_tbl = Table(banner_cells, colWidths=banner_widths)
            banner_tbl.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, -1), banner_bg),
                        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                        ("LEFTPADDING", (0, 0), (-1, -1), 10),
                        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                        ("TOPPADDING", (0, 0), (-1, -1), 10),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                    ]
                )
            )
            story.append(banner_tbl)
            story.append(Spacer(1, 8))
        elif is_swiss_layout or is_dark_noir:
            header_left = []
            if resume.contact.name:
                header_left.append(Paragraph(_escape_xml(resume.contact.name), name_style))
            if contact_parts:
                header_left.append(Paragraph(_escape_xml("  |  ".join(contact_parts)), contact_style))
            if avatar_rl and header_left:
                ht = Table([[header_left, avatar_rl]], colWidths=[usable_w - 0.9 * inch, 0.9 * inch])
                ht.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0)]))
                story.append(ht)
            else:
                story.extend(header_left)
            story.append(HRFlowable(width="100%", thickness=1.2, color=accent, spaceBefore=2, spaceAfter=6))

        sb_flow: list = []
        if is_sidebar_layout:
            if avatar_rl:
                sb_flow.append(avatar_rl)
                sb_flow.append(Spacer(1, 6))
            if contact_parts:
                sb_flow.append(Paragraph("CONTACT", sb_section_style))
                for cp in contact_parts:
                    sb_flow.append(Paragraph(_escape_xml(cp), sb_body_style))
                sb_flow.append(Spacer(1, 4))

        for k in spec.default_section_order:
            if k in sb_keys:
                sb_flow.extend(build_section_flowables(k, sb_w - 16, in_sidebar=is_sidebar_layout, in_two_col=True))

        main_flow: list = []
        if is_sidebar_layout:
            if resume.contact.name:
                main_flow.append(
                    Paragraph(
                        _escape_xml(resume.contact.name),
                        ParagraphStyle("MName", parent=name_style, textColor=accent),
                    )
                )
                main_flow.append(HRFlowable(width="100%", thickness=1.2, color=accent, spaceBefore=2, spaceAfter=6))
        for k in spec.default_section_order:
            if k not in sb_keys and not (is_banner_layout and k == "summary"):
                main_flow.extend(build_section_flowables(k, main_w - 16, in_sidebar=False, in_two_col=True))

        if not sb_flow:
            sb_flow = [Spacer(1, 1)]
        if not main_flow:
            main_flow = [Spacer(1, 1)]

        cols = [[main_flow, sb_flow]] if is_right_sidebar else [[sb_flow, main_flow]]
        col_widths = [main_w + 0.14 * inch, sb_w] if is_right_sidebar else [sb_w, main_w + 0.14 * inch]
        sb_col_idx = 1 if is_right_sidebar else 0

        layout_tbl = Table(cols, colWidths=col_widths)
        tbl_cmds = [
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ]
        if is_sidebar_layout:
            sb_bg = colors.HexColor(spec.sidebar_hex or (spec.accent_hex if is_dark_sidebar else spec.secondary_hex))
            tbl_cmds.append(("BACKGROUND", (sb_col_idx, 0), (sb_col_idx, 0), sb_bg))
        elif is_banner_layout:
            tbl_cmds.append(("BACKGROUND", (0, 0), (0, 0), colors.HexColor(spec.secondary_hex)))
        layout_tbl.setStyle(TableStyle(tbl_cmds))
        story.append(layout_tbl)
    else:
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

        for k in spec.default_section_order:
            story.extend(build_section_flowables(k, usable_w, in_sidebar=False))

    for img_item in [i for i in resume.images if i.placement == "footer" and i.dataUrl]:
        rl_img = _scaled_rl_image(img_item, 2.2, 1.35)
        if rl_img:
            story.append(Spacer(1, 3))
            story.append(rl_img)

    if is_dark_noir:
        bg_noir = colors.HexColor(spec.sidebar_hex or "#0D1117")

        def _paint_dark(canvas, _doc):
            canvas.saveState()
            canvas.setFillColor(bg_noir)
            canvas.rect(0, 0, letter[0], letter[1], fill=1, stroke=0)
            canvas.restoreState()

        doc.build(story, onFirstPage=_paint_dark, onLaterPages=_paint_dark)
    else:
        doc.build(story)
    return buffer.getvalue()


def export_docx(
    resume: ResumeData,
    template: str = "executive",
    density: str = "balanced",
    font_style: str = "editorial",
) -> bytes:
    """Render an executive, ATS-safe DOCX document with optional embedded images."""
    spec = get_template_spec(template)
    accent_rgb = RGBColor.from_string(spec.accent_hex.lstrip("#"))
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

    def add_docx_section(sec_key: str) -> None:
        if sec_key == "summary" and resume.summary:
            add_heading("Summary")
            p = doc.add_paragraph(resume.summary)
            p.runs[0].font.size = Pt(9.5)
        elif sec_key == "experience" and resume.experience:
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
        elif sec_key == "projects" and resume.projects:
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
        elif sec_key == "skills" and resume.skills.categories:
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
        elif sec_key == "education" and resume.education:
            add_heading("Education")
            for edu in resume.education:
                line = " | ".join(p for p in [edu.degree, edu.institution, edu.year, edu.details] if p)
                ep = doc.add_paragraph(line)
                ep.runs[0].font.size = Pt(9.5)
        elif sec_key == "certifications" and resume.certifications:
            add_heading("Certifications")
            for cert in resume.certifications:
                bp = doc.add_paragraph(cert, style="List Bullet")
                bp.runs[0].font.size = Pt(9.5)
            add_docx_images("certifications")
        elif sec_key == "achievements" and resume.achievements:
            add_heading("Achievements")
            for ach in resume.achievements:
                bp = doc.add_paragraph(ach, style="List Bullet")
                bp.runs[0].font.size = Pt(9.5)
            add_docx_images("achievements")

    for k in spec.default_section_order:
        add_docx_section(k)

    add_docx_images("footer")

    buffer = BytesIO()
    doc.save(buffer)
    return buffer.getvalue()
