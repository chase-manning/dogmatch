import styled from "styled-components";

import { Link, useLocation } from "react-router-dom";
import DogSearch from "./DogSearch";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import { BREEDS_PATH, QUIZ_PATH } from "../app/paths";

export interface NavItemType {
  label: string;
  path: string;
}

const HEADER_NAV_ITEMS: NavItemType[] = [
  {
    label: "dogmatch quiz",
    path: QUIZ_PATH,
  },
  {
    label: "all dogs",
    path: BREEDS_PATH,
  },
];

const StyledHeader = styled.div`
  position: relative;
  width: 100%;
  padding: 0 5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 10rem;

  @media (max-width: 900px) {
    height: 8rem;
    padding: 0 2rem;
  }
`;

const HeaderBorder = styled.div`
  position: absolute;
  bottom: 0;
  left: 50%;
  width: calc(100% - 8rem);
  transform: translateX(-50%);
  border-bottom: solid 1px var(--sub);

  @media (max-width: 900px) {
    width: 100%;
  }
`;

const NavItems = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 10rem;

  @media (max-width: 900px) {
    display: none;
  }
`;

const NavItem = styled(Link)`
  font-size: 2.4rem;
  font-weight: 600;
  color: var(--main);
`;

const SearchContainer = styled.div`
  @media (max-width: 900px) {
    display: none;
  }
`;

const Header = () => {
  const { pathname } = useLocation();

  return (
    <StyledHeader>
      <Logo />

      <NavItems>
        {HEADER_NAV_ITEMS.map((item) => (
          <NavItem key={item.label} to={item.path}>
            {item.label}
          </NavItem>
        ))}
      </NavItems>

      <HeaderBorder />
      {/* A new key on each page closes and clears whatever was left open */}
      <SearchContainer>
        <DogSearch key={pathname} />
      </SearchContainer>
      <MobileMenu key={pathname} headerNavItems={HEADER_NAV_ITEMS} />
    </StyledHeader>
  );
};

export default Header;
