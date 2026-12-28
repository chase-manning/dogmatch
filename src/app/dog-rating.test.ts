import { answer, Answer, breed, coupleQuiz, soloQuiz } from "../test/breeds";
import dogRating, {
  answeredCount,
  canShowResults,
  coupleDogRating,
  getAnswerFit,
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

describe("traits where more is welcome", () => {
  const traits = [
    ["childFriendly", "behavior"],
    ["familyAffection", "behavior"],
    ["adaptability", "behavior"],
    ["lifespan", "physical"],
  ] as const;

  test.each(traits)(
    "%s above the answer costs half as much",
    (trait, category) => {
      const rated = (value: number) =>
        breed("dog", { [category]: { [trait]: value } });
      const fit = (value: number, importance: number) =>
        getAnswerFit(rated(value), {
          category,
          trait,
          question: { value: 3 },
          importance,
        })!.fit;
      expect(fit(3, 3)).toBe(1);
      expect(fit(4, 3)).toBe(1 - 1 / 8);
      expect(fit(2, 3)).toBe(1 - 1 / 4);
      // Never a big miss, however important
      expect(fit(5, 5)).toBe(1 - 1 / 5);
      expect(fit(1, 5)).toBeCloseTo(1 - 3 / 5);
    }
  );
});

describe("very important answers", () => {
  const pointsLost = (size: number, importance: number) => {
    const { fit, maxPoints } = getAnswerFit(
      breed("dog", { physical: { size } }),
      {
        category: "physical",
        trait: "size",
        question: { value: 1 },
        importance,
      }
    )!;
    return (1 - fit) * maxPoints;
  };

  test("missing one by two steps or more costs a step extra", () => {
    const lost = [1, 2, 3, 4, 5].map((size) => pointsLost(size, 5) / 5);
    [0, 1, 3, 4, 5].forEach((steps, i) => expect(lost[i]).toBeCloseTo(steps));
    expect(pointsLost(5, 3)).toBeCloseTo(4 * 2.24);
  });

  test("so does the wrong coat", () => {
    const coat = (importance: number) => {
      const { fit, maxPoints } = getAnswerFit(breed("dog"), {
        category: "physical",
        trait: "coatStyle",
        question: { options: ["Curly", "Straight"], selected: ["Curly"] },
        importance,
      })!;
      return (1 - fit) * maxPoints;
    };
    expect(coat(5)).toBe(15);
    expect(coat(4)).toBeCloseTo(6.68);
  });
});

describe("the photo round", () => {
  // Five breeds that fit nearly as well as each other, and one that doesn't.
  const dogs = [5, 4.9, 4.8, 4.7, 4.6, 1].map((size, i) =>
    breed(`d${i}`, { physical: { size } })
  );
  const rate = (looks: number, elos: Record<string, number>) =>
    dogRating(
      dogs,
      soloQuiz(
        dogs,
        { size: { value: 5 }, looksImportance: { value: looks } },
        elos
      )
    );
  const likesWorst = { d0: 1300, d1: 1400, d2: 1500, d3: 1600, d4: 1700 };
  const order = (looks: number) =>
    rankDogs(dogs, rate(looks, likesWorst)).map((d) => d.id);

  test("changes nothing when looks don't matter", () => {
    expect(rate(1, likesWorst)).toEqual(rate(1, {}));
  });

  test("decides more the more looks matter", () => {
    expect(order(2)[0]).toBe("d0");
    expect(order(5)[0]).toBe("d4");
  });

  test("moves breeds no further than their answers differ", () => {
    const before = rate(5, {});
    const after = rate(5, likesWorst);
    for (const id of ["d0", "d1", "d2", "d3", "d4"]) {
      expect(after[id].score).toBeLessThanOrEqual(before.d0.score);
      expect(after[id].score).toBeGreaterThanOrEqual(before.d4.score);
    }
  });

  test("leaves breeds it didn't show alone", () => {
    const seen = { d0: 1400, d1: 1600 };
    const [before, after] = [rate(5, {}), rate(5, seen)];
    for (const id of ["d2", "d3", "d4", "d5"])
      expect(after[id]).toEqual(before[id]);
  });

  test("puts tied breeds in order, without passing 100%", () => {
    const tied = [
      breed("a"),
      breed("b"),
      breed("c"),
      breed("d", { physical: { size: 1 } }),
    ];
    const ratings = dogRating(
      tied,
      soloQuiz(tied, { size: { value: 3 } }, { a: 1400, b: 1500, c: 1600 })
    );
    expect(rankDogs(tied, ratings).map((d) => d.id)).toEqual([
      "c",
      "b",
      "a",
      "d",
    ]);
    expect(ratings.c.percent).toBeLessThanOrEqual(1);
  });

  test("says nothing when every photo did equally well", () => {
    expect(rate(5, { d0: 1500, d1: 1500 })).toEqual(rate(5, {}));
    expect(rate(5, { d3: 1700 })).toEqual(rate(5, {}));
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

  test("a breed that suits both beats one that only suits one", () => {
    const { combined } = coupleDogRating(dogs, quiz);
    expect(rankDogs(dogs, combined)[0].id).toBe("medium");
  });

  test("finding everything important gives nobody more of a say", () => {
    const rank = (importance: number) =>
      coupleDogRating(
        dogs,
        coupleQuiz(
          dogs,
          { size: { value: 1 }, playfulness: { value: 3 } },
          {
            size: { value: 5, importance },
            playfulness: { value: 3, importance },
          }
        )
      ).combined;
    // Not 5, which also makes big misses cost more.
    for (const { id } of dogs)
      expect(rank(4)[id].score).toBeCloseTo(rank(1)[id].score);
  });

  test("the joint percentage is between each person's own", () => {
    const wide = { size: { value: 1 } };
    const narrow = {
      size: { value: 5, importance: 1 },
      playfulness: { value: 3, importance: 5 },
      exerciseNeeds: { value: 1, importance: 5 },
    };
    const { combined, person1, person2 } = coupleDogRating(
      dogs,
      coupleQuiz(dogs, wide, narrow)
    );
    for (const { id } of dogs) {
      const own = [person1[id].percent, person2[id].percent];
      expect(combined[id].percent).toBeGreaterThanOrEqual(Math.min(...own));
      expect(combined[id].percent).toBeLessThanOrEqual(Math.max(...own));
    }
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
