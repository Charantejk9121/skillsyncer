import { supabase } from './supabase';
import type { MatchResult, ParsedResume } from '../types';

// When Supabase isn't configured, match history simply doesn't persist across
// reloads — the Dashboard already handles that by keeping component state.
// These helpers are no-ops in that case rather than throwing, so the rest of
// the analyze flow doesn't need to branch on whether persistence is available.

export const isPersistenceAvailable = () => Boolean(supabase);

/**
 * Saves a resume snapshot + its match result to Supabase so it survives a
 * page reload. Returns the saved MatchResult (with a real DB id) on success,
 * or the original result unchanged if Supabase isn't configured or the write
 * fails — a failed save should never block showing the user their analysis.
 */
export async function persistMatchResult(
  userId: string,
  resume: ParsedResume,
  result: MatchResult
): Promise<MatchResult> {
  if (!supabase) return result;

  try {
    const { data: resumeRow, error: resumeError } = await supabase
      .from('resumes')
      .insert({
        user_id: userId,
        filename: 'resume.txt',
        parsed_content: resume as any,
      })
      .select('id')
      .single();

    if (resumeError || !resumeRow) {
      console.warn('[matchHistoryStore] could not save resume snapshot:', resumeError?.message);
      return result;
    }

    const { data: matchRow, error: matchError } = await supabase
      .from('matches')
      .insert({
        user_id: userId,
        resume_id: resumeRow.id,
        job_description: result.job_description as any,
        compatibility_score: result.compatibility_score,
        matched_skills: result.matched_skills,
        partial_skills: result.partial_skills,
        missing_skills: result.missing_skills,
        feedback: result.feedback as any,
        recommendations: result.recommendations,
      })
      .select('id, created_at')
      .single();

    if (matchError || !matchRow) {
      console.warn('[matchHistoryStore] could not save match result:', matchError?.message);
      return result;
    }

    return { ...result, id: matchRow.id, resume_id: resumeRow.id, created_at: matchRow.created_at };
  } catch (err) {
    console.warn('[matchHistoryStore] unexpected error saving match:', err);
    return result;
  }
}

/**
 * Loads the signed-in user's past matches, most recent first. Returns an
 * empty array (never throws) if Supabase isn't configured or the query
 * fails, so callers can treat "no history yet" and "can't load history" the
 * same way in the UI.
 */
export async function loadMatchHistory(userId: string, limit = 20): Promise<MatchResult[]> {
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data) {
      console.warn('[matchHistoryStore] could not load history:', error?.message);
      return [];
    }

    return data.map((row: any) => ({
      id: row.id,
      user_id: row.user_id,
      resume_id: row.resume_id,
      job_description: row.job_description,
      compatibility_score: row.compatibility_score,
      matched_skills: row.matched_skills || [],
      partial_skills: row.partial_skills || [],
      missing_skills: row.missing_skills || [],
      feedback: row.feedback,
      recommendations: row.recommendations || [],
      created_at: row.created_at,
    }));
  } catch (err) {
    console.warn('[matchHistoryStore] unexpected error loading history:', err);
    return [];
  }
}
