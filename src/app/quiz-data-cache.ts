import { QuizType } from "../pages/quiz/quiz-data";

export const QUIZ_VERSION = 3;

const ID = `dogmatch-quiz-data-${QUIZ_VERSION}`;

// Storage can be blocked, full or hold something unreadable. None of those
// should stop anyone taking the quiz, so they all count as nothing saved.
export const getQuizDataCache = (): QuizType | null => {
  try {
    const quiz: QuizType | null = JSON.parse(localStorage.getItem(ID) ?? "null");
    return quiz && Array.isArray(quiz.sections) ? quiz : null;
  } catch {
    return null;
  }
};

export const writeQuizDataCache = (quiz: QuizType | null) => {
  try {
    localStorage.setItem(ID, JSON.stringify(quiz));
  } catch {}
};
