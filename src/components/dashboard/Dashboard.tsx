import React, { useState, useEffect } from 'react';
import { FileText, Briefcase, BarChart3, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { ResumeUploader } from './ResumeUploader';
import { JobDescriptionForm } from './JobDescriptionForm';
import { MatchResults } from './MatchResults';
import { MatchHistory } from './MatchHistory';
import type { ParsedResume, JobDescription, MatchResult, ResumeAnalysisResult } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { analyzeMatchWithGemini, isGeminiConfigured, analyzeResumeWithGemini, analyzeResumeHeuristic } from '../../lib/gemini';
import { getCoursesForSkills } from '../../lib/courses';
import { ResumeInsights } from './ResumeInsights';
import { AtsCheck } from './AtsCheck';
import { runAtsCheck, type AtsCheckResult } from '../../lib/resumeParser';
import { persistMatchResult, loadMatchHistory, isPersistenceAvailable } from '../../lib/matchHistoryStore';
import { checkRateLimit } from '../../lib/rateLimiter';

export const Dashboard: React.FC = () => {
  const [currentResume, setCurrentResume] = useState<ParsedResume | null>(null);
  const [currentJobDescription, setCurrentJobDescription] = useState<JobDescription | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [matchHistory, setMatchHistory] = useState<MatchResult[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resumeAnalysis, setResumeAnalysis] = useState<ResumeAnalysisResult | null>(null);
  const [atsResult, setAtsResult] = useState<AtsCheckResult | null>(null);
  const [industry, setIndustry] = useState<string>('general');
  const { user } = useAuth();

  // Load persisted match history on mount (silently does nothing if
  // Supabase isn't configured — loadMatchHistory returns []).
  useEffect(() => {
    if (!user) return;
    setHistoryLoading(true);
    loadMatchHistory(user.id)
      .then(setMatchHistory)
      .finally(() => setHistoryLoading(false));
  }, [user]);

  const handleResumeUpload = async (resume: ParsedResume) => {
    setCurrentResume(resume);
    setMatchResult(null);
    setResumeAnalysis(null);
    setAtsResult(runAtsCheck(resume));
  };

  // Build improvement suggestions based on missing keywords
  const buildResumeImprovements = (
    missingKeywords: string[],
    jd: JobDescription
  ): string[] => {
    const tips: string[] = [];
    if (missingKeywords.length === 0) return tips;
    for (const kw of missingKeywords.slice(0, 10)) {
      tips.push(`Incorporate the keyword "${kw}" in your Skills or Experience section with a concrete example.`);
    }
    // Generic tailoring tips
    tips.push(`Tailor your summary to reflect the ${jd.title} role at ${jd.company}, mirroring key JD terms.`);
    tips.push('Quantify achievements (metrics, impact) next to responsibilities for stronger evidence.');
    return tips;
  };

  const handleJobDescriptionSubmit = (jobDescription: JobDescription) => {
    setCurrentJobDescription(jobDescription);
    setMatchResult(null);
  };

  const handleAnalyze = async () => {
    if (!currentResume || !currentJobDescription) return;

    const rateLimit = checkRateLimit();
    if (!rateLimit.allowed) {
      setError(`You're analyzing too quickly. Please wait ${rateLimit.retryAfterSeconds}s and try again.`);
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    
    try {
      let result: MatchResult;
      if (isGeminiConfigured()) {
        result = await analyzeMatchWithGemini(currentResume, currentJobDescription, user?.id);
      } else {
        // Fallback to local heuristic if Gemini is not configured
        // Simulate analysis delay for UX consistency
        await new Promise(resolve => setTimeout(resolve, 1500));
        result = await analyzeMatch(currentResume, currentJobDescription);
      }
      // Enrich with course recommendations based on missing skills
      const course_recommendations = getCoursesForSkills(result.missing_skills, industry, 2);

      // Compute missing keywords from JD (skills + requirement phrases) not present in resume text/skills
      const resumeText = (currentResume.text || '').toLowerCase();
      const resumeBag = new Set<string>([
        ...currentResume.skills.map((s) => s.toLowerCase()),
        ...currentResume.experience.flatMap((e) => (e.skills || []).map((s) => s.toLowerCase())),
      ]);
      const jdSkills = currentJobDescription.skills.map((s) => s.toLowerCase());
      const reqTokens = (currentJobDescription.requirements || [])
        .flatMap((r) => r.split(/[,/]|\bor\b|\band\b|\n|\./i))
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 2);
      const jdKeywords = Array.from(new Set<string>([...jdSkills, ...reqTokens]));
      const missing_keywords = jdKeywords.filter((kw) => !resumeBag.has(kw) && !resumeText.includes(kw));

      const resume_improvements = buildResumeImprovements(missing_keywords, currentJobDescription);

      result = { ...result, course_recommendations, missing_keywords, resume_improvements };

      // Persist to Supabase when configured; otherwise this is a no-op and
      // `result` is returned unchanged, so the flow below works either way.
      if (user) {
        result = await persistMatchResult(user.id, currentResume, result);
      }

      setMatchResult(result);
      setResumeAnalysis(null);
      
      // Add to history
      setMatchHistory(prev => [result, ...prev]);
      
    } catch (error) {
      console.error('Error analyzing match:', error);
      setError(error instanceof Error ? error.message : 'Failed to analyze match');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAnalyzeResumeOnly = async () => {
    if (!currentResume) return;
    const rateLimit = checkRateLimit();
    if (!rateLimit.allowed) {
      setError(`You're analyzing too quickly. Please wait ${rateLimit.retryAfterSeconds}s and try again.`);
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    try {
      let analysis: ResumeAnalysisResult;
      if (isGeminiConfigured()) {
        analysis = await analyzeResumeWithGemini(currentResume, user?.id, industry);
      } else {
        await new Promise((r) => setTimeout(r, 1200));
        analysis = analyzeResumeHeuristic(currentResume, user?.id, industry);
      }
      setResumeAnalysis(analysis);
      setMatchResult(null);
    } catch (err) {
      console.error('Error analyzing resume:', err);
      setError(err instanceof Error ? err.message : 'Failed to analyze resume');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const analyzeMatch = async (resume: ParsedResume, jobDescription: JobDescription): Promise<MatchResult> => {
    // Simulate AI analysis with realistic scoring
    const resumeSkills = resume.skills.map(s => s.toLowerCase());
    const jobSkills = jobDescription.skills.map(s => s.toLowerCase());
    
    const matchedSkills = resumeSkills.filter(skill => 
      jobSkills.some(jobSkill => 
        jobSkill.includes(skill) || skill.includes(jobSkill)
      )
    );
    
    const partialSkills = resumeSkills.filter(skill => 
      jobSkills.some(jobSkill => 
        calculateSimilarity(skill, jobSkill) > 0.6 && calculateSimilarity(skill, jobSkill) < 1
      )
    );
    
    const missingSkills = jobSkills.filter(jobSkill => 
      !resumeSkills.some(skill => 
        jobSkill.includes(skill) || skill.includes(jobSkill)
      )
    );

    const skillScore = Math.min((matchedSkills.length + partialSkills.length * 0.5) / jobSkills.length * 100, 100);
    const experienceScore = Math.random() * 30 + 70; // Simulate experience analysis
    const educationScore = Math.random() * 20 + 80; // Simulate education analysis
    
    const compatibilityScore = Math.round(skillScore * 0.5 + experienceScore * 0.3 + educationScore * 0.2);

    return {
      id: Date.now().toString(),
      user_id: user?.id || '',
      resume_id: 'current-resume',
      job_description: jobDescription,
      compatibility_score: compatibilityScore,
      matched_skills: matchedSkills,
      partial_skills: partialSkills,
      missing_skills: missingSkills,
      feedback: {
        strengths: generateStrengths(matchedSkills, compatibilityScore),
        weaknesses: generateWeaknesses(missingSkills),
        skill_score: Math.round(skillScore),
        experience_score: Math.round(experienceScore),
        education_score: Math.round(educationScore),
        overall_assessment: generateOverallAssessment(compatibilityScore),
      },
      recommendations: generateRecommendations(missingSkills, compatibilityScore),
      created_at: new Date().toISOString(),
    };
  };

  const calculateSimilarity = (str1: string, str2: string): number => {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = getEditDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  };

  const getEditDistance = (str1: string, str2: string): number => {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  };

  const generateStrengths = (matchedSkills: string[], score: number): string[] => {
    const strengths = [];
    
    if (matchedSkills.length > 0) {
      strengths.push(`Strong alignment with ${matchedSkills.length} required skills`);
    }
    
    if (score >= 80) {
      strengths.push('Excellent overall compatibility with job requirements');
    } else if (score >= 60) {
      strengths.push('Good foundation matching job requirements');
    }
    
    strengths.push('Well-structured resume with clear experience progression');
    
    return strengths;
  };

  const generateWeaknesses = (missingSkills: string[]): string[] => {
    const weaknesses = [];
    
    if (missingSkills.length > 0) {
      weaknesses.push(`Missing ${missingSkills.length} key skills mentioned in job description`);
    }
    
    if (missingSkills.length > 5) {
      weaknesses.push('Significant skill gaps that may need addressing');
    }
    
    return weaknesses;
  };

  const generateOverallAssessment = (score: number): string => {
    if (score >= 80) {
      return 'Excellent match! Your resume strongly aligns with the job requirements.';
    } else if (score >= 60) {
      return 'Good match with room for improvement. Consider addressing the missing skills.';
    } else {
      return 'Moderate match. Focus on developing the missing skills and highlighting relevant experience.';
    }
  };

  const generateRecommendations = (missingSkills: string[], score: number): string[] => {
    const recommendations = [];
    
    if (missingSkills.length > 0) {
      recommendations.push(`Consider adding these skills to your resume: ${missingSkills.slice(0, 3).join(', ')}`);
    }
    
    if (score < 70) {
      recommendations.push('Tailor your resume to better highlight relevant experience');
      recommendations.push('Use keywords from the job description in your resume');
    }
    
    recommendations.push('Quantify your achievements with specific metrics and results');
    
    return recommendations;
  };

  return (
    <div className="min-h-screen bg-paper py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="eyebrow">Dashboard</span>
          <h1 className="mt-2 text-3xl font-display font-semibold text-ink">Run a scan</h1>
          <p className="text-ink-muted mt-1">Upload your resume and analyze it against a real job description</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* Resume Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2 text-signal-dark" />
                Resume Upload
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResumeUploader onResumeUpload={handleResumeUpload} />
              {currentResume && (
                <div className="mt-4 p-3 bg-match-light rounded-lg border border-match/20">
                  <p className="text-match-dark font-medium">Resume scanned successfully</p>
                  <p className="text-match-dark/80 text-sm mt-1">
                    Found {currentResume.skills.length} skills and {currentResume.experience.length} experience entries
                  </p>
                </div>
              )}
              <div className="mt-4 flex items-start gap-2 text-xs text-ink-muted">
                <ShieldCheck className="h-4 w-4 flex-shrink-0 mt-0.5 text-ink-muted" />
                <p>
                  Text is extracted locally in your browser. If you run AI-powered analysis, the extracted
                  text (which may include your name, email, and phone number) is sent to Google's Gemini
                  API to generate your score.{' '}
                  {isPersistenceAvailable()
                    ? "Your scan results are saved to your account so they're available across devices."
                    : 'Your scan results are not saved anywhere — they exist only in this browser tab.'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Job Description */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Briefcase className="h-5 w-5 mr-2 text-ink" />
                Job Description
              </CardTitle>
            </CardHeader>
            <CardContent>
              <JobDescriptionForm onSubmit={handleJobDescriptionSubmit} />
              {currentJobDescription && (
                <div className="mt-4 p-3 bg-paper-dim rounded-lg border border-ink/10">
                  <p className="text-ink font-medium">Job description analyzed</p>
                  <p className="text-ink-muted text-sm mt-1">
                    {currentJobDescription.title} at {currentJobDescription.company}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ATS Readability */}
        {atsResult && (
          <div className="mb-6">
            <AtsCheck result={atsResult} />
          </div>
        )}

        {/* Industry Selector */}
        <div className="mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Industry Focus (optional)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-sm text-ink-muted">Tailor suggestions for:</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-signal"
                >
                  <option value="general">General</option>
                  <option value="cloud">Cloud / DevOps</option>
                  <option value="mobile">Mobile</option>
                  <option value="data">Data / ML</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analyze Buttons */}
        {currentResume && (
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="flex flex-wrap gap-3 justify-center">
              <Button
                size="lg"
                onClick={handleAnalyzeResumeOnly}
                isLoading={isAnalyzing}
                className="px-6"
                variant="outline"
              >
                <BarChart3 className="h-5 w-5" />
                {isAnalyzing ? 'Analyzing…' : 'Suggest Roles from Resume'}
              </Button>

              {currentJobDescription && (
                <Button
                  size="lg"
                  onClick={handleAnalyze}
                  isLoading={isAnalyzing}
                  className="px-6"
                  variant="secondary"
                >
                  <BarChart3 className="h-5 w-5" />
                  {isAnalyzing ? 'Analyzing…' : 'Analyze Compatibility'}
                </Button>
              )}
            </div>
            {!isGeminiConfigured() && (
              <p className="mt-1 text-sm text-ink-muted text-center">
                Tip: Add VITE_GEMINI_API_KEY to enable AI-powered dynamic analysis.
              </p>
            )}
            {error && (
              <div className="mt-2 p-3 bg-gap-light border border-gap/20 rounded-lg max-w-xl w-full">
                <p className="text-gap-dark text-sm">{error}</p>
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {resumeAnalysis && (
          <div className="mb-8">
            <ResumeInsights analysis={resumeAnalysis} />
          </div>
        )}
        {matchResult && (
          <div className="mb-8">
            <MatchResults result={matchResult} />
          </div>
        )}

        {/* Match History */}
        {historyLoading && (
          <p className="text-sm text-ink-muted text-center mb-4">Loading your match history…</p>
        )}
        {matchHistory.length > 0 && (
          <MatchHistory matches={matchHistory} />
        )}
      </div>
    </div>
  );
};