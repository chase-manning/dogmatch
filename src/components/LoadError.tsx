import styled from "styled-components";
import copy from "../app/copy/site.json";
import Button from "./Button";

const StyledLoadError = styled.div`
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rem;
  padding: 10rem 3rem;
`;

const Message = styled.p`
  font-size: 3.2rem;
  font-weight: 600;
  line-height: 1.4;
  text-align: center;
`;

interface Props {
  onRetry: () => void;
}

const LoadError = ({ onRetry }: Props) => {
  return (
    <StyledLoadError role="alert">
      <Message>{copy.loadError.message}</Message>
      <Button primary action={onRetry}>
        {copy.loadError.retry}
      </Button>
    </StyledLoadError>
  );
};

export default LoadError;
