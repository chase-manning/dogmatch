import styled from "styled-components";

import paw from "../../assets/paw.svg";
import copy from "../../app/copy/results";
import { DogRatings, CoupleRatings } from "../../app/dog-rating";
import explainMatch from "../../app/explain-match";
import { DogType } from "../../components/DogContext";
import DogRow from "./DogRow";
import DogRowHeader from "./DogRowHeader";
import { QuizType } from "./quiz-data";
import {
  formatCouplePercents,
  formatPercent,
  formatReasons,
} from "./result-text";

const StyledTopTenDogs = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 17.5rem 0;
  width: 100%;

  @media (max-width: 900px) {
    margin: 12rem 0;
  }
`;

const HeaderContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 3rem;
  margin-bottom: 6rem;

  @media (max-width: 900px) {
    gap: 2rem;
    margin-bottom: 4rem;
  }
`;

const Paw = styled.img`
  width: 7rem;
`;

const Header = styled.div`
  font-size: 4rem;
  font-weight: 650;

  @media (max-width: 900px) {
    text-align: center;
    max-width: 32rem;
  }
`;

const Reasons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 3rem;
  margin-top: 0.4rem;
`;

const ReasonText = styled.div`
  font-size: 1.8rem;
  font-family: "Jost", sans-serif;
  overflow-wrap: anywhere;
`;

interface Props {
  /** The matches to list, best first. */
  dogs: DogType[];
  ratings: DogRatings;
  quiz: QuizType;
  coupleRatings?: CoupleRatings | null;
}

const TopTenDogs = ({ dogs, ratings, quiz, coupleRatings }: Props) => {
  const names = quiz.coupleNames;

  return (
    <StyledTopTenDogs>
      <HeaderContainer>
        <Paw src={paw} alt="paw" />
        <Header>Top 10 most compatible dogs</Header>
      </HeaderContainer>
      <DogRowHeader />
      {dogs.map((dog, index) => {
        const { fits, miss } = explainMatch(dog, quiz);
        return (
          <DogRow
            key={dog.id}
            dog={dog}
            place={index + 1}
            match={formatPercent(ratings[dog.id].percent)}
            individualMatch={
              coupleRatings && names
                ? formatCouplePercents(dog.id, coupleRatings, names)
                : undefined
            }
            newTab
          >
            <Reasons>
              {fits.length > 0 && (
                <ReasonText>
                  {`${copy.fits}: ${formatReasons(fits, names)}`}
                </ReasonText>
              )}
              {miss && (
                <ReasonText>
                  {`${copy.miss}: ${formatReasons([miss], names)}`}
                </ReasonText>
              )}
            </Reasons>
          </DogRow>
        );
      })}
    </StyledTopTenDogs>
  );
};

export default TopTenDogs;
