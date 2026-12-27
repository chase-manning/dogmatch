import { DogType } from "../components/DogContext";
import {
  buildNonVisualSections,
  buildVisualSection,
  CheckboxType,
  QuizType,
  RatingType,
  SectionType,
} from "../pages/quiz/quiz-data";

type Overrides = {
  [K in "general" | "physical" | "behavior" | "care"]?: Partial<DogType[K]>;
};

/** A middle-of-the-road breed: every rating is 3 unless overridden. */
export const breed = (id: string, overrides: Overrides = {}): DogType => {
  const photos = { indoors: "", outdoors: "", studio: "" };
  return {
    id,
    general: {
      name: id,
      group: "Companion",
      personalityTraits: ["Loyal", "Calm", "Clever"],
      shortDescription: "",
      longDescription: "",
      popularity: 3,
      height: 20,
      weight: 50,
      lifespan: 12,
      ...overrides.general,
    },
    physical: {
      size: 3,
      lifespan: 3,
      droolingFrequency: 3,
      coatStyle: "Straight",
      coatTexture: "Smooth",
      coatLength: 3,
      doubleCoat: false,
      ...overrides.physical,
    },
    behavior: {
      familyAffection: 3,
      childFriendly: 3,
      dogSociability: 3,
      friendlinessToStrangers: 3,
      playfulness: 3,
      protectiveInstincts: 3,
      adaptability: 3,
      barkingFrequency: 3,
      ...overrides.behavior,
    },
    care: {
      sheddingAmount: 3,
      groomingFrequency: 3,
      exerciseNeeds: 3,
      mentalStimulationNeeds: 3,
      trainingDifficulty: 3,
      ...overrides.care,
    },
    images: { small: photos, large: photos },
  };
};

export interface Answer {
  value?: number;
  selected?: string[];
  importance?: number;
  skipped?: boolean;
}

export const answer = (
  dogs: DogType[],
  answers: Record<string, Answer>
): SectionType[] => {
  const sections = buildNonVisualSections(dogs);
  for (const { questions } of sections) {
    for (const question of questions) {
      const given = answers[question.trait];
      if (!given) continue;
      if (given.value) (question.question as RatingType).value = given.value;
      if (given.selected)
        (question.question as CheckboxType).selected = given.selected;
      question.importance = given.importance ?? null;
      if (given.skipped) question.skipped = true;
    }
  }
  return sections;
};

export const photos = (
  dogs: DogType[],
  elos: Record<string, number> = {}
): SectionType => {
  const section = buildVisualSection(dogs);
  const { question } = section.questions[0];
  if ("dogElos" in question)
    for (const [id, elo] of Object.entries(elos))
      question.dogElos[id] = { elo, rounds: 1 };
  return section;
};

export const soloQuiz = (
  dogs: DogType[],
  answers: Record<string, Answer>,
  elos?: Record<string, number>
): QuizType => ({
  version: 3,
  sectionIndex: 0,
  showResults: false,
  started: true,
  mode: "solo",
  sections: [...answer(dogs, answers), photos(dogs, elos)],
});

export const coupleQuiz = (
  dogs: DogType[],
  answers1: Record<string, Answer>,
  answers2: Record<string, Answer>
): QuizType => ({
  ...soloQuiz(dogs, answers1),
  mode: "couple",
  coupleNames: ["Ann", "Ben"],
  couplePhase: "person1",
  person2Sections: answer(dogs, answers2),
  person2VisualSection: photos(dogs),
});
