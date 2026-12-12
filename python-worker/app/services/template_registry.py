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
    # 1. Sidebar & Split (7)
    TemplateSpec("teal-sidebar-pro", "Teal Circle Sidebar", "Sidebar & Split", "#0F766E", "#F0FDFA", "#164E63", "dark-sidebar", "classic-rule", "solid-accent", "circle", "bars", "dots", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "certifications"), "modern", "balanced"),
    TemplateSpec("cobalt-sidebar", "Cobalt Studio Sidebar", "Sidebar & Split", "#0284C7", "#E0F2FE", "#0369A1", "dark-sidebar", "classic-rule", "solid-accent", "rounded-square", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "achievements"), "modern", "balanced"),
    TemplateSpec("noir-crimson-sidebar", "Crimson Noir Sidebar", "Sidebar & Split", "#DC2626", "#FEF2F2", "#18181B", "dark-sidebar", "monochrome-bold", "solid-accent", "square", "bars", "dots", ("summary", "experience", "education", "skills", "projects", "certifications", "achievements"), ("education", "skills", "certifications"), "modern", "balanced"),
    TemplateSpec("violet-sidebar", "Violet Fresher Split", "Sidebar & Split", "#7C3AED", "#F5F3FF", "#5B21B6", "dark-sidebar", "split-band", "uppercase-rule", "rounded-square", "pills", "clean", ("summary", "projects", "experience", "education", "skills", "certifications", "achievements"), ("education", "certifications", "skills"), "modern", "balanced"),
    TemplateSpec("amber-charcoal-split", "Gold & Obsidian Geometric", "Sidebar & Split", "#D97706", "#FFFBEB", "#27272A", "diagonal-split", "left-spine", "solid-accent", "circle", "bars", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "achievements"), "modern", "balanced"),
    TemplateSpec("warm-sand-editorial", "Warm Sand Editorial", "Sidebar & Split", "#78350F", "#F5EFE6", "#F5EFE6", "left-sidebar", "classic-rule", "hairline", "square", "list", "clean", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "certifications"), "editorial", "airy"),
    TemplateSpec("slate-right-sidebar", "Nordic Right Sidebar", "Sidebar & Split", "#0F172A", "#F1F5F9", "#F1F5F9", "right-sidebar", "left-spine", "uppercase-rule", "none", "pills", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications", "achievements"), "modern", "balanced"),

    # 2. Banner & Geometric (5)
    TemplateSpec("azure-banner-split", "Azure Top Banner", "Banner & Geometric", "#1D4ED8", "#EFF6FF", "#2563EB", "banner-two-col", "boxed-top", "solid-accent", "square", "list", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "balanced"),
    TemplateSpec("suri-teal-banner", "Teal Curve Banner", "Banner & Geometric", "#0E7490", "#ECFEFF", "#0F172A", "banner-two-col", "split-band", "pill-label", "circle", "bars", "dots", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "achievements"), "modern", "balanced"),
    TemplateSpec("rufus-cyan-angled", "Cyan Angled Header", "Banner & Geometric", "#0891B2", "#ECFEFF", "#0F172A", "diagonal-split", "monochrome-bold", "solid-accent", "square", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "certifications"), "modern", "balanced"),
    TemplateSpec("riaan-slate-band", "Slate Header Band", "Banner & Geometric", "#334155", "#E2E8F0", "#334155", "banner-two-col", "boxed-top", "uppercase-rule", "square", "list", "clean", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "certifications"), "modern", "balanced"),
    TemplateSpec("rose-beige-portrait", "Rose & Cream Portrait", "Banner & Geometric", "#9F1239", "#F3EAE4", "#EFE7E0", "left-sidebar", "classic-rule", "hairline", "square", "dots", "dots", ("summary", "education", "experience", "projects", "skills", "certifications", "achievements"), ("education", "skills", "achievements"), "editorial", "balanced"),

    # 3. Dark & Futuristic (4)
    TemplateSpec("obsidian-emerald-noir", "Emerald Noir Grid", "Dark & Futuristic", "#10B981", "#064E3B", "#0D1117", "dark-noir", "monochrome-bold", "pill-label", "square", "bars", "dots", ("summary", "experience", "projects", "education", "skills", "certifications", "achievements"), ("education", "skills", "certifications"), "modern", "balanced"),
    TemplateSpec("magenta-noir-spotlight", "Magenta Noir Spotlight", "Dark & Futuristic", "#F472B6", "#831843", "#141210", "dark-noir", "centered-serif", "solid-accent", "circle", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "achievements"), "modern", "balanced"),
    TemplateSpec("cyber-amber-dark", "Carbon Amber Tech", "Dark & Futuristic", "#F59E0B", "#78350F", "#0F172A", "dark-noir", "left-spine", "solid-accent", "none", "bars", "dots", ("skills", "experience", "projects", "summary", "education", "certifications", "achievements"), ("skills", "certifications", "education"), "modern", "compact"),
    TemplateSpec("midnight-cobalt-dark", "Midnight Cobalt Noir", "Dark & Futuristic", "#38BDF8", "#0C4A6E", "#0B1120", "dark-noir", "classic-rule", "uppercase-rule", "circle", "pills", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), ("skills", "education", "achievements"), "modern", "balanced"),

    # 4. Executive & Ribbon (5)
    TemplateSpec("executive", "Navy Classic Executive", "Executive & Ribbon", "#1E3A8A", "#EFF6FF", "#FFFFFF", "single-column", "centered-serif", "solid-accent", "none", "grid-3", "clean", ("summary", "experience", "education", "skills", "achievements", "projects", "certifications"), (), "classic", "balanced"),
    TemplateSpec("seema-ribbon-blue", "Blue Ribbon Clean", "Executive & Ribbon", "#1D4ED8", "#DBEAFE", "#FFFFFF", "ribbon-single", "centered-serif", "ribbon-bar", "none", "grid-3", "clean", ("summary", "experience", "education", "skills", "projects", "certifications", "achievements"), (), "modern", "balanced"),
    TemplateSpec("anaisha-grey-block", "Soft Slate Header Block", "Executive & Ribbon", "#334155", "#F1F5F9", "#FFFFFF", "ribbon-single", "boxed-top", "pill-label", "none", "grid-3", "clean", ("summary", "education", "experience", "skills", "projects", "certifications", "achievements"), (), "modern", "balanced"),
    TemplateSpec("wallstreet-serif", "Wall Street Serif", "Executive & Ribbon", "#1C1917", "#F5F5F4", "#FFFFFF", "single-column", "centered-serif", "uppercase-rule", "none", "list", "clean", ("education", "experience", "projects", "skills", "certifications", "achievements", "summary"), (), "classic", "compact"),
    TemplateSpec("capital-gold", "Capital Gold Partner", "Executive & Ribbon", "#92400E", "#FEF3C7", "#FFFFFF", "single-column", "left-spine", "solid-accent", "none", "grid-2", "clean", ("summary", "experience", "achievements", "education", "skills", "projects", "certifications"), (), "editorial", "airy"),

    # 5. Tech & Swiss Grid (5)
    TemplateSpec("silicon-minimal", "Silicon Valley Minimal", "Tech & Swiss Grid", "#0284C7", "#F1F5F9", "#FFFFFF", "single-column", "split-band", "uppercase-rule", "none", "list", "clean", ("summary", "skills", "achievements", "experience", "projects", "education", "certifications"), (), "modern", "balanced"),
    TemplateSpec("swiss-two-col", "Swiss 2-Column Equal", "Tech & Swiss Grid", "#3F3F46", "#F4F4F5", "#FAFAFA", "swiss-grid", "boxed-top", "hairline", "none", "bars", "clean", ("summary", "experience", "education", "skills", "projects", "certifications", "achievements"), ("education", "skills", "certifications"), "modern", "balanced"),
    TemplateSpec("systems-mono", "Systems Engineer Mono", "Tech & Swiss Grid", "#4F46E5", "#EEF2FF", "#FFFFFF", "single-column", "left-spine", "pill-label", "none", "pills", "dots", ("skills", "experience", "projects", "education", "certifications", "summary", "achievements"), (), "modern", "compact"),
    TemplateSpec("staff-architect", "Staff Architect Timeline", "Tech & Swiss Grid", "#0F766E", "#F0FDFA", "#FFFFFF", "single-column", "left-spine", "solid-accent", "none", "pills", "dots", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "modern", "balanced"),
    TemplateSpec("fresher-split-clean", "Clean Fresher 2-Column", "Tech & Swiss Grid", "#27272A", "#F4F4F5", "#FFFFFF", "swiss-grid", "classic-rule", "hairline", "none", "list", "clean", ("summary", "experience", "projects", "skills", "education", "achievements", "certifications"), ("summary", "experience", "achievements"), "modern", "compact"),

    # 6. Academic & Editorial (4)
    TemplateSpec("academic-cv", "Academic LaTeX Classic", "Academic & Editorial", "#1E293B", "#F8FAFC", "#FFFFFF", "single-column", "centered-serif", "uppercase-rule", "none", "list", "clean", ("education", "projects", "experience", "achievements", "skills", "certifications", "summary"), (), "classic", "balanced"),
    TemplateSpec("modern", "FolioPress Crimson", "Academic & Editorial", "#9F1239", "#FFF1F2", "#FFFFFF", "single-column", "classic-rule", "hairline", "none", "pills", "clean", ("summary", "experience", "projects", "skills", "education", "certifications", "achievements"), (), "editorial", "balanced"),
    TemplateSpec("emerald", "Emerald Strategy", "Academic & Editorial", "#047857", "#ECFDF5", "#FFFFFF", "single-column", "left-spine", "pill-label", "none", "grid-2", "clean", ("summary", "achievements", "experience", "skills", "education", "projects", "certifications"), (), "modern", "balanced"),
    TemplateSpec("compact", "Nordic Compact 1-Pager", "Academic & Editorial", "#334155", "#F1F5F9", "#FFFFFF", "single-column", "classic-rule", "minimal-space", "none", "list", "clean", ("experience", "skills", "projects", "education", "certifications", "achievements", "summary"), (), "modern", "compact"),
]

_SPEC_MAP: dict[str, TemplateSpec] = {spec.id: spec for spec in TEMPLATE_SPECS}
ALL_TEMPLATE_IDS: list[str] = [spec.id for spec in TEMPLATE_SPECS]


def get_template_spec(template_id: str | None) -> TemplateSpec:
    if template_id and template_id in _SPEC_MAP:
        return _SPEC_MAP[template_id]
    return _SPEC_MAP["executive"]
