import styled from "styled-components";
import Button from "./Button";

const StyledLoadError = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3rem;
  font-size: 2.2rem;
  text-align: center;
`;

interface Props {
  onRetry: () => void;
}

// Track S owns the real one. This is a stand-in until the branches merge.
const LoadError = ({ onRetry }: Props) => (
  <StyledLoadError role="alert">
    TODO-COPY We couldn't load the dogs.
    <Button primary action={onRetry}>
      Try again
    </Button>
  </StyledLoadError>
);

export default LoadError;
