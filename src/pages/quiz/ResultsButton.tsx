import styled from "styled-components";

export const ResultsButtonIcon = styled.svg.attrs({
  viewBox: "0 0 24 24",
  fill: "none",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
})`
  width: 2.2rem;
  height: 2.2rem;
  stroke: var(--main);
  transition: stroke 0.15s ease;
`;

const ResultsButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  height: 6rem;
  padding: 0 2.6rem;
  border-radius: 1rem;
  background: var(--bg);
  border: solid 2px var(--main);
  color: var(--main);
  font-family: "Jost", sans-serif;
  font-size: 2rem;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover:not(:disabled) {
    background: var(--main);
    color: var(--bg);
    svg {
      stroke: var(--bg);
    }
  }

  &:disabled {
    cursor: progress;
    opacity: 0.7;
  }
`;

export default ResultsButton;
