import { DogElos } from "../pages/quiz/quiz-data";
import { breed, coupleQuiz, photos, soloQuiz } from "../test/breeds";
import dogRating from "./dog-rating";
import {
  pickCandidates,
  playRound,
  rateForPhotos,
  TOTAL_ROUNDS,
} from "./photo-round";

// d0 fits a wish for a big dog best, then d1, and so on.
const dogs = Array.from({ length: 30 }, (_, i) =>
  breed(`d${i}`, { physical: { size: 5 - i / 10 } })
);
const quiz = soloQuiz(dogs, { size: { value: 5 } });
const ratings = dogRating(dogs, quiz);
const ids = (elos: DogElos, from = dogs) =>
  pickCandidates(from, ratings, elos).map((dog) => dog.id);

test("starts with the best matches, leaving the breed list alone", () => {
  const shuffled = [...dogs].reverse();
  expect(ids({}, shuffled)).toEqual(["d0", "d1", "d2", "d3"]);
  expect(shuffled[0].id).toBe("d29");
});

test("orders by score, not by the percentage on display", () => {
  const swapped = {
    ...ratings,
    d9: { ...ratings.d9, score: 2, percent: 0 },
  };
  expect(pickCandidates(dogs, swapped, {})[0].id).toBe("d9");
});

test("a breed with no photo score starts level", () => {
  const elos = playRound({}, ["new", "d0"]);
  expect(elos.new.rounds).toBe(1);
  expect(elos.new.elo).toBeGreaterThan(1500);
  expect(elos.new.elo + elos.d0.elo).toBeCloseTo(3000);
});

test("playing a round doesn't change the scores it was given", () => {
  const before = { d0: { elo: 1500, rounds: 0 }, d1: { elo: 1500, rounds: 0 } };
  playRound(before, ["d0", "d1"]);
  expect(before.d0).toEqual({ elo: 1500, rounds: 0 });
});

test("a whole photo round always has four different dogs to show", () => {
  let elos: DogElos = {};
  for (let round = 0; round < TOTAL_ROUNDS; round++) {
    const order = ids(elos);
    expect(new Set(order).size).toBe(4);
    elos = playRound(elos, order);
  }
  expect(Object.values(elos).every(({ rounds }) => rounds <= 3)).toBe(true);
});

test("running short of dogs shows whichever are left", () => {
  const few = dogs.slice(0, 5);
  const seen = { d0: { elo: 1500, rounds: 2 }, d1: { elo: 1500, rounds: 1 } };
  expect(ids(seen, few)).toHaveLength(4);
  expect(ids({}, dogs.slice(0, 2))).toEqual(["d0", "d1"]);
  expect(ids({}, [])).toEqual([]);
});

test("one partner's picks never change what the other is shown", () => {
  const size = { size: { value: 5 }, looksImportance: { value: 5 } };
  const couple = coupleQuiz(dogs, size, size);
  const picks = photos(dogs, { d0: 1300, d1: 1400, d2: 1700 });
  const person1Played = {
    ...couple,
    sections: [...couple.sections.slice(0, -1), picks],
  };
  const person2Played = { ...couple, person2VisualSection: picks };

  expect(rateForPhotos(dogs, person1Played, 2)).toEqual(
    rateForPhotos(dogs, couple, 2)
  );
  expect(rateForPhotos(dogs, person2Played, 1)).toEqual(
    rateForPhotos(dogs, couple, 1)
  );
  // Their own picks do count.
  expect(rateForPhotos(dogs, person1Played, 1)).not.toEqual(
    rateForPhotos(dogs, couple, 1)
  );
});
