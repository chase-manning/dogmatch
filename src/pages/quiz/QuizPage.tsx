import styled from "styled-components";
import QuizIntro from "./QuizIntro";
import { useEffect, useMemo, useState } from "react";
import getQuizData, {
  QuizType,
  buildNonVisualSections,
  buildVisualSection,
  reconcileQuiz,
} from "./quiz-data";
import copy from "../../app/copy/site.json";
import useDogs from "../../app/use-dogs";

import ProgressBar from "./ProgressBar";
import Results from "./Results";
import dogRating, {
  canShowResults,
  coupleDogRating,
} from "../../app/dog-rating";
import QuizContent from "./QuizContent";
import TooFewAnswers from "./TooFewAnswers";
import { getQuizDataCache, writeQuizDataCache } from "../../app/quiz-data-cache";
import triggerEvent, {
  COMPLETE_QUIZ_EVENT,
  START_QUIZ_EVENT,
} from "../../app/trigger-event";
import Seo from "../../components/Seo";

const StyledQuizPage = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
  width: 100%;
`;

const QuizPage = () => {
  const { dogs } = useDogs();
  // Until a quiz is started this is the saved one, exactly as it was stored.
  const [quiz, setQuiz] = useState(getQuizDataCache);
  const [started, setStarted] = useState(false);

  const hasResults =
    started && !!quiz && quiz.showResults && canShowResults(quiz);

  const coupleRatings = useMemo(
    () =>
      hasResults && quiz.mode === "couple" ? coupleDogRating(dogs, quiz) : null,
    [dogs, quiz, hasResults]
  );

  const start = (newQuiz: QuizType) => {
    setQuiz({ ...newQuiz, started: true });
    setStarted(true);
  };

  const startNewQuiz = (names?: [string, string]) => {
    writeQuizDataCache(null);
    const newQuiz = getQuizData(dogs);
    if (names) {
      newQuiz.mode = "couple";
      newQuiz.coupleNames = names;
      newQuiz.couplePhase = "person1";
      newQuiz.person2Sections = buildNonVisualSections(dogs);
      newQuiz.person2VisualSection = buildVisualSection(dogs);
    }
    triggerEvent(START_QUIZ_EVENT, { mode: newQuiz.mode });
    start(newQuiz);
  };

  const continueQuiz = () => {
    if (!quiz) return;
    start({
      ...reconcileQuiz(quiz, dogs),
      // Quizzes finished before this was recorded have already been counted.
      completed: quiz.completed || (quiz.showResults && canShowResults(quiz)),
    });
  };

  const updateQuiz = (newQuiz: QuizType) => {
    const justCompleted =
      newQuiz.showResults && !newQuiz.completed && canShowResults(newQuiz);
    if (justCompleted)
      triggerEvent(COMPLETE_QUIZ_EVENT, { mode: newQuiz.mode });
    setQuiz(justCompleted ? { ...newQuiz, completed: true } : newQuiz);
  };

  useEffect(() => {
    if (quiz && started) writeQuizDataCache(quiz);
  }, [quiz, started]);

  return (
    <StyledQuizPage>
      <Seo {...copy.pages["/quiz"]} />
      {quiz && started ? (
        <>
          <ProgressBar quiz={quiz} setQuiz={updateQuiz} />
          {hasResults ? (
            <Results
              ratings={coupleRatings?.combined ?? dogRating(dogs, quiz)}
              show
              quiz={quiz}
              coupleRatings={coupleRatings}
              onRetake={() => startNewQuiz(quiz.coupleNames)}
            />
          ) : quiz.showResults ? (
            <TooFewAnswers quiz={quiz} setQuiz={updateQuiz} />
          ) : (
            <QuizContent quiz={quiz} setQuiz={updateQuiz} />
          )}
        </>
      ) : (
        <QuizIntro
          hasSavedQuiz={!!quiz}
          continueQuiz={continueQuiz}
          startNewQuiz={startNewQuiz}
        />
      )}
    </StyledQuizPage>
  );
};

export default QuizPage;
