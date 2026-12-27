import { useEffect, useRef } from "react";
import styled from "styled-components";
import {
  CheckboxType,
  LooksType,
  QuestionType,
  QuizType,
  RatingType,
} from "./quiz-data";

import paw from "../../assets/stats/paw.svg";
import lightPaw from "../../assets/paw.svg";
import cordedCoat from "../../assets/coat-style/corded.png";
import curlyCoat from "../../assets/coat-style/curly.png";
import hairlessCoat from "../../assets/coat-style/hairless.png";
import straightCoat from "../../assets/coat-style/straight.png";
import wavyCoat from "../../assets/coat-style/wavy.png";
import wiryCoat from "../../assets/coat-style/wiry.png";
import Scale from "../../components/Scale";
import Checkbox from "../../components/Checkbox";
import Button from "../../components/Button";
import MessageScreen from "./MessageScreen";
import Tournament from "./Tournament";
import { getItemMetadata, ItemType } from "../../app/item-metadata";
import Tooltip from "../../components/Tooltip";
import useIsMobile from "../../app/use-is-mobile";
import { TOTAL_ROUNDS } from "../../app/photo-round";
import {
  completeSection,
  getActiveSection,
  updateQuestion,
} from "../../app/quiz-progress";

const COAT_STYLE_IMAGES: Record<string, string> = {
  Corded: cordedCoat,
  Curly: curlyCoat,
  Hairless: hairlessCoat,
  Straight: straightCoat,
  Wavy: wavyCoat,
  Wire: wiryCoat,
};

const StyledQuizContent = styled.div`
  padding: 10rem;
  width: 100%;
  max-width: 180rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rem;
  outline: none;

  @media (max-width: 900px) {
    padding: 1.5rem 2.5rem;
    gap: 11rem;
  }
`;

const QuestionContainer = styled.div<{ $skipped: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;

  opacity: ${({ $skipped }) => ($skipped ? "0.3" : "1")};
`;

const HeaderContainer = styled.div<{ $looks?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: ${({ $looks }) => ($looks ? "auto" : "100%")};
  margin-bottom: 3rem;
  gap: 2rem;

  @media (max-width: 900px) {
    margin-bottom: 4rem;
    gap: 1rem;
  }
`;

const HeaderSection = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;

  @media (max-width: 900px) {
    gap: 1rem;
  }
`;

const SubHeaderContainer = styled(HeaderContainer)`
  justify-content: flex-start;
  margin-bottom: 6rem;
  margin-top: 10rem;

  @media (max-width: 900px) {
    margin-bottom: 5rem;
    margin-top: 8rem;
  }
`;

const IconContainer = styled.div<{ $small: boolean }>`
  position: relative;
  width: 12rem;
  width: ${({ $small }) => ($small ? "10rem" : "12rem")};

  @media (max-width: 900px) {
    display: none;
  }
`;

const Icon = styled.img`
  width: 100%;
`;

const Number = styled.div`
  font-size: 3.2rem;
  font-weight: 600;
  font-family: "Jost", sans-serif;
  color: var(--bg);
  position: absolute;
  top: 63%;
  left: 52%;
  transform: translate(-50%, -50%);
`;

const HeaderTextContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Header = styled.div<{ $center: boolean }>`
  font-size: 3.2rem;
  font-weight: 650;

  @media (max-width: 900px) {
    font-size: 2.8rem;
    text-align: ${({ $center }) => ($center ? "center" : "left")};
    max-width: ${({ $center }) => ($center ? "35rem" : "none")};
  }
`;

const Question = styled.h2`
  display: inline;
  font: inherit;
`;

const LightHeader = styled.div`
  font-size: 2.4rem;
  font-weight: 500;

  @media (max-width: 900px) {
    font-size: 2rem;
  }
`;

const SubHeader = styled.h3`
  font-size: 3.2rem;
  font-weight: 650;

  @media (max-width: 900px) {
    font-size: 2.8rem;
    font-weight: 500;
  }
`;

const ButtonContainer = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  margin-bottom: 6rem;

  @media (min-width: 900px) {
    button {
      width: 46rem;
    }
  }
`;

const ImportanceContainer = styled.div<{ $show: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-height: ${({ $show }) => ($show ? "29rem" : "0")};
  visibility: ${({ $show }) => ($show ? "visible" : "hidden")};
  overflow: hidden;
  padding-bottom: 4rem;
  transition: max-height 0.6s, visibility 0.6s;

  @media (max-width: 900px) {
    // Leaves room for the focus outline at either end of the scale.
    width: calc(100% + 2rem);
    padding: 0 1rem 4rem;
  }
`;

const PersonBanner = styled.div`
  width: 100%;
  text-align: center;
  font-size: 2.8rem;
  font-weight: 600;
  color: var(--sub);
  padding: 2rem 0;
  font-family: "Jost", sans-serif;

  @media (max-width: 900px) {
    font-size: 2.2rem;
    padding: 1rem 0;
  }
`;

interface Props {
  quiz: QuizType;
  setQuiz: (quiz: QuizType) => void;
}

const QuizContent = ({ quiz, setQuiz }: Props) => {
  const isMobile = useIsMobile();
  const contentRef = useRef<HTMLDivElement>(null);

  const { sectionIndex, couplePhase } = quiz;
  const isCouple = quiz.mode === "couple";
  const visualSectionIndex = quiz.sections.length - 1;
  const activeSection = getActiveSection(quiz);

  // Moves keyboards and screen readers to the top of each new section, instead
  // of leaving them on the button at the bottom.
  useEffect(() => {
    contentRef.current?.focus({ preventScroll: true });
  }, [sectionIndex, couplePhase]);

  const visualOwner =
    couplePhase === "person1Visual"
      ? 1
      : couplePhase === "person2Visual"
      ? 2
      : undefined;

  // Answering a skipped question brings it back.
  const answer = (index: number, changes: Partial<QuestionType>) =>
    setQuiz(updateQuestion(quiz, index, { ...changes, skipped: false }));

  const isVisualSection = sectionIndex === visualSectionIndex;
  const looksFinished =
    isVisualSection &&
    (activeSection.questions[0].question as LooksType).rounds >= TOTAL_ROUNDS;

  const questionsBefore = quiz.sections
    .slice(0, sectionIndex)
    .reduce((total, section) => total + section.questions.length, 0);

  const isLastQuestionSection = sectionIndex === visualSectionIndex - 1;
  const isOnLastSection =
    isVisualSection && (!isCouple || couplePhase === "person2Visual");

  const handleNext = () => {
    window.scrollTo(0, 0);
    const skippedPhotos = isVisualSection && !looksFinished;
    const newQuiz = skippedPhotos ? quiz : completeSection(quiz);

    if (isOnLastSection) {
      setQuiz({ ...newQuiz, showResults: true });
    } else if (couplePhase === "person1" && isLastQuestionSection) {
      setQuiz({ ...newQuiz, couplePhase: "handoff1" });
    } else if (couplePhase === "person2" && isLastQuestionSection) {
      setQuiz({ ...newQuiz, couplePhase: "handoff2" });
    } else if (couplePhase === "person1Visual") {
      setQuiz({ ...newQuiz, couplePhase: "handoff3" });
    } else {
      setQuiz({ ...newQuiz, sectionIndex: sectionIndex + 1 });
    }
  };

  const handlePrev = () => {
    window.scrollTo(0, 0);
    setQuiz({ ...quiz, sectionIndex: sectionIndex - 1 });
  };

  const canGoPrev = sectionIndex > 0 && !visualOwner;

  const isHandoff =
    couplePhase === "handoff1" ||
    couplePhase === "handoff2" ||
    couplePhase === "handoff3";

  if (isHandoff) {
    const name1 = quiz.coupleNames?.[0] || "Person 1";
    const name2 = quiz.coupleNames?.[1] || "Person 2";

    let title = "";
    let subtitle = "";
    let buttonLabel = "";
    let onReady: () => void = () => {};

    if (couplePhase === "handoff1") {
      title = `Great job, ${name1}!`;
      subtitle = `Now pass the device to ${name2}`;
      buttonLabel = `${name2} is ready`;
      onReady = () => {
        setQuiz({ ...quiz, couplePhase: "person2", sectionIndex: 0 });
        window.scrollTo(0, 0);
      };
    } else if (couplePhase === "handoff2") {
      title = `Thanks, ${name2}!`;
      subtitle = `Now pass back to ${name1} for the photo round`;
      buttonLabel = `${name1} is ready`;
      onReady = () => {
        setQuiz({
          ...quiz,
          couplePhase: "person1Visual",
          sectionIndex: visualSectionIndex,
        });
        window.scrollTo(0, 0);
      };
    } else if (couplePhase === "handoff3") {
      title = `Nice work, ${name1}!`;
      subtitle = `Now pass to ${name2} for their photos`;
      buttonLabel = `${name2} is ready`;
      onReady = () => {
        setQuiz({
          ...quiz,
          couplePhase: "person2Visual",
          sectionIndex: visualSectionIndex,
        });
        window.scrollTo(0, 0);
      };
    }

    return (
      <MessageScreen
        title={title}
        subtitle={subtitle}
        buttonLabel={buttonLabel}
        action={onReady}
      />
    );
  }

  const personBannerText = (() => {
    if (!quiz.coupleNames) return null;
    const [n1, n2] = quiz.coupleNames;
    if (couplePhase === "person1") return `${n1}'s turn`;
    if (couplePhase === "person2") return `${n2}'s turn`;
    if (couplePhase === "person1Visual") return `${n1}'s photos`;
    if (couplePhase === "person2Visual") return `${n2}'s photos`;
    return null;
  })();

  return (
    <StyledQuizContent
      ref={contentRef}
      tabIndex={-1}
      role="group"
      aria-label={activeSection.label}
    >
      {personBannerText && <PersonBanner>{personBannerText}</PersonBanner>}
      {activeSection.questions.map((question, index) => {
        const metadata = getItemMetadata(question.category, question.trait);
        if (!metadata) throw new Error("Item metadata not found");
        const isRating = metadata.type === ItemType.RATING;
        const ratingQuestion = question.question as RatingType;
        const isCheckbox =
          metadata.type === ItemType.STRING || metadata.type === ItemType.LIST;
        const checkboxQuestion = question.question as CheckboxType;
        const isLooksImportance = metadata.type === ItemType.IMPORTANCE;
        const isLooks = metadata.type === ItemType.TOURNAMENT;
        const looksQuestion = question.question as LooksType;
        const questionId = `question-${question.trait}`;
        const importanceId = `importance-${question.trait}`;

        return (
          <QuestionContainer key={index} $skipped={!!question.skipped}>
            <HeaderContainer $looks={isLooks}>
              <HeaderSection>
                <IconContainer $small={isLooks}>
                  <Icon src={isLooks ? lightPaw : paw} alt="" />
                  {!isLooks && <Number>{questionsBefore + index + 1}</Number>}
                </IconContainer>
                <HeaderTextContainer>
                  <Header $center={isLooks}>
                    <Question id={questionId}>
                      {isMobile
                        ? metadata.mobileQuestion || metadata.question
                        : metadata.question}
                    </Question>
                    <Tooltip span>{metadata.tooltip}</Tooltip>
                  </Header>
                  {isCheckbox && (
                    <LightHeader>{" (Pick as many as you like)"}</LightHeader>
                  )}
                </HeaderTextContainer>
              </HeaderSection>
              {!isLooks && (
                <Button
                  tiny
                  sub
                  action={() => {
                    setQuiz(
                      updateQuestion(quiz, index, {
                        skipped: !question.skipped,
                      })
                    );
                  }}
                >
                  {isMobile
                    ? question.skipped
                      ? "(Undo)"
                      : "(Skip)"
                    : question.skipped
                    ? "Undo skip"
                    : "Skip question"}
                </Button>
              )}
            </HeaderContainer>
            {(isRating || isLooksImportance) && (
              <Scale
                labelledBy={questionId}
                min={metadata.questionMin ?? metadata.min!}
                max={metadata.questionMax ?? metadata.max!}
                value={ratingQuestion.value}
                setValue={(value) => answer(index, { question: { value } })}
              />
            )}

            {isCheckbox && (
              <Checkbox
                labelledBy={questionId}
                options={checkboxQuestion.options}
                selected={checkboxQuestion.selected}
                images={
                  question.trait === "coatStyle" ? COAT_STYLE_IMAGES : undefined
                }
                toggle={(option) => {
                  const { options, selected } = checkboxQuestion;
                  answer(index, {
                    question: {
                      options,
                      selected: selected.includes(option)
                        ? selected.filter((other) => other !== option)
                        : [...selected, option],
                    },
                  });
                }}
              />
            )}

            {isLooks && (
              <Tournament
                quiz={quiz}
                visualOwner={visualOwner}
                updateElos={(dogElos) =>
                  answer(index, {
                    question: { dogElos, rounds: looksQuestion.rounds + 1 },
                  })
                }
                question={looksQuestion}
              />
            )}

            {(isRating || isCheckbox) && (
              <ImportanceContainer
                $show={
                  isRating
                    ? ratingQuestion.value !== null
                    : checkboxQuestion.selected.length > 0
                }
              >
                <SubHeaderContainer>
                  <IconContainer $small={false} />
                  <SubHeader id={importanceId}>
                    How important is this to you?
                  </SubHeader>
                </SubHeaderContainer>
                <Scale
                  labelledBy={`${importanceId} ${questionId}`}
                  min="Not important"
                  max="Very important"
                  value={question.importance}
                  setValue={(importance) => answer(index, { importance })}
                />
              </ImportanceContainer>
            )}
          </QuestionContainer>
        );
      })}
      <ButtonContainer>
        {canGoPrev ? (
          <Button sub action={handlePrev}>
            Previous section
          </Button>
        ) : (
          <div />
        )}
        {isVisualSection && !looksFinished ? (
          <Button sub action={handleNext}>
            Skip visual section
          </Button>
        ) : (
          <Button primary sub action={handleNext}>
            {isOnLastSection ? "Find your dream dog!" : "Next section"}
          </Button>
        )}
      </ButtonContainer>
    </StyledQuizContent>
  );
};

export default QuizContent;
