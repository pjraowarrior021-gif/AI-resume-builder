import type { ResumeData, ResumeDensity, ResumeFontStyle, ResumeTemplate } from '../types/resume';

export type TemplateCategory =
  | 'Sidebar & Split'
  | 'Banner & Geometric'
  | 'Dark & Futuristic'
  | 'Executive & Ribbon'
  | 'Tech & Swiss Grid'
  | 'Academic & Editorial';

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
  | 'minimal-space'
  | 'ribbon-bar';

export type LayoutMode =
  | 'single-column'
  | 'ribbon-single'
  | 'dark-sidebar'
  | 'left-sidebar'
  | 'right-sidebar'
  | 'banner-two-col'
  | 'diagonal-split'
  | 'dark-noir'
  | 'swiss-grid';

export type PhotoStyle = 'none' | 'circle' | 'square' | 'rounded-square';
export type SkillStyle = 'list' | 'pills' | 'bars' | 'grid-2' | 'grid-3' | 'dots';
export type TimelineStyle = 'clean' | 'dots';
export type AccentPattern =
  | 'none'
  | 'diagonal-fold'
  | 'dot-matrix'
  | 'corner-brackets'
  | 'double-border'
  | 'blueprint-grid'
  | 'top-wave';

export type SectionKey =
  | 'summary'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'certifications'
  | 'achievements';

export interface TemplatePersona {
  candidateName: string;
  roleTitle: string;
  location: string;
  email: string;
  summary: string;
  company: string;
  dates: string;
  bullets: string[];
  projectName: string;
  projectTech: string[];
  projectBullet: string;
  degree: string;
  school: string;
  year: string;
  skills: string[];
  certification: string;
  review: string;
}

export interface TemplateConfig {
  id: ResumeTemplate;
  name: string;
  category: TemplateCategory;
  accentHex: string;
  secondaryHex: string;
  sidebarHex?: string;
  layoutMode: LayoutMode;
  headerStyle: HeaderStyle;
  sectionDivider: SectionDivider;
  photoStyle: PhotoStyle;
  skillStyle: SkillStyle;
  timelineStyle: TimelineStyle;
  accentPattern: AccentPattern;
  paperTint?: string;
  showKpiStrip?: boolean;
  defaultSectionOrder: SectionKey[];
  sidebarSections?: SectionKey[];
  defaultFont: ResumeFontStyle;
  defaultDensity: ResumeDensity;
  atsSafe: boolean;
  tagline: string;
  persona: TemplatePersona;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Sidebar & Split',
  'Banner & Geometric',
  'Dark & Futuristic',
  'Executive & Ribbon',
  'Tech & Swiss Grid',
  'Academic & Editorial',
];

type RawTemplateInput = [
  id: ResumeTemplate,
  name: string,
  category: TemplateCategory,
  accentHex: string,
  secondaryHex: string,
  sidebarHex: string | undefined,
  layoutMode: LayoutMode,
  headerStyle: HeaderStyle,
  sectionDivider: SectionDivider,
  photoStyle: PhotoStyle,
  skillStyle: SkillStyle,
  timelineStyle: TimelineStyle,
  accentPattern: AccentPattern,
  defaultSectionOrder: SectionKey[],
  sidebarSections: SectionKey[] | undefined,
  defaultFont: ResumeFontStyle,
  defaultDensity: ResumeDensity,
  tagline: string,
  persona: TemplatePersona,
  paperTint?: string,
  showKpiStrip?: boolean,
];

const RAW_TEMPLATES: RawTemplateInput[] = [
  // 1. Sidebar & Split (5)
  [
    'oceanic-atelier', 'Oceanic Atelier', 'Sidebar & Split', '#0F766E', '#F0FDFA', '#134E4A',
    'dark-sidebar', 'classic-rule', 'solid-accent', 'circle', 'bars', 'dots', 'dot-matrix',
    ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements'],
    ['education', 'skills', 'certifications'], 'modern', 'balanced',
    'Deep teal sidebar with circular monogram and skill bars',
    {
      candidateName: 'Maya Lin',
      roleTitle: 'Principal Product Designer',
      location: 'San Francisco, CA',
      email: 'maya.lin@atelier.design',
      summary: 'Design systems leader with 8 years shaping accessible SaaS workflows and component libraries adopted by 40+ product squads.',
      company: 'Harbor Cloud',
      dates: '2022 - Present',
      bullets: ['Unified 180 React UI primitives, cutting design-to-code handoff time by 42%.', 'Led checkout redesign that lifted trial-to-paid conversion by 19%.'],
      projectName: 'Prism Token Studio',
      projectTech: ['Figma', 'TypeScript', 'CSS Variables'],
      projectBullet: 'Automated WCAG AA contrast checks across 12 product themes.',
      degree: 'B.F.A. Interaction Design',
      school: 'California College of the Arts',
      year: '2017',
      skills: ['Design Systems', 'Figma', 'Accessibility', 'Prototyping', 'React', 'User Research'],
      certification: 'IAAP Certified Professional in Accessibility (CPACC)',
      review: '"Maya turns ambiguous workflows into effortless interfaces." - VP Product, Harbor Cloud',
    },
    undefined, true,
  ],
  [
    'crimson-ledger', 'Crimson Ledger', 'Sidebar & Split', '#B91C1C', '#FEF2F2', '#1C1917',
    'dark-sidebar', 'monochrome-bold', 'solid-accent', 'square', 'bars', 'dots', 'corner-brackets',
    ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'achievements'],
    ['education', 'skills', 'certifications'], 'modern', 'balanced',
    'Charcoal sidebar with crimson accents and structured timeline',
    {
      candidateName: 'Julian Vance',
      roleTitle: 'Director of Engineering',
      location: 'New York, NY',
      email: 'julian.vance@ledgerhq.io',
      summary: 'Engineering executive scaling high-throughput payment ledgers, distributed teams of 45+ engineers, and zero-downtime cloud migrations.',
      company: 'Meridian Pay',
      dates: '2021 - Present',
      bullets: ['Scaled settlement pipeline to 18,000 TPS with 99.995% availability.', 'Reduced annual AWS compute spend by $1.4M through Rust service consolidation.'],
      projectName: 'Idempotent Ledger Core',
      projectTech: ['Rust', 'PostgreSQL', 'Kafka'],
      projectBullet: 'Built double-entry reconciliation engine with sub-10ms p99 writes.',
      degree: 'M.S. Computer Science',
      school: 'Columbia University',
      year: '2015',
      skills: ['Rust', 'Distributed Systems', 'PostgreSQL', 'Kafka', 'Engineering Leadership', 'AWS'],
      certification: 'AWS Certified Solutions Architect - Professional',
      review: '"Julian pairs deep systems rigor with calm executive clarity." - CTO, Meridian Pay',
    },
    undefined, true,
  ],
  [
    'indigo-atlas', 'Indigo Atlas', 'Sidebar & Split', '#4338CA', '#EEF2FF', '#1E1B4B',
    'dark-sidebar', 'split-band', 'uppercase-rule', 'rounded-square', 'pills', 'clean', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'achievements'], 'modern', 'balanced',
    'Midnight indigo rail with rounded avatar and pill skill tags',
    {
      candidateName: 'Priya Nair',
      roleTitle: 'Staff Platform Architect',
      location: 'Seattle, WA',
      email: 'priya.nair@atlasinfra.dev',
      summary: 'Cloud platform architect specializing in multi-region Kubernetes control planes, developer platforms, and internal deployment tooling.',
      company: 'Cascade Systems',
      dates: '2020 - Present',
      bullets: ['Built self-service Kubernetes golden paths used by 320 engineers daily.', 'Cut mean time to recovery (MTTR) from 48 minutes to 7 minutes via automated rollbacks.'],
      projectName: 'Atlas Control Plane',
      projectTech: ['Go', 'Kubernetes', 'Terraform'],
      projectBullet: 'Automated multi-cluster failover across 3 AWS regions.',
      degree: 'B.S. Computer Engineering',
      school: 'University of Washington',
      year: '2016',
      skills: ['Kubernetes', 'Go', 'Terraform', 'AWS', 'OpenTelemetry', 'CI/CD'],
      certification: 'Certified Kubernetes Security Specialist (CKS)',
      review: '"Priya built the reliability backbone our entire org depends on." - SVP Infra, Cascade',
    },
  ],
  [
    'sandstone-folio', 'Sandstone Folio', 'Sidebar & Split', '#9A3412', '#FEF3C7', '#F5EFE6',
    'left-sidebar', 'classic-rule', 'hairline', 'square', 'list', 'clean', 'double-border',
    ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements'],
    ['education', 'skills', 'certifications'], 'editorial', 'airy',
    'Warm sandstone editorial sidebar with classic serif typography',
    {
      candidateName: 'Claire Moreau',
      roleTitle: 'Creative Strategy Lead',
      location: 'Chicago, IL',
      email: 'claire.moreau@sandstone.co',
      summary: 'Brand strategist and editorial director translating complex B2B products into high-converting narratives, launches, and customer stories.',
      company: 'Atelier North',
      dates: '2021 - Present',
      bullets: ['Directed 6 enterprise product launches generating $24M in qualified pipeline.', 'Grew organic editorial readership from 35k to 210k monthly subscribers.'],
      projectName: 'Founders Fieldbook',
      projectTech: ['Editorial Strategy', 'Analytics', 'Web Publishing'],
      projectBullet: 'Authored 40-page industry benchmark cited by 120+ SaaS leaders.',
      degree: 'M.A. Integrated Marketing',
      school: 'Northwestern University',
      year: '2018',
      skills: ['Brand Strategy', 'Product Positioning', 'Editorial Direction', 'Lifecycle Copy', 'SEO', 'Analytics'],
      certification: 'Reforge Product Marketing & Positioning Fellow',
      review: '"Claire gave our category a voice competitors could not copy." - CEO, Atelier North',
    },
    '#FFFDF9',
  ],
  [
    'nordic-right', 'Nordic Right Rail', 'Sidebar & Split', '#0F172A', '#F1F5F9', '#E2E8F0',
    'right-sidebar', 'left-spine', 'uppercase-rule', 'none', 'pills', 'dots', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'certifications', 'achievements'], 'modern', 'balanced',
    'Crisp Scandinavian right-hand sidebar for senior technical leaders',
    {
      candidateName: 'Henrik Lindqvist',
      roleTitle: 'VP of Cloud Infrastructure',
      location: 'Boston, MA',
      email: 'henrik@nordiccloud.io',
      summary: 'Infrastructure executive overseeing global edge networks, FinOps governance, and SOC2/ISO27001 compliance across hybrid cloud estates.',
      company: 'Vanguard Compute',
      dates: '2019 - Present',
      bullets: ['Directed 60-person SRE & platform org supporting 4B daily API requests.', 'Achieved FedRAMP & SOC2 Type II readiness 4 months ahead of schedule.'],
      projectName: 'EdgeMesh Router',
      projectTech: ['Rust', 'Envoy', 'BGP'],
      projectBullet: 'Lowered transatlantic p95 routing latency by 31ms.',
      degree: 'M.Sc. Distributed Computing',
      school: 'KTH Royal Institute',
      year: '2013',
      skills: ['Cloud Architecture', 'FinOps', 'SRE', 'Rust', 'Compliance', 'Executive Leadership'],
      certification: 'CISSP & AWS Certified Security - Specialty',
      review: '"Henrik runs the tightest infrastructure org I have worked with." - Board Advisor',
    },
  ],

  // 2. Banner & Geometric (5)
  [
    'cobalt-wave', 'Cobalt Wave Banner', 'Banner & Geometric', '#1D4ED8', '#EFF6FF', '#1E40AF',
    'banner-two-col', 'boxed-top', 'solid-accent', 'circle', 'pills', 'clean', 'top-wave',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'certifications'], 'modern', 'balanced',
    'Full-width cobalt header banner with wave texture and two-column body',
    {
      candidateName: 'Daniel Okafor',
      roleTitle: 'Senior Mobile Engineer',
      location: 'Austin, TX',
      email: 'daniel.okafor@wavelabs.dev',
      summary: 'Cross-platform mobile engineer crafting 60fps iOS and Android experiences with offline-first sync and biometric security.',
      company: 'Pulse Health',
      dates: '2021 - Present',
      bullets: ['Rebuilt React Native & Swift bridge, cutting cold app startup from 2.8s to 0.9s.', 'Maintained 99.94% crash-free sessions across 1.8M monthly active users.'],
      projectName: 'OfflineCare Sync',
      projectTech: ['Swift', 'Kotlin', 'SQLite'],
      projectBullet: 'Implemented conflict-free background sync for rural clinic tablets.',
      degree: 'B.S. Software Engineering',
      school: 'University of Texas at Austin',
      year: '2019',
      skills: ['React Native', 'Swift', 'Kotlin', 'TypeScript', 'SQLite', 'GraphQL'],
      certification: 'Google Associate Android Developer',
      review: '"Daniel raised our App Store rating from 4.1 to 4.9 stars." - Head of Mobile',
    },
    undefined, true,
  ],
  [
    'emerald-crest', 'Emerald Crest', 'Banner & Geometric', '#047857', '#ECFDF5', '#065F46',
    'banner-two-col', 'split-band', 'solid-accent', 'rounded-square', 'bars', 'dots', 'dot-matrix',
    ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements'],
    ['education', 'skills', 'achievements'], 'modern', 'balanced',
    'Deep emerald geometric banner with progress skill bars and timeline dots',
    {
      candidateName: 'Sofia Morales',
      roleTitle: 'Head of Growth Analytics',
      location: 'Miami, FL',
      email: 'sofia.morales@crestdata.co',
      summary: 'Analytics leader connecting product telemetry, experimentation, and revenue attribution to accelerate self-serve B2B growth.',
      company: 'Verde Commerce',
      dates: '2020 - Present',
      bullets: ['Designed 140+ A/B experiments driving +$6.2M incremental ARR.', 'Built dbt + Snowflake semantic layer eliminating 18 hours/week of manual reporting.'],
      projectName: 'Attribution Engine',
      projectTech: ['Python', 'dbt', 'Snowflake'],
      projectBullet: 'Delivered multi-touch Markov attribution in real time.',
      degree: 'M.S. Data Science',
      school: 'Georgia Tech',
      year: '2018',
      skills: ['SQL', 'Python', 'dbt', 'Snowflake', 'Experimentation', 'Looker'],
      certification: 'dbt Analytics Engineering Certification',
      review: '"Sofia turned our raw telemetry into our sharpest growth lever." - CRO, Verde',
    },
    undefined, true,
  ],
  [
    'ochre-diagonal', 'Ochre Diagonal Split', 'Banner & Geometric', '#B45309', '#FFFBEB', '#292524',
    'diagonal-split', 'left-spine', 'solid-accent', 'circle', 'bars', 'dots', 'diagonal-fold',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'achievements'], 'modern', 'balanced',
    'Diagonal architectural corner fold with warm amber and obsidian contrast',
    {
      candidateName: 'Marcus Thorne',
      roleTitle: 'Industrial Systems Designer',
      location: 'Portland, OR',
      email: 'marcus.thorne@ochrestudio.com',
      summary: 'Hardware-software systems designer bridging embedded UX, CAD prototyping, and high-precision manufacturing workflows.',
      company: 'Kestrel Robotics',
      dates: '2020 - Present',
      bullets: ['Designed operator console UI reducing warehouse robot intervention by 37%.', 'Led enclosure DFM review saving $42 per unit across 15,000 shipped units.'],
      projectName: 'Haptic Field Controller',
      projectTech: ['Embedded C++', 'Qt', 'SolidWorks'],
      projectBullet: 'Shipped IP67-rated handheld controller with 18-hour battery life.',
      degree: 'B.S. Industrial Design',
      school: 'Rhode Island School of Design',
      year: '2017',
      skills: ['Systems Design', 'Embedded UX', 'CAD', 'Human Factors', 'C++', 'Prototyping'],
      certification: 'Certified Human Factors Professional (CHFP)',
      review: '"Marcus bridges industrial craft and software ergonomics effortlessly." - VP Hardware',
    },
  ],
  [
    'plum-horizon', 'Plum Horizon', 'Banner & Geometric', '#7E22CE', '#FAF5FF', '#581C87',
    'banner-two-col', 'boxed-top', 'pill-label', 'square', 'list', 'clean', 'corner-brackets',
    ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements'],
    ['education', 'skills', 'certifications'], 'modern', 'balanced',
    'Royal plum top banner with square portrait frame and crisp two-column grid',
    {
      candidateName: 'Aisha Patel',
      roleTitle: 'Director of Product Marketing',
      location: 'Los Angeles, CA',
      email: 'aisha.patel@plumgrowth.io',
      summary: 'Product marketing director specializing in developer tools, enterprise pricing, and sales enablement across North America.',
      company: 'SignalFlow AI',
      dates: '2021 - Present',
      bullets: ['Repositioned enterprise tier, lifting average contract value (ACV) from $18k to $46k.', 'Built competitive battlecards that improved enterprise win rate by 14 points.'],
      projectName: 'Developer Launch Playbook',
      projectTech: ['Product Positioning', 'Pricing', 'GTM'],
      projectBullet: 'Drove 12,000+ waitlist signups in 14 days with zero paid ad spend.',
      degree: 'M.B.A. Marketing & Strategy',
      school: 'UCLA Anderson',
      year: '2019',
      skills: ['Product Marketing', 'Enterprise GTM', 'Pricing Strategy', 'Sales Enablement', 'Messaging', 'SQL'],
      certification: 'Pragmatic Institute Certified Product Marketer',
      review: '"Aisha knows how to turn technical depth into buyer urgency." - VP Sales',
    },
  ],
  [
    'terracotta-angle', 'Terracotta Angle', 'Banner & Geometric', '#C2410C', '#FFF7ED', '#18181B',
    'diagonal-split', 'split-band', 'uppercase-rule', 'rounded-square', 'pills', 'clean', 'diagonal-fold',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'certifications'], 'modern', 'balanced',
    'Architectural terracotta diagonal split with dark slate contrast',
    {
      candidateName: 'Lucas Bennett',
      roleTitle: 'Principal Solutions Architect',
      location: 'Denver, CO',
      email: 'lucas.bennett@terracloud.io',
      summary: 'Customer-facing solutions architect designing hybrid data lakes, zero-trust APIs, and enterprise migrations for Fortune 500 accounts.',
      company: 'Summit Data Cloud',
      dates: '2020 - Present',
      bullets: ['Closed $9.8M in technical-win enterprise deals over 6 consecutive quarters.', 'Authored reference architectures reducing customer onboarding from 8 weeks to 11 days.'],
      projectName: 'Zero-Trust Data Mesh',
      projectTech: ['Apache Iceberg', 'Snowflake', 'Terraform'],
      projectBullet: 'Delivered compliant cross-cloud analytics blueprint for 4 global banks.',
      degree: 'B.S. Information Systems',
      school: 'University of Colorado Boulder',
      year: '2016',
      skills: ['Solutions Architecture', 'Snowflake', 'Apache Iceberg', 'Terraform', 'Pre-Sales', 'Python'],
      certification: 'SnowPro Core & AWS Solutions Architect',
      review: '"Customers trust Lucas within the first 10 minutes of any workshop." - VP Field Eng',
    },
  ],

  // 3. Dark & Futuristic (5)
  [
    'obsidian-neon', 'Obsidian Neon', 'Dark & Futuristic', '#10B981', '#064E3B', '#090D0B',
    'dark-noir', 'monochrome-bold', 'solid-accent', 'circle', 'bars', 'dots', 'blueprint-grid',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    undefined, 'modern', 'balanced',
    'Full dark-mode canvas with emerald neon accents and blueprint grid',
    {
      candidateName: 'Nadia Volkov',
      roleTitle: 'Staff Security Engineer',
      location: 'San Jose, CA',
      email: 'nadia.volkov@obsidiansec.dev',
      summary: 'Application and cloud security engineer focused on automated threat modeling, zero-trust identity, and supply-chain hardening.',
      company: 'Sentinel Mesh',
      dates: '2021 - Present',
      bullets: ['Eliminated 100% of critical SBOM vulnerabilities across 90 production microservices.', 'Built eBPF runtime anomaly detector catching lateral movement in under 200ms.'],
      projectName: 'ZeroTrust Token Broker',
      projectTech: ['Go', 'eBPF', 'SPIFFE/SPIRE'],
      projectBullet: 'Replaced static API keys with short-lived cryptographic workload identities.',
      degree: 'M.S. Cybersecurity',
      school: 'Carnegie Mellon University',
      year: '2018',
      skills: ['AppSec', 'eBPF', 'Go', 'Kubernetes Security', 'Threat Modeling', 'Cryptography'],
      certification: 'Offensive Security Certified Professional (OSCP)',
      review: '"Nadia finds and fixes systemic risks before attackers know they exist." - CISO',
    },
    '#090D0B', true,
  ],
  [
    'midnight-cyan', 'Midnight Cyan', 'Dark & Futuristic', '#06B6D4', '#083344', '#0A0F1A',
    'dark-noir', 'left-spine', 'pill-label', 'rounded-square', 'pills', 'clean', 'dot-matrix',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    undefined, 'modern', 'balanced',
    'Deep midnight canvas with electric cyan pills and dark-mode contrast',
    {
      candidateName: 'Kenji Takahashi',
      roleTitle: 'Distributed Systems Lead',
      location: 'Tokyo / Remote',
      email: 'kenji@midnightlabs.jp',
      summary: 'Consensus and storage systems engineer building Raft-backed metadata stores, stream processors, and low-latency RPC layers.',
      company: 'Kurogane DB',
      dates: '2020 - Present',
      bullets: ['Designed Raft log compaction reducing tail read latency by 58% under heavy write load.', 'Led Jepsen fault-injection suite verifying linearizability across 12 failure modes.'],
      projectName: 'TokioRaftKV',
      projectTech: ['Rust', 'Tokio', 'gRPC'],
      projectBullet: 'Open-source embedded Raft key-value store with 4.2k GitHub stars.',
      degree: 'M.Eng. Computer Science',
      school: 'University of Tokyo',
      year: '2017',
      skills: ['Rust', 'Raft Consensus', 'C++', 'gRPC', 'Jepsen', 'Storage Engines'],
      certification: 'Linux Foundation Certified System Administrator',
      review: '"Kenji writes rock-solid concurrent Rust under the hardest workloads." - Principal Eng',
    },
    '#0A0F1A', true,
  ],
  [
    'velvet-rose', 'Velvet Rose Noir', 'Dark & Futuristic', '#F43F5E', '#4C0519', '#140B10',
    'dark-noir', 'centered-serif', 'solid-accent', 'circle', 'bars', 'dots', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    undefined, 'modern', 'balanced',
    'Centered spotlight noir canvas with rose-crimson bars and timeline dots',
    {
      candidateName: 'Elena Rostova',
      roleTitle: 'Senior AI Research Scientist',
      location: 'Cambridge, MA',
      email: 'elena.rostova@velvetai.org',
      summary: 'Applied ML scientist advancing retrieval-augmented generation, quantized inference, and multimodal evaluation benchmarks.',
      company: 'Northlight Research',
      dates: '2021 - Present',
      bullets: ['Cut LLM inference cost by 64% using INT4 quantization without accuracy regression.', 'Published 4 peer-reviewed papers on grounded citation verification (1,100+ citations).'],
      projectName: 'EvalForge Suite',
      projectTech: ['PyTorch', 'CUDA', 'vLLM'],
      projectBullet: 'Benchmark harness evaluating hallucination rates across 18 open-weight models.',
      degree: 'Ph.D. Machine Learning',
      school: 'MIT',
      year: '2021',
      skills: ['PyTorch', 'CUDA', 'LLM Inference', 'RAG', 'Evaluation', 'Python'],
      certification: 'NeurIPS Outstanding Reviewer Award (2024)',
      review: '"Elena bridges frontier ML research and production latency budgets." - VP AI',
    },
    '#140B10',
  ],
  [
    'graphite-amber', 'Graphite Amber', 'Dark & Futuristic', '#F59E0B', '#451A03', '#111115',
    'dark-noir', 'monochrome-bold', 'uppercase-rule', 'square', 'grid-2', 'clean', 'corner-brackets',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    undefined, 'modern', 'compact',
    'High-contrast obsidian & amber grid for reliability and SRE leaders',
    {
      candidateName: 'Devon Brooks',
      roleTitle: 'Principal Site Reliability Engineer',
      location: 'Atlanta, GA',
      email: 'devon.brooks@graphiteops.io',
      summary: 'Reliability engineer automating multi-region chaos testing, SLO alerting, and high-volume observability pipelines.',
      company: 'Apex Telemetry',
      dates: '2020 - Present',
      bullets: ['Maintained 99.99% uptime across 250k req/sec edge ingestion fleet.', 'Cut false-positive PagerDuty pages by 78% via SLO burn-rate alerting.'],
      projectName: 'ChaosPulse',
      projectTech: ['Go', 'Prometheus', 'Terraform'],
      projectBullet: 'Automated weekly game-day fault injection across staging & prod.',
      degree: 'B.S. Computer Science',
      school: 'Georgia Institute of Technology',
      year: '2016',
      skills: ['SRE', 'Observability', 'Go', 'Kubernetes', 'Prometheus', 'Incident Command'],
      certification: 'Google Cloud Professional Cloud DevOps Engineer',
      review: '"Devon is the calmest incident commander in the room." - Director of Ops',
    },
    '#111115',
  ],
  [
    'abyssal-violet', 'Abyssal Violet', 'Dark & Futuristic', '#A855F7', '#3B0764', '#0D0A14',
    'dark-noir', 'left-spine', 'solid-accent', 'none', 'pills', 'dots', 'blueprint-grid',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    undefined, 'modern', 'balanced',
    'Sleek violet dark canvas with zero-photo ATS-first typography',
    {
      candidateName: 'Zara Al-Mansoor',
      roleTitle: 'Protocol & Cryptography Engineer',
      location: 'Toronto, ON',
      email: 'zara@abyssalchain.dev',
      summary: 'Protocol engineer designing zero-knowledge proof circuits, threshold signatures, and formally verified smart-contract runtimes.',
      company: 'Veritas Protocol',
      dates: '2021 - Present',
      bullets: ['Reduced ZK prover memory footprint by 47% in Rust + Halo2.', 'Led 3 external security audits with zero high-severity findings at mainnet launch.'],
      projectName: 'ZK-Identity Verifier',
      projectTech: ['Rust', 'Halo2', 'WebAssembly'],
      projectBullet: 'Browser-side proof verification completing in under 120ms.',
      degree: 'M.Math. Combinatorics & Optimization',
      school: 'University of Waterloo',
      year: '2019',
      skills: ['Rust', 'Zero-Knowledge Proofs', 'Cryptography', 'WebAssembly', 'Formal Verification', 'Go'],
      certification: 'Trail of Bits Security Auditing Workshop Fellow',
      review: '"Zara turns dense cryptographic specs into audited production code." - Co-Founder',
    },
    '#0D0A14',
  ],

  // 4. Executive & Ribbon (5)
  [
    'meridian-exec', 'Meridian Executive', 'Executive & Ribbon', '#1E3A8A', '#DBEAFE', undefined,
    'single-column', 'classic-rule', 'uppercase-rule', 'none', 'list', 'clean', 'none',
    ['summary', 'experience', 'projects', 'education', 'skills', 'certifications', 'achievements'],
    undefined, 'editorial', 'balanced',
    'Authoritative navy serif executive resume built for C-suite and VP roles',
    {
      candidateName: 'Arthur Pendelton',
      roleTitle: 'Chief Operating Officer',
      location: 'Boston, MA',
      email: 'arthur.pendelton@meridian.exec',
      summary: 'Operations executive scaling enterprise SaaS businesses from $30M to $180M ARR with disciplined unit economics and global P&L ownership.',
      company: 'Beacon Enterprise',
      dates: '2019 - Present',
      bullets: ['Expanded gross margin from 71% to 82% while scaling headcount from 140 to 460.', 'Orchestrated 2 strategic acquisitions adding $34M in recurring enterprise revenue.'],
      projectName: 'Global RevOps Transformation',
      projectTech: ['P&L Strategy', 'M&A Integration', 'Board Reporting'],
      projectBullet: 'Unified CRM and billing telemetry across 4 international subsidiaries.',
      degree: 'M.B.A. General Management',
      school: 'Harvard Business School',
      year: '2012',
      skills: ['P&L Leadership', 'Enterprise Scaling', 'M&A Integration', 'Board Governance', 'RevOps', 'Pricing'],
      certification: 'NACD Directorship Certified',
      review: '"Arthur delivers predictable operational excellence quarter after quarter." - Board Chair',
    },
    undefined, true,
  ],
  [
    'bordeaux-counsel', 'Bordeaux Counsel', 'Executive & Ribbon', '#881337', '#FFF1F2', undefined,
    'ribbon-single', 'left-spine', 'ribbon-bar', 'none', 'list', 'clean', 'double-border',
    ['summary', 'experience', 'education', 'certifications', 'skills', 'projects', 'achievements'],
    undefined, 'editorial', 'balanced',
    'Burgundy top ribbon with double border for legal and corporate counsel',
    {
      candidateName: 'Camille Laurent',
      roleTitle: 'General Counsel & VP Legal',
      location: 'Washington, DC',
      email: 'camille.laurent@bordeauxlegal.com',
      summary: 'Technology general counsel advising boards on commercial SaaS contracts, GDPR/AI governance, IP strategy, and late-stage financings.',
      company: 'CivicTech Global',
      dates: '2020 - Present',
      bullets: ['Closed $140M Series D and negotiated 300+ enterprise MSAs with 35% faster turnaround.', 'Built global privacy & AI compliance framework across US, UK, and EU markets.'],
      projectName: 'Automated MSA Playbook',
      projectTech: ['ContractOps', 'GDPR', 'Enterprise Risk'],
      projectBullet: 'Standardized redline fallbacks, cutting legal review bottlenecks by half.',
      degree: 'J.D. Law',
      school: 'Georgetown University Law Center',
      year: '2014',
      skills: ['Commercial Contracts', 'Corporate Governance', 'Privacy & AI Law', 'M&A', 'IP Strategy', 'Board Advisory'],
      certification: 'Admitted to DC & NY State Bars · CIPP/US & CIPP/E',
      review: '"Camille protects the company while accelerating enterprise deals." - CEO, CivicTech',
    },
  ],
  [
    'charcoal-board', 'Charcoal Boardroom', 'Executive & Ribbon', '#334155', '#F1F5F9', undefined,
    'ribbon-single', 'split-band', 'solid-accent', 'none', 'grid-2', 'clean', 'none',
    ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'achievements'],
    undefined, 'modern', 'balanced',
    'Slate-charcoal ribbon header with crisp two-column competency grid',
    {
      candidateName: 'Victor Sterling',
      roleTitle: 'Managing Director, M&A Advisory',
      location: 'New York, NY',
      email: 'victor.sterling@boardroomcap.com',
      summary: 'Investment banking managing director advising software and fintech founders on sell-side M&A, growth equity, and capital structure.',
      company: 'Sterling Partners',
      dates: '2018 - Present',
      bullets: ['Advised on 22 completed technology transactions totaling $4.1B in enterprise value.', 'Built recurring-revenue valuation framework adopted across 14 sector coverage teams.'],
      projectName: 'SaaS Valuation Index',
      projectTech: ['DCF Modeling', 'LBO', 'Capital Markets'],
      projectBullet: 'Quarterly M&A multiple tracker read by 3,500+ institutional investors.',
      degree: 'B.S. Economics (Finance)',
      school: 'Wharton School, UPenn',
      year: '2011',
      skills: ['M&A Execution', 'Financial Modeling', 'Capital Raising', 'Due Diligence', 'Valuation', 'Negotiation'],
      certification: 'CFA Charterholder · FINRA Series 79 & 63',
      review: '"Victor ran a flawless competitive process that maximized our exit." - Founder',
    },
  ],
  [
    'sovereign-gold', 'Sovereign Gold', 'Executive & Ribbon', '#92400E', '#FEF3C7', undefined,
    'ribbon-single', 'centered-serif', 'hairline', 'none', 'pills', 'clean', 'corner-brackets',
    ['summary', 'experience', 'achievements', 'education', 'skills', 'certifications', 'projects'],
    undefined, 'classic', 'balanced',
    'Warm bronze-gold serif ribbon with corner brackets for strategy leaders',
    {
      candidateName: 'Farah Siddiqui',
      roleTitle: 'VP of Corporate Strategy',
      location: 'San Francisco, CA',
      email: 'farah.siddiqui@sovereign.co',
      summary: 'Corporate strategy executive leading market expansion, strategic partnerships, and long-range annual operating plans for public tech firms.',
      company: 'Horizon Cloud Corp',
      dates: '2020 - Present',
      bullets: ['Launched APAC commercial expansion reaching $28M ARR within 18 months.', 'Restructured partner ecosystem driving 24% of net-new enterprise bookings.'],
      projectName: '3-Year AI Monetization Plan',
      projectTech: ['Market Sizing', 'Pricing', 'Executive Strategy'],
      projectBullet: 'Board-approved usage + seat hybrid pricing rollout across 40k accounts.',
      degree: 'M.B.A. Strategy',
      school: 'Stanford Graduate School of Business',
      year: '2016',
      skills: ['Corporate Strategy', 'International Expansion', 'Partnerships', 'Pricing', 'FP&A', 'SQL'],
      certification: 'Former Engagement Manager, McKinsey & Company',
      review: '"Farah combines strategic rigor with hands-on execution." - Chief Strategy Officer',
    },
    '#FFFDF8',
  ],
  [
    'alpine-slate', 'Alpine Strategy', 'Executive & Ribbon', '#0F766E', '#CCFBF1', undefined,
    'single-column', 'left-spine', 'uppercase-rule', 'none', 'list', 'clean', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    undefined, 'modern', 'balanced',
    'Clean deep-teal executive spine for operations and supply chain VPs',
    {
      candidateName: 'Thomas Weber',
      roleTitle: 'VP of Global Supply Chain',
      location: 'Minneapolis, MN',
      email: 'thomas.weber@alpinelogistics.com',
      summary: 'Supply chain executive optimizing multi-continent manufacturing, inventory resilience, and automated fulfillment networks.',
      company: 'NorthStar Medical Devices',
      dates: '2019 - Present',
      bullets: ['Reduced global inventory carrying costs by $11.5M while lifting on-time delivery to 98.7%.', 'Qualified 14 dual-source suppliers across Europe and Asia, cutting lead-time risk by 40%.'],
      projectName: 'Demand Sensing Control Tower',
      projectTech: ['SAP IBP', 'Python', 'Tableau'],
      projectBullet: 'Improved 90-day SKU forecast accuracy from 74% to 91%.',
      degree: 'M.S. Supply Chain Management',
      school: 'MIT Center for Transportation & Logistics',
      year: '2014',
      skills: ['S&OP', 'Procurement', 'Inventory Optimization', 'SAP IBP', 'Lean Six Sigma', 'Python'],
      certification: 'APICS CPIM & Lean Six Sigma Black Belt',
      review: '"Thomas kept our hospitals supplied through every global disruption." - COO',
    },
  ],

  // 5. Tech & Swiss Grid (5)
  [
    'swiss-bauhaus', 'Swiss Bauhaus Grid', 'Tech & Swiss Grid', '#111827', '#F3F4F6', '#F9FAFB',
    'swiss-grid', 'monochrome-bold', 'uppercase-rule', 'none', 'grid-3', 'clean', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'certifications'], 'modern', 'compact',
    'Asymmetric Bauhaus 2-column Swiss grid with monochrome precision',
    {
      candidateName: 'Lukas Meyer',
      roleTitle: 'Principal Frontend Architect',
      location: 'Zurich / Remote',
      email: 'lukas.meyer@bauhaus.dev',
      summary: 'Frontend architect specializing in React 19, micro-frontend performance budgets, WebAssembly tooling, and strict TypeScript ecosystems.',
      company: 'Helvetia Web',
      dates: '2021 - Present',
      bullets: ['Reduced core bundle size by 54% and improved LCP from 3.1s to 1.1s across 12M monthly visits.', 'Authored monorepo build pipeline cutting CI test times from 22m to 4m.'],
      projectName: 'GridCanvas Engine',
      projectTech: ['TypeScript', 'WebAssembly', 'Vite'],
      projectBullet: '60fps browser-local layout engine with zero server round-trips.',
      degree: 'B.Sc. Computer Science',
      school: 'ETH Zurich',
      year: '2017',
      skills: ['TypeScript', 'React', 'Next.js', 'WebAssembly', 'Vite', 'Web Performance'],
      certification: 'Google Web Vitals & Accessibility Specialist',
      review: '"Lukas treats every millisecond of main-thread time as sacred." - Staff Eng',
    },
  ],
  [
    'blueprint-cad', 'Blueprint CAD', 'Tech & Swiss Grid', '#1D4ED8', '#EFF6FF', '#F8FAFC',
    'swiss-grid', 'boxed-top', 'solid-accent', 'none', 'grid-2', 'dots', 'blueprint-grid',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'certifications'], 'modern', 'balanced',
    'Engineering blueprint grid with cobalt rules and timeline nodes',
    {
      candidateName: 'Hannah Kim',
      roleTitle: 'Robotics Firmware Lead',
      location: 'Pittsburgh, PA',
      email: 'hannah.kim@blueprintbot.io',
      summary: 'Embedded systems and firmware lead building deterministic RTOS motor controllers, CAN-bus telemetry, and OTA update pipelines.',
      company: 'SteelCity Autonomy',
      dates: '2020 - Present',
      bullets: ['Engineered 1kHz closed-loop motor firmware on ARM Cortex-M7 with zero missed deadlines.', 'Built cryptographically signed A/B OTA updater across 4,500 deployed field units.'],
      projectName: 'RTOS Telemetry Bus',
      projectTech: ['C', 'Rust', 'FreeRTOS'],
      projectBullet: 'Zero-allocation ring buffer streaming sensor frames over CAN-FD.',
      degree: 'M.S. Robotics',
      school: 'Carnegie Mellon University',
      year: '2018',
      skills: ['Embedded C', 'Rust', 'FreeRTOS', 'ARM Cortex-M', 'CAN-FD', 'Hardware Bring-up'],
      certification: 'MISRA-C Compliance Lead',
      review: '"Hannah brings aerospace-grade discipline to robotics firmware." - VP Robotics',
    },
  ],
  [
    'kernel-terminal', 'Kernel Terminal', 'Tech & Swiss Grid', '#0F172A', '#F8FAFC', '#F1F5F9',
    'swiss-grid', 'monochrome-bold', 'hairline', 'none', 'list', 'clean', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'certifications'], 'modern', 'compact',
    'High-density systems engineering grid for kernel and backend specialists',
    {
      candidateName: 'Owen Gallagher',
      roleTitle: 'Linux Kernel & Storage Engineer',
      location: 'Raleigh, NC',
      email: 'owen@kernelcraft.org',
      summary: 'Systems programmer with 9 years in Linux kernel subsystems, io_uring async I/O, eBPF networking, and NVMe storage performance.',
      company: 'RedOak Systems',
      dates: '2019 - Present',
      bullets: ['Upstreamed 28 Linux kernel patches improving NVMe-oF queue throughput by 22%.', 'Diagnosed and fixed NUMA lock contention saving 18% CPU on 128-core storage nodes.'],
      projectName: 'UringProxy',
      projectTech: ['C', 'Linux io_uring', 'eBPF'],
      projectBullet: 'Zero-copy TCP packet forwarder saturating 100GbE NICs.',
      degree: 'B.S. Computer Engineering',
      school: 'NC State University',
      year: '2015',
      skills: ['C', 'Linux Kernel', 'io_uring', 'eBPF', 'NVMe', 'Performance Profiling'],
      certification: 'Linux Foundation Kernel Maintainer Contributor',
      review: '"Owen reads perf flamegraphs faster than most read prose." - Principal Architect',
    },
  ],
  [
    'vector-indigo', 'Vector Indigo Grid', 'Tech & Swiss Grid', '#4F46E5', '#EEF2FF', '#F8FAFC',
    'swiss-grid', 'left-spine', 'pill-label', 'square', 'pills', 'dots', 'dot-matrix',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'certifications'], 'modern', 'balanced',
    'Indigo Swiss grid with square avatar, pill tags, and timeline dots',
    {
      candidateName: 'Mei-Ling Chen',
      roleTitle: 'ML Infrastructure Engineer',
      location: 'Mountain View, CA',
      email: 'meiling.chen@vectorscale.ai',
      summary: 'ML platform engineer scaling distributed GPU training clusters, feature stores, and low-latency Triton inference pipelines.',
      company: 'TensorGrid',
      dates: '2021 - Present',
      bullets: ['Orchestrated 512-GPU Ray & PyTorch FSDP clusters boosting GPU utilization from 52% to 86%.', 'Built Redis + Parquet feature store serving 90k feature lookups/sec at 4ms p99.'],
      projectName: 'AutoShard Trainer',
      projectTech: ['Python', 'PyTorch', 'Ray'],
      projectBullet: 'Automated checkpoint recovery saving $180k/year in wasted GPU hours.',
      degree: 'M.S. Computer Science',
      school: 'UC Berkeley',
      year: '2020',
      skills: ['Python', 'PyTorch', 'Ray', 'Kubernetes', 'CUDA', 'Triton'],
      certification: 'NVIDIA Deep Learning Institute Certified Instructor',
      review: '"Mei-Ling turned our training bottlenecks into our fastest iteration loop." - Head of ML',
    },
  ],
  [
    'cobalt-matrix', 'Cobalt Matrix', 'Tech & Swiss Grid', '#0284C7', '#E0F2FE', '#F8FAFC',
    'swiss-grid', 'classic-rule', 'uppercase-rule', 'none', 'grid-3', 'clean', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    ['skills', 'education', 'certifications'], 'modern', 'compact',
    'Three-column skill matrix with crisp sky-blue headers for DevOps engineers',
    {
      candidateName: 'Rafael Silva',
      roleTitle: 'Cloud DevOps Architect',
      location: 'Dallas, TX',
      email: 'rafael.silva@cobaltops.net',
      summary: 'DevOps architect automating multi-cloud IaC, GitOps delivery pipelines, and immutable container security across regulated workloads.',
      company: 'LoneStar FinTech',
      dates: '2020 - Present',
      bullets: ['Migrated 65 legacy services to ArgoCD GitOps, increasing deploy frequency from weekly to 40x/day.', 'Cut container image vulnerabilities by 94% using distroless builds and automated signing.'],
      projectName: 'GitOps Guardrails',
      projectTech: ['ArgoCD', 'Terraform', 'OPA'],
      projectBullet: 'Policy-as-code admission controller blocking misconfigured IAM roles.',
      degree: 'B.S. Computer Science',
      school: 'University of Texas at Dallas',
      year: '2017',
      skills: ['Terraform', 'ArgoCD', 'Docker', 'Kubernetes', 'GitHub Actions', 'AWS'],
      certification: 'HashiCorp Certified Terraform Associate & CKA',
      review: '"Rafael made production deploys boring, fast, and auditable." - VP Engineering',
    },
  ],

  // 6. Academic & Editorial (5)
  [
    'oxford-press', 'Oxford Press', 'Academic & Editorial', '#1E293B', '#F8FAFC', undefined,
    'single-column', 'centered-serif', 'hairline', 'none', 'list', 'clean', 'none',
    ['summary', 'education', 'experience', 'projects', 'certifications', 'skills', 'achievements'],
    undefined, 'classic', 'balanced',
    'Centered academic serif monograph prioritizing publications and degrees',
    {
      candidateName: 'Dr. Eleanor Vance',
      roleTitle: 'Principal Computational Linguist',
      location: 'Oxford / Remote',
      email: 'eleanor.vance@oxpress.ac.uk',
      summary: 'Computational linguist with 10+ years researching low-resource neural translation, syntactic parsing, and multilingual evaluation corpora.',
      company: 'Oxford Language Lab',
      dates: '2018 - Present',
      bullets: ['Principal Investigator on £1.8M grant building open corpora for 24 underrepresented languages.', 'Published 16 first-author ACL/EMNLP papers with 2,400+ academic citations.'],
      projectName: 'PolyglotBench',
      projectTech: ['Python', 'PyTorch', 'HuggingFace'],
      projectBullet: 'Open-source multilingual morphology benchmark adopted by 60+ universities.',
      degree: 'D.Phil. Computational Linguistics',
      school: 'University of Oxford',
      year: '2016',
      skills: ['NLP', 'PyTorch', 'Corpus Linguistics', 'Statistical Modeling', 'LaTeX', 'Grant Leadership'],
      certification: 'ACL Best Paper Honorable Mention (2023)',
      review: '"Eleanor sets the gold standard for reproducible NLP research." - Lab Director',
    },
  ],
  [
    'cambridge-latex', 'Cambridge LaTeX', 'Academic & Editorial', '#000000', '#F9FAFB', undefined,
    'single-column', 'classic-rule', 'hairline', 'none', 'list', 'clean', 'none',
    ['summary', 'education', 'experience', 'projects', 'skills', 'certifications', 'achievements'],
    undefined, 'classic', 'compact',
    'Pure monochrome LaTeX-inspired academic CV for fellows and PhDs',
    {
      candidateName: 'Dr. Rajesh Kulkarni',
      roleTitle: 'Quantum Algorithms Fellow',
      location: 'Princeton, NJ',
      email: 'rajesh.kulkarni@qresearch.edu',
      summary: 'Quantum information scientist developing error-mitigated variational algorithms and tensor-network simulators for NISQ hardware.',
      company: 'Princeton Quantum Institute',
      dates: '2020 - Present',
      bullets: ['Developed tensor-network contraction heuristic speeding circuit simulation by 14x.', 'Co-authored 9 Physical Review Letters & Nature Physics publications on QEC codes.'],
      projectName: 'TensorQSim',
      projectTech: ['C++', 'Python', 'CUDA'],
      projectBullet: 'Distributed GPU simulator supporting 48-qubit shallow-depth circuits.',
      degree: 'Ph.D. Physics',
      school: 'Caltech',
      year: '2019',
      skills: ['Quantum Error Correction', 'Tensor Networks', 'C++', 'Python', 'CUDA', 'LaTeX'],
      certification: 'NSF Postdoctoral Research Fellowship',
      review: '"Rajesh combines rare mathematical depth with high-performance C++." - PI',
    },
  ],
  [
    'harvard-monograph', 'Harvard Monograph', 'Academic & Editorial', '#7F1D1D', '#FEF2F2', undefined,
    'single-column', 'centered-serif', 'uppercase-rule', 'none', 'list', 'clean', 'double-border',
    ['summary', 'experience', 'education', 'projects', 'certifications', 'skills', 'achievements'],
    undefined, 'editorial', 'balanced',
    'Crimson-serif editorial monograph with classic academic double border',
    {
      candidateName: 'Dr. Abigail Foster',
      roleTitle: 'Director of Biomedical Data Science',
      location: 'Philadelphia, PA',
      email: 'abigail.foster@biomonograph.org',
      summary: 'Biomedical data director leading clinical genomics pipelines, HIPAA-compliant federated learning, and FDA biomarker validation.',
      company: 'Penn Precision Medicine',
      dates: '2019 - Present',
      bullets: ['Scaled whole-exome variant calling pipeline to 85,000 patient samples at 99.9% reproducibility.', 'Secured $4.2M NIH R01 funding for multi-hospital oncology survival modeling.'],
      projectName: 'ClinVarFlow',
      projectTech: ['Nextflow', 'Python', 'R'],
      projectBullet: 'Automated clinical variant annotation pipeline cutting turnaround from 5 days to 6 hours.',
      degree: 'Ph.D. Biostatistics',
      school: 'Harvard University',
      year: '2015',
      skills: ['Biostatistics', 'Genomics', 'Nextflow', 'Python', 'R', 'NIH Grants'],
      certification: 'NIH R01 Principal Investigator',
      review: '"Abigail accelerated our clinical genomics turnaround by an order of magnitude." - Dean',
    },
    '#FFFDFB',
  ],
  [
    'monocle-ink', 'Monocle Ink', 'Academic & Editorial', '#27272A', '#F4F4F5', undefined,
    'single-column', 'left-spine', 'minimal-space', 'none', 'pills', 'clean', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    undefined, 'editorial', 'airy',
    'Airy magazine-grade editorial layout with generous whitespace',
    {
      candidateName: 'Sebastian Cruz',
      roleTitle: 'Editorial Product Director',
      location: 'Brooklyn, NY',
      email: 'sebastian.cruz@monocleink.co',
      summary: 'Product and editorial leader building subscription newsrooms, interactive data journalism tools, and high-retention reader apps.',
      company: 'Civic Chronicle',
      dates: '2020 - Present',
      bullets: ['Grew paid digital subscriptions from 90k to 265k through personalized briefing UX.', 'Launched audio article companion increasing 30-day subscriber retention by 23%.'],
      projectName: 'StoryGraph CMS',
      projectTech: ['React', 'Next.js', 'PostgreSQL'],
      projectBullet: 'Real-time collaborative editing suite used by 140 journalists daily.',
      degree: 'B.A. Journalism & Computer Science',
      school: 'NYU',
      year: '2016',
      skills: ['Product Strategy', 'Editorial Systems', 'Subscription Growth', 'React', 'SQL', 'A/B Testing'],
      certification: 'Online Journalism Association Innovation Award',
      review: '"Sebastian understands both newsroom craft and modern product metrics." - Publisher',
    },
    '#FAFAF9',
  ],
  [
    'vermilion-folio', 'Vermilion Folio', 'Academic & Editorial', '#BE123C', '#FFF1F2', undefined,
    'single-column', 'classic-rule', 'solid-accent', 'none', 'pills', 'dots', 'none',
    ['summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'achievements'],
    undefined, 'editorial', 'balanced',
    'Crisp vermilion editorial accents with timeline dots for UX researchers',
    {
      candidateName: 'Tessa Lindholm',
      roleTitle: 'Principal UX Researcher',
      location: 'Seattle, WA',
      email: 'tessa.lindholm@vermilionux.io',
      summary: 'Mixed-methods UX researcher turning longitudinal diary studies, usability testing, and survey analytics into clear product roadmaps.',
      company: 'Soundwave Studio',
      dates: '2020 - Present',
      bullets: ['Led 35+ foundational studies shaping creator monetization tools used by 2M+ artists.', 'Reduced onboarding drop-off by 29% after pinpointing 3 friction points in first-run setup.'],
      projectName: 'InsightVault Repository',
      projectTech: ['ResearchOps', 'Dovetail', 'SQL'],
      projectBullet: 'Searchable customer evidence hub queried by 80+ PMs and designers weekly.',
      degree: 'M.S. Human-Computer Interaction',
      school: 'University of Washington',
      year: '2017',
      skills: ['Mixed-Methods Research', 'Usability Testing', 'Survey Design', 'SQL', 'ResearchOps', 'Synthesis'],
      certification: 'Nielsen Norman Group UX Master Certification',
      review: '"Tessa makes customer truth impossible for product teams to ignore." - VP Design',
    },
  ],
];

export const TEMPLATE_REGISTRY: TemplateConfig[] = RAW_TEMPLATES.map(
  ([
    id,
    name,
    category,
    accentHex,
    secondaryHex,
    sidebarHex,
    layoutMode,
    headerStyle,
    sectionDivider,
    photoStyle,
    skillStyle,
    timelineStyle,
    accentPattern,
    defaultSectionOrder,
    sidebarSections,
    defaultFont,
    defaultDensity,
    tagline,
    persona,
    paperTint,
    showKpiStrip,
  ]) => ({
    id,
    name,
    category,
    accentHex,
    secondaryHex,
    sidebarHex,
    layoutMode,
    headerStyle,
    sectionDivider,
    photoStyle,
    skillStyle,
    timelineStyle,
    accentPattern,
    paperTint,
    showKpiStrip,
    defaultSectionOrder,
    sidebarSections,
    defaultFont,
    defaultDensity,
    atsSafe: true,
    tagline,
    persona,
  }),
);

export const QUICK_FAVORITE_IDS: ResumeTemplate[] = [
  'oceanic-atelier',
  'meridian-exec',
  'cobalt-wave',
  'obsidian-neon',
  'swiss-bauhaus',
  'crimson-ledger',
];

export function getTemplateConfig(id: ResumeTemplate | string): TemplateConfig {
  const found = TEMPLATE_REGISTRY.find((t) => t.id === id);
  if (found) return found;
  return TEMPLATE_REGISTRY.find((t) => t.id === 'meridian-exec') ?? TEMPLATE_REGISTRY[0]!;
}

export function getTemplateSampleResume(id: ResumeTemplate | string): ResumeData {
  const spec = getTemplateConfig(id);
  const p = spec.persona;
  const slug = p.candidateName.toLowerCase().replace(/[^a-z0-9]+/g, '');
  const [startDate = '2021', endDate = 'Present'] = p.dates.split(/\s*-\s*/);
  const half = Math.ceil(p.skills.length / 2);

  return {
    contact: {
      name: p.candidateName,
      email: p.email,
      phone: '+1-555-0194',
      location: p.location,
      links: [`linkedin.com/in/${slug}`, `github.com/${slug}`],
    },
    summary: p.summary,
    experience: [
      {
        id: `exp-${spec.id}-1`,
        company: p.company,
        role: p.roleTitle,
        startDate,
        endDate,
        location: p.location,
        bullets: p.bullets,
      },
    ],
    projects: [
      {
        id: `proj-${spec.id}-1`,
        name: p.projectName,
        techStack: p.projectTech,
        link: `${slug}.dev/${p.projectName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        bullets: [p.projectBullet],
      },
    ],
    skills: {
      categories: [
        { name: 'Core Expertise', items: p.skills.slice(0, half) },
        { name: 'Tools & Platforms', items: p.skills.slice(half) },
      ],
    },
    education: [
      {
        institution: p.school,
        degree: p.degree,
        year: p.year,
        details: '',
      },
    ],
    certifications: [p.certification],
    achievements: [p.review],
    images: [],
  };
}
