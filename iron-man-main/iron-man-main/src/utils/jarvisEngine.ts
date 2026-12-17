import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  DEPLOYED_PROTOCOLS,
  EXPERIENCE_TIMELINE,
  PERSONAL_INFO,
} from '../data/portfolioData';

export interface JarvisQueryResult {
  intentId: string;
  headline: string;
  answer: string;
  highlights: string[];
  sources?: { title: string; url: string }[];
  targetSection?: 'hero' | 'terminal' | 'protocols' | 'skills' | 'experience' | 'certifications' | 'awards' | 'contact';
  highlightProtocolId?: string;
  suggestedFollowUps: string[];
  reactorIntensity: number;
}

export const QUICK_TERMINAL_PROMPTS: string[] = [
  'Tell me about Vinil',
  'Show analytics experience',
  'Explain GTM implementations',
  'How do you approach project delivery?',
  'Show frontend skills',
  'Show certifications',
  'Show awards',
  'Show projects',
  'Why hire Vinil?',
  'International opportunities',
  'Visa sponsorship readiness',
];

interface IntentRule {
  id: string;
  exactPhrases: string[];
  keywords: string[];
  build: () => JarvisQueryResult;
}

const INTENT_RULES: IntentRule[] = [
  {
    id: 'about-vinil',
    exactPhrases: ['tell me about vinil', 'who is vinil', 'about vinil', 'summary'],
    keywords: ['about', 'vinil', 'profile', 'background', 'bio', 'overview', 'cognizant', 'who'],
    build: () => ({
      intentId: 'about-vinil',
      headline: 'SUBJECT DOSSIER // VINIL NAGARAJ',
      answer: `Certainly. Vinil Nagaraj is a Digital Analytics Engineer, Web Analytics Specialist, and Front-End Developer currently operating as an Associate at Cognizant in Coimbatore, India, with ${PERSONAL_INFO.experience} of enterprise delivery. He bridges front-end engineering and behavioral telemetry—translating user interactions into reliable data architectures and executive intelligence.`,
      highlights: [
        `Role: ${PERSONAL_INFO.roles.join(' · ')}`,
        `Tenure: ${EXPERIENCE_TIMELINE[0].period} at ${PERSONAL_INFO.currentCompany}`,
        'Core Impact: 300+ tracking events · 50+ ReactJS components · 15+ Power BI dashboards',
      ],
      targetSection: 'hero',
      suggestedFollowUps: ['Show analytics experience', 'Show projects', 'Why hire Vinil?'],
      reactorIntensity: 1.0,
    }),
  },
  {
    id: 'analytics-experience',
    exactPhrases: ['show analytics experience', 'analytics experience', 'web analytics'],
    keywords: ['analytics', 'tracking', 'measurement', 'ga4', 'google analytics', 'adobe', 'power bi', 'telemetry', 'validation'],
    build: () => ({
      intentId: 'analytics-experience',
      headline: 'TELEMETRY & ANALYTICS ARCHITECTURE',
      answer:
        'Vinil has engineered and audited enterprise measurement frameworks across Pharma, Telecom, and CPG leaders. At Cognizant, he has implemented over 300 production event tracking tags, built 15+ Power BI executive dashboards, and led tracking validation across Google Analytics, Google Tag Manager, and campaign attribution pipelines—while actively expanding into Adobe Analytics.',
      highlights: [
        '300+ production event & conversion tracking tags deployed and validated',
        '15+ Power BI dashboards translating behavioral logs into business decisions',
        'Full lifecycle: Measurement Architecture → dataLayer Spec → GTM → QA Validation',
        'Currently advancing proficiency in Adobe Analytics',
      ],
      targetSection: 'skills',
      suggestedFollowUps: ['Explain GTM implementations', 'Show projects', 'Show certifications'],
      reactorIntensity: 1.15,
    }),
  },
  {
    id: 'gtm-implementations',
    exactPhrases: ['explain gtm implementations', 'gtm implementations', 'google tag manager'],
    keywords: ['gtm', 'tag manager', 'datalayer', 'tags', 'triggers', 'variables', 'implementation'],
    build: () => ({
      intentId: 'gtm-implementations',
      headline: 'GOOGLE TAG MANAGER // ARCHITECTURE BRIEF',
      answer:
        'Vinil treats Google Tag Manager as production software rather than an afterthought. His methodology starts with a structured dataLayer contract integrated cleanly into ReactJS or CMS components, followed by modular GTM variables, strict trigger conditions, consent-aware firing rules, and payload verification across browser network tabs before release.',
      highlights: [
        '300+ GTM event tags maintained across AbbVie, Telstra, Mars, and Kimberly-Clark',
        'Zero-regression tag migration during the Kimberly-Clark website redesign',
        'SPA & ReactJS state-aware triggers paired with strict QA validation protocols',
      ],
      targetSection: 'protocols',
      highlightProtocolId: 'protocol-01',
      suggestedFollowUps: ['Show projects', 'Show frontend skills', 'Show analytics experience'],
      reactorIntensity: 1.25,
    }),
  },
  {
    id: 'project-approach',
    exactPhrases: [
      'how do you approach project delivery',
      'how do you approach a project',
      'what is your project workflow',
    ],
    keywords: ['approach', 'workflow', 'process', 'project delivery'],
    build: () => ({
      intentId: 'project-approach',
      headline: 'FROM MEASUREMENT PLAN TO VERIFIED RELEASE',
      answer:
        'Vinil brings analytics into the build process early instead of treating tracking as a last-minute task. He maps important user interactions to a dataLayer plan, works that instrumentation into the interface, then checks that tags fire with the expected payloads before release. On redesigns, he also checks tracking continuity across the change.',
      highlights: [
        'Plan: define key user actions and their measurement requirements.',
        'Build: connect reusable interface components to a consistent dataLayer.',
        'Verify: test tag firing and event payloads before release.',
        'Protect continuity: recheck analytics through application and website changes.',
      ],
      targetSection: 'protocols',
      suggestedFollowUps: ['Show projects', 'Explain GTM implementations', 'Show analytics experience'],
      reactorIntensity: 1.15,
    }),
  },
  {
    id: 'frontend-skills',
    exactPhrases: ['show frontend skills', 'frontend skills', 'front-end skills', 'tech stack'],
    keywords: ['frontend', 'front-end', 'react', 'reactjs', 'javascript', 'html', 'css', 'tailwind', 'angular', 'jquery', 'ui', 'skills'],
    build: () => ({
      intentId: 'frontend-skills',
      headline: 'FRONT-END & PLATFORM ENGINEERING MATRIX',
      answer:
        'Unlike pure analysts who rely exclusively on third-party engineering queues, Vinil builds the front-end itself. He has engineered 50+ reusable ReactJS components alongside JavaScript, HTML5, CSS3, Tailwind CSS, Angular, AngularJS, and jQuery, plus enterprise platforms including Unqork, Drupal, Veeva Vault, and HubSpot.',
      highlights: [
        '50+ reusable ReactJS components shipped to enterprise production',
        'Core Stack: JavaScript, ReactJS, HTML5, CSS3, Tailwind CSS, Angular, AngularJS, jQuery',
        'Enterprise Platforms: Unqork, Drupal, Veeva Vault, HubSpot',
      ],
      targetSection: 'skills',
      suggestedFollowUps: ['Show projects', 'Explain GTM implementations', 'Why hire Vinil?'],
      reactorIntensity: 1.15,
    }),
  },
  {
    id: 'certifications',
    exactPhrases: ['show certifications', 'certifications', 'certificates'],
    keywords: ['certification', 'certifications', 'certified', 'certificate', 'power bi', 'hubspot', 'google cloud', 'unqork'],
    build: () => ({
      intentId: 'certifications',
      headline: 'VERIFIED CREDENTIALS & CERTIFICATIONS',
      answer: `Vinil maintains ${CERTIFICATIONS.length} verified industry credentials spanning business intelligence, marketing analytics, cloud generative AI, and codeless enterprise development.`,
      highlights: CERTIFICATIONS.map((c) => `${c.title} — ${c.issuer} (${c.focus})`),
      targetSection: 'certifications',
      suggestedFollowUps: ['Show awards', 'Show frontend skills', 'Show projects'],
      reactorIntensity: 1.05,
    }),
  },
  {
    id: 'awards',
    exactPhrases: ['show awards', 'awards', 'achievements', 'recognition'],
    keywords: ['award', 'awards', 'achievement', 'achievements', 'pinnacle', 'rockstar', 'vibe', 'recognition'],
    build: () => ({
      intentId: 'awards',
      headline: 'HONORS & OPERATIONAL RECOGNITION',
      answer:
        'Vinil has earned three major recognitions for high-reliability delivery, engineering craftsmanship, and measurable stakeholder value at Cognizant.',
      highlights: ACHIEVEMENTS.map((a) => `${a.title} (${a.issuer}) — ${a.summary}`),
      targetSection: 'awards',
      suggestedFollowUps: ['Why hire Vinil?', 'Show projects', 'Tell me about Vinil'],
      reactorIntensity: 1.2,
    }),
  },
  {
    id: 'projects',
    exactPhrases: ['show projects', 'projects', 'deployed protocols', 'portfolio'],
    keywords: ['project', 'projects', 'protocol', 'protocols', 'abbvie', 'pcyc', 'telstra', 'salesforce', 'mars', 'sgmt', 'unqork', 'kimberly'],
    build: () => ({
      intentId: 'projects',
      headline: 'DEPLOYED ENTERPRISE PROTOCOLS [01–05]',
      answer:
        'Five mission-critical enterprise engagements are indexed in the tactical dossier: AbbVie – PCYC Engagement, Telstra – Salesforce Implementation, Mars – SGMT Implementation, Unqork Web Application Development, and Kimberly-Clark Website Redesign.',
      highlights: DEPLOYED_PROTOCOLS.map((p) => `${p.code}: ${p.title} — ${p.role}`),
      targetSection: 'protocols',
      highlightProtocolId: 'protocol-01',
      suggestedFollowUps: ['Explain GTM implementations', 'Show analytics experience', 'Show awards'],
      reactorIntensity: 1.25,
    }),
  },
  {
    id: 'why-hire',
    exactPhrases: ['why hire vinil?', 'why hire vinil', 'hire vinil', 'value proposition'],
    keywords: ['why', 'hire', 'recruit', 'strength', 'unique', 'value', 'fit'],
    build: () => ({
      intentId: 'why-hire',
      headline: 'STRATEGIC RECRUITMENT ASSESSMENT',
      answer:
        'Hiring Vinil eliminates the friction gap between front-end engineering and digital analytics. He writes production ReactJS components with instrumentation baked in from day one, validates 300+ tracking tags with engineering rigor, and surfaces the resulting KPIs in Power BI—delivering three specialist capabilities in one battle-tested Associate.',
      highlights: [
        'Dual-Threat Execution: Production Front-End (50+ React components) + Analytics (300+ tags)',
        'Enterprise Pedigree: Proven across AbbVie, Telstra, Mars, and Kimberly-Clark',
        'Proven Reliability: Pinnacle Award & Reliability Rockstar recipient at Cognizant',
      ],
      targetSection: 'contact',
      suggestedFollowUps: ['International opportunities', 'Visa sponsorship readiness', 'Show projects'],
      reactorIntensity: 1.35,
    }),
  },
  {
    id: 'international-opportunities',
    exactPhrases: ['international opportunities', 'relocation', 'global roles'],
    keywords: ['international', 'global', 'relocate', 'relocation', 'abroad', 'remote', 'location', 'country'],
    build: () => ({
      intentId: 'international-opportunities',
      headline: 'GLOBAL DEPLOYMENT & INTERNATIONAL READINESS',
      answer:
        'Vinil is currently based in Coimbatore, India, collaborating daily with global enterprise stakeholders across North America, Europe, and APAC (AbbVie, Telstra, Mars, Kimberly-Clark). He is fully open to international relocation and global remote Digital Analytics Engineering or Front-End roles.',
      highlights: [
        '4.8+ years working directly with global cross-timezone enterprise stakeholders',
        'Experience aligned with US, APAC, and European life sciences, telecom & CPG standards',
        'Available for international relocation or distributed global engineering teams',
      ],
      targetSection: 'contact',
      suggestedFollowUps: ['Visa sponsorship readiness', 'Why hire Vinil?', 'Tell me about Vinil'],
      reactorIntensity: 1.15,
    }),
  },
  {
    id: 'visa-sponsorship',
    exactPhrases: ['visa sponsorship readiness', 'visa sponsorship', 'visa'],
    keywords: ['visa', 'sponsorship', 'work permit', 'immigration', 'relocating', 'mobility'],
    build: () => ({
      intentId: 'visa-sponsorship',
      headline: 'MOBILITY & SPONSORSHIP BRIEFING',
      answer:
        'Vinil is prepared for international work authorization processes and visa-sponsored relocation opportunities. With 4.8+ years of documented enterprise engineering and analytics tenure at Cognizant, multiple industry certifications, and global client delivery history, his profile is structured for skilled-worker sponsorship evaluation.',
      highlights: [
        '4.8+ years continuous enterprise tenure at Cognizant (Feb 2022 – Present)',
        'Verified credentials: Microsoft Power BI, Google Cloud GenAI, HubSpot, Unqork',
        `Direct coordination available via ${PERSONAL_INFO.email}`,
      ],
      targetSection: 'contact',
      suggestedFollowUps: ['International opportunities', 'Why hire Vinil?', 'Show certifications'],
      reactorIntensity: 1.15,
    }),
  },
  {
    id: 'contact-info',
    exactPhrases: ['contact', 'email', 'linkedin', 'reach out', 'schedule interview'],
    keywords: ['contact', 'email', 'mail', 'linkedin', 'phone', 'connect', 'interview', 'resume', 'cv'],
    build: () => ({
      intentId: 'contact-info',
      headline: 'COMMUNICATIONS HUB // DIRECT CHANNELS',
      answer: `You may establish direct contact with Vinil Nagaraj via email at ${PERSONAL_INFO.email} or connect on LinkedIn. You can also download his full resume or submit an interview request right in the Communications Hub below.`,
      highlights: [
        `Email: ${PERSONAL_INFO.email}`,
        `Location: ${PERSONAL_INFO.location}`,
        'LinkedIn, Resume Download & Interview Request active in Communications Hub',
      ],
      targetSection: 'contact',
      suggestedFollowUps: ['Why hire Vinil?', 'International opportunities', 'Tell me about Vinil'],
      reactorIntensity: 1.1,
    }),
  },
];

export function queryJarvis(rawInput: string): JarvisQueryResult {
  const normalized = rawInput.trim().toLowerCase();

  if (!normalized) {
    return {
      intentId: 'empty',
      headline: 'AWAITING COMMAND DIRECTIVE',
      answer:
        'I am standing by, sir or madam. Select one of the tactical briefing modules above or ask about Vinil’s analytics architecture, ReactJS components, Cognizant tenure, or international readiness.',
      highlights: [
        'Try: "Tell me about Vinil" or "Explain GTM implementations"',
        'Try: "Show projects" or "Why hire Vinil?"',
      ],
      suggestedFollowUps: ['Tell me about Vinil', 'Show projects', 'Why hire Vinil?'],
      reactorIntensity: 0.7,
    };
  }

  // 1. Exact phrase match first
  for (const rule of INTENT_RULES) {
    if (rule.exactPhrases.some((phrase) => normalized === phrase || normalized.includes(phrase))) {
      return rule.build();
    }
  }

  // 2. Keyword scoring (word-boundary matched; specific terms outweigh generic subject mentions)
  const genericKeywords = new Set(['vinil', 'about', 'who']);
  let bestRule: IntentRule | null = null;
  let bestScore = 0;

  for (const rule of INTENT_RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const boundaryRegex = new RegExp(`\\b${escaped}\\b`, 'i');
      if (boundaryRegex.test(normalized)) {
        if (genericKeywords.has(kw)) {
          score += 0.5;
        } else {
          score += kw.includes(' ') ? 3 : 2;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore > 0) {
    return bestRule.build();
  }

  // 3. Intelligent J.A.R.V.I.S. fallback
  return {
    intentId: 'fallback',
    headline: 'QUERY INDEXED // ADVISORY BRIEFING',
    answer: `I scanned Vinil Nagaraj’s dossier for "${rawInput.trim()}". While that exact parameter isn’t a dedicated telemetry module, I can immediately brief you on his 4.8+ years at Cognizant, 300+ tracking tags, 50+ ReactJS components, 15+ Power BI dashboards, enterprise client protocols, or international sponsorship readiness.`,
    highlights: [
      `Core Focus: ${PERSONAL_INFO.roles.join(' · ')}`,
      'Enterprise Clients: AbbVie, Telstra, Mars, Kimberly-Clark',
      `Direct Contact: ${PERSONAL_INFO.email}`,
    ],
    suggestedFollowUps: ['Tell me about Vinil', 'Show analytics experience', 'Show projects'],
    reactorIntensity: 0.9,
  };
}
