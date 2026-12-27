import styled from "styled-components";

const StyledDogRowHeader = styled.div`
  display: flex;
  width: 100%;
  border-bottom: solid 1px var(--sub);
  align-items: center;
  height: 5rem;
  margin-bottom: 1rem;

  @media (max-width: 900px) {
    height: 4rem;
    > div:last-child {
      display: none;
    }
  }
`;

const RowItem = styled.div<{ $flex: number }>`
  flex: ${({ $flex }) => $flex};
  font-size: 2rem;
  font-weight: 500;
  font-family: "Jost", sans-serif;

  @media (max-width: 900px) {
    font-size: 1.8rem;
    white-space: nowrap;
  }
`;

const DogRowHeader = () => {
  return (
    <StyledDogRowHeader>
      <RowItem $flex={2}>Ranking</RowItem>
      <RowItem $flex={4}>Breed Name</RowItem>
      <RowItem $flex={1}>% Match</RowItem>
      <RowItem $flex={4}>Key Characteristics</RowItem>
    </StyledDogRowHeader>
  );
};

export default DogRowHeader;
