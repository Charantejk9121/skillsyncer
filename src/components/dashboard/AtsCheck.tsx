import React from 'react';
import { ScanLine, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { getScoreColor, getScoreBgColor } from '../../lib/utils';
import type { AtsCheckResult } from '../../lib/resumeParser';

interface AtsCheckProps {
  result: AtsCheckResult;
}

export const AtsCheck: React.FC<AtsCheckProps> = ({ result }) => {
  const scoreColor = getScoreColor(result.score);
  const scoreBg = getScoreBgColor(result.score);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <ScanLine className="h-5 w-5 mr-2 text-signal-dark" />
          ATS Readability Check
        </CardTitle>
        <p className="text-sm text-ink-muted mt-1">
          Checks the structural signals real applicant-tracking systems use to parse a resume, before a human ever sees it.
        </p>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 mb-6">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${scoreBg} flex-shrink-0`}>
            <span className={`text-xl font-display font-bold ${scoreColor}`}>{result.score}</span>
          </div>
          <div>
            <p className="font-medium text-ink">
              {result.score >= 80 ? 'Parses cleanly' : result.score >= 60 ? 'Mostly parseable' : 'Formatting risk'}
            </p>
            <p className="text-sm text-ink-muted">
              {result.passed.length} of {result.passed.length + result.warnings.length} structural checks passed
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-match-dark mb-2">Passing</h4>
            <ul className="space-y-2">
              {result.passed.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink/85">
                  <CheckCircle2 className="h-4 w-4 text-match mt-0.5 flex-shrink-0" />
                  {item}
                </li>
              ))}
              {result.passed.length === 0 && (
                <li className="text-sm text-ink-muted">No checks passed yet.</li>
              )}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-signal-dark mb-2">Worth fixing</h4>
            <ul className="space-y-2">
              {result.warnings.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink/85">
                  <AlertTriangle className="h-4 w-4 text-signal-dark mt-0.5 flex-shrink-0" />
                  {item}
                </li>
              ))}
              {result.warnings.length === 0 && (
                <li className="text-sm text-ink-muted">No formatting risks detected.</li>
              )}
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
