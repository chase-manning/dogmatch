interface FilterSection {
  label: string;
  filters: {
    category: "general" | "physical" | "behavior" | "care";
    trait: string;
  }[];
  defaultOpen?: boolean;
}

export const FILTER_SECTIONS: FilterSection[] = [
  {
    label: "General",
    defaultOpen: true,
    filters: [
      { category: "general", trait: "popularity" },
      { category: "physical", trait: "size" },
      { category: "physical", trait: "lifespan" },
      { category: "physical", trait: "coatLength" },
      { category: "behavior", trait: "adaptability" },
      { category: "behavior", trait: "barkingFrequency" },
    ],
  },
  {
    label: "Behavior",
    filters: [
      { category: "behavior", trait: "familyAffection" },
      { category: "behavior", trait: "childFriendly" },
      { category: "behavior", trait: "dogSociability" },
      { category: "behavior", trait: "playfulness" },
      { category: "behavior", trait: "friendlinessToStrangers" },
      { category: "behavior", trait: "protectiveInstincts" },
    ],
  },
  {
    label: "Care",
    filters: [
      { category: "care", trait: "exerciseNeeds" },
      { category: "care", trait: "sheddingAmount" },
      { category: "care", trait: "groomingFrequency" },
      { category: "care", trait: "trainingDifficulty" },
      { category: "care", trait: "mentalStimulationNeeds" },
      { category: "physical", trait: "droolingFrequency" },
    ],
  },
];

interface SortOption {
  label: string;
  /** How the option appears in the page's address. */
  id: string;
  trait: "name" | "popularity" | "size";
  descending: boolean;
}

export const SORT_OPTIONS: SortOption[] = [
  { label: "Name (A-Z)", id: "name-asc", trait: "name", descending: false },
  { label: "Name (Z-A)", id: "name-desc", trait: "name", descending: true },
  {
    label: "Most popular",
    id: "popularity-desc",
    trait: "popularity",
    descending: true,
  },
  {
    label: "Least popular",
    id: "popularity-asc",
    trait: "popularity",
    descending: false,
  },
  {
    label: "Size (big-small)",
    id: "size-desc",
    trait: "size",
    descending: true,
  },
  {
    label: "Size (small-big)",
    id: "size-asc",
    trait: "size",
    descending: false,
  },
];
