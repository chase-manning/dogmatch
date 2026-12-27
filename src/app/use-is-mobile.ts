import { useSyncExternalStore } from "react";

const MOBILE = "(max-width: 900px)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(MOBILE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const useIsMobile = () =>
  useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE).matches);

export default useIsMobile;
