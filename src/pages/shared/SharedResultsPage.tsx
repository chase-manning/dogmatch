import { useSearchParams } from "react-router-dom";
import styled from "styled-components";
import copy from "../../app/copy/results";
import { QUIZ_PATH } from "../../app/paths";
import { MATCHES_PARAM, parseSharedMatches } from "../../app/share-link";
import useDogs from "../../app/use-dogs";
import Button from "../../components/Button";
import DogCard from "../../components/DogCard";
import LoadError from "../../components/LoadError";
import Seo from "../../components/Seo";
import DogRow from "../quiz/DogRow";
import DogRowHeader from "../quiz/DogRowHeader";
import PlacedDogCard, { Place } from "../quiz/PlacedDogCard";

const StyledSharedResultsPage = styled.div`
  flex: 1;
  width: 100%;
  max-width: 180rem;
  margin: 0 auto;
  padding: 8rem 5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rem;

  @media (max-width: 900px) {
    padding: 4rem 3rem;
    gap: 5rem;
  }
`;

const Invite = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2.5rem;
`;

const Header = styled.h1`
  color: var(--main);
  font-family: "Kumbh Sans", sans-serif;
  font-size: 4.6rem;
  font-weight: 650;
  text-align: center;

  @media (max-width: 900px) {
    font-size: 4rem;
  }
`;

const Intro = styled.div`
  font-size: 2.4rem;
  text-align: center;
`;

const TopMatches = styled.div`
  display: flex;
  width: 100%;
  justify-content: space-evenly;

  @media (max-width: 900px) {
    flex-direction: column;
    align-items: center;
    gap: 4.5rem;
  }
`;

const Match = styled.div`
  margin-top: 2rem;
  font-size: 2.9rem;
  font-weight: 650;
  text-align: center;
`;

const OtherMatches = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
`;

const SharedResultsPage = () => {
  const { dogs, loading, error, retry } = useDogs();
  const [searchParams] = useSearchParams();

  const matches = parseSharedMatches(searchParams.get(MATCHES_PARAM), dogs);
  const others = matches.slice(3);
  const isEmpty = !loading && matches.length === 0;
  const quizButton = (
    <Button primary link={`/${QUIZ_PATH}`}>
      {copy.takeQuiz}
    </Button>
  );

  return (
    <StyledSharedResultsPage>
      <Seo
        title={copy.sharedTitle}
        description={copy.sharedDescription}
        noindex
      />
      {error !== null ? (
        <LoadError onRetry={retry} />
      ) : (
        <>
          <Invite>
            <Header>
              {isEmpty ? copy.sharedEmptyHeader : copy.sharedHeader}
            </Header>
            <Intro>{isEmpty ? copy.sharedEmptyIntro : copy.sharedIntro}</Intro>
            {quizButton}
          </Invite>
          {!isEmpty && (
            <TopMatches>
              {loading
                ? [1, 2, 3].map((place) => <DogCard key={place} dog={null} />)
                : matches.slice(0, 3).map(({ dog, percent }, index) => (
                    <div key={dog.id}>
                      <PlacedDogCard dog={dog} place={(index + 1) as Place} />
                      <Match>{`${percent}% match`}</Match>
                    </div>
                  ))}
            </TopMatches>
          )}
          {others.length > 0 && (
            <>
              <OtherMatches>
                <DogRowHeader />
                {others.map(({ dog, percent }, index) => (
                  <DogRow
                    key={dog.id}
                    dog={dog}
                    place={index + 4}
                    match={`${percent}%`}
                  />
                ))}
              </OtherMatches>
              {quizButton}
            </>
          )}
        </>
      )}
    </StyledSharedResultsPage>
  );
};

export default SharedResultsPage;
