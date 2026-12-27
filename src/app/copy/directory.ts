// Visitor-facing wording for this area. TODO-COPY marks text not yet written.
const dogs = (count: number) => (count === 1 ? "1 dog" : `${count} dogs`);

const copy = {
  // Screen readers only
  resultCount: (count: number) => `TODO-COPY ${dogs(count)} found`,
  currentPage: (page: number, pages: number) =>
    `TODO-COPY Page ${page} of ${pages}`,
  sliderMin: (trait: string) => `TODO-COPY ${trait}, minimum`,
  sliderMax: (trait: string) => `TODO-COPY ${trait}, maximum`,
  sliderValue: (value: number) => `TODO-COPY ${value} of 5`,

  // On screen
  filtersButton: (active: number) =>
    active > 0 ? `Filters (${active})` : "Filters",
  dialogResultCount: (count: number) => `TODO-COPY ${dogs(count)}`,
  noSearchMatch: (search: string) =>
    `TODO-COPY No dogs match "${search.trim()}". Check the spelling or try a different name.`,
  noFilterMatch:
    "TODO-COPY No dogs match all of those filters. Try removing one or two.",
  noHeaderMatch: "TODO-COPY No dogs found",
};

export default copy;
