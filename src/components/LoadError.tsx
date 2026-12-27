import Button from "./Button";

interface Props {
  onRetry: () => void;
}

const LoadError = ({ onRetry }: Props) => (
  <Button wide action={onRetry}>
    Error, please refresh page
  </Button>
);

export default LoadError;
