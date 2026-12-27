import styled from "styled-components";
import { DogType } from "../../components/DogContext";
import DogCard from "../../components/DogCard";

import first from "../../assets/first.svg";
import second from "../../assets/second.svg";
import third from "../../assets/third.svg";

export type Place = 1 | 2 | 3;

export const PLACES: Record<Place, { label: string; icon: string }> = {
  1: { label: "1st", icon: first },
  2: { label: "2nd", icon: second },
  3: { label: "3rd", icon: third },
};

const StyledPlacedDogCard = styled.div`
  position: relative;
`;

const Rosette = styled.img`
  position: absolute;
  top: 7rem;
  right: -3.8rem;
  width: 14rem;
  pointer-events: none;
`;

interface Props {
  dog: DogType;
  place: Place;
}

const PlacedDogCard = ({ dog, place }: Props) => {
  return (
    <StyledPlacedDogCard>
      <DogCard dog={dog} />
      <Rosette src={PLACES[place].icon} alt={PLACES[place].label} />
    </StyledPlacedDogCard>
  );
};

export default PlacedDogCard;
