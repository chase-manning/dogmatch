import styled from "styled-components";

import Accordion from "../../components/Accordion";
import CheckboxFilter from "../../components/CheckboxFilter";
import { DogType } from "../../components/DogContext";
import SliderFilter from "../../components/SliderFilter";
import { FILTER_SECTIONS } from "./directory-options";
import {
  DirectoryState,
  getOptions,
  getRange,
  LIST_FILTERS,
  NO_FILTERS,
} from "./directory-state";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const HeaderRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--sub);
  height: 4rem;
  padding: 0 1rem;

  @media (max-width: 900px) {
    height: 6rem;
    flex-shrink: 0;
  }
`;

const Header = styled.div`
  font-family: "Jost", sans-serif;
  font-size: 2rem;
  font-weight: 600;
  font-style: italic;

  @media (max-width: 900px) {
    font-size: 2.6rem;
  }
`;

const ClearAllButton = styled.button`
  font-size: 1.8rem;
  font-weight: 300;
  cursor: pointer;
  color: var(--main);
  font-style: italic;

  @media (max-width: 900px) {
    font-size: 2.2rem;
    height: 100%;
  }
`;

const LetterContainer = styled.div`
  display: grid;
  flex-direction: column;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.4rem;
  width: 100%;

  @media (max-width: 900px) {
    grid-template-columns: repeat(7, 1fr);
    gap: 0.8rem;
  }
`;

const Letter = styled.button<{ $selected: boolean }>`
  font-size: 1.8rem;
  font-weight: 500;
  border: 1px solid var(--sub);
  border-radius: 1rem;
  height: 4rem;
  width: 4rem;
  padding: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  background: ${(props) => (props.$selected ? "var(--main)" : "var(--bg)")};
  color: ${(props) => (props.$selected ? "var(--bg)" : "var(--main)")};

  @media (max-width: 900px) {
    font-size: 2.2rem;
    height: 5.4rem;
    width: 100%;
  }
`;

const toggle = (values: string[], value: string): string[] =>
  values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value];

interface Props {
  dogs: DogType[];
  state: DirectoryState;
  update: (changes: Partial<DirectoryState>) => void;
}

const FilterControls = ({ dogs, state, update }: Props) => (
  <>
    <HeaderRow>
      <Header>Filters</Header>
      <ClearAllButton onClick={() => update(NO_FILTERS)}>
        Clear all
      </ClearAllButton>
    </HeaderRow>
    <Accordion defaultOpen title="Name">
      <LetterContainer>
        {LETTERS.map((letter) => (
          <Letter
            key={letter}
            $selected={state.letters.includes(letter)}
            aria-pressed={state.letters.includes(letter)}
            onClick={() => update({ letters: toggle(state.letters, letter) })}
          >
            {letter}
          </Letter>
        ))}
      </LetterContainer>
    </Accordion>
    {FILTER_SECTIONS.map((section) => (
      <Accordion
        key={section.label}
        title={section.label}
        defaultOpen={
          section.defaultOpen ||
          section.filters.some(({ trait }) => state.ranges[trait])
        }
      >
        {section.filters.map(({ category, trait }) => {
          const [min, max] = getRange(state, trait);
          return (
            <SliderFilter
              key={trait}
              category={category}
              trait={trait}
              min={min}
              max={max}
              setRange={(...range) =>
                update({ ranges: { ...state.ranges, [trait]: range } })
              }
            />
          );
        })}
      </Accordion>
    ))}
    {LIST_FILTERS.map(({ filter, label }) => (
      <Accordion
        key={filter}
        title={label}
        defaultOpen={state[filter].length > 0}
      >
        <CheckboxFilter
          options={getOptions(dogs, filter)}
          selected={state[filter]}
          toggleSelected={(option) =>
            update({ [filter]: toggle(state[filter], option) })
          }
        />
      </Accordion>
    ))}
  </>
);

export default FilterControls;
