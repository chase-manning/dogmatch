import styled from "styled-components";
import { DogRatings, CoupleRatings, rankDogs } from "../../app/dog-rating";
import copy from "../../app/copy/results";
import { buildShareLink, getShareOrigin } from "../../app/share-link";
import useDogs from "../../app/use-dogs";
import { useEffect, useState } from "react";
import Button from "../../components/Button";
import Loading from "../../components/Loading";
import { Place } from "./PlacedDogCard";
import ShareButton from "./ShareButton";
import Winner from "./Winner";
import TopTenDogs from "./TopTenDogs";
import { QuizType } from "./quiz-data";
import ExportResultsButton from "./ExportResultsButton";

const StyledResult = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: var(--bg);
  padding: 5rem;
  max-width: 180rem;

  @media (max-width: 900px) {
    padding: 3rem 3rem;
  }
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 3rem;
  margin-bottom: 8rem;

  @media (max-width: 900px) {
    flex-direction: column;
    margin-bottom: 3.5rem;
    gap: 2.5rem;
  }
`;

const Header = styled.div`
  font-size: 4.6rem;
  font-weight: 650;

  @media (max-width: 900px) {
    font-size: 4rem;
    text-align: center;
  }
`;

const Winners = styled.div`
  display: flex;
  width: 100%;
  justify-content: space-evenly;
  align-items: flex-start;

  @media (max-width: 900px) {
    flex-direction: column;
    align-items: center;
    gap: 4.5rem;
  }
`;

const HeaderButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 1.5rem;

  @media (max-width: 900px) {
    justify-content: center;
  }
`;

interface Props {
  ratings: DogRatings;
  show: boolean;
  quiz: QuizType;
  coupleRatings?: CoupleRatings | null;
  /** Starts a new quiz in the same mode, with the same names. */
  onRetake: () => void;
}

const Results = ({ ratings, show, quiz, coupleRatings, onRetake }: Props) => {
  const { dogs } = useDogs();
  const [loading, setLoading] = useState(true);

  const isCouple = quiz.mode === "couple" && !!coupleRatings;

  useEffect(() => {
    if (!show) return;
    setTimeout(() => {
      setLoading(false);
    }, 3000);
  }, [show]);

  const loadingText = isCouple
    ? "Calculating your perfect match together..."
    : "Calculating your perfect match...";

  if (loading || dogs.length === 0) return <Loading>{loadingText}</Loading>;

  const winners = rankDogs(dogs, ratings).slice(0, 10);

  const headerText = isCouple
    ? "Your perfect match together is..."
    : "Your perfect match is...";

  return (
    <StyledResult>
      <HeaderRow>
        <Header>{headerText}</Header>
        <HeaderButtons>
          <ShareButton
            link={buildShareLink(
              getShareOrigin(window.location),
              winners,
              ratings
            )}
            topBreedName={winners[0].general.name}
          />
          <ExportResultsButton
            ratings={ratings}
            quiz={quiz}
            coupleRatings={coupleRatings}
            dogs={winners}
          />
        </HeaderButtons>
      </HeaderRow>
      <Winners>
        {winners.slice(0, 3).map((dog, index) => (
          <Winner
            key={dog.id}
            dog={dog}
            place={(index + 1) as Place}
            rating={ratings[dog.id]}
            quiz={quiz}
            coupleRatings={coupleRatings}
          />
        ))}
      </Winners>
      <TopTenDogs
        dogs={winners}
        ratings={ratings}
        quiz={quiz}
        coupleRatings={coupleRatings}
      />
      <Button
        primary
        action={() => {
          window.scrollTo(0, 0);
          onRetake();
        }}
      >
        {copy.retake}
      </Button>
    </StyledResult>
  );
};

export default Results;
