import { useId, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styled from "styled-components";

import copy from "../app/copy/directory";
import { BREEDS_PATH } from "../app/paths";
import searchDogs from "../app/search-dogs";
import useDogs from "../app/use-dogs";
import Search from "./Search";

const MAX_RESULTS = 5;

const StyledDogSearch = styled.div`
  position: relative;
`;

const Results = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  border-radius: 1rem;
  background: var(--bg);
  box-shadow: 4px 4px 30px rgba(0, 0, 0, 0.15);
  padding: 1.5rem 0;
  display: flex;
  flex-direction: column;
  z-index: 10;
`;

const Result = styled(Link)<{ $active: boolean }>`
  font-size: 2rem;
  font-weight: 600;
  color: var(--main);
  padding: 1.5rem 2rem;
  background: ${({ $active }) => ($active ? "var(--bg-blue)" : "var(--bg)")};

  &:hover {
    background: var(--bg-blue);
  }
`;

const NoMatch = styled.div`
  font-size: 2rem;
  padding: 1.5rem 2rem;
`;

interface Props {
  onSelect?: () => void;
}

const DogSearch = ({ onSelect }: Props) => {
  const [value, setValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const { dogs } = useDogs();
  const navigate = useNavigate();
  const resultsId = useId();

  const showResults = isOpen && value.trim() !== "" && dogs.length > 0;
  const results = showResults
    ? searchDogs(dogs, value).slice(0, MAX_RESULTS)
    : [];

  const getPath = (id: string) => `/${BREEDS_PATH}/${id}`;

  const search = (newValue: string) => {
    setValue(newValue);
    setActive(null);
    setIsOpen(true);
  };

  const select = () => {
    search("");
    onSelect?.();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && showResults) {
      setIsOpen(false);
      // One press closes the results, not the mobile menu around them too
      e.stopPropagation();
    }
    if (e.key === "Enter" && results.length > 0) {
      navigate(getPath(results[active ?? 0].id));
      select();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setIsOpen(true);
      if (results.length === 0) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      const from = active ?? (step === 1 ? -1 : 0);
      setActive((from + step + results.length) % results.length);
    }
  };

  return (
    <StyledDogSearch
      onFocus={() => setIsOpen(true)}
      onBlur={() => setIsOpen(false)}
      onKeyDown={onKeyDown}
    >
      <Search
        value={value}
        setValue={search}
        placeholder="search all dogs"
        width="31rem"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={results.length > 0}
        aria-controls={resultsId}
        aria-activedescendant={
          active === null ? undefined : `${resultsId}${active}`
        }
      />
      {results.length > 0 && (
        // Keeps focus in the search box, so a click isn't mistaken for leaving
        <Results
          id={resultsId}
          role="listbox"
          onMouseDown={(e) => e.preventDefault()}
        >
          {results.map((dog, index) => (
            <Result
              key={dog.id}
              id={`${resultsId}${index}`}
              role="option"
              aria-selected={index === active}
              tabIndex={-1}
              $active={index === active}
              to={getPath(dog.id)}
              onClick={select}
            >
              {dog.general.name}
            </Result>
          ))}
        </Results>
      )}
      <div role="status">
        {showResults && results.length === 0 && (
          <Results>
            <NoMatch>{copy.noHeaderMatch}</NoMatch>
          </Results>
        )}
      </div>
    </StyledDogSearch>
  );
};

export default DogSearch;
