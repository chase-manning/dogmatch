import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { triggerPageView } from "../app/trigger-event";

/** Reports each move to another page. index.html reports the first page. */
const PageViews = () => {
  const { pathname } = useLocation();
  const reported = useRef(pathname);

  useEffect(() => {
    if (pathname === reported.current) return;
    triggerPageView(reported.current);
    reported.current = pathname;
  }, [pathname]);

  return null;
};

export default PageViews;
