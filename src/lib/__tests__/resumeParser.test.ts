import { describe, it, expect } from 'vitest';
import { extractSkillsFromText, runAtsCheck, extractContactInfo, detectSections } from '../resumeParser';

describe('extractSkillsFromText', () => {
  it('detects unambiguous skills anywhere in the text', () => {
    const text = 'Built REST APIs with Django and deployed on AWS using Docker and Kubernetes.';
    const skills = extractSkillsFromText(text);
    expect(skills).toContain('Django');
    expect(skills).toContain('Aws');
    expect(skills).toContain('Docker');
    expect(skills).toContain('Kubernetes');
  });

  it('does NOT flag "go" as a matched skill when used as an ordinary verb', () => {
    const text = "Let's go over my project experience in web development.";
    const skills = extractSkillsFromText(text);
    expect(skills).not.toContain('Go');
  });

  it('does NOT flag "excel" as a matched skill when used as a verb', () => {
    const text = 'I excel in fast-paced, collaborative environments.';
    const skills = extractSkillsFromText(text);
    expect(skills).not.toContain('Excel');
  });

  it('DOES flag "Go" when it appears capitalized as a listed skill', () => {
    const text = 'Skills: Go, Docker, Kubernetes, PostgreSQL';
    const skills = extractSkillsFromText(text);
    expect(skills).toContain('Go');
  });

  it('DOES flag ambiguous skills when they appear inside a Skills section, even lowercase', () => {
    const text = 'Technical Skills\ngo, react, sql\n\nEducation\nB.Tech Computer Science, 2022';
    const skills = extractSkillsFromText(text);
    expect(skills).toContain('Go');
  });

  it('does NOT flag "spring" when used as a season in an education date', () => {
    const text = 'Graduated spring 2021 with a degree in Computer Science.';
    const skills = extractSkillsFromText(text);
    expect(skills).not.toContain('Spring');
  });
});

describe('extractContactInfo', () => {
  it('extracts a plain-text email and phone number', () => {
    const info = extractContactInfo('Contact: jane.doe@example.com | (555) 123-4567');
    expect(info.email).toBe('jane.doe@example.com');
    expect(info.phone).toBeTruthy();
  });

  it('returns undefined fields when nothing is present', () => {
    const info = extractContactInfo('No contact details in this text at all.');
    expect(info.email).toBeUndefined();
  });
});

describe('detectSections', () => {
  it('finds standard resume section headers', () => {
    const text = 'Summary\nExperienced engineer.\n\nExperience\nSoftware Engineer, 2020-2023\n\nEducation\nB.Tech, 2020\n\nSkills\nReact, Node';
    const sections = detectSections(text);
    expect(sections).toContain('experience');
    expect(sections).toContain('education');
    expect(sections).toContain('skills');
  });
});

describe('runAtsCheck', () => {
  it('scores a well-structured resume higher than a bare-bones one', () => {
    const goodResume = {
      text:
        'Summary\nEngineer\n\nExperience\n- Built systems\n- Shipped features\n- Led a team\n\nEducation\nB.Tech, 2022\n\nSkills\nReact, Node, SQL, Docker, AWS',
      skills: ['React', 'Node', 'Sql', 'Docker', 'Aws'],
      experience: [],
      education: [],
      contact_info: { email: 'a@b.com', phone: '555-123-4567' },
    };
    const thinResume = {
      text: 'Did some coding stuff. Looking for a job.',
      skills: [],
      experience: [],
      education: [],
      contact_info: {},
    };

    const goodResult = runAtsCheck(goodResume);
    const thinResult = runAtsCheck(thinResume);

    expect(goodResult.score).toBeGreaterThan(thinResult.score);
    expect(goodResult.warnings.length).toBeLessThan(thinResult.warnings.length);
  });
});
