import { Link } from "react-router-dom";
import styled from "styled-components";
import { DogType } from "../../components/DogContext";

import gold from "../../assets/gold.svg";
import silver from "../../assets/silver.svg";
import bronze from "../../assets/bronze.svg";
import white from "../../assets/white.svg";
import { BREEDS_PATH } from "../../app/paths";
import getImageAlt from "../../app/image-alt";

const StyledDogRow = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  min-height: 8.2rem;
  position: relative;
  isolation: isolate;
  margin: 1.6rem 0;

  @media (max-width: 900px) {
    margin: 0;
  }
`;

const Section = styled.div<{ $flex: number }>`
  align-self: stretch;
  flex: ${({ $flex }) => $flex};
  position: relative;
`;

const Background = styled.div<{ $even: boolean }>`
  position: absolute;
  top: 0;
  left: 50%;
  height: 100%;
  width: 200%;
  transform: translateX(-50%);
  background: var(--bg-blue);
  z-index: -1;

  @media (max-width: 900px) {
    background: ${({ $even }) => ($even ? "var(--bg)" : "var(--bg-blue)")};
  }
`;

const AwardContainer = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 900px) {
    transform: translate(calc(-50% - 1.5rem), -50%);
  }
`;

const Award = styled.img`
  width: 9rem;

  @media (max-width: 900px) {
    width: 6.5rem;
  }
`;

const AwardNumber = styled.div<{ $white: boolean }>`
  font-size: 3.8rem;
  font-weight: 500;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: "Jost", sans-serif;

  color: ${({ $white }) => ($white ? "var(--bg)" : "var(--sub)")};
`;

const Image = styled.img`
  height: 10.5rem;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 1.9rem;
  background: var(--bg-image);

  @media (max-width: 900px) {
    height: 7rem;
    width: 7rem;
    transform: translate(calc(-50% - 1rem), -50%);
  }
`;

const Body = styled.div`
  flex: 9;
  min-width: 0;
  padding: 1.2rem 0;

  @media (max-width: 900px) {
    flex: 5;
  }
`;

const Details = styled.div`
  display: flex;
  align-items: center;
`;

const NameContainer = styled.div`
  flex: 4;
  min-width: 0;
`;

const Name = styled(Link)`
  color: var(--main);
  font-size: 3.2rem;
  font-weight: 500;
  font-family: "Jost", sans-serif;

  // Makes the whole row clickable without wrapping it in the link.
  &::after {
    content: "";
    position: absolute;
    inset: 0;
  }

  @media (max-width: 900px) {
    font-size: 2.8rem;
    line-height: 1.2;
  }
`;

const IndividualMatch = styled.div`
  font-size: 1.6rem;
  font-weight: 400;
  font-family: "Jost", sans-serif;
  color: var(--sub);
  margin-top: 0.2rem;
`;

const Match = styled.div`
  flex: 1;
  font-size: 3.2rem;
  font-weight: 400;
  font-family: "Jost", sans-serif;
`;

const KeyAttributes = styled.div`
  flex: 4;
  min-width: 0;
  display: flex;
  gap: 2rem;

  @media (max-width: 900px) {
    display: none;
  }
`;

const Attribute = styled.div`
  height: 3.45rem;
  width: 19rem;
  padding: 0 2rem;
  background: var(--bg);
  border: solid 1px var(--main);
  border-radius: 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 2rem;
  font-weight: 650;
`;

interface Props {
  dog: DogType;
  place: number;
  /** Already formatted, for example "85%". */
  match: string;
  /** Each partner's own match, in a couple's results. */
  individualMatch?: string;
  /** Opens the breed in a new tab, which keeps this page as it is. */
  newTab?: boolean;
  /** Shown under the breed's name. */
  children?: React.ReactNode;
}

const DogRow = ({
  dog,
  place,
  match,
  individualMatch,
  newTab,
  children,
}: Props) => {
  return (
    <StyledDogRow>
      <Background $even={place % 2 === 0} />
      <Section $flex={1}>
        <AwardContainer>
          <Award
            src={
              place === 1
                ? gold
                : place === 2
                ? silver
                : place === 3
                ? bronze
                : white
            }
            alt=""
          />
          <AwardNumber $white={place <= 3}>{place}</AwardNumber>
        </AwardContainer>
      </Section>
      <Section $flex={1}>
        <Image
          src={dog.images.small.outdoors}
          alt={getImageAlt(dog, "outdoors")}
        />
      </Section>
      <Body>
        <Details>
          <NameContainer>
            <Name
              to={`/${BREEDS_PATH}/${dog.id}`}
              target={newTab ? "_blank" : undefined}
            >
              {dog.general.name}
            </Name>
            {individualMatch && (
              <IndividualMatch>{individualMatch}</IndividualMatch>
            )}
          </NameContainer>
          <Match>{match}</Match>
          <KeyAttributes>
            {dog.general.personalityTraits.map((trait) => (
              <Attribute key={trait}>{trait.toLowerCase()}</Attribute>
            ))}
          </KeyAttributes>
        </Details>
        {children}
      </Body>
    </StyledDogRow>
  );
};

export default DogRow;
