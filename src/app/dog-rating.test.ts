import { answer, Answer, breed, coupleQuiz, soloQuiz } from "../test/breeds";
import dogRating, {
  answeredCount,
  canShowResults,
  coupleDogRating,
  MIN_ANSWERS,
  rankDogs,
} from "./dog-rating";

const LIMIT_TRAITS = [
  "droolingFrequency",
  "barkingFrequency",
  "sheddingAmount",
  "groomingFrequency",
  "trainingDifficulty",
];

const tidy = breed("tidy", {
  physical: { droolingFrequency: 1 },
  behavior: { barkingFrequency: 1 },
  care: { sheddingAmount: 1, groomingFrequency: 1, trainingDifficulty: 1 },
});
const messy = breed("messy", {
  physical: { droolingFrequency: 5 },
  behavior: { barkingFrequency: 5 },
  care: { sheddingAmount: 5, groomingFrequency: 5, trainingDifficulty: 5 },
});

describe("questions about what someone can put up with", () => {
  test.each(LIMIT_TRAITS)("%s only counts against breeds above it", (trait) => {
    const dogs = [tidy, messy];
    const relaxed = dogRating(dogs, soloQuiz(dogs, { [trait]: { value: 5 } }));
    expect(relaxed.tidy).toEqual(relaxed.messy);

    const strict = dogRating(dogs, soloQuiz(dogs, { [trait]: { value: 1 } }));
    expect(strict.tidy.percent).toBe(1);
    expect(strict.messy.percent).toBe(0);
  });

  test("not minding doesn't raise the percentages or count as an answer", () => {
    const dogs = [tidy, messy];
    const size = { size: { value: 5 } };
    const dontMind = Object.fromEntries(
      LIMIT_TRAITS.map((trait) => [trait, { value: 5 }])
    );
    const quiz = soloQuiz(dogs, { ...size, ...dontMind });
    expect(dogRating(dogs, quiz)).toEqual(
      dogRating(dogs, soloQuiz(dogs, size))
    );
    expect(answeredCount(quiz.sections)).toBe(1);
  });

  test("other questions still count both ways", () => {
    const dogs = [
      breed("small", { physical: { size: 1 } }),
      breed("big", { physical: { size: 5 } }),
    ];
    const ratings = dogRating(dogs, soloQuiz(dogs, { size: { value: 5 } }));
    expect(ratings.small.percent).toBe(0);
    expect(ratings.big.percent).toBe(1);
  });
});

describe("skipped questions", () => {
  const dogs = [
    breed("small", { physical: { size: 1 }, care: { exerciseNeeds: 5 } }),
    breed("big", { physical: { size: 5 }, care: { exerciseNeeds: 1 } }),
  ];

  test("an answer given before skipping has no effect", () => {
    const answers = { exerciseNeeds: { value: 5 } };
    const skipped = { size: { value: 5, importance: 5, skipped: true } };
    expect(dogRating(dogs, soloQuiz(dogs, { ...answers, ...skipped }))).toEqual(
      dogRating(dogs, soloQuiz(dogs, answers))
    );
  });

  test("skipping how much looks matter falls back to the default", () => {
    const elos = { small: 1400, big: 1600 };
    const size = { value: 1 };
    const rate = (looksImportance: Answer) =>
      dogRating(dogs, soloQuiz(dogs, { size, looksImportance }, elos));
    expect(rate({ value: 5, skipped: true })).toEqual(rate({}));
    expect(rate({ value: 5 })).not.toEqual(rate({}));
  });
});

describe("the match percentage", () => {
  const dogs = [1, 2, 3, 4, 5].map((n) =>
    breed(`size${n}`, { physical: { size: n }, care: { exerciseNeeds: 6 - n } })
  );

  test("is the share of possible points when no photos were compared", () => {
    for (const looks of [1, 2, 3, 4, 5]) {
      const ratings = dogRating(
        dogs,
        soloQuiz(dogs, {
          size: { value: 1 },
          exerciseNeeds: { value: 1 },
          looksImportance: { value: looks },
        })
      );
      for (const { id } of dogs) expect(ratings[id].percent).toBeCloseTo(0.5);
    }
  });

  test("keeps the ranking and stays between 0 and 1 with photos", () => {
    const ratings = dogRating(
      dogs,
      soloQuiz(
        dogs,
        { size: { value: 2 }, looksImportance: { value: 4 } },
        { size1: 1500, size2: 1450, size3: 1620, size4: 1480, size5: 1550 }
      )
    );
    const percents = rankDogs(dogs, ratings).map((d) => ratings[d.id].percent);
    expect(percents).toEqual([...percents].sort((a, b) => b - a));
    expect(Math.max(...percents)).toBeLessThanOrEqual(1);
    expect(Math.min(...percents)).toBeGreaterThanOrEqual(0);
  });

  test("is 0 rather than broken with no answers or no breeds", () => {
    const ratings = dogRating(dogs, soloQuiz(dogs, {}));
    for (const { id } of dogs) expect(ratings[id].percent).toBe(0);
    expect(dogRating([], soloQuiz([], {}))).toEqual({});
  });
});

describe("couples", () => {
  const dogs = [
    breed("small", { physical: { size: 1 } }),
    breed("medium", { physical: { size: 3 } }),
    breed("big", { physical: { size: 5 } }),
  ];
  const quiz = coupleQuiz(
    dogs,
    { size: { value: 1 } },
    { size: { value: 5, importance: 5 } }
  );

  test("each person's number comes from their own answers", () => {
    const { person1, person2 } = coupleDogRating(dogs, quiz);
    expect(person1.small.percent).toBe(1);
    expect(person1.big.percent).toBe(0);
    expect(person2.small.percent).toBe(0);
    expect(person2.big.percent).toBe(1);
  });

  test("the joint ranking weighs both people's answers", () => {
    const { combined } = coupleDogRating(dogs, quiz);
    expect(rankDogs(dogs, combined).map((d) => d.id)).toEqual([
      "big",
      "medium",
      "small",
    ]);
  });
});

test("ranking leaves the shared breed list alone", () => {
  const dogs = [
    breed("a", { physical: { size: 1 } }),
    breed("b", { physical: { size: 5 } }),
  ];
  rankDogs(dogs, dogRating(dogs, soloQuiz(dogs, { size: { value: 5 } })));
  expect(dogs.map((d) => d.id)).toEqual(["a", "b"]);
});

describe("having enough answers for results", () => {
  const dogs = [breed("a")];
  const answers = (count: number) =>
    Object.fromEntries(
      [
        "size",
        "lifespan",
        "playfulness",
        "adaptability",
        "childFriendly",
        "exerciseNeeds",
      ]
        .slice(0, count)
        .map((trait) => [trait, { value: 3 }])
    );
  const tooFew = answers(MIN_ANSWERS - 1);
  const enough = answers(MIN_ANSWERS);

  test("skipped questions and the looks question don't count", () => {
    const coat = { coatStyle: { selected: ["Straight"] } };
    expect(answeredCount(answer(dogs, { ...tooFew, ...coat }))).toBe(6);
    const more = {
      looksImportance: { value: 3 },
      popularity: { value: 3, skipped: true },
    };
    expect(answeredCount(answer(dogs, { ...tooFew, ...more }))).toBe(5);
  });

  test("everyone needs enough", () => {
    expect(canShowResults(soloQuiz(dogs, tooFew))).toBe(false);
    expect(canShowResults(soloQuiz(dogs, enough))).toBe(true);
    expect(canShowResults(coupleQuiz(dogs, enough, tooFew))).toBe(false);
    expect(canShowResults(coupleQuiz(dogs, enough, enough))).toBe(true);
  });
});
