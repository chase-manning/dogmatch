import { breed, coupleQuiz, soloQuiz } from "../test/breeds";
import explainMatch from "./explain-match";

const dog = breed("dog", {
  physical: { size: 1, droolingFrequency: 1 },
  care: { exerciseNeeds: 5 },
});
const traits = (reasons: { trait: string }[]) => reasons.map((r) => r.trait);

test("lists what counts most first, then the worst mismatch", () => {
  const { fits, miss } = explainMatch(
    dog,
    soloQuiz([dog], {
      playfulness: { value: 3, importance: 1 },
      size: { value: 1, importance: 5 },
      childFriendly: { value: 2, importance: 4 },
      adaptability: { value: 3, importance: 4 },
      exerciseNeeds: { value: 1, importance: 2 },
      popularity: { value: 5, importance: 1 },
    })
  );
  expect(traits(fits)).toEqual(["size", "adaptability", "childFriendly"]);
  expect(miss?.trait).toBe("exerciseNeeds");
  expect(miss).toMatchObject({ answer: 1, dogValue: 5 });
});

test("leaves out skipped answers and ones that fit every breed", () => {
  expect(
    explainMatch(
      dog,
      soloQuiz([dog], {
        size: { value: 1, skipped: true },
        droolingFrequency: { value: 5 },
      })
    )
  ).toEqual({ fits: [], miss: null });
});

test("says who each answer belongs to, unless it's both", () => {
  const { fits, miss } = explainMatch(
    dog,
    coupleQuiz(
      [dog],
      { size: { value: 1 }, adaptability: { value: 3 } },
      { size: { value: 5 }, adaptability: { value: 3 } }
    )
  );
  expect(fits.map((r) => [r.trait, r.person])).toEqual([
    ["adaptability", undefined],
    ["size", 0],
  ]);
  expect([miss?.trait, miss?.person]).toEqual(["size", 1]);
});
