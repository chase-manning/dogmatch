import styled, { css } from "styled-components";
import ITEM_METADATA from "../app/item-metadata";
import copy from "../app/copy/directory";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.3rem;
  margin-bottom: 0.7rem;
`;

const Header = styled.div`
  font-size: 1.6rem;
  font-weight: 600;

  @media (max-width: 900px) {
    font-size: 2.2rem;
  }
`;

const SliderContainer = styled.div`
  position: relative;
  width: 100%;
  height: 0.6rem;
  border-radius: 0.3rem;
  background: #c6e6fb;

  @media (max-width: 900px) {
    margin: 1.4rem 0;
  }
`;

const thumb = css`
  width: 1.3rem;
  height: 1.3rem;
  background: var(--bg);
  cursor: pointer;
  border-radius: 50%;
  border: 0.3rem solid var(--sub);
  pointer-events: auto;

  @media (max-width: 900px) {
    width: 3.4rem;
    height: 3.4rem;
  }
`;

// Two sliders share one track, so only their thumbs can be grabbed
const Slider = styled.input`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 1rem;
  border-radius: 0.5rem;
  border: none;
  pointer-events: none;

  -moz-appearance: none;
  appearance: none;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    transform: translateY(-0.2rem);
    ${thumb}
  }

  &::-moz-range-thumb {
    ${thumb}
  }
`;

const Active = styled.div<{ $start: number; $end: number }>`
  position: absolute;
  top: 0;
  left: ${({ $start }) => $start}%;
  width: ${({ $end, $start }) => $end - $start}%;
  height: 0.6rem;
  border-radius: 0.3rem;
  background: #c6e6fb;
  background: var(--bg);
  border: 1px solid var(--sub);
  pointer-events: none;
`;

const MIN = 1;
const MAX = 5;

const toPercent = (value: number) => ((value - MIN) / (MAX - MIN)) * 100;

interface Props {
  category: string;
  trait: string;
  min: number;
  max: number;
  setRange: (min: number, max: number) => void;
}

const SliderFilter = ({ category, trait, min, max, setRange }: Props) => {
  const { label } = ITEM_METADATA[category][trait];

  const setMin = (value: number) => setRange(Math.min(value, max), max);
  const setMax = (value: number) => setRange(min, Math.max(value, min));

  // Clicking the track moves the nearest thumb
  const onTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const share = (e.clientX - left) / width;
    const value = Math.round(MIN + share * (MAX - MIN));
    if (value - min < max - value) setMin(value);
    else setMax(value);
  };

  return (
    <Container>
      <Header>{label}</Header>
      <SliderContainer onClick={onTrackClick}>
        <Active $start={toPercent(min)} $end={toPercent(max)} />
        <Slider
          type="range"
          aria-label={copy.sliderMin(label)}
          aria-valuetext={copy.sliderValue(min)}
          value={min}
          min={MIN}
          max={MAX}
          onChange={(e) => setMin(Number(e.target.value))}
          // Keeps this thumb reachable when both sit at the top end
          style={{ zIndex: min === MAX ? 1 : 0 }}
        />
        <Slider
          type="range"
          aria-label={copy.sliderMax(label)}
          aria-valuetext={copy.sliderValue(max)}
          value={max}
          min={MIN}
          max={MAX}
          onChange={(e) => setMax(Number(e.target.value))}
        />
      </SliderContainer>
    </Container>
  );
};

export default SliderFilter;
