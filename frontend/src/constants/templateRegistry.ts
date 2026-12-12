import type { ResumeDensity, ResumeFontStyle, ResumeTemplate } from '../types/resume';

export type TemplateCategory =
  | 'Executive & Finance'
  | 'Tech & Engineering'
  | 'Academic & Research'
  | 'Editorial & Creative'
  | 'Strategy & Consulting'
  | 'Compact & High-Density';

export type HeaderStyle =
  | 'classic-rule'
  | 'left-spine'
  | 'boxed-top'
  | 'split-band'
  | 'centered-serif'
  | 'monochrome-bold';

export type SectionDivider =
  | 'hairline'
  | 'solid-accent'
  | 'pill-label'
  | 'uppercase-rule'
  | 'minimal-space';

export type LayoutMode =
  | 'single-column'
  | 'dark-sidebar'
  | 'left-sidebar'
  | 'banner-two-col'
  | 'dark-noir';

export interface TemplateConfig {
  id: ResumeTemplate;
  name: string;
  category: TemplateCategory;
  accentHex: string;
  secondaryHex: string;
  headerStyle: HeaderStyle;
  sectionDivider: SectionDivider;
  layoutMode?: LayoutMode;
  sidebarHex?: string;
  defaultFont: ResumeFontStyle;
  defaultDensity: ResumeDensity;
  atsSafe: boolean;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Executive & Finance',
  'Tech & Engineering',
  'Academic & Research',
  'Editorial & Creative',
  'Strategy & Consulting',
  'Compact & High-Density',
];

export const QUICK_FAVORITE_IDS: ResumeTemplate[] = [
  'executive',
  'modern',
  'teal-sidebar-pro',
  'azure-banner-split',
  'obsidian-emerald-noir',
  'silicon-minimal',
];

export const TEMPLATE_REGISTRY: readonly TemplateConfig[] = [
  // Executive & Finance (6)
  {
    id: 'executive',
    name: 'Executive Navy',
    category: 'Executive & Finance',
    accentHex: '#1E3A8A',
    secondaryHex: '#EFF6FF',
    headerStyle: 'classic-rule',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'boardroom-charcoal',
    name: 'Boardroom Charcoal',
    category: 'Executive & Finance',
    accentHex: '#27272A',
    secondaryHex: '#F4F4F5',
    headerStyle: 'boxed-top',
    sectionDivider: 'solid-accent',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'wallstreet-serif',
    name: 'Wall Street Serif',
    category: 'Executive & Finance',
    accentHex: '#1E293B',
    secondaryHex: '#F8FAFC',
    headerStyle: 'centered-serif',
    sectionDivider: 'hairline',
    defaultFont: 'classic',
    defaultDensity: 'compact',
    atsSafe: true,
  },
  {
    id: 'managing-partner',
    name: 'Managing Partner',
    category: 'Executive & Finance',
    accentHex: '#312E81',
    secondaryHex: '#EEF2FF',
    headerStyle: 'split-band',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'editorial',
    defaultDensity: 'airy',
    atsSafe: true,
  },
  {
    id: 'capital-gold',
    name: 'Capital Bronze',
    category: 'Executive & Finance',
    accentHex: '#78350F',
    secondaryHex: '#FFFBEB',
    headerStyle: 'classic-rule',
    sectionDivider: 'solid-accent',
    defaultFont: 'classic',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'diplomat-slate',
    name: 'Diplomat Slate',
    category: 'Executive & Finance',
    accentHex: '#334155',
    secondaryHex: '#F1F5F9',
    headerStyle: 'left-spine',
    sectionDivider: 'hairline',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },

  // Tech & Engineering (6)
  {
    id: 'silicon-minimal',
    name: 'Silicon Minimal',
    category: 'Tech & Engineering',
    accentHex: '#0369A1',
    secondaryHex: '#F0F9FF',
    headerStyle: 'classic-rule',
    sectionDivider: 'minimal-space',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'systems-mono',
    name: 'Systems Precision',
    category: 'Tech & Engineering',
    accentHex: '#0F172A',
    secondaryHex: '#F8FAFC',
    headerStyle: 'left-spine',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'modern',
    defaultDensity: 'compact',
    atsSafe: true,
  },
  {
    id: 'staff-architect',
    name: 'Staff Architect',
    category: 'Tech & Engineering',
    accentHex: '#1D4ED8',
    secondaryHex: '#EFF6FF',
    headerStyle: 'split-band',
    sectionDivider: 'solid-accent',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'cloud-cobalt',
    name: 'Cloud Cobalt',
    category: 'Tech & Engineering',
    accentHex: '#1E40AF',
    secondaryHex: '#EFF6FF',
    headerStyle: 'boxed-top',
    sectionDivider: 'pill-label',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'devtools-slate',
    name: 'DevTools Slate',
    category: 'Tech & Engineering',
    accentHex: '#0F766E',
    secondaryHex: '#F0FDFA',
    headerStyle: 'classic-rule',
    sectionDivider: 'hairline',
    defaultFont: 'modern',
    defaultDensity: 'compact',
    atsSafe: true,
  },
  {
    id: 'kernel-clean',
    name: 'Kernel Clean',
    category: 'Tech & Engineering',
    accentHex: '#18181B',
    secondaryHex: '#FAFAFA',
    headerStyle: 'monochrome-bold',
    sectionDivider: 'hairline',
    defaultFont: 'modern',
    defaultDensity: 'compact',
    atsSafe: true,
  },

  // Academic & Research (5)
  {
    id: 'academic-cv',
    name: 'Academic CV',
    category: 'Academic & Research',
    accentHex: '#334155',
    secondaryHex: '#F8FAFC',
    headerStyle: 'centered-serif',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'classic',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'latex-classic',
    name: 'LaTeX Classic',
    category: 'Academic & Research',
    accentHex: '#18181B',
    secondaryHex: '#FAFAFA',
    headerStyle: 'centered-serif',
    sectionDivider: 'solid-accent',
    defaultFont: 'classic',
    defaultDensity: 'compact',
    atsSafe: true,
  },
  {
    id: 'fellowship-serif',
    name: 'Fellowship Serif',
    category: 'Academic & Research',
    accentHex: '#4C1D95',
    secondaryHex: '#F5F3FF',
    headerStyle: 'classic-rule',
    sectionDivider: 'hairline',
    defaultFont: 'classic',
    defaultDensity: 'airy',
    atsSafe: true,
  },
  {
    id: 'oxford-folio',
    name: 'Oxford Folio',
    category: 'Academic & Research',
    accentHex: '#7F1D1D',
    secondaryHex: '#FEF2F2',
    headerStyle: 'centered-serif',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'classic',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'lab-monograph',
    name: 'Lab Monograph',
    category: 'Academic & Research',
    accentHex: '#115E59',
    secondaryHex: '#F0FDFA',
    headerStyle: 'left-spine',
    sectionDivider: 'hairline',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },

  // Editorial & Creative (6)
  {
    id: 'modern',
    name: 'Editorial Crimson',
    category: 'Editorial & Creative',
    accentHex: '#9F1239',
    secondaryHex: '#FFF1F2',
    headerStyle: 'classic-rule',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'atelier-sidebar',
    name: 'Atelier Spine',
    category: 'Editorial & Creative',
    accentHex: '#7C2D12',
    secondaryHex: '#FFF7ED',
    headerStyle: 'left-spine',
    sectionDivider: 'minimal-space',
    defaultFont: 'editorial',
    defaultDensity: 'airy',
    atsSafe: true,
  },
  {
    id: 'swiss-grid',
    name: 'Swiss Grid',
    category: 'Editorial & Creative',
    accentHex: '#18181B',
    secondaryHex: '#F4F4F5',
    headerStyle: 'monochrome-bold',
    sectionDivider: 'solid-accent',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'monocle-ink',
    name: 'Monocle Ink',
    category: 'Editorial & Creative',
    accentHex: '#3F3F46',
    secondaryHex: '#FAFAFA',
    headerStyle: 'split-band',
    sectionDivider: 'hairline',
    defaultFont: 'editorial',
    defaultDensity: 'airy',
    atsSafe: true,
  },
  {
    id: 'terracotta-press',
    name: 'Terracotta Press',
    category: 'Editorial & Creative',
    accentHex: '#9A3412',
    secondaryHex: '#FFF7ED',
    headerStyle: 'boxed-top',
    sectionDivider: 'pill-label',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'gallery-minimal',
    name: 'Gallery Minimal',
    category: 'Editorial & Creative',
    accentHex: '#4338CA',
    secondaryHex: '#EEF2FF',
    headerStyle: 'classic-rule',
    sectionDivider: 'minimal-space',
    defaultFont: 'modern',
    defaultDensity: 'airy',
    atsSafe: true,
  },

  // Strategy & Consulting (5)
  {
    id: 'emerald',
    name: 'Strategy Emerald',
    category: 'Strategy & Consulting',
    accentHex: '#065F46',
    secondaryHex: '#ECFDF5',
    headerStyle: 'classic-rule',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'mckinsey-crisp',
    name: 'Firm Crisp',
    category: 'Strategy & Consulting',
    accentHex: '#0C4A6E',
    secondaryHex: '#F0F9FF',
    headerStyle: 'boxed-top',
    sectionDivider: 'solid-accent',
    defaultFont: 'modern',
    defaultDensity: 'compact',
    atsSafe: true,
  },
  {
    id: 'bcg-clean',
    name: 'Advisory Clean',
    category: 'Strategy & Consulting',
    accentHex: '#047857',
    secondaryHex: '#ECFDF5',
    headerStyle: 'split-band',
    sectionDivider: 'hairline',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'product-lead',
    name: 'Product Lead',
    category: 'Strategy & Consulting',
    accentHex: '#6D28D9',
    secondaryHex: '#F5F3FF',
    headerStyle: 'left-spine',
    sectionDivider: 'pill-label',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'venture-ink',
    name: 'Venture Ink',
    category: 'Strategy & Consulting',
    accentHex: '#1E293B',
    secondaryHex: '#F8FAFC',
    headerStyle: 'classic-rule',
    sectionDivider: 'solid-accent',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },

  // Compact & High-Density (4)
  {
    id: 'compact',
    name: 'Nordic Slate',
    category: 'Compact & High-Density',
    accentHex: '#0F172A',
    secondaryHex: '#F8FAFC',
    headerStyle: 'classic-rule',
    sectionDivider: 'hairline',
    defaultFont: 'modern',
    defaultDensity: 'compact',
    atsSafe: true,
  },
  {
    id: 'one-page-dense',
    name: 'One-Page Dense',
    category: 'Compact & High-Density',
    accentHex: '#374151',
    secondaryHex: '#F9FAFB',
    headerStyle: 'monochrome-bold',
    sectionDivider: 'hairline',
    defaultFont: 'modern',
    defaultDensity: 'compact',
    atsSafe: true,
  },
  {
    id: 'federal-structured',
    name: 'Federal Structured',
    category: 'Compact & High-Density',
    accentHex: '#1E3A8A',
    secondaryHex: '#EFF6FF',
    headerStyle: 'boxed-top',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'classic',
    defaultDensity: 'compact',
    atsSafe: true,
  },
  {
    id: 'clinical-clean',
    name: 'Clinical Clean',
    category: 'Compact & High-Density',
    accentHex: '#0F766E',
    secondaryHex: '#F0FDFA',
    headerStyle: 'classic-rule',
    sectionDivider: 'uppercase-rule',
    defaultFont: 'modern',
    defaultDensity: 'compact',
    atsSafe: true,
  },

  // Visual Split, Banner & Noir Layouts (8)
  {
    id: 'teal-sidebar-pro',
    name: 'Teal Studio Sidebar',
    category: 'Editorial & Creative',
    accentHex: '#0F5C63',
    secondaryHex: '#F0FDFA',
    headerStyle: 'classic-rule',
    sectionDivider: 'solid-accent',
    layoutMode: 'dark-sidebar',
    sidebarHex: '#0F5C63',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'cobalt-sidebar',
    name: 'Cobalt Split',
    category: 'Tech & Engineering',
    accentHex: '#0369A1',
    secondaryHex: '#F0F9FF',
    headerStyle: 'classic-rule',
    sectionDivider: 'uppercase-rule',
    layoutMode: 'dark-sidebar',
    sidebarHex: '#0369A1',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'noir-crimson-sidebar',
    name: 'Noir Crimson Sidebar',
    category: 'Editorial & Creative',
    accentHex: '#9F1239',
    secondaryHex: '#FFF1F2',
    headerStyle: 'left-spine',
    sectionDivider: 'solid-accent',
    layoutMode: 'dark-sidebar',
    sidebarHex: '#18181B',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'amber-charcoal-split',
    name: 'Amber Charcoal Split',
    category: 'Strategy & Consulting',
    accentHex: '#B45309',
    secondaryHex: '#FFFBEB',
    headerStyle: 'left-spine',
    sectionDivider: 'solid-accent',
    layoutMode: 'dark-sidebar',
    sidebarHex: '#1F2937',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'violet-sidebar',
    name: 'Violet Modern Sidebar',
    category: 'Editorial & Creative',
    accentHex: '#6D28D9',
    secondaryHex: '#F5F3FF',
    headerStyle: 'classic-rule',
    sectionDivider: 'pill-label',
    layoutMode: 'dark-sidebar',
    sidebarHex: '#5B21B6',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'warm-sand-editorial',
    name: 'Warm Sand Editorial',
    category: 'Editorial & Creative',
    accentHex: '#7C2D12',
    secondaryHex: '#FAF5EE',
    headerStyle: 'classic-rule',
    sectionDivider: 'hairline',
    layoutMode: 'left-sidebar',
    sidebarHex: '#F3ECE1',
    defaultFont: 'editorial',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'azure-banner-split',
    name: 'Azure Banner Split',
    category: 'Executive & Finance',
    accentHex: '#1D4ED8',
    secondaryHex: '#EFF6FF',
    headerStyle: 'boxed-top',
    sectionDivider: 'solid-accent',
    layoutMode: 'banner-two-col',
    sidebarHex: '#EFF6FF',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: true,
  },
  {
    id: 'obsidian-emerald-noir',
    name: 'Obsidian Emerald Noir',
    category: 'Tech & Engineering',
    accentHex: '#10B981',
    secondaryHex: '#064E3B',
    headerStyle: 'monochrome-bold',
    sectionDivider: 'solid-accent',
    layoutMode: 'dark-noir',
    sidebarHex: '#111827',
    defaultFont: 'modern',
    defaultDensity: 'balanced',
    atsSafe: false,
  },
] as const;

const TEMPLATE_MAP = new Map<ResumeTemplate, TemplateConfig>(
  TEMPLATE_REGISTRY.map((t) => [t.id, t]),
);

const FALLBACK_TEMPLATE: TemplateConfig = TEMPLATE_REGISTRY[0]!;

export function getTemplateConfig(id: ResumeTemplate): TemplateConfig {
  return TEMPLATE_MAP.get(id) ?? FALLBACK_TEMPLATE;
}
