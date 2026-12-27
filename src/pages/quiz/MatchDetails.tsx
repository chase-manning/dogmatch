import { Link } from "react-router-dom";
import styled from "styled-components";
import copy from "../../app/copy/results";
import { CoupleRatings, DogRatingType } from "../../app/dog-rating";
import explainMatch, { Reason } from "../../app/explain-match";
import { BREEDS_PATH } from "../../app/paths";
import { DogType } from "../../components/DogContext";
import NextSteps from "../../components/NextSteps";
import { QuizType } from "./quiz-data";
import {
  formatCouplePercents,
  formatPercent,
  formatReason,
} from "./result-text";

const StyledMatchDetails = styled.div`
  margin-top: 2rem;
  padding: 3rem 4rem;
  border-radius: 3.5rem;
  border: solid 1px var(--main);
  background: var(--bg);
  box-shadow: 4px 4px 30px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Match = styled.div`
  font-size: 2.9rem;
  font-weight: 650;
  text-align: center;
`;

const IndividualMatch = styled.div`
  margin-top: 0.5rem;
  font-size: 2rem;
  font-family: "Jost", sans-serif;
  text-align: center;
`;

const ReasonsHeader = styled.div`
  font-size: 1.8rem;
  font-weight: 650;
  margin-bottom: 0.8rem;
`;

const ReasonRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  padding: 0.6rem 0;
  border-top: solid 1px var(--bg-blue);
`;

const ReasonText = styled.div`
  font-size: 1.8rem;
  font-family: "Jost", sans-serif;
  overflow-wrap: anywhere;
`;

const ReasonValue = styled(ReasonText)`
  text-align: right;
`;

const BreedLink = styled(Link)<{ $highlighted?: boolean }>`
  width: 100%;
  min-height: 5rem;
  padding: 0.5rem 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  border: solid 1px var(--main);
  border-radius: 1rem;
  background: ${({ $highlighted }) =>
    $highlighted ? "var(--bg-blue)" : "var(--bg)"};
  color: var(--main);
  font-family: "Kumbh Sans", sans-serif;
  font-size: 1.6rem;
  font-weight: 650;
`;

const formatBreedValue = ({ dogValue }: Reason): string =>
  typeof dogValue === "number"
    ? `${dogValue}/5`
    : [dogValue].flat().join(", ").toLowerCase();

interface Props {
  dog: DogType;
  rating: DogRatingType;
  quiz: QuizType;
  coupleRatings?: CoupleRatings | null;
}

const MatchDetails = ({ dog, rating, quiz, coupleRatings }: Props) => {
  const names = quiz.coupleNames;
  const { fits, miss } = explainMatch(dog, quiz);
  const breedPath = `/${BREEDS_PATH}/${dog.id}`;
  const reasonGroups = [
    { header: copy.fits, reasons: fits },
    { header: copy.miss, reasons: miss ? [miss] : [] },
  ].filter(({ reasons }) => reasons.length > 0);

  return (
    <StyledMatchDetails>
      <div>
        <Match>{`${formatPercent(rating.percent)} match`}</Match>
        {coupleRatings && names && (
          <IndividualMatch>
            {formatCouplePercents(dog.id, coupleRatings, names)}
          </IndividualMatch>
        )}
      </div>
      {reasonGroups.map(({ header, reasons }) => (
        <div key={header}>
          <ReasonsHeader>{header}</ReasonsHeader>
          {reasons.map((reason) => (
            <ReasonRow key={`${reason.trait}-${reason.person}`}>
              <ReasonText>{formatReason(reason, names)}</ReasonText>
              <ReasonValue>{formatBreedValue(reason)}</ReasonValue>
            </ReasonRow>
          ))}
        </div>
      ))}
      {dog.health && (
        <BreedLink to={breedPath} target="_blank" $highlighted>
          {copy.healthNote}
        </BreedLink>
      )}
      <BreedLink to={breedPath} target="_blank">
        {copy.learnMore(dog.general.name)}
      </BreedLink>
      <NextSteps breedName={dog.general.name} />
    </StyledMatchDetails>
  );
};

export default MatchDetails;
