import { DogType } from "../components/DogContext";
import {
  CheckboxType,
  QuestionType,
  QuizType,
  RatingType,
} from "../pages/quiz/quiz-data";
import { getAnswerFit } from "./dog-rating";
import { getItemMetadata } from "./item-metadata";

const MAX_FITS = 3;
// One step away on a five-step scale still counts as a fit.
const FIT_THRESHOLD = 0.75;

export interface Reason {
  category: string;
  trait: string;
  label: string;
  answer: number | string[];
  dogValue: number | string | string[];
  /** Whose answer this is about in a couple's quiz. Unset when it's both. */
  person?: 0 | 1;
}

export interface MatchExplanation {
  /** The answers the breed fits that count for the most, best first. */
  fits: Reason[];
  /** The answer that costs the breed the most, if any is a real mismatch. */
  miss: Reason | null;
}

interface Item extends Reason {
  fits: boolean;
  /** Shares of the points this person's answers could give. */
  gained: number;
  lost: number;
}

const getAnswer = (question: QuestionType): number | string[] =>
  "value" in question.question
    ? ((question.question as RatingType).value as number)
    : (question.question as CheckboxType).selected;

const getItems = (
  dog: DogType,
  questions: QuestionType[],
  person?: 0 | 1
): Item[] => {
  const answers = questions.map((question) => getAnswerFit(dog, question));
  const possible = answers.reduce((sum, a) => sum + (a?.maxPoints ?? 0), 0);
  return questions.flatMap((question, index) => {
    const answer = answers[index];
    if (!answer) return [];
    const { category, trait } = question;
    const metadata = getItemMetadata(category, trait);
    if (!metadata) return [];
    return [
      {
        category,
        trait,
        label: metadata.label,
        answer: getAnswer(question),
        dogValue: (dog as any)[category][trait],
        ...(person !== undefined && { person }),
        fits: answer.fit >= FIT_THRESHOLD,
        gained: (answer.fit * answer.maxPoints) / possible,
        lost: ((1 - answer.fit) * answer.maxPoints) / possible,
      },
    ];
  });
};

/** Joins two people's matching verdicts on the same question into one. */
const joinPeople = (items: Item[]): Item[] => {
  const joined: Item[] = [];
  for (const item of items) {
    const other = joined.find((j) => j.trait === item.trait && j.category === item.category);
    if (!other) {
      joined.push({ ...item });
      continue;
    }
    other.gained += item.gained;
    other.lost += item.lost;
    delete other.person;
  }
  return joined;
};

const toReason = ({ fits, gained, lost, ...reason }: Item): Reason => reason;

const explainMatch = (dog: DogType, quiz: QuizType): MatchExplanation => {
  const isCouple = quiz.mode === "couple" && !!quiz.person2Sections;
  const items = [
    ...getItems(
      dog,
      quiz.sections.flatMap((s) => s.questions),
      isCouple ? 0 : undefined
    ),
    ...(isCouple
      ? getItems(dog, quiz.person2Sections!.flatMap((s) => s.questions), 1)
      : []),
  ];

  const fits = joinPeople(items.filter((item) => item.fits)).sort(
    (a, b) => b.gained - a.gained
  );
  const misses = joinPeople(items.filter((item) => !item.fits)).sort(
    (a, b) => b.lost - a.lost
  );

  return {
    fits: fits.slice(0, MAX_FITS).map(toReason),
    miss: misses.length > 0 ? toReason(misses[0]) : null,
  };
};

export default explainMatch;
