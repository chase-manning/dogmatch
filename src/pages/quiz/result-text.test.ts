import { Reason } from "../../app/explain-match";
import { formatCouplePercents, formatReasons } from "./result-text";

const names: [string, string] = ["Ann", "Ben"];
const reason = (label: string, person?: 0 | 1): Reason => ({
  category: "",
  trait: "",
  label,
  answer: 1,
  dogValue: 1,
  person,
});

test("names whose answer it was only when it belongs to one partner", () => {
  const reasons = [reason("Size", 0), reason("Lifespan"), reason("Barking", 1)];
  expect(formatReasons(reasons, names)).toBe(
    "Size (Ann), Lifespan, Barking (Ben)"
  );
  expect(formatReasons([reason("Size")], undefined)).toBe("Size");
});

test("gives each partner their own percentage", () => {
  const rate = (percent: number) => ({
    dog: { rating: 0, elo: 0, score: 0, percent },
  });
  const ratings = {
    combined: rate(0.5),
    person1: rate(0.254),
    person2: rate(0.667),
  };
  expect(formatCouplePercents("dog", ratings, names)).toBe(
    "Ann: 25% · Ben: 67%"
  );
});
