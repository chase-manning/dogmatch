import {
  QuestionType,
  QuizType,
  SectionType,
} from "../pages/quiz/quiz-data";
import { answeredCount, MIN_ANSWERS } from "./dog-rating";
import triggerEvent, { SECTION_COMPLETE_EVENT } from "./trigger-event";

/** The section on screen, whoever's turn it is. */
export const getActiveSection = (quiz: QuizType): SectionType => {
  if (quiz.couplePhase === "person2Visual") return quiz.person2VisualSection!;
  if (quiz.couplePhase === "person2")
    return quiz.person2Sections![quiz.sectionIndex];
  return quiz.sections[quiz.sectionIndex];
};

/** Changes one question in the section on screen. */
export const updateQuestion = (
  quiz: QuizType,
  questionIndex: number,
  changes: Partial<QuestionType>
): QuizType => {
  const active = getActiveSection(quiz);
  const updated: SectionType = {
    ...active,
    questions: active.questions.map((question, index) =>
      index === questionIndex ? { ...question, ...changes } : question
    ),
  };
  const replace = (section: SectionType) =>
    section === active ? updated : section;

  return {
    ...quiz,
    sections: quiz.sections.map(replace),
    ...(quiz.person2Sections && {
      person2Sections: quiz.person2Sections.map(replace),
    }),
    ...(quiz.person2VisualSection && {
      person2VisualSection: replace(quiz.person2VisualSection),
    }),
  };
};

/** Counts the section on screen as done, once however often it's revisited. */
export const completeSection = (quiz: QuizType): QuizType => {
  const { label } = getActiveSection(quiz);
  const isPerson2 =
    quiz.couplePhase === "person2" || quiz.couplePhase === "person2Visual";
  const section = isPerson2 ? `${label} (partner 2)` : label;
  const completedSections = quiz.completedSections ?? [];
  if (completedSections.includes(section)) return quiz;
  triggerEvent(SECTION_COMPLETE_EVENT, { section, mode: quiz.mode });
  return { ...quiz, completedSections: [...completedSections, section] };
};

export interface MissingAnswers {
  /** Who is short of answers in a couple's quiz. */
  person: 0 | 1;
  /** How many more answers they have to give. */
  needed: number;
}

/** Whose answers are holding up the results, for a quiz that can't show them. */
export const getMissingAnswers = (quiz: QuizType): MissingAnswers => {
  const answered = answeredCount(quiz.sections);
  if (quiz.mode === "solo" || answered < MIN_ANSWERS)
    return { person: 0, needed: MIN_ANSWERS - answered };
  return {
    person: 1,
    needed: MIN_ANSWERS - answeredCount(quiz.person2Sections!),
  };
};

/**
 * Takes whoever is short of answers back to their questions: to the section
 * they were on, or else to the first one they left blank.
 */
export const backToQuestions = (quiz: QuizType): QuizType => {
  const isPerson2 = getMissingAnswers(quiz).person === 1;
  const sections = isPerson2 ? quiz.person2Sections! : quiz.sections.slice(0, -1);
  const couplePhase =
    quiz.mode === "couple" ? (isPerson2 ? "person2" : "person1") : undefined;
  const wasAnswering =
    quiz.couplePhase === couplePhase && quiz.sectionIndex < sections.length;
  const firstBlank = sections.findIndex(
    (section) => answeredCount([section]) === 0
  );
  return {
    ...quiz,
    showResults: false,
    couplePhase,
    sectionIndex: wasAnswering ? quiz.sectionIndex : Math.max(0, firstBlank),
  };
};
