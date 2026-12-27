import { useEffect, useRef } from "react";
import styled from "styled-components";
import Button from "../../components/Button";

import paws from "../../assets/paws.svg";

const StyledMessageScreen = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 4rem;
  padding: 5rem;
`;

const Paws = styled.img`
  height: 10rem;

  @media (max-width: 900px) {
    height: 8rem;
  }
`;

const Title = styled.h1`
  font-size: 4.6rem;
  font-weight: 650;
  text-align: center;
  max-width: 60rem;
  outline: none;

  @media (max-width: 900px) {
    font-size: 3.6rem;
  }
`;

const Subtitle = styled.div`
  font-size: 2.4rem;
  font-weight: 500;
  color: var(--sub);
  text-align: center;

  @media (max-width: 900px) {
    font-size: 2rem;
  }
`;

interface Props {
  title: string;
  subtitle: string;
  buttonLabel: string;
  action: () => void;
}

/** A pause in the quiz, with one thing to do next. */
const MessageScreen = ({ title, subtitle, buttonLabel, action }: Props) => {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <StyledMessageScreen>
      <Paws src={paws} alt="" />
      <Title ref={titleRef} tabIndex={-1}>
        {title}
      </Title>
      <Subtitle>{subtitle}</Subtitle>
      <Button primary wide action={action}>
        {buttonLabel}
      </Button>
    </StyledMessageScreen>
  );
};

export default MessageScreen;
