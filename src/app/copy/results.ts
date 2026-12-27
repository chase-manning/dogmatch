// Visitor-facing wording for quiz results and shared results.
const copy = {
  // Why a breed matched
  fits: "Matches on",
  miss: "Weakest match",
  learnMore: (breed: string) => `Read about ${breed}`,
  healthNote: "Read the health note",

  // Next steps
  findRescue: "Search rescues",
  findBreeder: "Search breeders",
  retake: "Retake the quiz",

  // Sharing
  share: "Share",
  shareTitle: "dogmatch quiz results",
  shareText: (breed: string) =>
    `Top match on dogmatch: ${breed}. See the rest of the quiz results:`,
  linkCopied: "Link copied",
  copyByHand: "Select and copy this link",

  // The page a shared link opens
  sharedTitle: "Shared quiz results | dogmatch",
  sharedDescription:
    "See which dog breeds matched in this dogmatch quiz, with photos and match percentages, or take the free quiz yourself.",
  sharedHeader: "Dog breed quiz results",
  sharedIntro:
    "Someone shared their dogmatch results with you. Take the free quiz to find yours.",
  sharedEmptyHeader: "No matches in this link",
  sharedEmptyIntro:
    "This link may be cut off or mistyped. You can take the dogmatch quiz yourself.",
  takeQuiz: "Take the quiz",
};

export default copy;
