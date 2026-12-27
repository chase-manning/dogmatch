import { DogType } from "../components/DogContext";
import {
  CheckboxType,
  LooksType,
  QuestionType,
  QuizType,
  RatingType,
  SectionType,
} from "../pages/quiz/quiz-data";
import { getItemMetadata, ItemType } from "./item-metadata";

const MIN_LOOKS_PERCENT = 0.05; // 5%
const MAX_LOOKS_PERCENT = 0.5; // 50%

// Geometrically-spaced weights so each step is a consistent ~50% increase.
// Preserves the 5:1 max/min ratio (r^4 = 5, r ≈ 1.495).
const IMPORTANCE_WEIGHTS = [1.0, 1.5, 2.24, 3.34, 5.0];
const getImportanceWeight = (importance: number | null): number => {
  const clamped = Math.max(1, Math.min(5, Math.round(importance || 3)));
  return IMPORTANCE_WEIGHTS[clamped - 1];
};

export interface DogRatingType {
  /** How well the breed fits the answers, from 0 (worst breed) to 1 (best). */
  rating: number;
  /** How well the breed did in the photo round, from 0 to 1. */
  elo: number;
  /** Answers and photos blended. Decides the order breeds are ranked in. */
  score: number;
  /** Share of the points these answers could give, from 0 to 1. For display. */
  percent: number;
}

export type DogRatings = Record<string, DogRatingType>;

/**
 * The fewest answers that give a useful ranking. Below this, many breeds tie
 * and several can score 100%.
 */
export const MIN_ANSWERS = 6;

export interface AnswerFit {
  /** How well the breed fits this answer, from 0 to 1. */
  fit: number;
  /** The most points this answer can add. */
  maxPoints: number;
}

/**
 * "I don't mind any amount" fits every breed, so it says nothing about which one
 * suits someone. Counting it would only push every percentage up.
 */
const saysNothing = ({ category, trait, question }: QuestionType): boolean =>
  !!getItemMetadata(category, trait)?.isLimit &&
  (question as RatingType).value === 5;

/**
 * How well one breed fits one answer, or null when the question was skipped,
 * left blank, fits every breed or isn't part of the score.
 */
export const getAnswerFit = (
  dog: DogType,
  answer: QuestionType
): AnswerFit | null => {
  const { category, trait, question, importance, skipped } = answer;
  if (skipped || saysNothing(answer)) return null;
  const metadata = getItemMetadata(category, trait);
  if (!metadata) throw new Error("metadata not found");
  const dogValue = (dog as any)[category]?.[trait];
  const weight = getImportanceWeight(importance);

  if (metadata.type === ItemType.RATING) {
    const { value } = question as RatingType;
    if (!value) return null;
    const above = dogValue - value;
    const distance = metadata.isLimit ? Math.max(0, above) : Math.abs(above);
    return { fit: (4 - distance) / 4, maxPoints: weight * 4 };
  }

  if (metadata.type === ItemType.STRING) {
    const { selected } = question as CheckboxType;
    if (selected.length === 0) return null;
    return { fit: selected.includes(dogValue) ? 1 : 0, maxPoints: weight * 2 };
  }

  if (metadata.type === ItemType.LIST) {
    const { selected } = question as CheckboxType;
    if (selected.length === 0) return null;
    const possible = Math.min(selected.length, dogValue.length);
    const matching = dogValue.filter((t: string) => selected.includes(t));
    return { fit: matching.length / possible, maxPoints: weight * possible };
  }

  return null;
};

const getQuestions = (sections: SectionType[]): QuestionType[] =>
  sections.flatMap((section) => section.questions);

const isAnswered = (question: QuestionType): boolean => {
  if (question.skipped || saysNothing(question)) return false;
  const type = getItemMetadata(question.category, question.trait)?.type;
  if (type === ItemType.RATING) return !!(question.question as RatingType).value;
  if (type === ItemType.STRING || type === ItemType.LIST)
    return (question.question as CheckboxType).selected.length > 0;
  return false;
};

export const answeredCount = (sections: SectionType[]): number =>
  getQuestions(sections).filter(isAnswered).length;

/** Everyone taking the quiz has given enough answers to rank breeds. */
export const canShowResults = (quiz: QuizType): boolean =>
  answeredCount(quiz.sections) >= MIN_ANSWERS &&
  (quiz.mode !== "couple" ||
    answeredCount(quiz.person2Sections ?? []) >= MIN_ANSWERS);

const getLooksPercent = (questions: QuestionType[]): number => {
  const question = questions.find(
    ({ category, trait }) =>
      getItemMetadata(category, trait)?.type === ItemType.IMPORTANCE
  );
  if (!question) throw new Error("Importance question not found");
  const { value } = question.question as RatingType;
  const importance = (!question.skipped && value) || 3;
  return (
    (MAX_LOOKS_PERCENT - MIN_LOOKS_PERCENT) * ((importance - 1) / 4) +
    MIN_LOOKS_PERCENT
  );
};

interface AnswerPoints {
  points: Record<string, number>;
  /** The most points any breed could get from these answers. */
  possible: number;
  min: number;
  range: number;
}

const getAnswerPoints = (
  dogs: DogType[],
  sections: SectionType[]
): AnswerPoints => {
  const questions = getQuestions(sections);
  const points: Record<string, number> = {};
  let possible = 0;
  dogs.forEach((dog, index) => {
    points[dog.id] = 0;
    for (const question of questions) {
      const answer = getAnswerFit(dog, question);
      if (!answer) continue;
      points[dog.id] += answer.fit * answer.maxPoints;
      if (index === 0) possible += answer.maxPoints;
    }
  });
  const all = Object.values(points);
  const min = all.length > 0 ? Math.min(...all) : 0;
  const max = all.length > 0 ? Math.max(...all) : 0;
  return { points, possible, min, range: max - min };
};

/** One person's photo round, and how much of the score it decides. */
interface Looks {
  elos: Record<string, number>;
  percent: number;
  /** The best score within reach: lower when no photos were compared. */
  reachable: number;
}

const getLooks = (
  dogs: DogType[],
  sections: SectionType[],
  visualSection: SectionType
): Looks => {
  const visual = visualSection.questions.find(
    ({ category, trait }) =>
      getItemMetadata(category, trait)?.type === ItemType.TOURNAMENT
  );
  const dogElos = (visual?.question as LooksType | undefined)?.dogElos ?? {};
  const raw = dogs.map((dog) => dogElos[dog.id]?.elo || 1500);
  const min = Math.min(...raw);
  const range = Math.max(...raw) - min;
  const elos: Record<string, number> = {};
  dogs.forEach((dog, i) => {
    elos[dog.id] = range > 0 ? (raw[i] - min) / range : 0;
  });
  const percent = getLooksPercent(getQuestions(sections));
  return { elos, percent, reachable: range > 0 ? 1 : 1 - percent };
};

const average = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0) / values.length;

const blend = (
  dogs: DogType[],
  { points, possible, min, range }: AnswerPoints,
  looks: Looks[]
): DogRatings => {
  const reachable = average(looks.map((l) => l.reachable));
  const ratings: DogRatings = {};
  for (const { id } of dogs) {
    const rating = range > 0 ? (points[id] - min) / range : 0;
    const score = average(
      looks.map((l) => rating * (1 - l.percent) + l.elos[id] * l.percent)
    );
    ratings[id] = {
      rating,
      elo: average(looks.map((l) => l.elos[id])),
      score,
      // The score puts the best breed at the top whatever the answers were.
      // Putting it back on the points scale shows how good that match is, and
      // can't change the order, because every breed is scaled the same way.
      percent: possible > 0 ? (min + (range * score) / reachable) / possible : 0,
    };
  }
  return ratings;
};

const getVisualSection = (quiz: QuizType): SectionType =>
  quiz.sections[quiz.sections.length - 1];

const dogRating = (dogs: DogType[], quiz: QuizType): DogRatings =>
  blend(dogs, getAnswerPoints(dogs, quiz.sections), [
    getLooks(dogs, quiz.sections, getVisualSection(quiz)),
  ]);

export interface CoupleRatings {
  /** Both people's answers and photos together. Decides the ranking. */
  combined: DogRatings;
  /** Each person's own answers and photos only. */
  person1: DogRatings;
  person2: DogRatings;
}

export const coupleDogRating = (
  dogs: DogType[],
  quiz: QuizType
): CoupleRatings => {
  const { person2Sections, person2VisualSection } = quiz;
  if (!person2Sections || !person2VisualSection) {
    throw new Error("coupleDogRating requires both of person 2's sections");
  }

  const looks1 = getLooks(dogs, quiz.sections, getVisualSection(quiz));
  const looks2 = getLooks(dogs, person2Sections, person2VisualSection);

  return {
    combined: blend(
      dogs,
      getAnswerPoints(dogs, [...quiz.sections, ...person2Sections]),
      [looks1, looks2]
    ),
    person1: blend(dogs, getAnswerPoints(dogs, quiz.sections), [looks1]),
    person2: blend(dogs, getAnswerPoints(dogs, person2Sections), [looks2]),
  };
};

/** Best match first. Never sorts in place: every page shares the breed list. */
export const rankDogs = (dogs: DogType[], ratings: DogRatings): DogType[] =>
  [...dogs].sort((a, b) => ratings[b.id].score - ratings[a.id].score);

export default dogRating;
