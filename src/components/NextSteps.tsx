import styled from "styled-components";
import copy from "../app/copy/results";

const StyledNextSteps = styled.div`
  width: 100%;
  display: flex;
  gap: 1.5rem;
`;

const SearchLink = styled.a<{ $large?: boolean }>`
  flex: 1;
  min-height: ${({ $large }) => ($large ? "7rem" : "5rem")};
  padding: 0.5rem 1rem;
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  border: solid 1px var(--main);
  border-radius: 1rem;
  background: var(--bg);
  color: var(--main);
  font-family: "Kumbh Sans", sans-serif;
  font-size: ${({ $large }) => ($large ? "2.2rem" : "1.8rem")};
  font-weight: 650;
`;

// Google works out where the visitor is, so one link suits every country.
const getSearchLink = (query: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(query)}`;

interface Props {
  breedName: string;
  /** For a page of its own rather than a card. */
  large?: boolean;
}

const NextSteps = ({ breedName, large }: Props) => {
  const links = [
    { label: copy.findRescue, query: `${breedName} dog rescue near me` },
    { label: copy.findBreeder, query: `${breedName} dog breeder near me` },
  ];

  return (
    <StyledNextSteps>
      {links.map(({ label, query }) => (
        <SearchLink
          key={label}
          $large={large}
          href={getSearchLink(query)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {label}
        </SearchLink>
      ))}
    </StyledNextSteps>
  );
};

export default NextSteps;
