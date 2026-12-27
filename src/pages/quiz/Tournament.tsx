import styled from "styled-components";
import { DogElos, LooksType, QuizType } from "./quiz-data";
import useDogs from "../../app/use-dogs";
import dogRating from "../../app/dog-rating";
import { useEffect, useRef, useState } from "react";
import { DogType } from "../../components/DogContext";
import getImageAlt from "../../app/image-alt";
import ScreenReaderOnly from "../../components/ScreenReaderOnly";
import {
  getElo,
  pickCandidates,
  playRound,
  TOTAL_ROUNDS,
} from "../../app/photo-round";

const Subheader = styled.div`
  font-size: 2.4rem;
  font-weight: 500;
  transform: translateY(-100%);
  height: 3.6rem;

  @media (max-width: 900px) {
    font-size: 1.6rem;
    text-align: center;
    height: 2.8rem;
  }
`;

const StyledTournament = styled.div`
  position: relative;
  display: flex;
  width: 100%;
  display: flex;
  gap: 3rem;

  @media (max-width: 900px) {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 2rem;
  }
`;

const DogButton = styled.button<{ $picked: boolean }>`
  display: relative;
  cursor: ${({ $picked }) => ($picked ? "auto" : "pointer")};
  opacity: ${({ $picked }) => ($picked ? 0 : 1)};

  transform: ${({ $picked }) => ($picked ? "scale(0)" : "scale(1)")};
  opacity: 1;
  box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.25);
  transition: transform 0.3s, box-shadow 0.3s;
  width: 100%;
  aspect-ratio: 1/1;

  :hover {
    transition: all 0.3s;
    transform: scale(1.03);
    box-shadow: 8px 8px 8px rgba(0, 0, 0, 0.25);
  }
`;

const DogImage = styled.img`
  border-radius: 2rem;
  width: 100%;
  aspect-ratio: 1/1;
  background: var(--bg-image);
`;

const FinishedOverlay = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 110%;
  height: 110%;
  background: var(--bg);
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 3.2rem;
  font-weight: 650;
  color: var(--sub);
`;

const FINISHED_TEXT = "Ready to find your dream dog!";

interface Props {
  quiz: QuizType;
  updateElos: (elos: DogElos) => void;
  question: LooksType;
  visualOwner?: 1 | 2;
}

const Tournament = ({ quiz, updateElos, question, visualOwner }: Props) => {
  const { dogs } = useDogs();
  const [order, setOrder] = useState<string[]>([]);
  const [candidates, setCandidates] = useState<DogType[]>([]);
  const [dogsRanked, setDogsRanked] = useState<number>(0);
  const [subheader, setSubheader] = useState<string>("");
  const photos = useRef<HTMLDivElement>(null);
  const pickedByKeyboard = useRef(false);

  // A picked photo can't keep the focus, so it moves on to the next one.
  useEffect(() => {
    if (!pickedByKeyboard.current) return;
    photos.current
      ?.querySelector<HTMLButtonElement>("button:enabled")
      ?.focus();
  }, [order, candidates]);

  useEffect(() => {
    if (dogsRanked === 1) {
      setTimeout(() => {
        setSubheader("Keep clicking your next favourite...");
      }, 1000);
    }
    if (dogsRanked === 2) {
      setTimeout(() => {
        setSubheader(
          "Keep clicking your next favourite... until all the dogs are gone!"
        );
      }, 1000);
    }
  }, [dogsRanked]);

  const { rounds, dogElos } = question;

  // In couple mode, build a synthetic solo quiz containing both persons'
  // non-visual answers plus ONLY the current person's visual section. This
  // ensures the candidate pool sort does not see the other person's ELO
  // adjustments, so person A's photo votes cannot alter the dogs that
  // person B gets to see.
  //
  // The current visual owner's non-visual sections are placed FIRST because
  // dogRating() reads looksImportance from quiz.sections[0] — so person 2's
  // own looksImportance drives the blend during person 2's photo round.
  const ratingQuiz: QuizType =
    visualOwner !== undefined
      ? {
          ...quiz,
          mode: "solo",
          sections:
            visualOwner === 1
              ? [
                  ...quiz.sections.slice(0, -1),
                  ...(quiz.person2Sections ?? []),
                  quiz.sections[quiz.sections.length - 1],
                ]
              : [
                  ...(quiz.person2Sections ?? []),
                  ...quiz.sections.slice(0, -1),
                  quiz.person2VisualSection!,
                ],
          person2Sections: undefined,
          person2VisualSection: undefined,
          couplePhase: undefined,
        }
      : quiz;

  const dogRatings = dogRating(dogs, ratingQuiz);

  const finished = rounds >= TOTAL_ROUNDS;

  useEffect(() => {
    setCandidates(pickCandidates(dogs, dogRatings, dogElos));
    setOrder([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dogs.length, rounds]);

  return (
    <>
      <Subheader>{subheader}</Subheader>
      <ScreenReaderOnly role="status">
        {finished ? FINISHED_TEXT : `Round ${rounds + 1} of ${TOTAL_ROUNDS}`}
      </ScreenReaderOnly>
      <StyledTournament ref={photos}>
        {candidates.map((dog) => {
          const picked = order.includes(dog.id);
          const { rounds: timesSeen } = getElo(dogElos, dog.id);
          const image =
            timesSeen === 0
              ? "outdoors"
              : timesSeen === 1
              ? "indoors"
              : "studio";

          return (
            <DogButton
              key={dog.id}
              disabled={picked || finished}
              onKeyDown={(event) => {
                // The focus moves on, so holding Enter would pick every photo
                if (event.repeat && event.key === "Enter")
                  event.preventDefault();
              }}
              onClick={({ detail }) => {
                // The number of mouse or finger presses: none from a keyboard
                pickedByKeyboard.current = detail === 0;
                setDogsRanked(dogsRanked + 1);

                const newOrder = [...order, dog.id];
                if (newOrder.length < candidates.length) {
                  setOrder(newOrder);
                } else {
                  updateElos(playRound(dogElos, newOrder));
                }
              }}
              $picked={picked}
            >
              <DogImage
                src={dog.images.small[image]}
                alt={getImageAlt(dog, image)}
              />
            </DogButton>
          );
        })}
        {finished && (
          <FinishedOverlay aria-hidden>{FINISHED_TEXT}</FinishedOverlay>
        )}
      </StyledTournament>
    </>
  );
};

export default Tournament;
