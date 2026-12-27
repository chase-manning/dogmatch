import styled from "styled-components";
import Button from "../../components/Button";
import LoadError from "../../components/LoadError";

import paws from "../../assets/paws.svg";
import useDogs from "../../app/use-dogs";
import { useEffect, useState } from "react";

const StyledQuizIntro = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
  position: absolute;
  top: 0;
  left: 0;
  height: calc(100dvh - 10rem);
  background: var(--bg);
  padding: 5rem 5rem;
  z-index: 2;

  @media (max-width: 900px) {
    padding: 3rem 3rem;
    height: calc(100dvh - 8rem);
  }
`;

const PawPrints = styled.img`
  height: 13.1rem;

  @media (max-width: 900px) {
    height: 11rem;
  }
`;

const Header = styled.h1`
  font-size: 9.6rem;
  font-weight: 650;
  width: 100%;
  max-width: 105rem;
  text-align: center;

  @media (max-width: 900px) {
    font-size: 7rem;
    font-weight: 600;
    line-height: 1.3;
  }

  @media (max-width: 326px) {
    font-size: 6rem;
  }
`;

const ButtonContainer = styled.div`
  width: 40rem;
  display: flex;
  flex-direction: column;
  gap: 3rem;

  @media (max-width: 900px) {
    margin-top: 3rem;
  }
`;

const NameInputContainer = styled.div`
  width: 40rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  align-items: center;

  @media (max-width: 900px) {
    width: 100%;
    max-width: 40rem;
  }
`;

const NameInput = styled.input`
  width: 100%;
  height: 6.7rem;
  border-radius: 1rem;
  border: solid 2px var(--main);
  background: var(--bg);
  font-family: "Jost", sans-serif;
  font-size: 2.4rem;
  font-weight: 500;
  padding: 0 2rem;
  color: var(--main);
  text-align: center;

  &::placeholder {
    color: var(--sub);
    opacity: 0.5;
  }

  &:focus {
    border-color: var(--sub);
  }
`;

const BackLink = styled.button`
  font-family: "Jost", sans-serif;
  font-size: 2rem;
  font-weight: 500;
  color: var(--sub);
  cursor: pointer;
  text-decoration: underline;
  background: none;
  border: none;
`;

type Start = "continue" | "solo" | "couple";

interface Props {
  hasSavedQuiz: boolean;
  continueQuiz: () => void;
  startNewQuiz: (names?: [string, string]) => void;
}

const QuizIntro = ({ hasSavedQuiz, continueQuiz, startNewQuiz }: Props) => {
  const { dogs, error, retry } = useDogs();
  // What was chosen, which has to wait until the breeds have loaded.
  const [chosen, setChosen] = useState<Start | null>(null);
  const [startingOver, setStartingOver] = useState(false);
  const [showNameEntry, setShowNameEntry] = useState(false);
  const [name1, setName1] = useState("");
  const [name2, setName2] = useState("");

  const hasNames = !!name1.trim() && !!name2.trim();

  useEffect(() => {
    if (dogs.length === 0) return;
    if (chosen === "continue") continueQuiz();
    if (chosen === "solo") startNewQuiz();
    if (chosen === "couple") startNewQuiz([name1.trim(), name2.trim()]);
    // Runs once: the quiz replaces this screen as soon as it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dogs.length, chosen]);

  if (error) {
    return (
      <StyledQuizIntro>
        <PawPrints src={paws} alt="" />
        <Header>Which dog is your perfect match?</Header>
        <ButtonContainer>
          <LoadError onRetry={retry} />
        </ButtonContainer>
        <div />
        <div />
      </StyledQuizIntro>
    );
  }

  if (showNameEntry) {
    return (
      <StyledQuizIntro>
        <PawPrints src={paws} alt="" />
        <Header>Who's taking the quiz?</Header>
        <NameInputContainer>
          <NameInput
            placeholder="First person's name"
            value={name1}
            onChange={(e) => setName1(e.target.value)}
            readOnly={chosen === "couple"}
            autoFocus
          />
          <NameInput
            placeholder="Second person's name"
            value={name2}
            onChange={(e) => setName2(e.target.value)}
            readOnly={chosen === "couple"}
          />
          <div style={{ marginTop: "1rem", width: "100%" }}>
            <Button
              primary
              wide
              disabled={!hasNames}
              loading={chosen === "couple"}
              action={() => setChosen("couple")}
            >
              Start quiz together
            </Button>
          </div>
          <BackLink
            onClick={() => {
              setChosen(null);
              setShowNameEntry(false);
            }}
          >
            Go back
          </BackLink>
        </NameInputContainer>
        <div />
      </StyledQuizIntro>
    );
  }

  return (
    <StyledQuizIntro>
      <PawPrints src={paws} alt="" />
      <Header>Which dog is your perfect match?</Header>
      <ButtonContainer>
        {hasSavedQuiz && !startingOver ? (
          <>
            <Button
              wide
              loading={chosen === "continue"}
              action={() => setChosen("continue")}
            >
              Continue where you left off
            </Button>
            <Button
              primary
              wide
              action={() => {
                setChosen(null);
                setStartingOver(true);
              }}
            >
              Start a new quiz
            </Button>
          </>
        ) : (
          <>
            <Button
              wide
              primary
              loading={chosen === "solo"}
              action={() => setChosen("solo")}
            >
              Just me
            </Button>
            <Button
              wide
              action={() => {
                setChosen(null);
                setShowNameEntry(true);
              }}
            >
              With a partner
            </Button>
            {startingOver && (
              <BackLink
                onClick={() => {
                  setChosen(null);
                  setStartingOver(false);
                }}
              >
                Go back
              </BackLink>
            )}
          </>
        )}
      </ButtonContainer>
      <div />
      <div />
    </StyledQuizIntro>
  );
};

export default QuizIntro;
