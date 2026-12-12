from dataclasses import dataclass


@dataclass(frozen=True)
class TemplateSpec:
    id: str
    name: str
    category: str
    accent_hex: str
    secondary_hex: str
    header_style: str
    section_divider: str
    default_font: str
    default_density: str


TEMPLATE_SPECS: tuple[TemplateSpec, ...] = (
    # Executive & Finance
    TemplateSpec("executive", "Executive Navy", "Executive & Finance", "#1E3A8A", "#EFF6FF", "classic-rule", "uppercase-rule", "editorial", "balanced"),
    TemplateSpec("boardroom-charcoal", "Boardroom Charcoal", "Executive & Finance", "#27272A", "#F4F4F5", "boxed-top", "solid-accent", "editorial", "balanced"),
    TemplateSpec("wallstreet-serif", "Wall Street Serif", "Executive & Finance", "#1E293B", "#F8FAFC", "centered-serif", "hairline", "classic", "compact"),
    TemplateSpec("managing-partner", "Managing Partner", "Executive & Finance", "#312E81", "#EEF2FF", "split-band", "uppercase-rule", "editorial", "airy"),
    TemplateSpec("capital-gold", "Capital Bronze", "Executive & Finance", "#78350F", "#FFFBEB", "classic-rule", "solid-accent", "classic", "balanced"),
    TemplateSpec("diplomat-slate", "Diplomat Slate", "Executive & Finance", "#334155", "#F1F5F9", "left-spine", "hairline", "editorial", "balanced"),
    # Tech & Engineering
    TemplateSpec("silicon-minimal", "Silicon Minimal", "Tech & Engineering", "#0369A1", "#F0F9FF", "classic-rule", "minimal-space", "modern", "balanced"),
    TemplateSpec("systems-mono", "Systems Precision", "Tech & Engineering", "#0F172A", "#F8FAFC", "left-spine", "uppercase-rule", "modern", "compact"),
    TemplateSpec("staff-architect", "Staff Architect", "Tech & Engineering", "#1D4ED8", "#EFF6FF", "split-band", "solid-accent", "modern", "balanced"),
    TemplateSpec("cloud-cobalt", "Cloud Cobalt", "Tech & Engineering", "#1E40AF", "#EFF6FF", "boxed-top", "pill-label", "modern", "balanced"),
    TemplateSpec("devtools-slate", "DevTools Slate", "Tech & Engineering", "#0F766E", "#F0FDFA", "classic-rule", "hairline", "modern", "compact"),
    TemplateSpec("kernel-clean", "Kernel Clean", "Tech & Engineering", "#18181B", "#FAFAFA", "monochrome-bold", "hairline", "modern", "compact"),
    # Academic & Research
    TemplateSpec("academic-cv", "Academic CV", "Academic & Research", "#334155", "#F8FAFC", "centered-serif", "uppercase-rule", "classic", "balanced"),
    TemplateSpec("latex-classic", "LaTeX Classic", "Academic & Research", "#18181B", "#FAFAFA", "centered-serif", "solid-accent", "classic", "compact"),
    TemplateSpec("fellowship-serif", "Fellowship Serif", "Academic & Research", "#4C1D95", "#F5F3FF", "classic-rule", "hairline", "classic", "airy"),
    TemplateSpec("oxford-folio", "Oxford Folio", "Academic & Research", "#7F1D1D", "#FEF2F2", "centered-serif", "uppercase-rule", "classic", "balanced"),
    TemplateSpec("lab-monograph", "Lab Monograph", "Academic & Research", "#115E59", "#F0FDFA", "left-spine", "hairline", "editorial", "balanced"),
    # Editorial & Creative
    TemplateSpec("modern", "Editorial Crimson", "Editorial & Creative", "#9F1239", "#FFF1F2", "classic-rule", "uppercase-rule", "editorial", "balanced"),
    TemplateSpec("atelier-sidebar", "Atelier Spine", "Editorial & Creative", "#7C2D12", "#FFF7ED", "left-spine", "minimal-space", "editorial", "airy"),
    TemplateSpec("swiss-grid", "Swiss Grid", "Editorial & Creative", "#18181B", "#F4F4F5", "monochrome-bold", "solid-accent", "modern", "balanced"),
    TemplateSpec("monocle-ink", "Monocle Ink", "Editorial & Creative", "#3F3F46", "#FAFAFA", "split-band", "hairline", "editorial", "airy"),
    TemplateSpec("terracotta-press", "Terracotta Press", "Editorial & Creative", "#9A3412", "#FFF7ED", "boxed-top", "pill-label", "editorial", "balanced"),
    TemplateSpec("gallery-minimal", "Gallery Minimal", "Editorial & Creative", "#4338CA", "#EEF2FF", "classic-rule", "minimal-space", "modern", "airy"),
    # Strategy & Consulting
    TemplateSpec("emerald", "Strategy Emerald", "Strategy & Consulting", "#065F46", "#ECFDF5", "classic-rule", "uppercase-rule", "editorial", "balanced"),
    TemplateSpec("mckinsey-crisp", "Firm Crisp", "Strategy & Consulting", "#0C4A6E", "#F0F9FF", "boxed-top", "solid-accent", "modern", "compact"),
    TemplateSpec("bcg-clean", "Advisory Clean", "Strategy & Consulting", "#047857", "#ECFDF5", "split-band", "hairline", "modern", "balanced"),
    TemplateSpec("product-lead", "Product Lead", "Strategy & Consulting", "#6D28D9", "#F5F3FF", "left-spine", "pill-label", "modern", "balanced"),
    TemplateSpec("venture-ink", "Venture Ink", "Strategy & Consulting", "#1E293B", "#F8FAFC", "classic-rule", "solid-accent", "editorial", "balanced"),
    # Compact & High-Density
    TemplateSpec("compact", "Nordic Slate", "Compact & High-Density", "#0F172A", "#F8FAFC", "classic-rule", "hairline", "modern", "compact"),
    TemplateSpec("one-page-dense", "One-Page Dense", "Compact & High-Density", "#374151", "#F9FAFB", "monochrome-bold", "hairline", "modern", "compact"),
    TemplateSpec("federal-structured", "Federal Structured", "Compact & High-Density", "#1E3A8A", "#EFF6FF", "boxed-top", "uppercase-rule", "classic", "compact"),
    TemplateSpec("clinical-clean", "Clinical Clean", "Compact & High-Density", "#0F766E", "#F0FDFA", "classic-rule", "uppercase-rule", "modern", "compact"),
    # Visual Split, Banner & Noir Layouts
    TemplateSpec("teal-sidebar-pro", "Teal Studio Sidebar", "Editorial & Creative", "#0F5C63", "#F0FDFA", "classic-rule", "solid-accent", "modern", "balanced"),
    TemplateSpec("cobalt-sidebar", "Cobalt Split", "Tech & Engineering", "#0369A1", "#F0F9FF", "classic-rule", "uppercase-rule", "modern", "balanced"),
    TemplateSpec("noir-crimson-sidebar", "Noir Crimson Sidebar", "Editorial & Creative", "#9F1239", "#FFF1F2", "left-spine", "solid-accent", "modern", "balanced"),
    TemplateSpec("amber-charcoal-split", "Amber Charcoal Split", "Strategy & Consulting", "#B45309", "#FFFBEB", "left-spine", "solid-accent", "modern", "balanced"),
    TemplateSpec("violet-sidebar", "Violet Modern Sidebar", "Editorial & Creative", "#6D28D9", "#F5F3FF", "classic-rule", "pill-label", "modern", "balanced"),
    TemplateSpec("warm-sand-editorial", "Warm Sand Editorial", "Editorial & Creative", "#7C2D12", "#FAF5EE", "classic-rule", "hairline", "editorial", "balanced"),
    TemplateSpec("azure-banner-split", "Azure Banner Split", "Executive & Finance", "#1D4ED8", "#EFF6FF", "boxed-top", "solid-accent", "modern", "balanced"),
    TemplateSpec("obsidian-emerald-noir", "Obsidian Emerald Noir", "Tech & Engineering", "#10B981", "#064E3B", "monochrome-bold", "solid-accent", "modern", "balanced"),
)

_SPEC_BY_ID: dict[str, TemplateSpec] = {spec.id: spec for spec in TEMPLATE_SPECS}
ALL_TEMPLATE_IDS: tuple[str, ...] = tuple(spec.id for spec in TEMPLATE_SPECS)


def get_template_spec(template_id: str) -> TemplateSpec:
    return _SPEC_BY_ID.get(template_id, _SPEC_BY_ID["executive"])
