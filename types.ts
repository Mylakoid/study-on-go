
export enum QuestionType {
  MCQ = 'MCQ',
  SHORT = 'SHORT',
  CONCEPTUAL = 'CONCEPTUAL'
}

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[]; // Only for MCQ
  correctAnswer?: string; // For auto-grading MCQ/Short
  explanation: string;
  conceptualKeyPoints?: string[];
}

export enum ChapterStatus {
  NEEDS_REVIEW = 'NEEDS_REVIEW',
  CONFIDENT = 'CONFIDENT',
  NEW = 'NEW'
}

export interface Chapter {
  id: string;
  title: string;
  content: string;
  status: ChapterStatus;
  questions: Question[];
  lastReviewed?: number;
  confidenceScore?: number; // 0-100
  // Spaced Repetition Fields
  nextReviewDate?: number;
  interval: number; // in days
  easeFactor: number; // multiplier
}

export interface StudyMaterial {
  id: string;
  title: string;
  sourceText?: string;
  chapters: Chapter[];
  createdAt: number;
  fileMimeType?: string;
  fileBase64?: string;
}

export interface AnswerFeedback {
  score: number;
  isCorrect: boolean;
  feedbackText: string;
  missingConcepts: string[];
  understoodConcepts: string[];
}

export type AppView = 'dashboard' | 'upload' | 'chapter-list' | 'study-mode';
