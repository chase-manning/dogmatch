import styled from "styled-components";
import { CouplePhase, QuizType } from "./quiz-data";
import quizCompletionPercent from "../../app/quiz-completion-percent";
import { useEffect, useRef, useState } from "react";
import drop from "../../assets/drop.svg";
import { canShowResults } from "../../app/dog-rating";
import { getActiveSection } from "../../app/quiz-progress";

const Container = styled.div`
  position: relative;
  width: 100%;
  height: 16rem;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const StyledProgressBar = styled.div<{ $fixed: boolean }>`
  width: 100%;
  background: var(--bg);
  position: ${({ $fixed }) => ($fixed ? "fixed" : "absolute")};
  top: 0;
  left: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1;
  height: 16rem;
  padding: 0 10rem;

  box-shadow: ${({ $fixed }) =>
    $fixed ? "0 0 1rem rgba(0, 0, 0, 0.1)" : "none"};

  @media (max-width: 900px) {
    padding: 0 2.5rem;
    height: 12rem;
  }
`;

const Content = styled.div`
  width: 100%;
  display: flex;
  position: relative;
  max-width: 180rem;

  @media (max-width: 900px) {
    transform: translateY(-1.5rem);
  }
`;

const ContentInner = styled.div`
  width: 100%;
  display: flex;
  position: relative;
  padding: 0 10rem;

  @media (max-width: 900px) {
    padding: 0 2.5rem;
  }
`;

const ContentInnerInner = styled.div`
  width: 100%;
  display: flex;
  position: relative;
`;

const Line = styled.div<{ $percent: number }>`
  flex: 1;
  height: 0.8rem;
  background: linear-gradient(
    to right,
    var(--sub) 0%,
    var(--sub) ${({ $percent }) => $percent * 100}%,
    #cfeafc ${({ $percent }) => $percent * 100}%,
    #cfeafc 100%
  );

  @media (max-width: 900px) {
    height: 0.4rem;
  }
`;

const Dot = styled.div<{ $active?: boolean }>`
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  border: solid 2px var(--sub);
  background: ${({ $active }) => ($active ? "var(--sub)" : "var(--bg)")};
  cursor: pointer;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 0;
  color: none;

  @media (max-width: 900px) {
    width: 4rem;
    height: 4rem;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 2.2rem;
    font-weight: 600;
    color: ${({ $active }) => ($active ? "var(--bg)" : "var(--sub)")};
  }
`;

const DotButton = styled.button`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 20rem;
  height: 10rem;
  cursor: pointer;
  transform: translate(-50%, -50%);

  @media (max-width: 900px) {
    width: 8rem;
    height: 12rem;
  }
`;

const Label = styled.div`
  position: absolute;
  top: calc(100% + 3rem);
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 2rem;
  font-weight: 500;
  color: var(--sub);
  white-space: nowrap;

  @media (max-width: 900px) {
    font-size: 1.6rem;
    white-space: wrap;
    text-align: center;
  }
`;

const PercentIndicatorContainer = styled.div`
  position: absolute;
  bottom: calc(50% + 0.4rem);
  transform: translateX(-50%);

  @media (max-width: 900px) {
    display: none;
  }
`;

const PercentageIndicatorImage = styled.img`
  width: 4.2rem;
`;

const PercentageIndicator = styled.div`
  position: absolute;
  top: 38%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: var(--bg);
  font-size: 1.6rem;
  font-weight: 500;
  font-family: "Jost", sans-serif;
`;

// A couple's four steps, and the handoff that follows each one.
const COUPLE_STEPS: CouplePhase[] = [
  "person1",
  "person2",
  "person1Visual",
  "person2Visual",
];
const HANDOFFS: CouplePhase[] = ["handoff1", "handoff2", "handoff3"];

interface Progress {
  labels: string[];
  /** The step on screen, and how much of it is done, from 0 to 1. */
  current: number;
  percent: number;
}

const getProgress = (quiz: QuizType): Progress => {
  const { sections, sectionIndex, coupleNames, couplePhase } = quiz;
  const sectionPercent = quizCompletionPercent(getActiveSection(quiz));

  if (!couplePhase)
    return {
      labels: sections.map(({ label }) => label),
      current: sectionIndex,
      percent: sectionPercent,
    };

  const [name1, name2] = coupleNames ?? ["Person 1", "Person 2"];
  const labels = [name1, name2, `${name1} photos`, `${name2} photos`];
  if (HANDOFFS.includes(couplePhase))
    return { labels, current: HANDOFFS.indexOf(couplePhase), percent: 1 };

  const isQuestions = couplePhase === "person1" || couplePhase === "person2";
  return {
    labels,
    current: COUPLE_STEPS.indexOf(couplePhase),
    percent: isQuestions
      ? (sectionIndex + sectionPercent) / (sections.length - 1)
      : sectionPercent,
  };
};

interface Props {
  quiz: QuizType;
  setQuiz: (quiz: QuizType) => void;
}

const ProgressBar = ({ quiz, setQuiz }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFixed, setIsFixed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) {
        setIsFixed(false);
        return;
      }
      const { top } = containerRef.current.getBoundingClientRect();
      setIsFixed(top < 0);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const isCouple = quiz.mode === "couple";
  const isFinished = quiz.showResults && canShowResults(quiz);
  const { labels, current, percent } = getProgress(quiz);
  const totalPercent = isFinished
    ? 100
    : ((current + percent) / labels.length) * 100;

  const openStep = (index: number) => {
    if (!isCouple) {
      setQuiz({ ...quiz, sectionIndex: index, showResults: false });
      return;
    }
    const isPhotos = index > 1;
    setQuiz({
      ...quiz,
      couplePhase: COUPLE_STEPS[index],
      sectionIndex: isPhotos ? quiz.sections.length - 1 : 0,
      showResults: false,
    });
  };

  return (
    <Container ref={containerRef}>
      <StyledProgressBar $fixed={isFixed}>
        <Content>
          <ContentInner>
            <ContentInnerInner>
              {labels.map((_, index) => (
                <Line
                  key={index}
                  $percent={
                    isFinished || index < current
                      ? 1
                      : index === current
                      ? percent
                      : 0
                  }
                />
              ))}
              {labels.map((label, index) => (
                <Dot
                  key={`dot-${index}`}
                  style={{ left: `${(index / labels.length) * 100}%` }}
                  $active={isFinished || index <= current}
                >
                  {index}
                  <Label>{label}</Label>
                  <DotButton
                    aria-label={label}
                    aria-current={
                      !isFinished && index === current ? "step" : undefined
                    }
                    // Couples take turns, so only the current step can be opened.
                    disabled={isCouple && index !== current}
                    onClick={() => openStep(index)}
                  />
                </Dot>
              ))}
              <PercentIndicatorContainer style={{ left: `${totalPercent}%` }}>
                <PercentageIndicatorImage src={drop} alt="" />
                <PercentageIndicator>
                  {Math.round(totalPercent)}%
                </PercentageIndicator>
              </PercentIndicatorContainer>
              <Dot style={{ left: "100%" }} $active={isFinished}>
                {labels.length}
                <Label>Results</Label>
                <DotButton
                  aria-label="Results"
                  aria-current={isFinished ? "step" : undefined}
                  onClick={() => setQuiz({ ...quiz, showResults: true })}
                />
              </Dot>
            </ContentInnerInner>
          </ContentInner>
        </Content>
      </StyledProgressBar>
    </Container>
  );
};

export default ProgressBar;
