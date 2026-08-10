import React from 'react';
import {
  Target,
  ScanLine,
  FileWarning,
  GraduationCap,
  ArrowRight,
  Check,
  History,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const features = [
    {
      icon: Target,
      title: 'Real compatibility scoring',
      description:
        'Skills, experience, and education are scored separately, then combined into one honest number, not a vague "great match!" verdict.',
    },
    {
      icon: FileWarning,
      title: 'ATS readability check',
      description:
        'Catches the formatting issues that get resumes silently rejected before a human ever opens them: missing sections, weak structure, unparsable layouts.',
    },
    {
      icon: GraduationCap,
      title: 'Courses for your exact gaps',
      description:
        'Missing skills come with a short list of specific, reputable courses to close them, not a generic "learn more" link.',
    },
    {
      icon: History,
      title: 'Track every analysis',
      description:
        'Every resume-to-job match is saved to your history, so you can see what changed and what worked as you apply.',
    },
  ];

  const steps = [
    {
      n: '01',
      title: 'Upload your resume',
      description: "Drop in a PDF or DOCX. Text is extracted locally in your browser, nothing is stored until you ask.",
    },
    {
      n: '02',
      title: 'Paste the job description',
      description: "Add the role you're targeting. SkillSyncer parses the required skills and must-have qualifications.",
    },
    {
      n: '03',
      title: 'Get a scored breakdown',
      description: 'A compatibility score, matched vs. missing skills, ATS flags, and a prioritized fix list, in seconds.',
    },
  ];

  return (
    <div className="bg-paper">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink/[0.08]">
        <div className="absolute inset-0 bg-dot-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="eyebrow">
                <ScanLine className="h-3.5 w-3.5" />
                Resume intelligence, not guesswork
              </span>
              <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[3.4rem] font-display font-semibold text-ink leading-[1.08] tracking-tight">
                See your resume the way an ATS actually reads it.
              </h1>
              <p className="mt-6 text-lg text-ink-muted max-w-xl leading-relaxed">
                SkillSyncer scans your resume against a real job description, scores the match,
                and hands you a prioritized list of what to fix: the missing keywords, the weak
                sections, the exact courses to close the gap.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row gap-3">
                <Button variant="secondary" size="lg" onClick={onGetStarted}>
                  Scan your resume
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="lg" onClick={onGetStarted}>
                  Sign in
                </Button>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-ink-muted font-mono">
                <span>PDF &amp; DOCX</span>
                <span className="w-1 h-1 rounded-full bg-ink-muted/50" />
                <span>No install</span>
                <span className="w-1 h-1 rounded-full bg-ink-muted/50" />
                <span>Free heuristic mode</span>
              </div>
            </div>

            {/* Signature scan visual */}
            <div className="relative">
              <div className="relative rounded-2xl border border-ink/10 bg-white shadow-card-lg overflow-hidden">
                <div className="flex items-center gap-1.5 px-4 py-3 border-b border-ink/[0.06] bg-paper-dim">
                  <span className="w-2.5 h-2.5 rounded-full bg-gap/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-signal/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-match/70" />
                  <span className="ml-3 text-xs font-mono text-ink-muted">resume_scan.tsx</span>
                </div>
                <div className="relative p-6 font-mono text-sm text-ink-muted space-y-3">
                  <p><span className="text-ink">const</span> resume = <span className="text-match-dark">"Product-minded engineer..."</span></p>
                  <p><span className="text-ink">skills_matched</span>: <span className="text-match-dark">[React, TypeScript, SQL]</span></p>
                  <p><span className="text-ink">skills_missing</span>: <span className="text-gap-dark">[Kubernetes, GraphQL]</span></p>
                  <p><span className="text-ink">ats_flags</span>: <span className="text-signal-dark">["no Skills header"]</span></p>
                  <p className="pt-2 text-ink font-sans font-semibold text-base">
                    compatibility_score &rarr; <span className="text-match-dark">84%</span>
                  </p>
                  {/* animated scan line */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden rounded-b-2xl">
                    <div className="absolute left-0 right-0 h-10 bg-gradient-to-b from-signal/0 via-signal/15 to-signal/0 animate-scan" />
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-5 -left-5 hidden sm:block bg-white border border-ink/10 rounded-xl shadow-card px-4 py-3">
                <p className="text-xs font-mono text-ink-muted">Skills coverage</p>
                <p className="text-2xl font-display font-semibold text-match-dark">92%</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works - a genuine sequence */}
      <section className="py-20 border-b border-ink/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <span className="eyebrow">How it works</span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-display font-semibold text-ink tracking-tight">
              Three steps, no manual keyword-counting.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-px bg-ink/[0.08] rounded-2xl overflow-hidden border border-ink/[0.08]">
            {steps.map((step) => (
              <div key={step.n} className="bg-paper p-8">
                <span className="font-mono text-sm text-signal-dark">{step.n}</span>
                <h3 className="mt-3 text-xl font-display font-semibold text-ink">{step.title}</h3>
                <p className="mt-2.5 text-ink-muted leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-b border-ink/[0.08] bg-ink text-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <span className="eyebrow text-signal">Built for the actual hiring pipeline</span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-display font-semibold tracking-tight">
              Beyond a keyword-count percentage.
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((feature, index) => (
              <div key={index} className="rounded-xl border border-white/10 bg-white/[0.03] p-6 hover:border-signal/40 transition-colors">
                <div className="w-10 h-10 rounded-lg bg-signal/15 flex items-center justify-center mb-5">
                  <feature.icon className="h-5 w-5 text-signal" />
                </div>
                <h3 className="text-base font-display font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-paper/65 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits / proof */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <span className="eyebrow">Why it's different</span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-display font-semibold text-ink tracking-tight">
                Most checkers grade the resume. This one grades the fit.
              </h2>
              <p className="mt-5 text-ink-muted leading-relaxed">
                A resume can be well-written and still lose to an ATS filter, or well-matched to a
                role and still get skipped for weak formatting. SkillSyncer checks both, against the
                job you're actually applying to.
              </p>
              <div className="mt-8 space-y-3">
                {[
                  'Score breakdown by skills, experience, and education',
                  'ATS-readability flags for structure and section headers',
                  'Missing-keyword list pulled directly from the job description',
                  'Course recommendations mapped to the exact skill gap',
                  "Full history of every scan you've run",
                ].map((b, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-match-light flex items-center justify-center">
                      <Check className="h-3 w-3 text-match-dark" />
                    </span>
                    <span className="text-ink/85">{b}</span>
                  </div>
                ))}
              </div>
            </div>

            <Card padding="lg" className="border-ink/[0.08]">
              <CardContent>
                <div className="flex items-center justify-between mb-5">
                  <h4 className="font-display font-semibold text-ink">Compatibility Score</h4>
                  <span className="text-2xl font-display font-bold text-match-dark">87%</span>
                </div>
                <div className="w-full bg-paper-dim rounded-full h-2.5 mb-6">
                  <div className="bg-match h-2.5 rounded-full" style={{ width: '87%' }} />
                </div>
                <div className="space-y-4">
                  {[
                    { label: 'Skills Match', value: 92, color: 'bg-match' },
                    { label: 'Experience', value: 85, color: 'bg-signal' },
                    { label: 'Education', value: 78, color: 'bg-partial' },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-ink-muted">{row.label}</span>
                        <span className="font-mono text-ink">{row.value}%</span>
                      </div>
                      <div className="w-full bg-paper-dim rounded-full h-1.5">
                        <div className={`${row.color} h-1.5 rounded-full`} style={{ width: `${row.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-ink/[0.08]">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-display font-semibold text-ink tracking-tight">
            Run your first scan in under a minute.
          </h2>
          <p className="mt-4 text-lg text-ink-muted max-w-xl mx-auto">
            No credit card, no install. Upload a resume, paste a job description, see exactly what to fix.
          </p>
          <div className="mt-8">
            <Button variant="secondary" size="lg" onClick={onGetStarted}>
              Get started free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
