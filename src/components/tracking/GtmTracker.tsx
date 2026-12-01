import React from "react";
import { useLocation } from "react-router-dom";
import { pushGtmPageView } from "../../lib/gtm";

export default function GtmTracker() {
  const { pathname, search } = useLocation();
  const isFirstRoute = React.useRef(true);

  React.useEffect(() => {
    if (isFirstRoute.current) {
      isFirstRoute.current = false;
      return;
    }
    pushGtmPageView(`${pathname}${search}`);
  }, [pathname, search]);

  return null;
}
