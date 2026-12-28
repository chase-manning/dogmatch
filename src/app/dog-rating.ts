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

/** How much photos count, from "Looks don't matter" to "very important". */
const LOOKS_WEIGHTS = [0, 0.15, 0.3, 0.45, 0.6];
/** Lets photos separate breeds whose answers tie, without doing much more. */
const MIN_PHOTO_SPREAD = 0.02;

// Geometrically-spaced weights so each step is a consistent ~50% increase.
// Preserves the 5:1 max/min ratio (r^4 = 5, r ≈ 1.495).
const IMPORTANCE_WEIGHTS = [1.0, 1.5, 2.24, 3.34, 5.0];
const VERY_IMPORTANT = 5;
const toFivePoints = (importance: number | null): number =>
  Math.max(1, Math.min(5, Math.round(importance || 3)));

/** Steps from a "very important" answer that cost a breed one step extra. */
const BIG_MISS = 2;

export interface DogRatingType {
  /**
   * Answers and photos together, from 0 (the worst breed) to 1 (the best).
   * Decides the order breeds are ranked in.
   */
  score: number;
  /**
   * The score as a share of the points the answers could give, from 0 to 1.
   * For display. Couples share one scale, averaged from both people's answers.
   */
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
  const points = toFivePoints(importance);
  const weight = IMPORTANCE_WEIGHTS[points - 1];
  // Missing a "very important" answer by a lot costs one step more, so those
  // answers have one step more to give. That keeps every fit from 0 to 1.
  const extraStep = points === VERY_IMPORTANT ? 1 : 0;

  if (metadata.type === ItemType.RATING) {
    const { value } = question as RatingType;
    if (!value) return null;
    const above = dogValue - value;
    const isBetter = above > 0 && !!metadata.moreIsWelcome;
    let lost = Math.abs(above);
    if (isBetter) lost = above / 2;
    else if (metadata.isLimit) lost = Math.max(0, above);
    if (lost >= BIG_MISS && !isBetter) lost += extraStep;
    const steps = 4 + extraStep;
    return { fit: (steps - lost) / steps, maxPoints: weight * steps };
  }

  if (metadata.type === ItemType.STRING) {
    const { selected } = question as CheckboxType;
    if (selected.length === 0) return null;
    return {
      fit: selected.includes(dogValue) ? 1 : 0,
      maxPoints: weight * (2 + extraStep),
    };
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
  if (type === ItemType.RATING)
    return !!(question.question as RatingType).value;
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

const getLooksWeight = (questions: QuestionType[]): number => {
  const question = questions.find(
    ({ category, trait }) =>
      getItemMetadata(category, trait)?.type === ItemType.IMPORTANCE
  );
  if (!question) throw new Error("Importance question not found");
  const { value } = question.question as RatingType;
  return LOOKS_WEIGHTS[toFivePoints(question.skipped ? null : value) - 1];
};

/** A number for each breed, by id. */
type Scores = Record<string, number>;

const getRange = (values: number[]): { min: number; max: number } =>
  values.length > 0
    ? { min: Math.min(...values), max: Math.max(...values) }
    : { min: 0, max: 0 };

/** Moves scores so the lowest is 0 and the highest is 1. */
const stretch = (scores: Scores): Scores => {
  const { min, max } = getRange(Object.values(scores));
  return Object.fromEntries(
    Object.entries(scores).map(([id, score]) => [
      id,
      max > min ? (score - min) / (max - min) : 0,
    ])
  );
};

/** The shares of the possible points that scores of 0 and 1 stand for. */
interface Scale {
  low: number;
  high: number;
}

interface AnswerScores {
  scores: Scores;
  scale: Scale;
}

const getAnswerScores = (
  dogs: DogType[],
  sections: SectionType[]
): AnswerScores => {
  const questions = getQuestions(sections);
  const points: Scores = {};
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
  const { min, max } = getRange(Object.values(points));
  return {
    scores: stretch(points),
    scale: {
      low: possible > 0 ? min / possible : 0,
      high: possible > 0 ? max / possible : 0,
    },
  };
};

/** One person's photo round. */
interface Photos {
  /** From 0 (liked least) to 1. Only has the breeds they were shown. */
  liked: Scores;
  weight: number;
}

const getPhotos = (
  dogs: DogType[],
  sections: SectionType[],
  visualSection: SectionType
): Photos => {
  const visual = visualSection.questions.find(
    ({ category, trait }) =>
      getItemMetadata(category, trait)?.type === ItemType.TOURNAMENT
  );
  const dogElos = (visual?.question as LooksType | undefined)?.dogElos ?? {};
  const elos: Scores = {};
  for (const { id } of dogs)
    if (dogElos[id]?.rounds > 0) elos[id] = dogElos[id].elo;
  const { min, max } = getRange(Object.values(elos));
  return {
    // Photos that all did equally well say nothing.
    liked: max > min ? stretch(elos) : {},
    weight: getLooksWeight(getQuestions(sections)),
  };
};

/**
 * Lets the photo round reorder the breeds it showed, but only as far as their
 * answers already differ. Those breeds were picked for fitting the answers, so
 * they differ little, and photos would otherwise decide almost everything.
 * Breeds that weren't shown keep the score their answers gave them.
 *
 * In a couple's quiz, `ranking` is the score both people's answers give. Their
 * breeds were picked by that, so it sets how far one person's photos can move
 * their own scores. That keeps the joint scores within the same limits.
 */
const addPhotos = (
  scores: Scores,
  { liked, weight }: Photos,
  ranking: Scores = scores
): Scores => {
  const shown = Object.keys(liked);
  if (shown.length === 0) return scores;
  const { min, max } = getRange(shown.map((id) => ranking[id]));
  const spread = Math.max(MIN_PHOTO_SPREAD, max - min);
  const middle = Math.min(
    1 - spread / 2,
    Math.max(spread / 2, (min + max) / 2)
  );
  const withPhotos = { ...scores };
  for (const id of shown) {
    const looks = middle + spread * (liked[id] - 0.5);
    const change = (looks - ranking[id]) * weight;
    withPhotos[id] = Math.min(1, Math.max(0, scores[id] + change));
  }
  return withPhotos;
};

const toRatings = (scores: Scores, { low, high }: Scale): DogRatings =>
  Object.fromEntries(
    Object.entries(scores).map(([id, score]) => [
      id,
      // Every breed's score is put on the same scale, so the percentages are
      // always in the order the breeds are ranked in.
      { score, percent: low + (high - low) * score },
    ])
  );

const getVisualSection = (quiz: QuizType): SectionType =>
  quiz.sections[quiz.sections.length - 1];

const dogRating = (dogs: DogType[], quiz: QuizType): DogRatings => {
  const { scores, scale } = getAnswerScores(dogs, quiz.sections);
  const photos = getPhotos(dogs, quiz.sections, getVisualSection(quiz));
  return toRatings(addPhotos(scores, photos), scale);
};

/**
 * Two people's scores as one: halfway between their average and whichever is
 * lower, so a breed they both like beats one that only one of them loves.
 */
const joinScores = (scores1: Scores, scores2: Scores): Scores =>
  Object.fromEntries(
    Object.entries(scores1).map(([id, score1]) => {
      const score2 = scores2[id];
      const average = (score1 + score2) / 2;
      return [id, (average + Math.min(score1, score2)) / 2];
    })
  );

export interface CoupleRatings {
  /** Both people's answers and photos together. Decides the ranking. */
  combined: DogRatings;
  /** Each person's own answers and photos, on the scale the couple shares. */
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

  // Each person's scores run from 0 to 1 before they are joined, so rating
  // everything "very important" doesn't give anyone more of a say.
  const answers1 = getAnswerScores(dogs, quiz.sections);
  const answers2 = getAnswerScores(dogs, person2Sections);
  const joint = joinScores(answers1.scores, answers2.scores);
  const scores1 = addPhotos(
    answers1.scores,
    getPhotos(dogs, quiz.sections, getVisualSection(quiz)),
    joint
  );
  const scores2 = addPhotos(
    answers2.scores,
    getPhotos(dogs, person2Sections, person2VisualSection),
    joint
  );

  // One scale for all three keeps the joint percentage between the two others.
  const scale = {
    low: (answers1.scale.low + answers2.scale.low) / 2,
    high: (answers1.scale.high + answers2.scale.high) / 2,
  };
  return {
    combined: toRatings(joinScores(scores1, scores2), scale),
    person1: toRatings(scores1, scale),
    person2: toRatings(scores2, scale),
  };
};

/** Best match first. Never sorts in place: every page shares the breed list. */
export const rankDogs = (dogs: DogType[], ratings: DogRatings): DogType[] =>
  [...dogs].sort((a, b) => ratings[b.id].score - ratings[a.id].score);

export default dogRating;
