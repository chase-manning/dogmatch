import { breed } from "../test/breeds";
import searchDogs from "./search-dogs";

const NAMES: Record<string, string> = {
  "german-shepherd": "German Shepherd",
  "labrador-retriever": "Labrador Retriever",
  "golden-retriever": "Golden Retriever",
  labradoodle: "Labradoodle",
  chihuahua: "Chihuahua",
  dachshund: "Dachshund",
  bulldog: "Bulldog",
  "french-bulldog": "French Bulldog",
  "staffordshire-bull-terrier": "Staffordshire Bull Terrier",
  "american-staffordshire-terrier": "AmStaff",
  "alaskan-malamute": "Alaskan Malamute",
  "nova-scotia-duck-tolling-retriever": "Toller",
  "west-highland-white-terrier": "West Highland White Terrier",
  "russell-terrier": "Russell Terrier",
  "parson-russell-terrier": "Parson Russell Terrier",
  "irish-red-and-white-setter": "Irish Red and White Setter",
  "irish-setter": "Irish Setter",
  "chinese-shar-pei": "Chinese Shar-Pei",
  "shih-tzu": "Shih Tzu",
  "petit-basset-griffon-vendéen": "Petit Basset Griffon",
  "cavalier-king-charles-spaniel": "King Charles Spaniel",
  pug: "Pug",
  puggle: "Puggle",
};
const dogs = Object.entries(NAMES).map(([id, name]) =>
  breed(id, { general: { name } })
);
const search = (text: string) => searchDogs(dogs, text).map(({ id }) => id);

test("every name and id finds its own breed first", () => {
  for (const [id, name] of Object.entries(NAMES)) {
    expect(search(name)[0]).toBe(id);
    expect(search(name.toUpperCase())[0]).toBe(id);
    expect(search(id)[0]).toBe(id);
  }
});

test.each([
  ["cavalier", "cavalier-king-charles-spaniel"],
  ["american staffordshire terrier", "american-staffordshire-terrier"],
  ["GSD", "german-shepherd"],
  ["alsatian", "german-shepherd"],
  ["Lab", "labrador-retriever"],
  ["frenchie", "french-bulldog"],
  ["staffy", "staffordshire-bull-terrier"],
  ["westie", "west-highland-white-terrier"],
  ["sausage dog", "dachshund"],
  ["chiwawa", "chihuahua"],
  ["jack russell", "russell-terrier"],
  ["red setter", "irish-setter"],
])("the everyday name %s finds %s first", (text, id) => {
  expect(search(text)[0]).toBe(id);
});

test.each([
  ["golden retreiver", "golden-retriever"],
  ["german shepard", "german-shepherd"],
  ["labradro", "labrador-retriever"],
  ["shitzu", "shih-tzu"],
  ["french buldog", "french-bulldog"],
])("the typo %s finds %s first", (text, id) => {
  expect(search(text)[0]).toBe(id);
});

test("a typo is forgiven while the word is still being typed", () => {
  expect(search("retreiv").sort()).toEqual([
    "golden-retriever",
    "labrador-retriever",
    "nova-scotia-duck-tolling-retriever",
  ]);
});

test("accents, hyphens and spacing don't matter", () => {
  for (const text of ["shar pei", "SHAR-PEI", "sharpei"])
    expect(search(text)).toEqual(["chinese-shar-pei"]);
  for (const text of ["vendéen", "vendeen", "Vende\u0301en"])
    expect(search(text)).toEqual(["petit-basset-griffon-vendéen"]);
});

test("breed names beat nicknames on short searches", () => {
  expect(search("al")).toEqual(["alaskan-malamute", "german-shepherd"]);
});

test("a whole word beats the start of a longer one", () => {
  expect(search("bull")).toEqual([
    "staffordshire-bull-terrier",
    "bulldog",
    "french-bulldog",
  ]);
});

test("extra words like dog and puppy are ignored", () => {
  expect(search("pug puppy")).toEqual(["pug", "puggle"]);
  expect(search("bulldog dogs")[0]).toBe("bulldog");
});

test.each(["zzzzqqq", "12345", "???", "犬", "(.*)", "constructor", "\u0000"])(
  "%s matches nothing",
  (text) => {
    expect(search(text)).toEqual([]);
  }
);

test("an empty search returns everything, and nothing is sorted in place", () => {
  const ids = Object.keys(NAMES);
  expect(search("")).toEqual(ids);
  expect(search("  ")).toEqual(ids);
  search("pug");
  expect(dogs.map(({ id }) => id)).toEqual(ids);
});
