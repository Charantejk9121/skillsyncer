import React from 'react';
import { Clock, ExternalLink } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { formatDate, formatScore, getScoreColor } from '../../lib/utils';
import type { MatchResult } from '../../types';

interface MatchHistoryProps {
  matches: MatchResult[];
}

export const MatchHistory: React.FC<MatchHistoryProps> = ({ matches }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Clock className="h-5 w-5 mr-2 text-ink-muted" />
          Recent Matches ({matches.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {matches.map((match) => (
            <div
              key={match.id}
              className="border border-ink/10 rounded-lg p-4 hover:bg-paper-dim transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-medium text-ink">
                    {match.job_description.title}
                  </h4>
                  <p className="text-sm text-ink-muted">
                    {match.job_description.company}
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${getScoreColor(match.compatibility_score)}`}>
                    {formatScore(match.compatibility_score)}%
                  </div>
                  <p className="text-xs text-ink-muted">
                    {formatDate(match.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                <div className="flex items-center text-xs text-match-dark bg-match-light px-2 py-1 rounded">
                  <span className="font-medium">{match.matched_skills.length}</span>
                  <span className="ml-1">matched</span>
                </div>
                <div className="flex items-center text-xs text-partial-dark bg-partial-light px-2 py-1 rounded">
                  <span className="font-medium">{match.partial_skills.length}</span>
                  <span className="ml-1">partial</span>
                </div>
                <div className="flex items-center text-xs text-gap-dark bg-gap-light px-2 py-1 rounded">
                  <span className="font-medium">{match.missing_skills.length}</span>
                  <span className="ml-1">missing</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-sm text-ink-muted truncate flex-1 mr-4">
                  {match.feedback.overall_assessment}
                </p>
                <button className="text-signal-dark hover:text-signal-dark/80 text-sm font-medium flex items-center">
                  View Details
                  <ExternalLink className="h-3 w-3 ml-1" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};