import styled from "styled-components";
import { DogType } from "./DogContext";
import { BREEDS_PATH } from "../app/paths";
import Skeleton from "./Skeleton";
import { Link } from "react-router-dom";
import getImageAlt from "../app/image-alt";

const StyledDogPreview = styled(Link)`
  padding: 1.8rem 2.8rem;
  border-radius: 3.5rem;
  border: solid 1px var(--main);
  background: var(--bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;

  box-shadow: 4px 4px 30px rgba(0, 0, 0, 0.15);

  @media (max-width: 900px) {
    box-shadow: none;
    background: none;
    border: none;
    padding: 0;
  }
`;

const MOBILE_SIZE = "min(24rem, (100vw - 5rem) / 2)";

const Header = styled.div`
  font-size: 2.1rem;
  font-weight: 650;
  margin-bottom: 1.8rem;

  @media (max-width: 900px) {
    font-size: 1.8rem;
    margin-bottom: 1rem;
    text-align: center;
    width: ${MOBILE_SIZE};
  }
`;

const Image = styled.img`
  width: 30rem;
  height: 30rem;
  border-radius: 2rem;
  background: rgba(0, 0, 0, 0.1);
  margin-top: auto;

  @media (max-width: 900px) {
    width: ${MOBILE_SIZE};
    height: ${MOBILE_SIZE};
  }
`;

interface Props {
  dog: DogType | null;
}

const DogPreview = ({ dog }: Props) => {
  return (
    <StyledDogPreview
      to={`/${BREEDS_PATH}/${dog?.id}`}
      aria-disabled={!dog}
      onClick={(e) => {
        if (!dog) {
          e.preventDefault();
        }
      }}
    >
      {dog ? (
        <Header>{dog.general.name}</Header>
      ) : (
        <Header>
          <Skeleton height="2.4rem" width="15rem" />
        </Header>
      )}
      {dog ? (
        <Image
          src={dog.images.small.outdoors}
          alt={getImageAlt(dog, "outdoors")}
          loading="lazy"
        />
      ) : (
        <Skeleton width="30rem" height="30rem" />
      )}
    </StyledDogPreview>
  );
};

export default DogPreview;
