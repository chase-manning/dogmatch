import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// New pages start at the top. On Back, Forward and reload the browser puts
// people back where they were.
const ScrollToTop = () => {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "PUSH") window.scrollTo(0, 0);
  }, [key, navigationType]);

  return null;
};

export default ScrollToTop;
