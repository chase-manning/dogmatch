// Visitor-facing wording for the dog directory and the breed search.
const copy = {
  // Screen readers only
  resultCount: (count: number) => {
    if (count === 0) return "No breeds found";
    return count === 1 ? "1 breed found" : `${count} breeds found`;
  },
  currentPage: (page: number, pages: number) => `Page ${page} of ${pages}`,
  sliderMin: (trait: string) => `Minimum ${trait}`,
  sliderMax: (trait: string) => `Maximum ${trait}`,
  sliderValue: (value: number) => `${value} of 5`,

  // On screen
  filtersButton: (active: number) =>
    active > 0 ? `Filters (${active})` : "Filters",
  dialogResultCount: (count: number) => {
    if (count === 0) return "No breeds";
    return count === 1 ? "1 breed" : `${count} breeds`;
  },
  noSearchMatch: (search: string) =>
    `No breeds match "${search.trim()}". Try another name or clear your search.`,
  noFilterMatch: "No breeds match. Try changing or removing a filter.",
  noHeaderMatch: "No matching breeds",
};

export default copy;
