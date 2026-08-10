import type { ParsedResume, ExperienceItem, EducationItem, ContactInfo } from '../types';

// A broad, real-world skill vocabulary used to detect skills mentioned anywhere
// in the extracted resume text. Grouped only for maintainability; matching is flat.
const SKILL_VOCABULARY: string[] = [
  // languages
  'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'golang', 'rust', 'ruby',
  'php', 'kotlin', 'swift', 'scala', 'r', 'matlab', 'sql', 'html', 'css', 'sass', 'bash',
  // frontend
  'react', 'next.js', 'nextjs', 'vue', 'angular', 'svelte', 'redux', 'tailwind', 'webpack', 'vite',
  // backend
  'node', 'node.js', 'express', 'django', 'flask', 'fastapi', 'spring', 'spring boot', '.net',
  'graphql', 'rest', 'rest apis', 'grpc', 'microservices',
  // data
  'pandas', 'numpy', 'scikit-learn', 'scikit', 'tensorflow', 'pytorch', 'keras', 'machine learning',
  'ml', 'deep learning', 'nlp', 'data analysis', 'data visualization', 'tableau', 'power bi', 'excel',
  'spark', 'hadoop', 'airflow', 'kafka', 'etl',
  // databases
  'mongodb', 'postgres', 'postgresql', 'mysql', 'redis', 'elasticsearch', 'dynamodb', 'sqlite', 'oracle',
  // cloud / devops
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'ansible', 'ci/cd', 'jenkins',
  'github actions', 'devops', 'linux', 'nginx',
  // mobile
  'react native', 'android', 'ios', 'flutter', 'xcode',
  // general/eng practice
  'git', 'github', 'agile', 'scrum', 'jira', 'unit testing', 'testing', 'algorithms',
  'data structures', 'system design', 'oop', 'design patterns', 'api design',
  // product / soft
  'project management', 'product management', 'communication', 'leadership', 'stakeholder management',
];

// Skill names that are also common English words or names. A plain
// whole-word match on these produces real false positives — e.g. "Go" (the
// language) matching the sentence "Let's go over my experience", or "Excel"
// (the tool) matching "excel in fast-paced environments". For these we
// require either (a) the term to appear inside a detected Skills section, or
// (b) an exact case-sensitive match on the term's canonical capitalized form
// elsewhere in the resume, since a skill listed on its own is almost always
// capitalized ("Go", "Spring") while the common-word usage is almost always
// lowercase mid-sentence.
const AMBIGUOUS_SKILLS = new Set([
  'go', 'r', 'spring', 'excel', 'swift', 'bash', 'ruby', 'oracle', 'scala',
]);

const canonicalCase = (skill: string) =>
  skill.replace(/(^|\s)\S/g, (c) => c.toUpperCase());

const SECTION_HEADERS = [
  'experience', 'work experience', 'employment', 'education', 'skills', 'technical skills',
  'projects', 'certifications', 'summary', 'objective', 'contact',
];

const SKILLS_SECTION_HEADERS = ['skills', 'technical skills'];

function normalize(text: string) {
  return text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ');
}

// Grabs the text between a "Skills" / "Technical Skills" header and the next
// section header (or end of document), so ambiguous terms can be checked
// against a much more reliable slice of the resume than free-form prose.
function extractSkillsSectionText(text: string): string {
  const lines = text.split('\n');
  const headerPattern = new RegExp(`^\\s*(${SECTION_HEADERS.join('|')})\\s*:?\\s*$`, 'i');
  const skillsHeaderPattern = new RegExp(`^\\s*(${SKILLS_SECTION_HEADERS.join('|')})\\s*:?\\s*$`, 'i');

  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (skillsHeaderPattern.test(lines[i])) {
      start = i + 1;
      break;
    }
  }
  if (start === -1) return '';

  let end = lines.length;
  for (let i = start; i < lines.length; i++) {
    if (headerPattern.test(lines[i])) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join('\n');
}

export function extractSkillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  const skillsSectionText = extractSkillsSectionText(text).toLowerCase();
  const found = new Set<string>();

  for (const skill of SKILL_VOCABULARY) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const isWordLike = /^[a-z0-9]/.test(skill) && /[a-z0-9]$/.test(skill);
    const pattern = isWordLike
      ? new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i')
      : new RegExp(escaped, 'i');

    if (AMBIGUOUS_SKILLS.has(skill)) {
      // Ambiguous terms only count if they appear in a real Skills section,
      // or as an exact capitalized match elsewhere (e.g. "Go" the language,
      // not "go" the verb).
      const inSkillsSection = skillsSectionText && pattern.test(skillsSectionText);
      const capitalizedPattern = isWordLike
        ? new RegExp(`(?<![a-zA-Z0-9])${canonicalCase(skill)}(?![a-zA-Z0-9])`)
        : new RegExp(canonicalCase(skill).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const exactCapMatch = capitalizedPattern.test(text);
      if (inSkillsSection || exactCapMatch) {
        found.add(canonicalCase(skill));
      }
      continue;
    }

    if (pattern.test(lower)) {
      found.add(canonicalCase(skill));
    }
  }
  return Array.from(found);
}

export function detectSections(text: string): string[] {
  const lower = text.toLowerCase();
  return SECTION_HEADERS.filter((h) => new RegExp(`(^|\\n)\\s*${h}\\s*:?\\s*(\\n|$)`, 'i').test(lower));
}

export function extractContactInfo(text: string): ContactInfo {
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  const linkedinMatch = text.match(/linkedin\.com\/in\/[a-zA-Z0-9-_]+/i);
  const locationMatch = text.match(/([A-Z][a-zA-Z]+),\s?([A-Z]{2}|[A-Z][a-zA-Z]+)/);

  return {
    email: emailMatch?.[0],
    phone: phoneMatch?.[0],
    linkedin: linkedinMatch?.[0],
    location: locationMatch?.[0],
  };
}

// Lightweight heuristic experience/education extraction so downstream scoring
// has something to work with even without an LLM call.
function extractExperience(text: string): ExperienceItem[] {
  const yearRange = /(20\d{2}|19\d{2})\s?[-\u2013to]{1,4}\s?(present|20\d{2}|19\d{2})/i;
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const items: ExperienceItem[] = [];

  for (let i = 0; i < lines.length; i++) {
    if (yearRange.test(lines[i])) {
      const duration = lines[i].match(yearRange)?.[0] || '';
      const titleLine = lines[i - 1] || lines[i].replace(yearRange, '').trim() || 'Role';
      const description = lines.slice(i + 1, i + 3).join(' ').slice(0, 220);
      items.push({
        title: titleLine.slice(0, 80),
        company: '',
        duration,
        description,
        skills: extractSkillsFromText(description),
      });
    }
    if (items.length >= 6) break;
  }
  return items;
}

function extractEducation(text: string): EducationItem[] {
  const degreePattern = /(bachelor|master|b\.?tech|m\.?tech|b\.?sc|m\.?sc|ph\.?d|mba|associate)[^\n]{0,80}/i;
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const items: EducationItem[] = [];
  for (const line of lines) {
    const match = line.match(degreePattern);
    if (match) {
      const year = line.match(/20\d{2}|19\d{2}/)?.[0] || '';
      items.push({ degree: match[0].slice(0, 100), institution: '', year });
    }
    if (items.length >= 3) break;
  }
  return items;
}

export function buildParsedResumeFromText(rawText: string): ParsedResume {
  const text = normalize(rawText);
  return {
    text,
    skills: extractSkillsFromText(text),
    experience: extractExperience(text),
    education: extractEducation(text),
    contact_info: extractContactInfo(text),
  };
}

async function extractTextFromPdf(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  let text = '';
  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const strings = content.items.map((item: any) => ('str' in item ? item.str : ''));
    text += strings.join(' ') + '\n';
  }
  return text;
}

async function extractTextFromDocx(file: File): Promise<string> {
  const mammoth = await import('mammoth');
  const buffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value;
}

export async function parseResumeFile(file: File): Promise<ParsedResume> {
  let text = '';
  try {
    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      text = await extractTextFromPdf(file);
    } else if (
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      file.name.toLowerCase().endsWith('.docx')
    ) {
      text = await extractTextFromDocx(file);
    } else {
      text = await file.text();
    }
  } catch (err) {
    console.error('Failed to extract resume text:', err);
    throw new Error(
      'Could not read this file. Make sure it is a valid, text-based PDF or DOCX (scanned image PDFs are not supported yet).'
    );
  }

  if (!text || text.trim().length < 30) {
    throw new Error(
      'Very little text could be extracted. This usually means the PDF is a scanned image rather than real text — try exporting a text-based PDF instead.'
    );
  }

  return buildParsedResumeFromText(text);
}

export interface AtsCheckResult {
  score: number; // 0-100
  passed: string[];
  warnings: string[];
}

// A genuine, if lightweight, ATS-readability heuristic: the same structural
// signals real applicant-tracking parsers rely on to segment a resume.
export function runAtsCheck(resume: ParsedResume): AtsCheckResult {
  const passed: string[] = [];
  const warnings: string[] = [];
  const text = resume.text || '';
  const sections = detectSections(text);
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  if (sections.includes('experience') || sections.includes('work experience') || sections.includes('employment')) {
    passed.push('Has a clear Experience section header');
  } else {
    warnings.push('No "Experience" section header detected — ATS parsers rely on this to segment your work history');
  }

  if (sections.includes('education')) {
    passed.push('Has a clear Education section header');
  } else {
    warnings.push('No "Education" section header detected');
  }

  if (sections.includes('skills') || sections.includes('technical skills')) {
    passed.push('Has a dedicated Skills section');
  } else {
    warnings.push('No dedicated "Skills" section — list your key skills under a clear header so they get picked up');
  }

  if (resume.contact_info.email) {
    passed.push('Email address found and parseable');
  } else {
    warnings.push('No email address detected — make sure it is plain text, not inside an image or text box');
  }

  if (resume.contact_info.phone) {
    passed.push('Phone number found and parseable');
  } else {
    warnings.push('No phone number detected in plain text');
  }

  if (wordCount >= 150 && wordCount <= 1100) {
    passed.push('Resume length is in a healthy range for parsing');
  } else if (wordCount < 150) {
    warnings.push('Resume text is very short — content may be locked in images, tables, or text boxes ATS cannot read');
  } else {
    warnings.push('Resume text is unusually long — consider trimming to one or two focused pages');
  }

  if (resume.skills.length >= 5) {
    passed.push(`${resume.skills.length} recognizable skill keywords detected`);
  } else {
    warnings.push('Very few recognizable skill keywords found — name specific tools and technologies explicitly');
  }

  const bulletLike = (text.match(/\n\s*[•\-*]/g) || []).length;
  if (bulletLike >= 3) {
    passed.push('Uses bullet points for scannable structure');
  } else {
    warnings.push('Few or no bullet points detected — bulleted achievements parse and scan more reliably than dense paragraphs');
  }

  const totalChecks = passed.length + warnings.length;
  const score = totalChecks === 0 ? 0 : Math.round((passed.length / totalChecks) * 100);

  return { score, passed, warnings };
}
