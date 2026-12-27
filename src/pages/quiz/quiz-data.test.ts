import quizCompletionPercent from "../../app/quiz-completion-percent";
import {
  getQuizDataCache,
  QUIZ_VERSION,
  writeQuizDataCache,
} from "../../app/quiz-data-cache";
import { breed, coupleQuiz, soloQuiz } from "../../test/breeds";
import { LooksType, reconcileQuiz, SectionType } from "./quiz-data";

const old = [breed("a"), breed("gone")];
const now = [
  breed("a", { general: { personalityTraits: ["Loyal", "Bold", "Clever"] } }),
  breed("new"),
];
const elos = (section?: SectionType) =>
  (section?.questions[0].question as LooksType).dogElos;

test("a saved quiz gains new breeds, loses old ones and keeps its answers", () => {
  const saved = soloQuiz(
    old,
    { size: { value: 4, importance: 2 }, personalityTraits: { selected: ["Calm"] } },
    { a: 1612 }
  );
  const before = JSON.stringify(saved);
  const quiz = reconcileQuiz(saved, now);
  expect(elos(quiz.sections[4])).toEqual({
    a: { elo: 1612, rounds: 1 },
    new: { elo: 1500, rounds: 0 },
  });
  expect(quiz.sections[0].questions[0]).toEqual(saved.sections[0].questions[0]);
  expect(quiz.sections[0].questions[2].question).toEqual({
    options: ["Loyal", "Bold", "Clever", "Calm"],
    selected: ["Calm"],
  });
  expect(JSON.stringify(saved)).toBe(before);
});

test("both people's photo rounds are brought up to date", () => {
  const quiz = reconcileQuiz(coupleQuiz(old, {}, {}), now);
  expect(Object.keys(elos(quiz.sections[4]))).toEqual(["a", "new"]);
  expect(Object.keys(elos(quiz.person2VisualSection))).toEqual(["a", "new"]);
});

test("a saved quiz is left alone until breeds have loaded", () => {
  const saved = soloQuiz(old, { size: { value: 4 } });
  expect(reconcileQuiz(saved, [])).toBe(saved);
});

test("skipped questions count as done", () => {
  const [general] = soloQuiz(old, { size: { skipped: true } }).sections;
  expect(quizCompletionPercent(general)).toBeCloseTo(1 / 6);
});

describe("the saved quiz", () => {
  const key = `dogmatch-quiz-data-${QUIZ_VERSION}`;
  afterEach(() => {
    jest.restoreAllMocks();
    localStorage.clear();
  });

  test("survives a round trip", () => {
    const quiz = soloQuiz(old, { size: { value: 4 } });
    writeQuizDataCache(quiz);
    expect(getQuizDataCache()).toEqual(quiz);
    writeQuizDataCache(null);
    expect(getQuizDataCache()).toBeNull();
  });

  test.each(["{broken", "{}", "[]", "7", '{"sections":{}}'])(
    "unreadable data (%s) counts as nothing saved",
    (value) => {
      localStorage.setItem(key, value);
      expect(getQuizDataCache()).toBeNull();
    }
  );

  test("blocked storage doesn't throw", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    expect(getQuizDataCache()).toBeNull();
    expect(() => writeQuizDataCache(null)).not.toThrow();
  });
});
