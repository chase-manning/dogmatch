import ReactGA from "react-ga4";

const GA_ID = "G-1TBZJXPJF4";

export const START_QUIZ_EVENT = "start_quiz";
export const SECTION_COMPLETE_EVENT = "section_complete";
export const COMPLETE_QUIZ_EVENT = "complete_quiz";
export const SAY_HI_EVENT = "say_hi";
export const DONATE_EVENT = "donate";

const triggerEvent = (event: string, params?: Record<string, string>) => {
  ReactGA.initialize(GA_ID);
  ReactGA.event(event, params);
};

export default triggerEvent;
