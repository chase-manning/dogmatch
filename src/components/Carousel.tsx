import styled from "styled-components";
import "react-responsive-carousel/lib/styles/carousel.min.css"; // requires a loader
import { Carousel as StyledCarousel } from "react-responsive-carousel";

import { ReactChild } from "react";
import { fill } from "../app/site.mjs";
import copy from "../app/copy/site.json";

const Item = styled.li`
  display: contents;
`;

const StyledIndicator = styled.button<{
  $isSelected: boolean;
  $dogCount: number;
  $index: number;
}>`
  height: 1.8rem;
  width: 1.8rem;
  background: ${({ $isSelected }) =>
    $isSelected ? "var(--sub)" : "var(--bg)"};
  border: solid 0.3rem var(--sub);
  border-radius: 50%;
  cursor: pointer;

  position: absolute;
  top: 0;
  left: 50%;
  transform: translate(
    calc(
      -50% + ${({ $dogCount, $index }) => {
          const odd = $dogCount % 2 === 1;
          const middle = Math.floor($dogCount / 2);
          const distance = $index - middle;
          return distance * (1.8 + 1.2) + (odd ? 0 : 1.8);
        }}rem
    ),
    -4.5rem
  );
`;

interface Props {
  children: ReactChild[];
}

const Carousel = ({ children }: Props) => {
  return (
    <StyledCarousel
      infiniteLoop
      showStatus={false}
      showThumbs={false}
      showArrows={false}
      preventMovementUntilSwipeScrollTolerance={true}
      swipeScrollTolerance={50}
      renderIndicator={(onClickHandler, isSelected, index) => {
        return (
          <Item key={index}>
            <StyledIndicator
              onClick={onClickHandler}
              aria-label={fill(copy.carousel.page, {
                page: index + 1,
                pages: children.length,
              })}
              aria-current={isSelected}
              $isSelected={isSelected}
              $dogCount={children.length}
              $index={index}
            />
          </Item>
        );
      }}
    >
      {children}
    </StyledCarousel>
  );
};

export default Carousel;
