import { useMemo, useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import copy from "../../app/copy/directory";
import siteCopy from "../../app/copy/site.json";
import { QUIZ_PATH } from "../../app/paths";
import useDogs from "../../app/use-dogs";
import paws from "../../assets/paws.svg";
import Button from "../../components/Button";
import DogCard from "../../components/DogCard";
import Dropdown from "../../components/Dropdown";
import LoadError from "../../components/LoadError";
import Search from "../../components/Search";
import Seo from "../../components/Seo";
import { SORT_OPTIONS } from "./directory-options";
import {
  countFilters,
  getResults,
  MAX_SEARCH_LENGTH,
  NO_FILTERS,
  RESULTS_PER_PAGE,
  withKnownOptions,
} from "./directory-state";
import FilterControls from "./FilterControls";
import FilterDialog from "./FilterDialog";
import useDirectoryState from "./use-directory-state";

const StyledBreedsPage = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;
  width: 100%;
  padding: 2.5rem;
`;

const Paws = styled.img`
  width: 43rem;
  margin-bottom: 1rem;

  @media (max-width: 900px) {
    display: none;
  }
`;

const Header = styled.h1`
  font-family: "Jost", sans-serif;
  font-size: 9.6rem;
  font-weight: 600;
  text-align: center;

  @media (max-width: 900px) {
    font-size: 6.2rem;
  }
`;

const Paragraph = styled.p`
  font-size: 2.4rem;
  font-weight: 500;
  text-align: center;
  max-width: 125rem;
  margin-top: 3rem;
  line-height: 1.4;

  @media (max-width: 900px) {
    font-size: 2.2rem;
    font-weight: 400;
  }
`;

const StyledLink = styled(Link)`
  font-size: 2.4rem;
  font-weight: 600;
  text-decoration: underline;
  color: var(--main);

  @media (max-width: 900px) {
    font-size: 2.2rem;
    font-weight: 400;
  }
`;

const SearchContainer = styled.div`
  margin-top: 6rem;
  margin-bottom: 6rem;
  display: flex;
  align-items: center;
  gap: 2rem;

  @media (max-width: 900px) {
    flex-direction: column;
    width: 100%;
  }
`;

const FiltersButton = styled.button`
  display: none;

  @media (max-width: 900px) {
    display: block;
    height: 6rem;
    width: 30rem;
    border: solid 1px var(--sub);
    border-radius: 1rem;
    font-family: inherit;
    font-size: 2.4rem;
    color: var(--sub);
    cursor: pointer;
  }
`;

const ScreenReaderOnly = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const ContentContainer = styled.div`
  // Without this, Chrome can land off target on Back while breeds are loading
  overflow-anchor: none;
  display: flex;
  gap: 5.7rem;
  width: 100%;
  max-width: 183rem;
`;

const FilterContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  width: 25.5rem;

  @media (max-width: 900px) {
    display: none;
  }
`;

const DogContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
  flex: 1;
  min-width: 0;
`;

const Dogs = styled.div`
  width: 100%;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(47.7rem, 100%), 1fr));
  gap: 4rem;
  justify-content: center;
  align-items: center;
  align-content: center;
`;

const Empty = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3rem;
  font-size: 2.2rem;
  line-height: 1.4;
  text-align: center;
  overflow-wrap: anywhere;
`;

const ButtonContainer = styled.div`
  width: 100%;
  max-width: 151.1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10rem;
  margin-bottom: 10rem;
`;

const BreedsPage = () => {
  const { dogs, loading, error, retry } = useDogs();
  const { state: addressState, update, goToPage } = useDirectoryState();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const loaded = !loading && !error;
  const state = useMemo(
    () => (loaded ? withKnownOptions(addressState, dogs) : addressState),
    [addressState, dogs, loaded]
  );
  const results = useMemo(() => getResults(dogs, state), [dogs, state]);

  const pages = Math.ceil(results.length / RESULTS_PER_PAGE);
  const page = state.page <= pages ? state.page : 1;
  const start = (page - 1) * RESULTS_PER_PAGE;
  const activeFilters = countFilters(state);

  const filterControls = (
    <FilterControls dogs={dogs} state={state} update={update} />
  );

  return (
    <StyledBreedsPage>
      <Seo {...siteCopy.pages["/breeds"]} />
      <Paws src={paws} alt="paws" />
      <Header>Dog directory</Header>
      <Paragraph>
        Explore our full directory of dog breeds here. Whether you're looking
        for an affectionate companion or a faithful guardian for your home, use
        our filters to find the key characteristics that you're looking for.
      </Paragraph>
      <Paragraph>
        Alternatively, take the{" "}
        <StyledLink to={`/${QUIZ_PATH}`}>dogmatch quiz</StyledLink> to find your
        perfect dog, personalised just for you based on your answers.
      </Paragraph>
      <SearchContainer>
        <Search
          value={state.search}
          setValue={(search) => update({ search })}
          placeholder="Search by name"
          width="57rem"
          mobileWidth="43rem"
          height="6rem"
          maxLength={MAX_SEARCH_LENGTH}
        />
        <Dropdown
          label="Sort"
          options={SORT_OPTIONS.map((option) => option.label)}
          selectedOption={
            SORT_OPTIONS.find(({ id }) => id === state.sort)!.label
          }
          setSelectedOption={(label) =>
            update({ sort: SORT_OPTIONS.find((o) => o.label === label)!.id })
          }
        />
        <FiltersButton
          aria-haspopup="dialog"
          onClick={() => setFiltersOpen(true)}
        >
          {copy.filtersButton(activeFilters)}
        </FiltersButton>
      </SearchContainer>
      <ScreenReaderOnly role="status">
        {loaded && copy.resultCount(results.length)}
      </ScreenReaderOnly>
      <ContentContainer>
        {filtersOpen ? (
          <FilterDialog
            resultCount={loaded ? results.length : null}
            onClose={() => setFiltersOpen(false)}
          >
            {filterControls}
          </FilterDialog>
        ) : (
          <FilterContainer>{filterControls}</FilterContainer>
        )}
        <DogContainer>
          {error ? (
            <LoadError onRetry={retry} />
          ) : loaded && results.length === 0 ? (
            <Empty>
              {activeFilters > 0
                ? copy.noFilterMatch
                : copy.noSearchMatch(state.search)}
              <Button
                primary
                sub
                action={() => update({ ...NO_FILTERS, search: "" })}
              >
                Clear all
              </Button>
            </Empty>
          ) : (
            <Dogs>
              {loaded
                ? results
                    .slice(start, start + RESULTS_PER_PAGE)
                    .map((dog, index) => (
                      <DogCard key={dog.id} dog={dog} eager={index < 3} />
                    ))
                : Array.from({ length: RESULTS_PER_PAGE }).map((_, index) => (
                    <DogCard key={index} dog={null} />
                  ))}
            </Dogs>
          )}
          <ButtonContainer role="navigation" aria-label="Pages">
            {page > 1 ? (
              <Button sub action={() => goToPage(page - 1)}>
                Previous page
              </Button>
            ) : (
              <div />
            )}
            {pages > 1 && (
              <ScreenReaderOnly aria-current="page">
                {copy.currentPage(page, pages)}
              </ScreenReaderOnly>
            )}
            {page < pages ? (
              <Button primary sub action={() => goToPage(page + 1)}>
                Next page
              </Button>
            ) : (
              <div />
            )}
          </ButtonContainer>
        </DogContainer>
      </ContentContainer>
    </StyledBreedsPage>
  );
};

export default BreedsPage;
