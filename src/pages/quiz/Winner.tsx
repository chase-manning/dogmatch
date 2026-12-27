import { useEffect, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { DogType } from "../../components/DogContext";
import { DogRatingType, CoupleRatings } from "../../app/dog-rating";
import { BREEDS_PATH } from "../../app/paths";
import MatchDetails from "./MatchDetails";
import PlacedDogCard, { Place, PLACES } from "./PlacedDogCard";
import { QuizType } from "./quiz-data";
import { formatCouplePercents, formatPercent } from "./result-text";

const turnCardAnimation = keyframes`
  0% {
    transform: rotateY(0deg);
    opacity: 1;
  }
  50% {
    transform: rotateY(90deg);
    opacity: 1;
  }
  50.1% {
    transform: rotateY(90deg);
    opacity: 0;
  }
  100% {
    transform: rotateY(180deg);
    opacity: 0;
    visibility: hidden;
  }
`;

const revealCardAnimation = keyframes`
  0% {
    transform: rotateY(180deg);
    opacity: 0;
  }
  50% {
    transform: rotateY(90deg);
    opacity: 0;
  }
  50.1% {
    transform: rotateY(90deg);
    opacity: 1;
  }
  100% {
    transform: rotateY(0deg);
    opacity: 1;
  }
`;

const StyledWinner = styled.div`
  width: 47.7rem;
`;

const Card = styled.div`
  position: relative;
`;

const CardBack = styled.button<{ $show: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 100%;
  background: var(--main);
  border-radius: 3.5rem;
  padding: 2.5rem;
  cursor: pointer;

  transform: rotateY(0deg);
  opacity: 1;

  animation: ${({ $show }) => ($show ? turnCardAnimation : "none")} 0.5s
    forwards;
`;

const WhiteBorder = styled.div`
  width: 100%;
  height: 100%;
  background: var(--bg);
  border-radius: 3rem;
  padding: 1rem;
`;

const GradientBg = styled.div`
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, var(--sub)-50%, #daf0ff);
  border-radius: 2.8rem;
  padding: 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-evenly;
`;

const Icon = styled.img`
  width: 25.42rem;
`;

const ClickToReveal = styled.div`
  font-size: 4.28rem;
  font-weight: 500;
  font-family: "Jost", sans-serif;
  color: var(--sub);
`;

const Match = styled.div`
  font-size: 3.8rem;
  font-weight: 600;
  font-family: "Jost", sans-serif;
  color: var(--main);
`;

const IndividualMatch = styled.div`
  font-size: 2rem;
  font-weight: 400;
  font-family: "Jost", sans-serif;
  color: var(--sub);
  text-align: center;
`;

const CardFront = styled.div<{ $show: boolean }>`
  animation: ${({ $show }) => ($show ? revealCardAnimation : "none")} 0.5s
    forwards;
  opacity: 0;
  visibility: ${({ $show }) => ($show ? "visible" : "hidden")};
`;

interface Props {
  dog: DogType;
  place: Place;
  rating: DogRatingType;
  quiz: QuizType;
  coupleRatings?: CoupleRatings | null;
}

const Winner = ({ dog, place, rating, quiz, coupleRatings }: Props) => {
  const [show, setShow] = useState(false);
  const winnerRef = useRef<HTMLDivElement>(null);

  // The button people pressed is gone, so move them to what it revealed.
  useEffect(() => {
    if (show) winnerRef.current?.focus({ preventScroll: true });
  }, [show]);

  const { label, icon } = PLACES[place];
  const matchText = `${formatPercent(rating.percent)} match`;
  const names = quiz.coupleNames;

  return (
    <StyledWinner
      ref={winnerRef}
      role="group"
      tabIndex={-1}
      aria-label={
        show ? `${label}: ${dog.general.name}, ${matchText}` : undefined
      }
    >
      <Card>
        <CardFront
          $show={show}
          onClickCapture={(e) => {
            // A new tab keeps the revealed results open.
            e.preventDefault();
            window.open(`/${BREEDS_PATH}/${dog.id}`, "_blank");
          }}
        >
          <PlacedDogCard dog={dog} place={place} />
        </CardFront>
        <CardBack $show={show} onClick={() => setShow(true)}>
          <WhiteBorder>
            <GradientBg>
              <Icon src={icon} alt={label} />
              <ClickToReveal>click to reveal</ClickToReveal>
              <Match>{matchText}</Match>
              {coupleRatings && names && (
                <IndividualMatch>
                  {formatCouplePercents(dog.id, coupleRatings, names)}
                </IndividualMatch>
              )}
            </GradientBg>
          </WhiteBorder>
        </CardBack>
      </Card>
      {show && (
        <MatchDetails
          dog={dog}
          rating={rating}
          quiz={quiz}
          coupleRatings={coupleRatings}
        />
      )}
    </StyledWinner>
  );
};

export default Winner;
