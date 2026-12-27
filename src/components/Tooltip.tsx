import styled from "styled-components";

import tooltip from "../assets/tooltip.svg";
import { useId, useRef, useState } from "react";

const TooltipContent = styled.div<{ $top: number }>`
  position: absolute;
  top: 2.5rem;
  left: 50%;
  transform: translateX(-50%);
  width: 40rem;
  padding: 1rem;
  background: var(--bg);
  border-radius: 0.5rem;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  display: none;
  z-index: 1;
  border: solid 1px var(--sub);
  flex-direction: column;
  gap: 2rem;

  @media (max-width: 900px) {
    position: fixed;
    top: calc(${({ $top }) => `${$top}px`} + 2.5rem);
    width: 80%;
    left: 50%;
    transform: translateX(-50%);
  }
`;

const TooltipText = styled.div`
  font-size: 1.6rem;
  font-weight: 500;
`;

const Trigger = styled.button`
  display: flex;
  border-radius: 50%;
  cursor: pointer;
`;

const StyledTooltip = styled.span<{ $span?: boolean }>`
  position: relative;
  margin-left: 0.8rem;
  cursor: pointer;
  height: 100%;
  display: ${({ $span }) => ($span ? "inline-flex" : "flex")};
  align-items: center;
  justify-content: center;

  &:hover ${TooltipContent}, ${Trigger}:focus-visible + ${TooltipContent} {
    display: flex;
  }
`;

const Icon = styled.img`
  height: 2rem;
`;

interface Props {
  children: React.ReactNode;
  span?: boolean;
}

const Tooltip = ({ children, span }: Props) => {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [tooltipTop, setTooltipTop] = useState(0);
  const contentId = useId();

  const updateTop = () => {
    const offsetTop = tooltipRef?.current?.offsetTop || 0;
    const pixelsFromTop = offsetTop - window.scrollY;
    setTooltipTop(pixelsFromTop);
  };

  return (
    <StyledTooltip
      $span={span}
      ref={tooltipRef}
      onClick={updateTop}
      onFocus={updateTop}
    >
      <Trigger
        type="button"
        aria-label="Info"
        aria-describedby={contentId}
        onKeyDown={(e) => {
          if (e.key === "Escape") e.currentTarget.blur();
        }}
      >
        <Icon src={tooltip} alt="" />
      </Trigger>
      <TooltipContent id={contentId} $top={tooltipTop}>
        {typeof children === "string"
          ? children
              .split("\n")
              .map((line, i) => <TooltipText key={i}>{line}</TooltipText>)
          : children}
      </TooltipContent>
    </StyledTooltip>
  );
};

export default Tooltip;
