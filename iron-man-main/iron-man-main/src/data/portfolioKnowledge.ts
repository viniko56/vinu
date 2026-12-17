import {
  ACHIEVEMENTS,
  CAPABILITY_SKILLS,
  CERTIFICATIONS,
  DEPLOYED_PROTOCOLS,
  EXPERIENCE_TIMELINE,
  PERSONAL_INFO,
} from './portfolioData';

const skillsByCategory = CAPABILITY_SKILLS.reduce<Record<string, string[]>>(
  (grouped, skill) => {
    (grouped[skill.category] ??= []).push(skill.name);
    return grouped;
  },
  {}
);

export const portfolioKnowledge = {
  name: PERSONAL_INFO.displayName,
  roles: PERSONAL_INFO.roles,
  location: PERSONAL_INFO.location,
  experience: PERSONAL_INFO.experience,
  currentCompany: PERSONAL_INFO.currentCompany,
  summary: PERSONAL_INFO.summary,
  impact: {
    reusableComponents: '50+',
    trackingEvents: '300+',
    powerBiDashboards: '15+',
  },
  skills: skillsByCategory,
  experienceHistory: EXPERIENCE_TIMELINE.map((item) => ({
    company: item.company,
    role: item.role,
    period: item.period,
    location: item.location,
    highlights: item.highlights,
  })),
  projects: DEPLOYED_PROTOCOLS.map((project) => ({
    id: project.id,
    title: project.title,
    role: project.role,
    technologies: project.tech,
    summary: project.brief,
    outcomes: project.deliverables,
    impact: project.impactMetric,
  })),
  certifications: CERTIFICATIONS.map(({ title, issuer, focus }) => ({ title, issuer, focus })),
  recognition: ACHIEVEMENTS.map(({ title, issuer, summary }) => ({ title, issuer, summary })),
  contact: {
    email: PERSONAL_INFO.email,
    linkedIn: PERSONAL_INFO.linkedin,
    github: PERSONAL_INFO.github,
  },
} as const;

export function getOfflinePortfolioAnswer(question: string): string {
  const normalized = question.toLowerCase();

  if (/\b(introduce|who is|about vinil|about this portfolio|portfolio)\b/.test(normalized)) {
    return `${PERSONAL_INFO.summary} Vinil is based in ${PERSONAL_INFO.location} and works across ${PERSONAL_INFO.roles.join(', ')}.`;
  }

  if (/\b(skill|technology|technologies|tech stack|tools)\b/.test(normalized)) {
    const categories = Object.entries(skillsByCategory)
      .map(([category, skills]) => `${category}: ${skills.join(', ')}`)
      .join('. ');
    return `Vinil's listed capabilities include ${categories}.`;
  }

  if (/\b(experience|career|cognizant|role)\b/.test(normalized)) {
    const experience = EXPERIENCE_TIMELINE[0];
    return `${experience.role} at ${experience.company}, ${experience.period}. ${experience.highlights.join(' ')}`;
  }

  if (/\b(project|projects|engagement)\b/.test(normalized)) {
    return DEPLOYED_PROTOCOLS
      .map((project) => `${project.title}: ${project.brief} Technologies: ${project.tech.join(', ')}.`)
      .join('\n\n');
  }

  if (/\b(certification|certifications|certificate|award|awards|recognition)\b/.test(normalized)) {
    const certifications = CERTIFICATIONS.map((item) => item.title).join(', ');
    const awards = ACHIEVEMENTS.map((item) => item.title).join(', ');
    return `Certifications listed: ${certifications}. Recognition listed: ${awards}.`;
  }

  if (/\b(contact|email|linkedin|github|hire)\b/.test(normalized)) {
    return `Contact Vinil at ${PERSONAL_INFO.email}, LinkedIn (${PERSONAL_INFO.linkedin}), or GitHub (${PERSONAL_INFO.github}).`;
  }

  return 'I can answer questions about Vinil’s listed skills, projects, experience, certifications, recognition, and contact links. I do not have verified information about that question.';
}
