import { breed } from "../test/breeds";
import { DogRatings } from "./dog-rating";
import {
  buildShareLink,
  getShareOrigin,
  parseSharedMatches,
} from "./share-link";

const ACCENTED = "petit-basset-griffon-vendéen";
const dogs = ["beagle", "shih-tzu", ACCENTED].map((id) => breed(id));
const rate = (percents: Record<string, number>): DogRatings =>
  Object.fromEntries(
    Object.entries(percents).map(([id, percent]) => [
      id,
      { rating: 0, elo: 0, score: 0, percent },
    ])
  );
const parse = (value: string | null, from = dogs) =>
  parseSharedMatches(value, from).map(({ dog, percent }) => [dog.id, percent]);

test("a link gives back the matches it was made from, in order", () => {
  const link = buildShareLink(
    "https://dogmatch.me",
    [dogs[1], dogs[2], dogs[0]],
    rate({ beagle: 0, "shih-tzu": 0.876, [ACCENTED]: 1 })
  );
  expect(link).toBe(
    "https://dogmatch.me/results?m=shih-tzu-88,petit-basset-griffon-vend%C3%A9en-100,beagle-0"
  );
  expect(parse(new URL(link).searchParams.get("m"))).toEqual([
    ["shih-tzu", 88],
    [ACCENTED, 100],
    ["beagle", 0],
  ]);
});

test("links hold ten matches at most, both ways", () => {
  const many = Array.from({ length: 12 }, (_, i) => breed(`dog-${i}`));
  const ratings = rate(Object.fromEntries(many.map(({ id }) => [id, 0.5])));
  const link = buildShareLink("", many, ratings);
  expect(link.split(",")).toHaveLength(10);
  const long = many.map(({ id }) => `${id}-50`).join(",");
  expect(parse(long, many)).toHaveLength(10);
});

test("ignores unknown, malformed and repeated entries", () => {
  expect(
    parse("unicorn-90,beagle,beagle-,beagle-x,-5,,beagle-70,beagle-20")
  ).toEqual([["beagle", 70]]);
  expect(parse("beagle--5")).toEqual([]);
  expect(parse("")).toEqual([]);
  expect(parse(null)).toEqual([]);
});

test("keeps percentages between 0 and 100", () => {
  expect(parse("beagle-250,shih-tzu-0")).toEqual([
    ["beagle", 100],
    ["shih-tzu", 0],
  ]);
});

test("recognises an accented id typed as two characters", () => {
  expect(parse(`${ACCENTED.normalize("NFD")}-61`)).toEqual([[ACCENTED, 61]]);
});

test("shares the main address from the live site, and the current one elsewhere", () => {
  const origin = (url: string) => getShareOrigin(new URL(url) as any);
  expect(origin("https://dogmatch.me/quiz")).toBe("https://dogmatch.me");
  expect(origin("https://www.dogmatch.me/quiz")).toBe("https://dogmatch.me");
  expect(origin("http://localhost:3000/quiz")).toBe("http://localhost:3000");
});
