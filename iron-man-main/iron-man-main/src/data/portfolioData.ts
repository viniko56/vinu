export interface OrbitSkillNode {
  id: string;
  name: string;
  shortCode: string;
  category: 'Analytics' | 'Frontend' | 'Data Visualization';
  summary: string;
}

export interface ProtocolProject {
  id: string;
  code: string;
  title: string;
  client: string;
  role: string;
  tech: string[];
  classification: string;
  brief: string;
  deliverables: string[];
  impactMetric: string;
}

export type SkillCategory = 'Frontend' | 'Analytics' | 'Data Visualization' | 'Platforms';

export interface CapabilitySkill {
  name: string;
  category: SkillCategory;
  power: number;
  note: string;
}

export interface ExperienceMilestone {
  company: string;
  role: string;
  period: string;
  location: string;
  duration: string;
  highlights: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  focus: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  summary: string;
}

export const PERSONAL_INFO = {
  name: 'VINIL NAGARAJ',
  displayName: 'Vinil Nagaraj',
  roles: [
    'Digital Analytics Engineer',
    'Web Analytics Specialist',
    'Front-End Developer',
  ],
  location: 'Coimbatore, India',
  experience: '4.8+ Years',
  currentCompany: 'Cognizant',
  tagline:
    'Building Data-Driven Digital Experiences Through Analytics, Front-End Engineering and Business Intelligence.',
  missionStatement:
    'I transform user interactions into actionable insights using analytics, tracking architecture, modern web technologies and data visualisation to help businesses make smarter decisions.',
  email: 'viniln0417@gmail.com',
  linkedin: 'https://www.linkedin.com/in/vinil-nagaraj-804169197/',
  github: 'https://github.com/viniln2k',
  summary:
    'Web Analytics and Front-End Developer with 4.8 years of experience at Cognizant building enterprise web applications and analytics implementations.',
};

export const ORBIT_SKILLS: OrbitSkillNode[] = [
  {
    id: 'ga',
    name: 'Google Analytics',
    shortCode: 'GA4',
    category: 'Analytics',
    summary: 'Enterprise measurement schemas, event funnels, conversion attribution & telemetry.',
  },
  {
    id: 'gtm',
    name: 'Google Tag Manager',
    shortCode: 'GTM',
    category: 'Analytics',
    summary: '300+ production event tags, dataLayer contracts, triggers, and tag QA governance.',
  },
  {
    id: 'adobe',
    name: 'Adobe Analytics',
    shortCode: 'AA',
    category: 'Analytics',
    summary: 'Active expansion into Adobe Experience Cloud eVars, props, and Launch rules.',
  },
  {
    id: 'react',
    name: 'ReactJS',
    shortCode: 'REACT',
    category: 'Frontend',
    summary: '50+ modular, accessible UI components built for enterprise engagement platforms.',
  },
  {
    id: 'powerbi',
    name: 'Power BI',
    shortCode: 'PBI',
    category: 'Data Visualization',
    summary: '15+ executive BI dashboards turning raw telemetry into decision-ready reporting.',
  },
  {
    id: 'js',
    name: 'JavaScript',
    shortCode: 'JS',
    category: 'Frontend',
    summary: 'Core DOM instrumentation, SPA telemetry hooks, and interactive application logic.',
  },
  {
    id: 'html5',
    name: 'HTML5',
    shortCode: 'HTML5',
    category: 'Frontend',
    summary: 'Semantic markup engineered for accessibility, SEO, and clean tag selector stability.',
  },
  {
    id: 'css3',
    name: 'CSS3',
    shortCode: 'CSS3',
    category: 'Frontend',
    summary: 'Responsive enterprise design systems, layout grids, and fluid UI craft.',
  },
];

export const DEPLOYED_PROTOCOLS: ProtocolProject[] = [
  {
    id: 'protocol-01',
    code: 'PROTOCOL_01',
    title: 'AbbVie – PCYC Engagement',
    client: 'AbbVie / Pharmacyclics',
    role: 'Front-End Development & Digital Analytics',
    tech: ['JavaScript', 'ReactJS', 'Google Analytics', 'GTM'],
    classification: 'LIFE SCIENCES ENGAGEMENT',
    brief:
      'Engineered modular ReactJS engagement interfaces paired with an end-to-end Google Tag Manager and Google Analytics tracking architecture.',
    deliverables: [
      'Built reusable ReactJS components for patient & HCP portal workflows.',
      'Architected custom dataLayer events and GTM triggers for user interaction telemetry.',
      'Validated end-to-end tag firing accuracy across staging and production releases.',
    ],
    impactMetric: 'Full-funnel behavioral telemetry & modular UI architecture',
  },
  {
    id: 'protocol-02',
    code: 'PROTOCOL_02',
    title: 'Telstra – Salesforce Implementation',
    client: 'Telstra',
    role: 'Analytics & Web Development',
    tech: ['Salesforce', 'Web Analytics', 'JavaScript', 'GTM', 'Tracking Validation'],
    classification: 'TELECOM ENTERPRISE CRM',
    brief:
      'Delivered integrated web development and digital analytics instrumentation across Telstra enterprise Salesforce customer journeys.',
    deliverables: [
      'Mapped customer interaction touchpoints to structured analytics event taxonomies.',
      'Collaborated with cross-functional engineering squads on UI delivery and QA.',
      'Executed rigorous tracking validation to eliminate telemetry blind spots.',
    ],
    impactMetric: 'Verified enterprise journey instrumentation at telecom scale',
  },
  {
    id: 'protocol-03',
    code: 'PROTOCOL_03',
    title: 'Mars – SGMT Implementation',
    client: 'Mars',
    role: 'Application Development & Analytics',
    tech: ['Application Development', 'Digital Analytics', 'Event Tracking', 'Business Reporting'],
    classification: 'GLOBAL CPG PLATFORM',
    brief:
      'Combined application feature development with campaign and behavioral analytics tracking for Mars SGMT digital operations.',
    deliverables: [
      'Developed front-end application modules aligned with enterprise UX standards.',
      'Implemented campaign and interaction tracking tags for global stakeholder reporting.',
      'Supported continuous analytics validation and reporting integrity.',
    ],
    impactMetric: 'Unified application delivery with actionable campaign telemetry',
  },
  {
    id: 'protocol-04',
    code: 'PROTOCOL_04',
    title: 'Unqork Web Application Development',
    client: 'Enterprise Financial / Operations',
    role: 'Application Development',
    tech: ['Unqork', 'JavaScript', 'HTML5', 'CSS3', 'Workflow Logic'],
    classification: 'ENTERPRISE NO-CODE / LOW-CODE',
    brief:
      'Built dynamic, data-driven enterprise web applications on the Unqork platform combining declarative workflows with custom front-end logic.',
    deliverables: [
      'Designed multi-step intake and validation workflows inside Unqork.',
      'Integrated custom JavaScript and styling patterns for polished user experiences.',
      'Collaborated with enterprise stakeholders to rapidly iterate production releases.',
    ],
    impactMetric: 'Accelerated enterprise workflow deployment on Unqork',
  },
  {
    id: 'protocol-05',
    code: 'PROTOCOL_05',
    title: 'Kimberly-Clark Website Redesign',
    client: 'Kimberly-Clark',
    role: 'Front-End Development & Analytics',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Google Analytics', 'GTM'],
    classification: 'GLOBAL BRAND DIGITAL EXPERIENCE',
    brief:
      'Executed front-end modernization and analytics tag migration during the Kimberly-Clark multi-brand website redesign.',
    deliverables: [
      'Implemented responsive front-end components with semantic HTML5 and CSS3.',
      'Audited and re-instrumented GTM & GA event tracking across redesigned templates.',
      'Maintained telemetry continuity before and after production cutover.',
    ],
    impactMetric: 'Zero telemetry regression across redesigned brand experiences',
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Frontend',
  'Analytics',
  'Data Visualization',
  'Platforms',
];

export const CAPABILITY_SKILLS: CapabilitySkill[] = [
  // Frontend
  { name: 'JavaScript', category: 'Frontend', power: 94, note: 'ES6+, DOM instrumentation, async workflows' },
  { name: 'ReactJS', category: 'Frontend', power: 92, note: '50+ reusable production components' },
  { name: 'HTML5', category: 'Frontend', power: 96, note: 'Semantic architecture & accessibility' },
  { name: 'CSS3', category: 'Frontend', power: 92, note: 'Responsive layouts, grid & flexbox systems' },
  { name: 'Tailwind CSS', category: 'Frontend', power: 90, note: 'Rapid utility-driven UI engineering' },
  { name: 'Angular', category: 'Frontend', power: 78, note: 'Component-based enterprise apps' },
  { name: 'AngularJS', category: 'Frontend', power: 76, note: 'Legacy enterprise app maintenance' },
  { name: 'jQuery', category: 'Frontend', power: 86, note: 'DOM manipulation & tag instrumentation hooks' },

  // Analytics
  { name: 'Google Analytics', category: 'Analytics', power: 95, note: 'GA4 event models, conversions & attribution' },
  { name: 'Google Tag Manager', category: 'Analytics', power: 96, note: '300+ tags, dataLayer & trigger architecture' },
  { name: 'Adobe Analytics', category: 'Analytics', power: 58, note: 'Active learning track — eVars, props & rules' },
  { name: 'Event Tracking', category: 'Analytics', power: 95, note: 'Granular click, form, scroll & SPA telemetry' },
  { name: 'Campaign Tracking', category: 'Analytics', power: 91, note: 'UTM taxonomy & multi-channel attribution' },
  { name: 'Measurement Architecture', category: 'Analytics', power: 92, note: 'KPI mapping to technical SDR specs' },
  { name: 'Tracking Validation', category: 'Analytics', power: 94, note: 'QA debugging, network payloads & audits' },

  // Data Visualization
  { name: 'Power BI', category: 'Data Visualization', power: 91, note: '15+ executive business intelligence dashboards' },
  { name: 'Dashboard Development', category: 'Data Visualization', power: 90, note: 'KPI storytelling & interactive drilldowns' },
  { name: 'Business Reporting', category: 'Data Visualization', power: 89, note: 'Stakeholder-ready performance insights' },
  { name: 'Data Analytics', category: 'Data Visualization', power: 92, note: 'Turning raw event logs into decisions' },

  // Platforms
  { name: 'Unqork', category: 'Platforms', power: 85, note: 'Certified Novice — enterprise app workflows' },
  { name: 'Drupal', category: 'Platforms', power: 80, note: 'CMS integration & front-end theming' },
  { name: 'Veeva Vault', category: 'Platforms', power: 82, note: 'Life sciences content & compliance workflows' },
  { name: 'HubSpot', category: 'Platforms', power: 84, note: 'Certified — marketing & lead telemetry' },
];

export const EXPERIENCE_TIMELINE: ExperienceMilestone[] = [
  {
    company: 'Cognizant',
    role: 'Associate',
    period: 'February 2022 – Present',
    location: 'Coimbatore, India',
    duration: '4.8+ Years Experience',
    highlights: [
      'Implemented and maintained 300+ event tracking tags across enterprise digital properties.',
      'Built 50+ reusable ReactJS components powering client engagement platforms.',
      'Created 15+ Power BI dashboards translating telemetry into executive insights.',
      'Worked directly with enterprise stakeholders across Pharma, Telecom, and CPG accounts.',
      'Performed rigorous analytics implementation validation and end-to-end QA audits.',
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-powerbi',
    title: 'Microsoft Power BI',
    issuer: 'Microsoft',
    focus: 'Business Intelligence & Interactive Data Modeling',
  },
  {
    id: 'cert-hubspot',
    title: 'HubSpot Certification',
    issuer: 'HubSpot Academy',
    focus: 'Digital Marketing Attribution & CRM Funnel Analytics',
  },
  {
    id: 'cert-gcp-genai',
    title: 'Google Cloud Generative AI Fundamentals',
    issuer: 'Google Cloud',
    focus: 'Applied Generative AI & Cloud Architecture Concepts',
  },
  {
    id: 'cert-gcp-boost',
    title: 'Google Cloud Skills Boost',
    issuer: 'Google Cloud',
    focus: 'Hands-on Cloud Data & Engineering Labs',
  },
  {
    id: 'cert-unqork',
    title: 'Unqork Novice Certification',
    issuer: 'Unqork',
    focus: 'Enterprise Codeless Application Architecture',
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'award-pinnacle',
    title: 'Pinnacle Award',
    issuer: 'Cognizant',
    summary: 'Recognized for exemplary delivery excellence and measurable enterprise client impact.',
  },
  {
    id: 'award-rockstar',
    title: 'Reliability Rockstar',
    issuer: 'Cognizant',
    summary: 'Honored for consistent, zero-defect execution across high-stakes analytics & front-end releases.',
  },
  {
    id: 'award-vibe',
    title: 'Vibe With Coding',
    issuer: 'Engineering Recognition',
    summary: 'Celebrated for creative engineering momentum, rapid prototyping, and modern UI craftsmanship.',
  },
];

export function generateResumeText(): string {
  return [
    '====================================================================',
    'VINIL NAGARAJ',
    'Digital Analytics Engineer | Web Analytics Specialist | Front-End Developer',
    '====================================================================',
    `Location: ${PERSONAL_INFO.location}`,
    `Experience: ${PERSONAL_INFO.experience} (Cognizant — Feb 2022 to Present)`,
    `Email: ${PERSONAL_INFO.email}`,
    `LinkedIn: ${PERSONAL_INFO.linkedin}`,
    '',
    'TAGLINE',
    PERSONAL_INFO.tagline,
    '',
    'MISSION STATEMENT',
    PERSONAL_INFO.missionStatement,
    '',
    'PROFESSIONAL SUMMARY',
    PERSONAL_INFO.summary,
    '- 300+ Production Tracking Events Implemented & Validated',
    '- 50+ Reusable ReactJS Components Engineered',
    '- 15+ Power BI Executive Dashboards Delivered',
    '',
    'EXPERIENCE',
    'Cognizant — Associate (February 2022 – Present)',
    ...EXPERIENCE_TIMELINE[0].highlights.map((h) => `  * ${h}`),
    '',
    'DEPLOYED PROTOCOLS (ENTERPRISE PROJECTS)',
    ...DEPLOYED_PROTOCOLS.map(
      (p) => `  * ${p.code}: ${p.title} (${p.role}) — [${p.tech.join(', ')}]\n    ${p.brief}`
    ),
    '',
    'TECHNICAL CAPABILITIES',
    `  Frontend: ${CAPABILITY_SKILLS.filter((s) => s.category === 'Frontend').map((s) => s.name).join(', ')}`,
    `  Analytics: ${CAPABILITY_SKILLS.filter((s) => s.category === 'Analytics').map((s) => s.name).join(', ')}`,
    `  Data Visualization: ${CAPABILITY_SKILLS.filter((s) => s.category === 'Data Visualization').map((s) => s.name).join(', ')}`,
    `  Platforms: ${CAPABILITY_SKILLS.filter((s) => s.category === 'Platforms').map((s) => s.name).join(', ')}`,
    '',
    'CERTIFICATIONS',
    ...CERTIFICATIONS.map((c) => `  * ${c.title} (${c.issuer})`),
    '',
    'RECOGNITION & AWARDS',
    ...ACHIEVEMENTS.map((a) => `  * ${a.title} — ${a.summary}`),
    '====================================================================',
  ].join('\n');
}
