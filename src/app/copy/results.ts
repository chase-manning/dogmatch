// Visitor-facing wording for this area. TODO-COPY marks text not yet written.
const copy = {
  // Why a breed matched
  fits: "TODO-COPY Fits your answers",
  miss: "TODO-COPY Fits least",
  learnMore: (breed: string) => `TODO-COPY More about ${breed}`,
  healthNote: "TODO-COPY Read the health note",

  // Next steps
  findRescue: "TODO-COPY Find a rescue",
  findBreeder: "TODO-COPY Find a breeder",
  retake: "TODO-COPY Take it again",

  // Sharing
  share: "Share",
  shareTitle: "TODO-COPY dogmatch results",
  shareText: (breed: string) => `TODO-COPY Top dog match: ${breed}`,
  linkCopied: "TODO-COPY Link copied",
  copyByHand: "TODO-COPY Copy this link to share it",

  // The page a shared link opens
  sharedTitle: "TODO-COPY Shared dogmatch results",
  sharedDescription: "TODO-COPY Dog breeds matched by the dogmatch quiz",
  sharedHeader: "TODO-COPY Someone shared their dog matches with you",
  sharedIntro: "TODO-COPY Take the quiz to find out which dogs suit you",
  sharedEmptyHeader: "TODO-COPY There are no matches in this link",
  sharedEmptyIntro: "TODO-COPY Take the quiz to get your own matches",
  takeQuiz: "TODO-COPY Take the quiz",
};

export default copy;
