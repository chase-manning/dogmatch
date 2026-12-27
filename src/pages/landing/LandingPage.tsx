import styled from "styled-components";
import Hero from "./Hero";
import WeeklyDogs from "./WeeklyDogs";
import About from "./About";
import Contribute from "./Contribute";
import Seo from "../../components/Seo";
import copy from "../../app/copy/site.json";

const StyledLandingPage = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const LandingPage = () => {
  return (
    <StyledLandingPage>
      <Seo {...copy.pages["/"]} />
      <Hero />
      <WeeklyDogs />
      <About />
      <Contribute />
    </StyledLandingPage>
  );
};

export default LandingPage;
