import { breed } from "../../test/breeds";
import {
  countFilters,
  DirectoryState,
  getResults,
  parseDirectoryState,
  toQuery,
  withKnownOptions,
} from "./directory-state";

const DEFAULTS = parseDirectoryState("");

const dogs = [
  breed("pug", {
    general: { name: "Pug", popularity: 5, personalityTraits: ["Calm"] },
    physical: { size: 1, coatStyle: "Straight" },
  }),
  breed("great-dane", {
    general: { name: "Great Dane", popularity: 4 },
    physical: { size: 5, coatStyle: "Straight" },
  }),
  breed("toy-poodle", {
    general: { name: "Toy Poodle", popularity: 3 },
    physical: { size: 1, coatStyle: "Curly" },
  }),
  breed("standard-poodle", {
    general: { name: "Standard Poodle", popularity: 5 },
    physical: { size: 4, coatStyle: "Curly" },
  }),
];

const list = (changes: Partial<DirectoryState>) =>
  getResults(dogs, { ...DEFAULTS, ...changes }).map(({ id }) => id);

describe("the address", () => {
  test("is empty when nothing has been chosen", () => {
    expect(toQuery(DEFAULTS)).toBe("");
  });

  test("gives back exactly what was put in", () => {
    const state: DirectoryState = {
      page: 3,
      search: "vendéen & co, 100% ",
      sort: "size-desc",
      letters: ["A", "V"],
      ranges: { size: [2, 4], sheddingAmount: [1, 2] },
      coatStyle: ["Curly", "Wavy"],
      coatTexture: ["Silky"],
      personalityTraits: ["Calm", "Loyal"],
    };
    expect(parseDirectoryState(toQuery(state))).toEqual(state);
  });

  test("never uses a parameter that Google Analytics collects", () => {
    const names = new URLSearchParams(
      toQuery({ ...DEFAULTS, search: "pug", page: 2 })
    );
    for (const collected of ["q", "s", "search", "query", "keyword"])
      expect(names.has(collected)).toBe(false);
  });

  test.each([
    "q=pug",
    "page=0",
    "page=-2",
    "page=1.5",
    "page=1e3",
    "page=two",
    "sort=nope",
    "sort=__proto__",
    "letters=123<>é",
    "size=9-1",
    "size=4-2",
    "size=0-6",
    "size=3",
    "constructor=2-3",
    "__proto__=2-3",
    "%",
    "&&==",
  ])("ignores %s", (query) => {
    expect(parseDirectoryState(query)).toEqual(DEFAULTS);
  });

  test("keeps the good parts of a partly broken address", () => {
    const state = parseDirectoryState("page=x&size=2-3&care=9&letters=B!B");
    expect(state).toEqual({
      ...DEFAULTS,
      ranges: { size: [2, 3] },
      letters: ["B"],
    });
  });

  test("cuts off a very long search", () => {
    expect(parseDirectoryState(`name=${"a".repeat(5000)}`).search).toHaveLength(
      100
    );
  });

  test("drops coats and traits that no breed has", () => {
    const state = parseDirectoryState(
      "coatStyle=Curly&coatStyle=Scaly&personalityTraits=toString"
    );
    expect(withKnownOptions(state, dogs)).toEqual({
      ...DEFAULTS,
      coatStyle: ["Curly"],
    });
  });
});

describe("the results", () => {
  test("follow the chosen order", () => {
    expect(list({})).toEqual([
      "great-dane",
      "pug",
      "standard-poodle",
      "toy-poodle",
    ]);
    expect(list({ sort: "name-desc" })[0]).toBe("toy-poodle");
    expect(list({ sort: "size-desc" })[0]).toBe("great-dane");
    // Equally popular breeds keep the registry's order
    expect(list({ sort: "popularity-desc" }).slice(0, 2)).toEqual([
      "pug",
      "standard-poodle",
    ]);
  });

  test("use every filter together", () => {
    expect(list({ letters: ["P", "T"], ranges: { size: [1, 1] } })).toEqual([
      "pug",
      "toy-poodle",
    ]);
    expect(list({ coatStyle: ["Curly"], ranges: { size: [2, 5] } })).toEqual([
      "standard-poodle",
    ]);
    expect(list({ personalityTraits: ["Calm", "Loyal"] })).not.toContain("pug");
  });

  test("hide breeds that don't match a search, and sort the rest", () => {
    expect(list({ search: "poodle" })).toEqual([
      "standard-poodle",
      "toy-poodle",
    ]);
    expect(list({ search: "poodle", sort: "size-asc" })).toEqual([
      "toy-poodle",
      "standard-poodle",
    ]);
    expect(list({ search: "zzzzqqq" })).toEqual([]);
  });

  test("never reorder the shared list of breeds", () => {
    const before = dogs.map(({ id }) => id);
    list({ sort: "size-desc", search: "poodle" });
    expect(dogs.map(({ id }) => id)).toEqual(before);
  });
});

test("counts each slider and each list once", () => {
  expect(countFilters(DEFAULTS)).toBe(0);
  expect(
    countFilters({
      ...DEFAULTS,
      letters: ["A", "B"],
      ranges: { size: [1, 5], lifespan: [2, 5] },
      coatStyle: ["Curly"],
    })
  ).toBe(3);
});
