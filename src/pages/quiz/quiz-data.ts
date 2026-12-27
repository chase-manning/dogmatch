import { getQuizDataCache, QUIZ_VERSION } from "../../app/quiz-data-cache";
import { DogType } from "../../components/DogContext";

export interface EloType {
  elo: number;
  rounds: number;
}

export type DogElos = Record<string, EloType>;

export interface LooksType {
  dogElos: DogElos;
  rounds: number;
}

export interface RatingType {
  value: number | null;
}

export interface CheckboxType {
  options: string[];
  selected: string[];
}

export interface QuestionType {
  category: string;
  trait: string;
  question: RatingType | CheckboxType | LooksType;
  importance: number | null;
  skipped?: boolean;
}

export interface SectionType {
  label: string;
  questions: QuestionType[];
}

export type CouplePhase =
  | "person1"
  | "handoff1"
  | "person2"
  | "handoff2"
  | "person1Visual"
  | "handoff3"
  | "person2Visual";

export interface QuizType {
  version: number;
  sectionIndex: number;
  showResults: boolean;
  started: boolean;
  /** This quiz's results have already been counted in analytics. */
  completed?: boolean;
  /** Sections already counted in analytics. */
  completedSections?: string[];
  sections: SectionType[];
  mode: "solo" | "couple";
  coupleNames?: [string, string];
  couplePhase?: CouplePhase;
  person2Sections?: SectionType[];
  person2VisualSection?: SectionType;
}

export const buildNonVisualSections = (
  dogs: DogType[]
): SectionType[] => {
  const allPersonalityTraits: string[] = [];
  const allCoatStyles: string[] = [];
  const allCoatTextures: string[] = [];
  for (const dog of dogs) {
    const { personalityTraits } = dog.general;
    const { coatStyle, coatTexture } = dog.physical;
    if (!allCoatStyles.includes(coatStyle)) allCoatStyles.push(coatStyle);
    if (!allCoatTextures.includes(coatTexture))
      allCoatTextures.push(coatTexture);
    for (const trait of personalityTraits) {
      if (!allPersonalityTraits.includes(trait))
        allPersonalityTraits.push(trait);
    }
  }

  return [
    {
      label: "General",
      questions: [
        { category: "physical", trait: "size", question: { value: null }, importance: null },
        { category: "behavior", trait: "barkingFrequency", question: { value: null }, importance: null },
        { category: "general", trait: "personalityTraits", question: { options: allPersonalityTraits, selected: [] }, importance: null },
        { category: "general", trait: "popularity", question: { value: null }, importance: null },
        { category: "behavior", trait: "adaptability", question: { value: null }, importance: null },
        { category: "custom", trait: "looksImportance", question: { value: null }, importance: null },
      ],
    },
    {
      label: "Physical",
      questions: [
        { category: "physical", trait: "lifespan", question: { value: null }, importance: null },
        { category: "physical", trait: "coatStyle", question: { options: allCoatStyles, selected: [] }, importance: null },
        { category: "physical", trait: "coatTexture", question: { options: allCoatTextures, selected: [] }, importance: null },
        { category: "physical", trait: "coatLength", question: { value: null }, importance: null },
        { category: "physical", trait: "droolingFrequency", question: { value: null }, importance: null },
      ],
    },
    {
      label: "Behavioral",
      questions: [
        { category: "behavior", trait: "familyAffection", question: { value: null }, importance: null },
        { category: "behavior", trait: "childFriendly", question: { value: null }, importance: null },
        { category: "behavior", trait: "dogSociability", question: { value: null }, importance: null },
        { category: "behavior", trait: "playfulness", question: { value: null }, importance: null },
        { category: "behavior", trait: "protectiveInstincts", question: { value: null }, importance: null },
        { category: "behavior", trait: "friendlinessToStrangers", question: { value: null }, importance: null },
      ],
    },
    {
      label: "Care",
      questions: [
        { category: "care", trait: "exerciseNeeds", question: { value: null }, importance: null },
        { category: "care", trait: "sheddingAmount", question: { value: null }, importance: null },
        { category: "care", trait: "groomingFrequency", question: { value: null }, importance: null },
        { category: "care", trait: "trainingDifficulty", question: { value: null }, importance: null },
        { category: "care", trait: "mentalStimulationNeeds", question: { value: null }, importance: null },
      ],
    },
  ];
};

export const buildVisualSection = (dogs: DogType[]): SectionType => {
  const dogElos: DogElos = {};
  for (const dog of dogs) {
    dogElos[dog.id] = { elo: 1500, rounds: 0 };
  }
  return {
    label: "Visual",
    questions: [
      {
        category: "custom",
        trait: "looks",
        question: { dogElos, rounds: 0 },
        importance: null,
      },
    ],
  };
};

const reconcileQuestion = (
  saved: QuestionType,
  fresh: QuestionType | undefined
): QuestionType => {
  if (!fresh) return saved;
  if ("dogElos" in fresh.question) {
    const { dogElos, rounds } = saved.question as LooksType;
    const current: DogElos = {};
    for (const [id, elo] of Object.entries(fresh.question.dogElos))
      current[id] = dogElos?.[id] ?? elo;
    return { ...saved, question: { dogElos: current, rounds: rounds ?? 0 } };
  }
  if ("options" in fresh.question) {
    const { options } = fresh.question;
    const { selected } = saved.question as CheckboxType;
    return {
      ...saved,
      question: {
        options,
        selected: (selected ?? []).filter((s) => options.includes(s)),
      },
    };
  }
  return saved;
};

/**
 * Brings a saved quiz up to date with the current breeds, keeping every answer.
 * Breeds added since it was saved start level in the photo round.
 */
export const reconcileQuiz = (quiz: QuizType, dogs: DogType[]): QuizType => {
  if (dogs.length === 0) return quiz;
  const fresh = [
    ...buildNonVisualSections(dogs),
    buildVisualSection(dogs),
  ].flatMap((section) => section.questions);

  const reconcileSection = (section: SectionType): SectionType => ({
    ...section,
    questions: section.questions.map((question) =>
      reconcileQuestion(
        question,
        fresh.find(
          ({ category, trait }) =>
            category === question.category && trait === question.trait
        )
      )
    ),
  });

  return {
    ...quiz,
    sections: quiz.sections.map(reconcileSection),
    ...(quiz.person2Sections && {
      person2Sections: quiz.person2Sections.map(reconcileSection),
    }),
    ...(quiz.person2VisualSection && {
      person2VisualSection: reconcileSection(quiz.person2VisualSection),
    }),
  };
};

const getQuizData = (dogs: DogType[]): QuizType => {
  const cache = getQuizDataCache();
  if (cache) return reconcileQuiz(cache, dogs);

  return {
    version: QUIZ_VERSION,
    sectionIndex: 0,
    showResults: false,
    started: false,
    mode: "solo",
    sections: [...buildNonVisualSections(dogs), buildVisualSection(dogs)],
  };
};

export default getQuizData;
