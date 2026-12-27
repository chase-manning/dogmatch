import searchDogs from "../../app/search-dogs";
import { DogType } from "../../components/DogContext";
import { FILTER_SECTIONS, SORT_OPTIONS } from "./directory-options";

const MIN = 1;
const MAX = 5;
export const RESULTS_PER_PAGE = 12;
export const MAX_SEARCH_LENGTH = 100;

export type Range = [min: number, max: number];
export type ListFilter = "coatStyle" | "coatTexture" | "personalityTraits";
export const LIST_FILTERS: { filter: ListFilter; label: string }[] = [
  { filter: "coatStyle", label: "Coat Style" },
  { filter: "coatTexture", label: "Coat Texture" },
  { filter: "personalityTraits", label: "Personality Traits" },
];

export interface DirectoryState extends Record<ListFilter, string[]> {
  /** Counted from 1, as in the address. */
  page: number;
  search: string;
  sort: string;
  letters: string[];
  /** Only the traits someone has narrowed. */
  ranges: Record<string, Range>;
}

export const NO_FILTERS = {
  letters: [],
  ranges: {},
  coatStyle: [],
  coatTexture: [],
  personalityTraits: [],
};

const SLIDERS = FILTER_SECTIONS.flatMap((section) => section.filters);

const unique = <T>(values: T[]): T[] => [...new Set(values)];

export const getRange = (state: DirectoryState, trait: string): Range =>
  state.ranges[trait] ?? [MIN, MAX];

const isNarrowed = ([min, max]: Range): boolean => min > MIN || max < MAX;

/** Reads the state from the address. Anything it doesn't recognise is ignored. */
export const parseDirectoryState = (query: string): DirectoryState => {
  const params = new URLSearchParams(query);
  const get = (name: string) => params.get(name) ?? "";

  const ranges: Record<string, Range> = {};
  for (const { trait } of SLIDERS) {
    const [, min, max] = get(trait).match(/^([1-5])-([1-5])$/) ?? [];
    if (min && min <= max) ranges[trait] = [Number(min), Number(max)];
  }

  return {
    page: /^[1-9]\d*$/.test(get("page")) ? Number(get("page")) : 1,
    search: get("name").slice(0, MAX_SEARCH_LENGTH),
    sort: (SORT_OPTIONS.find(({ id }) => id === get("sort")) ?? SORT_OPTIONS[0])
      .id,
    letters: unique(get("letters").match(/[A-Z]/g) ?? []),
    ranges,
    coatStyle: unique(params.getAll("coatStyle")),
    coatTexture: unique(params.getAll("coatTexture")),
    personalityTraits: unique(params.getAll("personalityTraits")),
  };
};

/**
 * The address for a state, leaving out whatever is at its default. Never name a
 * parameter q, s, search, query or keyword: Google Analytics collects those.
 */
export const toQuery = (state: DirectoryState): string => {
  const params = new URLSearchParams();
  if (state.search) params.set("name", state.search);
  if (state.sort !== SORT_OPTIONS[0].id) params.set("sort", state.sort);
  if (state.letters.length > 0) params.set("letters", state.letters.join(""));
  for (const { trait } of SLIDERS) {
    const range = getRange(state, trait);
    if (isNarrowed(range)) params.set(trait, range.join("-"));
  }
  for (const { filter } of LIST_FILTERS)
    for (const option of state[filter]) params.append(filter, option);
  if (state.page > 1) params.set("page", String(state.page));
  return params.toString();
};

export const getOptions = (dogs: DogType[], filter: ListFilter): string[] =>
  unique(
    dogs.flatMap((dog) =>
      filter === "personalityTraits"
        ? dog.general.personalityTraits
        : dog.physical[filter]
    )
  ).sort((a, b) => a.localeCompare(b));

/** Drops options from the address that no breed has. */
export const withKnownOptions = (
  state: DirectoryState,
  dogs: DogType[]
): DirectoryState => {
  const known = { ...state };
  for (const { filter } of LIST_FILTERS) {
    const options = getOptions(dogs, filter);
    known[filter] = state[filter].filter((option) => options.includes(option));
  }
  return known;
};

/** Each slider that has moved counts once, and so does each of the lists. */
export const countFilters = (state: DirectoryState): number =>
  Object.values(state.ranges).filter(isNarrowed).length +
  [state.letters, ...LIST_FILTERS.map(({ filter }) => state[filter])].filter(
    (chosen) => chosen.length > 0
  ).length;

const matchesFilters = (dog: DogType, state: DirectoryState): boolean =>
  (state.letters.length === 0 ||
    state.letters.includes(dog.general.name[0].toUpperCase())) &&
  SLIDERS.every(({ category, trait }) => {
    const [min, max] = getRange(state, trait);
    const value = dog[category][trait as keyof DogType[typeof category]];
    return value >= min && value <= max;
  }) &&
  (state.coatStyle.length === 0 ||
    state.coatStyle.includes(dog.physical.coatStyle)) &&
  (state.coatTexture.length === 0 ||
    state.coatTexture.includes(dog.physical.coatTexture)) &&
  state.personalityTraits.every((trait) =>
    dog.general.personalityTraits.includes(trait)
  );

const compare = (a: DogType, b: DogType, trait: string): number => {
  if (trait === "size") return a.physical.size - b.physical.size;
  if (trait === "popularity")
    return a.general.popularity - b.general.popularity;
  return a.general.name.localeCompare(b.general.name);
};

/**
 * Every breed to show, in order. During a search the best matches come first,
 * and the sort decides between breeds that match equally well.
 */
export const getResults = (
  dogs: DogType[],
  state: DirectoryState
): DogType[] => {
  const { trait, descending } = SORT_OPTIONS.find(
    ({ id }) => id === state.sort
  )!;
  const sorted = dogs
    .filter((dog) => matchesFilters(dog, state))
    .sort((a, b) => (descending ? compare(b, a, trait) : compare(a, b, trait)));
  return searchDogs(sorted, state.search);
};
