import copy from "../../app/copy/quiz";
import { backToQuestions, getMissingAnswers } from "../../app/quiz-progress";
import MessageScreen from "./MessageScreen";
import { QuizType } from "./quiz-data";

interface Props {
  quiz: QuizType;
  setQuiz: (quiz: QuizType) => void;
}

const TooFewAnswers = ({ quiz, setQuiz }: Props) => {
  const { person, needed } = getMissingAnswers(quiz);
  const name = quiz.coupleNames?.[person];

  return (
    <MessageScreen
      title={
        name ? copy.tooFewAnswersCouple.title(name) : copy.tooFewAnswers.title
      }
      subtitle={
        name
          ? copy.tooFewAnswersCouple.body(name, needed)
          : copy.tooFewAnswers.body(needed)
      }
      buttonLabel={
        name ? copy.tooFewAnswersCouple.button(name) : copy.tooFewAnswers.button
      }
      action={() => {
        window.scrollTo(0, 0);
        setQuiz(backToQuestions(quiz));
      }}
    />
  );
};

export default TooFewAnswers;
