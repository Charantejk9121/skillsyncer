import React from 'react';
import { TrendingUp, CheckCircle, AlertCircle, XCircle, Lightbulb, GraduationCap, Tag, ClipboardList } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { formatScore, getScoreColor, getScoreBgColor } from '../../lib/utils';
import type { MatchResult, CourseRecommendation } from '../../types';
import ClassicPieChart from '../charts/ClassicPieChart';

interface MatchResultsProps {
  result: MatchResult;
}

export const MatchResults: React.FC<MatchResultsProps> = ({ result }) => {
  const score = formatScore(result.compatibility_score);
  const scoreColor = getScoreColor(score);
  const scoreBgColor = getScoreBgColor(score);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-2xl">
            <TrendingUp className="h-6 w-6 mr-2 text-signal-dark" />
            Match Analysis Results
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* Overall Score */}
            <div className="text-center">
              <div className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${scoreBgColor} mb-4`}>
                <span className={`text-4xl font-bold ${scoreColor}`}>
                  {score}%
                </span>
              </div>
              <h3 className="text-xl font-semibold text-ink mb-2">
                Compatibility Score
              </h3>
              <p className="text-ink-muted">
                {result.feedback.overall_assessment}
              </p>
            </div>

            {/* Score Breakdown */}
            <div className="space-y-3">
              <h4 className="text-lg font-semibold text-ink text-center">Score Breakdown</h4>
              <div className="flex justify-center">
                <ClassicPieChart
                  data={[
                    { label: 'Skills', value: result.feedback.skill_score, color: '#1F9C82' },
                    { label: 'Experience', value: result.feedback.experience_score, color: '#E8A33D' },
                    { label: 'Education', value: result.feedback.education_score, color: '#C99A2E' },
                  ]}
                  size={220}
                  separatorWidth={2}
                  showLabels={true}
                />
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-ink/80">Skills Match</span>
                    <span className="text-sm font-medium text-ink">
                      {result.feedback.skill_score}%
                    </span>
                  </div>
                  <div className="w-full bg-paper-dim rounded-full h-2">
                    <div 
                      className="bg-match h-2 rounded-full" 
                      style={{ width: `${result.feedback.skill_score}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-ink/80">Experience</span>
                    <span className="text-sm font-medium text-ink">
                      {result.feedback.experience_score}%
                    </span>
                  </div>
                  <div className="w-full bg-paper-dim rounded-full h-2">
                    <div 
                      className="bg-signal h-2 rounded-full" 
                      style={{ width: `${result.feedback.experience_score}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-ink/80">Education</span>
                    <span className="text-sm font-medium text-ink">
                      {result.feedback.education_score}%
                    </span>
                  </div>
                  <div className="w-full bg-paper-dim rounded-full h-2">
                    <div 
                      className="bg-partial h-2 rounded-full" 
                      style={{ width: `${result.feedback.education_score}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Matched Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-match-dark">
              <CheckCircle className="h-5 w-5 mr-2" />
              Matched Skills ({result.matched_skills.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {result.matched_skills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-match-light text-match-dark"
                >
                  {skill}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Partial Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-partial-dark">
              <AlertCircle className="h-5 w-5 mr-2" />
              Partial Match ({result.partial_skills.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {result.partial_skills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-partial-light text-partial-dark"
                >
                  {skill}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Missing Skills */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-gap-dark">
              <XCircle className="h-5 w-5 mr-2" />
              Missing Skills ({result.missing_skills.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {result.missing_skills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gap-light text-gap-dark"
                >
                  {skill}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Strengths & Weaknesses */}
        <Card>
          <CardHeader>
            <CardTitle className="text-match-dark">Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.feedback.strengths.map((strength, index) => (
                <li key={index} className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-match mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-ink/80">{strength}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-gap-dark">Areas for Improvement</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.feedback.weaknesses.map((weakness, index) => (
                <li key={index} className="flex items-start">
                  <XCircle className="h-4 w-4 text-gap mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-ink/80">{weakness}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-ink">
            <Lightbulb className="h-5 w-5 mr-2" />
            Recommendations for Improvement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {result.recommendations.map((recommendation, index) => (
              <li key={index} className="flex items-start">
                <div className="flex-shrink-0 w-6 h-6 bg-signal-light rounded-full flex items-center justify-center mt-0.5 mr-3">
                  <span className="text-ink text-sm font-medium">{index + 1}</span>
                </div>
                <span className="text-ink/80">{recommendation}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Course Recommendations for Missing Skills (Grouped) */}
      {Array.isArray(result.course_recommendations) && result.course_recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-signal-dark">
              <GraduationCap className="h-5 w-5 mr-2" />
              Courses to Learn Missing Skills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-5">
              {Array.from(
                result.course_recommendations.reduce((map, c) => {
                  const key = (c.skill || '').toString();
                  if (!map.has(key)) map.set(key, [] as CourseRecommendation[]);
                  map.get(key)!.push(c);
                  return map;
                }, new Map<string, CourseRecommendation[]>())
              ).map(([skill, courses]) => (
                <div key={skill}>
                  <h4 className="text-sm font-semibold text-ink mb-2">Skill: {skill}</h4>
                  <ul className="space-y-3">
                    {courses.map((course, index) => (
                      <li key={`${skill}-${course.url}-${index}`} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3 p-3 border border-ink/10 rounded-md">
                        <div>
                          <p className="text-ink font-medium">
                            <a href={course.url} target="_blank" rel="noreferrer" className="hover:underline">
                              {course.title}
                            </a>
                          </p>
                          <p className="text-sm text-ink-muted">Provider: {course.provider}</p>
                        </div>
                        <div>
                          <a
                            href={course.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-ink hover:bg-ink-soft rounded-md"
                          >
                            View Course
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Missing Keywords from Job Description */}
      {Array.isArray(result.missing_keywords) && result.missing_keywords.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-gap-dark">
              <Tag className="h-5 w-5 mr-2" />
              Missing Keywords (from Job Description)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {result.missing_keywords.slice(0, 30).map((kw, i) => (
                <span key={`${kw}-${i}`} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gap-light text-gap-dark">
                  {kw}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actionable Resume Improvements */}
      {Array.isArray(result.resume_improvements) && result.resume_improvements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-match-dark">
              <ClipboardList className="h-5 w-5 mr-2" />
              What to Improve in Your Resume
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 list-disc list-inside text-ink/80">
              {result.resume_improvements.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};