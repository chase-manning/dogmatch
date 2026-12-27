// Visitor-facing wording for this area. TODO-COPY marks text not yet written.
const copy = {
  // Shown in place of the results until there are enough answers for them.
  // `needed` is how many more questions have to be answered (1 to 6).
  tooFewAnswers: {
    title: "TODO-COPY We need a few more answers",
    body: (needed: number) =>
      `TODO-COPY Answer at least ${needed} more to see your matches`,
    button: "TODO-COPY Back to the questions",
  },
  // The same for a couple, about whichever partner is short of answers.
  tooFewAnswersCouple: {
    title: (name: string) =>
      `TODO-COPY We need a few more answers from ${name}`,
    body: (name: string, needed: number) =>
      `TODO-COPY ${name} needs to answer at least ${needed} more`,
    button: (name: string) => `TODO-COPY Go to ${name}'s questions`,
  },
};

export default copy;
