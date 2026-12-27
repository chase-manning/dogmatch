import { DogType } from "../components/DogContext";

// Names people use that aren't in the breed's name or id. Each one must mean
// exactly one of our breeds: "pit bull" and "belgian shepherd" don't.
const ALIASES: Record<string, string[]> = {
  "american-eskimo": ["american eskimo dog", "eskie"],
  "australian-cattle-dog": ["blue heeler", "red heeler", "queensland heeler"],
  "australian-shepherd": ["aussie"],
  "belgian-sheepdog": ["groenendael"],
  "bernese-mountain-dog": ["berner"],
  borzoi: ["russian wolfhound"],
  brittany: ["brittany spaniel"],
  "brussels-griffon": ["griffon bruxellois"],
  "bull-terrier": ["english bull terrier"],
  bulldog: ["english bulldog", "british bulldog"],
  cavapoo: ["cavoodle"],
  chihuahua: ["chiwawa"],
  cockapoo: ["spoodle"],
  "cocker-spaniel": ["american cocker spaniel"],
  collie: ["rough collie", "smooth collie"],
  dachshund: [
    "sausage dog",
    "wiener dog",
    "miniature dachshund",
    "doxie",
    "daschund",
  ],
  "doberman-pinscher": ["dobermann", "dobie"],
  "dogue-de-bordeaux": ["french mastiff"],
  "french-bulldog": ["frenchie"],
  "german-shepherd": ["alsatian", "gsd"],
  "german-shorthaired-pointer": ["gsp"],
  goldendoodle: ["groodle"],
  "great-pyrenees": ["pyrenean mountain dog"],
  "irish-setter": ["red setter"],
  "labrador-retriever": ["lab"],
  maltipoo: ["moodle"],
  mastiff: ["english mastiff"],
  "mexican-hairless-dog": ["xoloitzcuintli", "xolo"],
  "miniature-pinscher": ["min pin"],
  newfoundland: ["newfie"],
  pekingese: ["peke"],
  "petit-basset-griffon-vendéen": ["pbgv"],
  pointer: ["english pointer"],
  "presa-canario": ["dogo canario"],
  rottweiler: ["rottie"],
  "russell-terrier": ["jack russell terrier"],
  "scottish-terrier": ["scottie"],
  "shetland-sheepdog": ["sheltie"],
  "silky-terrier": ["australian silky terrier"],
  springador: ["labradinger"],
  "st-bernard": ["saint bernard"],
  "staffordshire-bull-terrier": ["staffy", "staffie"],
  tosa: ["tosa inu", "japanese mastiff"],
  vizsla: ["hungarian vizsla"],
  "west-highland-white-terrier": ["westie"],
  "wire-fox-terrier": ["wire haired fox terrier"],
  "wirehaired-pointing-griffon": ["korthals griffon"],
  "yorkshire-terrier": ["yorkie"],
};

const NO_MATCH = Infinity;
// Lower is better. A breed's own name beats its other names, unless one of
// those is exactly what was typed.
const NAME_RANKS = { exact: 0, whole: 2, start: 3, words: 4, inside: 8 };
const ALIAS_RANKS = { exact: 1, whole: 5, start: 6, words: 7, inside: 9 };

const simplify = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const joined = (text: string): string => text.replace(/ /g, "");

const getAliases = (dog: DogType): string[] =>
  [dog.id, ...(ALIASES[dog.id] ?? [])].map(simplify);

const rankTerm = (
  term: string,
  query: string,
  ranks: typeof NAME_RANKS
): number => {
  if (joined(term) === joined(query)) return ranks.exact;
  const termWords = term.split(" ");
  const words = query.split(" ");
  if (words.every((word) => termWords.includes(word))) return ranks.whole;
  if (joined(term).startsWith(joined(query))) return ranks.start;
  if (
    words.every((word) => termWords.some((t) => t.startsWith(word))) ||
    termWords.some((_, i) =>
      termWords.slice(i).join("").startsWith(joined(query))
    )
  )
    return ranks.words;
  if (
    words.every(
      (word) => word.length > 2 && termWords.some((t) => t.includes(word))
    )
  )
    return ranks.inside;
  return NO_MATCH;
};

const rankMatch = (dog: DogType, query: string): number =>
  Math.min(
    rankTerm(simplify(dog.general.name), query, NAME_RANKS),
    ...getAliases(dog).map((alias) => rankTerm(alias, query, ALIAS_RANKS))
  );

// How many letters are missing, extra, wrong or swapped with their neighbour.
// The term may carry on past the typed text, as it does while someone types.
const countTypos = (typed: string, term: string): number => {
  const { length } = typed;
  const allowed = length < 4 ? 0 : length < 6 ? 1 : length < 11 ? 2 : 3;
  const rows = [Array.from({ length: term.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= length; i++) {
    rows.push([i]);
    for (let j = 1; j <= term.length; j++) {
      const same = typed[i - 1] === term[j - 1];
      const swapped =
        i > 1 &&
        j > 1 &&
        typed[i - 1] === term[j - 2] &&
        typed[i - 2] === term[j - 1];
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (same ? 0 : 1),
        swapped ? rows[i - 2][j - 2] + 1 : NO_MATCH
      );
    }
  }
  const typos = Math.min(...rows[length]);
  return typos <= allowed ? typos : NO_MATCH;
};

const rankTypos = (dog: DogType, query: string): number =>
  Math.min(
    ...[simplify(dog.general.name), ...getAliases(dog)].map((term) =>
      Math.min(
        countTypos(joined(query), joined(term)),
        query
          .split(" ")
          .map((word) =>
            Math.min(...term.split(" ").map((t) => countTypos(word, t)))
          )
          .reduce((total, typos) => total + typos, 0)
      )
    )
  );

const rankBy = (dogs: DogType[], getRank: (dog: DogType) => number) =>
  dogs
    .map((dog) => ({ dog, rank: getRank(dog) }))
    .filter(({ rank }) => rank !== NO_MATCH)
    .sort((a, b) => a.rank - b.rank);

/**
 * The breeds that match, best first. Equally good matches keep the order they
 * came in. Only when nothing matches as typed does it look for typos, and then
 * it returns just the closest breeds.
 */
const searchDogs = (dogs: DogType[], search: string): DogType[] => {
  if (!search.trim()) return dogs;

  const query = simplify(search);
  // "pug puppy" should still find the Pug
  const breedOnly = simplify(query.replace(/\b(dogs?|puppy|puppies)\b/g, " "));

  for (const text of [query, breedOnly]) {
    const matches = text ? rankBy(dogs, (dog) => rankMatch(dog, text)) : [];
    if (matches.length > 0) return matches.map(({ dog }) => dog);
  }
  if (!breedOnly) return [];

  const nearMisses = rankBy(dogs, (dog) => rankTypos(dog, breedOnly));
  return nearMisses
    .filter(({ rank }) => rank === nearMisses[0].rank)
    .map(({ dog }) => dog);
};

export default searchDogs;
