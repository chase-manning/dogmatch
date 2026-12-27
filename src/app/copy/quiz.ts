// Visitor-facing wording for the quiz.
const copy = {
  // Shown in place of the results until there are enough answers for them.
  // `needed` is how many more questions have to be answered (1 to 6).
  tooFewAnswers: {
    title: "Not enough answers yet",
    body: (needed: number) =>
      `Answer ${needed} more to see your results. Your answers so far are saved.`,
    button: "Back to the questions",
  },
  // The same for a couple, about whichever partner is short of answers.
  tooFewAnswersCouple: {
    title: (name: string) => `Not enough answers from ${name}`,
    body: (name: string, needed: number) =>
      `${name} needs to answer ${needed} more before we can show your results.`,
    button: (name: string) => `${name}'s questions`,
  },
};

export default copy;
