declare global {
  interface Window {
    // Set up in public/index.html
    gtag?: (...args: unknown[]) => void;
  }
}

export const START_QUIZ_EVENT = "start_quiz";
export const SECTION_COMPLETE_EVENT = "section_complete";
export const COMPLETE_QUIZ_EVENT = "complete_quiz";
export const SAY_HI_EVENT = "say_hi";
export const DONATE_EVENT = "donate";

/** Addresses are sent without their query, which can hold shared results. */
export const triggerPageView = (previousPath: string) => {
  const { origin, pathname } = window.location;
  window.gtag?.("set", {
    page_location: origin + pathname,
    page_referrer: origin + previousPath,
  });
  window.gtag?.("event", "page_view");
};

const triggerEvent = (event: string, params?: Record<string, string>) => {
  window.gtag?.("event", event, params);
};

export default triggerEvent;
