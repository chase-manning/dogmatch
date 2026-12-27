import { QuizType, RatingType } from "../pages/quiz/quiz-data";
import { Answer, breed, coupleQuiz, soloQuiz } from "../test/breeds";
import { canShowResults } from "./dog-rating";
import {
  backToQuestions,
  completeSection,
  getActiveSection,
  getMissingAnswers,
  updateQuestion,
} from "./quiz-progress";
import triggerEvent from "./trigger-event";

jest.mock("./trigger-event");

const dogs = [breed("a"), breed("b")];
const GENERAL: Record<string, Answer> = {
  size: { value: 2 },
  barkingFrequency: { value: 2 },
  popularity: { value: 2 },
  adaptability: { value: 2 },
};
const ENOUGH: Record<string, Answer> = {
  ...GENERAL,
  lifespan: { value: 2 },
  coatLength: { value: 2 },
};
const TOO_FEW: Record<string, Answer> = {
  ...ENOUGH,
  lifespan: { value: 2, skipped: true },
};

const on = (
  quiz: QuizType,
  couplePhase: QuizType["couplePhase"],
  sectionIndex: number
): QuizType => ({ ...quiz, couplePhase, sectionIndex });

describe("changing a question", () => {
  const couple = coupleQuiz(dogs, {}, {});
  test.each([
    ["the solo quiz", { ...soloQuiz(dogs, {}), sectionIndex: 1 }],
    ["person 1", on(couple, "person1", 1)],
    ["person 2", on(couple, "person2", 1)],
    ["person 1's photos", on(couple, "person1Visual", 4)],
    ["person 2's photos", on(couple, "person2Visual", 4)],
  ])("only changes the section on screen for %s", (_, quiz) => {
    const before = JSON.stringify(quiz);
    const question = getActiveSection(quiz).questions[0];
    const updated = updateQuestion(quiz, 0, { importance: 4 });

    expect(getActiveSection(updated).questions[0]).toEqual({
      ...question,
      importance: 4,
    });
    expect(JSON.stringify(quiz)).toBe(before);
    const count = JSON.stringify(updated).split('"importance":4').length - 1;
    expect(count).toBe(1);
  });

  test("answering a skipped question brings it back", () => {
    const quiz = soloQuiz(dogs, { size: { value: 2, skipped: true } });
    const updated = updateQuestion(quiz, 0, {
      question: { value: 5 },
      skipped: false,
    });
    const [size] = updated.sections[0].questions;
    expect((size.question as RatingType).value).toBe(5);
    expect(size.skipped).toBe(false);
  });
});

describe("counting completed sections", () => {
  beforeEach(() => (triggerEvent as jest.Mock).mockClear());

  test("counts each section once, however often it's left", () => {
    const quiz = completeSection(soloQuiz(dogs, {}));
    expect(completeSection(quiz)).toBe(quiz);
    completeSection({ ...quiz, sectionIndex: 1 });
    expect((triggerEvent as jest.Mock).mock.calls).toEqual([
      ["section_complete", { section: "General", mode: "solo" }],
      ["section_complete", { section: "Physical", mode: "solo" }],
    ]);
  });

  test("tells partners apart without sending their names", () => {
    const quiz = completeSection(coupleQuiz(dogs, {}, {}));
    completeSection(on(quiz, "person2", 0));
    completeSection(on(quiz, "person2Visual", 4));
    expect(
      (triggerEvent as jest.Mock).mock.calls.map(([, params]) => params)
    ).toEqual([
      { section: "General", mode: "couple" },
      { section: "General (partner 2)", mode: "couple" },
      { section: "Visual (partner 2)", mode: "couple" },
    ]);
  });
});

describe("too few answers for results", () => {
  test("says how many more are needed, and whose", () => {
    expect(getMissingAnswers(soloQuiz(dogs, {}))).toEqual({
      person: 0,
      needed: 6,
    });
    expect(getMissingAnswers(coupleQuiz(dogs, TOO_FEW, {}))).toEqual({
      person: 0,
      needed: 1,
    });
    const quiz = coupleQuiz(dogs, ENOUGH, TOO_FEW);
    expect(canShowResults(quiz)).toBe(false);
    expect(getMissingAnswers(quiz)).toEqual({ person: 1, needed: 1 });
  });

  test("goes back to the section that was being answered", () => {
    const quiz = { ...soloQuiz(dogs, {}), sectionIndex: 2, showResults: true };
    expect(backToQuestions(quiz)).toMatchObject({
      sectionIndex: 2,
      showResults: false,
    });
  });

  test("goes from the photos to the first section left blank", () => {
    const quiz = { ...soloQuiz(dogs, GENERAL), sectionIndex: 4 };
    expect(backToQuestions(quiz).sectionIndex).toBe(1);
  });

  test("goes to the start when no section is blank", () => {
    const quiz = soloQuiz(dogs, {
      size: { value: 1 },
      lifespan: { value: 1 },
      playfulness: { value: 1 },
      exerciseNeeds: { value: 1 },
    });
    expect(backToQuestions({ ...quiz, sectionIndex: 4 }).sectionIndex).toBe(0);
  });

  test("goes to whichever partner is short of answers", () => {
    expect(
      backToQuestions(on(coupleQuiz(dogs, GENERAL, {}), "person2Visual", 4))
    ).toMatchObject({ couplePhase: "person1", sectionIndex: 1 });
    expect(
      backToQuestions(on(coupleQuiz(dogs, ENOUGH, {}), "handoff1", 3))
    ).toMatchObject({ couplePhase: "person2", sectionIndex: 0 });
    expect(
      backToQuestions(on(coupleQuiz(dogs, ENOUGH, {}), "person2", 2))
    ).toMatchObject({ couplePhase: "person2", sectionIndex: 2 });
  });
});
