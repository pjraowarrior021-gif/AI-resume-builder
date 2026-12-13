from dataclasses import dataclass


@dataclass(frozen=True)
class TemplateSpec:
    id: str
    name: str
    category: str
    accent_hex: str
    secondary_hex: str
    sidebar_hex: str
    layout_mode: str
    header_style: str
    section_divider: str
    photo_style: str
    skill_style: str
    timeline_style: str
    default_section_order: tuple[str, ...]
    sidebar_sections: tuple[str, ...]
    default_font: str
    default_density: str


TEMPLATE_SPECS: list[TemplateSpec] = [
    # 1. Sidebar & Split (5)
    TemplateSpec("oceanic-atelier", "Oceanic Atelier", "Sidebar & Split", "#0F766E", "#F0FDFA", "#134E4A", "dark-sidebar", "classic-rule", "solid-accent", "circle", "bars", "dots", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "certifications"), "modern", "balanced"),
    TemplateSpec("crimson-ledger", "Crimson Ledger", "Sidebar & Split", "#B91C1C", "#FEF2F2", "#1C1917", "dark-sidebar", "monochrome-bold", "solid-accent", "square", "bars", "dots", ("summary", "experience", "education", "skills", "projects", "certifications", "achievements"), ("education", "skills", "certifications"), "modern", "balanced"),
    TemplateSpec("indigo-atlas", "Indigo Atlas", "Sidebar & Split", "#4338CA", "#EEF2FF", "#1E1B4B", "dark-sidebar", "split-band", "uppercase-rule", "rounded-square", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "achievements"), "modern", "balanced"),
    TemplateSpec("sandstone-folio", "Sandstone Folio", "Sidebar & Split", "#9A3412", "#FEF3C7", "#F5EFE6", "left-sidebar", "classic-rule", "hairline", "square", "list", "clean", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "certifications"), "editorial", "airy"),
    TemplateSpec("nordic-right", "Nordic Right Rail", "Sidebar & Split", "#0F172A", "#F1F5F9", "#E2E8F0", "right-sidebar", "left-spine", "uppercase-rule", "none", "pills", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications", "achievements"), "modern", "balanced"),

    # 2. Banner & Geometric (5)
    TemplateSpec("cobalt-wave", "Cobalt Wave Banner", "Banner & Geometric", "#1D4ED8", "#EFF6FF", "#1E40AF", "banner-two-col", "boxed-top", "solid-accent", "circle", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "balanced"),
    TemplateSpec("emerald-crest", "Emerald Crest", "Banner & Geometric", "#047857", "#ECFDF5", "#065F46", "banner-two-col", "split-band", "solid-accent", "rounded-square", "bars", "dots", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "achievements"), "modern", "balanced"),
    TemplateSpec("ochre-diagonal", "Ochre Diagonal Split", "Banner & Geometric", "#B45309", "#FFFBEB", "#292524", "diagonal-split", "left-spine", "solid-accent", "circle", "bars", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "achievements"), "modern", "balanced"),
    TemplateSpec("plum-horizon", "Plum Horizon", "Banner & Geometric", "#7E22CE", "#FAF5FF", "#581C87", "banner-two-col", "boxed-top", "pill-label", "square", "list", "clean", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "certifications"), "modern", "balanced"),
    TemplateSpec("terracotta-angle", "Terracotta Angle", "Banner & Geometric", "#C2410C", "#FFF7ED", "#18181B", "diagonal-split", "split-band", "uppercase-rule", "rounded-square", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "balanced"),

    # 3. Dark & Futuristic (5)
    TemplateSpec("obsidian-neon", "Obsidian Neon", "Dark & Futuristic", "#10B981", "#064E3B", "#090D0B", "dark-noir", "monochrome-bold", "solid-accent", "circle", "bars", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "modern", "balanced"),
    TemplateSpec("midnight-cyan", "Midnight Cyan", "Dark & Futuristic", "#06B6D4", "#083344", "#0A0F1A", "dark-noir", "left-spine", "pill-label", "rounded-square", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "modern", "balanced"),
    TemplateSpec("velvet-rose", "Velvet Rose Noir", "Dark & Futuristic", "#F43F5E", "#4C0519", "#140B10", "dark-noir", "centered-serif", "solid-accent", "circle", "bars", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "modern", "balanced"),
    TemplateSpec("graphite-amber", "Graphite Amber", "Dark & Futuristic", "#F59E0B", "#451A03", "#111115", "dark-noir", "monochrome-bold", "uppercase-rule", "square", "grid-2", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "modern", "compact"),
    TemplateSpec("abyssal-violet", "Abyssal Violet", "Dark & Futuristic", "#A855F7", "#3B0764", "#0D0A14", "dark-noir", "left-spine", "solid-accent", "none", "pills", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "modern", "balanced"),

    # 4. Executive & Ribbon (5)
    TemplateSpec("meridian-exec", "Meridian Executive", "Executive & Ribbon", "#1E3A8A", "#DBEAFE", "#FFFFFF", "single-column", "classic-rule", "uppercase-rule", "none", "list", "clean", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), (), "editorial", "balanced"),
    TemplateSpec("bordeaux-counsel", "Bordeaux Counsel", "Executive & Ribbon", "#881337", "#FFF1F2", "#FFFFFF", "ribbon-single", "left-spine", "ribbon-bar", "none", "list", "clean", ("summary", "experience", "education", "certifications", "skills", "projects", "achievements"), (), "editorial", "balanced"),
    TemplateSpec("charcoal-board", "Charcoal Boardroom", "Executive & Ribbon", "#334155", "#F1F5F9", "#FFFFFF", "ribbon-single", "split-band", "solid-accent", "none", "grid-2", "clean", ("summary", "experience", "education", "skills", "projects", "certifications", "achievements"), (), "modern", "balanced"),
    TemplateSpec("sovereign-gold", "Sovereign Gold", "Executive & Ribbon", "#92400E", "#FEF3C7", "#FFFFFF", "ribbon-single", "centered-serif", "hairline", "none", "pills", "clean", ("summary", "experience", "achievements", "education", "skills", "certifications", "projects"), (), "classic", "balanced"),
    TemplateSpec("alpine-slate", "Alpine Strategy", "Executive & Ribbon", "#0F766E", "#CCFBF1", "#FFFFFF", "single-column", "left-spine", "uppercase-rule", "none", "list", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "modern", "balanced"),

    # 5. Tech & Swiss Grid (5)
    TemplateSpec("swiss-bauhaus", "Swiss Bauhaus Grid", "Tech & Swiss Grid", "#111827", "#F3F4F6", "#F9FAFB", "swiss-grid", "monochrome-bold", "uppercase-rule", "none", "grid-3", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "compact"),
    TemplateSpec("blueprint-cad", "Blueprint CAD", "Tech & Swiss Grid", "#1D4ED8", "#EFF6FF", "#F8FAFC", "swiss-grid", "boxed-top", "solid-accent", "none", "grid-2", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "balanced"),
    TemplateSpec("kernel-terminal", "Kernel Terminal", "Tech & Swiss Grid", "#0F172A", "#F8FAFC", "#F1F5F9", "swiss-grid", "monochrome-bold", "hairline", "none", "list", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "compact"),
    TemplateSpec("vector-indigo", "Vector Indigo Grid", "Tech & Swiss Grid", "#4F46E5", "#EEF2FF", "#F8FAFC", "swiss-grid", "left-spine", "pill-label", "square", "pills", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "balanced"),
    TemplateSpec("cobalt-matrix", "Cobalt Matrix", "Tech & Swiss Grid", "#0284C7", "#E0F2FE", "#F8FAFC", "swiss-grid", "classic-rule", "uppercase-rule", "none", "grid-3", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "compact"),

    # 6. Academic & Editorial (5)
    TemplateSpec("oxford-press", "Oxford Press", "Academic & Editorial", "#1E293B", "#F8FAFC", "#FFFFFF", "single-column", "centered-serif", "hairline", "none", "list", "clean", ("summary", "education", "experience", "projects", "certifications", "skills", "achievements"), (), "classic", "balanced"),
    TemplateSpec("cambridge-latex", "Cambridge LaTeX", "Academic & Editorial", "#000000", "#F9FAFB", "#FFFFFF", "single-column", "classic-rule", "hairline", "none", "list", "clean", ("summary", "education", "experience", "projects", "skills", "certifications", "achievements"), (), "classic", "compact"),
    TemplateSpec("harvard-monograph", "Harvard Monograph", "Academic & Editorial", "#7F1D1D", "#FEF2F2", "#FFFFFF", "single-column", "centered-serif", "uppercase-rule", "none", "list", "clean", ("summary", "experience", "education", "projects", "certifications", "skills", "achievements"), (), "editorial", "balanced"),
    TemplateSpec("monocle-ink", "Monocle Ink", "Academic & Editorial", "#27272A", "#F4F4F5", "#FFFFFF", "single-column", "left-spine", "minimal-space", "none", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "editorial", "airy"),
    TemplateSpec("vermilion-folio", "Vermilion Folio", "Academic & Editorial", "#BE123C", "#FFF1F2", "#FFFFFF", "single-column", "classic-rule", "solid-accent", "none", "pills", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "editorial", "balanced"),
]

_SPEC_MAP: dict[str, TemplateSpec] = {spec.id: spec for spec in TEMPLATE_SPECS}
ALL_TEMPLATE_IDS: list[str] = [spec.id for spec in TEMPLATE_SPECS]


def get_template_spec(template_id: str | None) -> TemplateSpec:
    if template_id and template_id in _SPEC_MAP:
        return _SPEC_MAP[template_id]
    return _SPEC_MAP["meridian-exec"]
