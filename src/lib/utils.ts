import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatScore(score: number) {
  return Math.round(score);
}

export function getScoreColor(score: number) {
  if (score >= 80) return 'text-match-dark';
  if (score >= 60) return 'text-partial-dark';
  return 'text-gap-dark';
}

export function getScoreBgColor(score: number) {
  if (score >= 80) return 'bg-match-light';
  if (score >= 60) return 'bg-partial-light';
  return 'bg-gap-light';
}

export function getScoreRingColor(score: number) {
  if (score >= 80) return 'stroke-match';
  if (score >= 60) return 'stroke-partial';
  return 'stroke-gap';
}