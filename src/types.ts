export interface Card {
  id: number;
  front: string;
  back: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  image?: string;
  explanation?: string;
}

export interface LeaderboardEntry {
  name: string;
  className: string;
  score: number;
  total: number;
  time: string;
  date: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  medals: number[]; // Array of medal IDs
}

export interface Stats {
  easy: number;
  medium: number;
  hard: number;
  totalReviewed: number;
  quizScore?: number;
  quizTotal?: number;
  idleDetected?: boolean;
  tooFastDetected?: boolean;
  averageTimePerQuestion?: number;
  maxTimePerQuestion?: number;
  minTimePerQuestion?: number;
  earnedMedalId?: number;
}

export interface SavedCode {
  code: string;
  name: string;
  type?: 'flashcard' | 'quiz';
}

export type StudyMode = 'normal' | 'spaced' | 'quiz';
export type Screen = 'setup' | 'loading' | 'study' | 'quiz' | 'summary';
export type Rating = 'easy' | 'medium' | 'hard';
