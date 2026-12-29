import { useEffect } from "react";
import { WEB_APP } from "../home/shared";

/**
 * The web app is a separate page in public/app. Hosts send unknown paths
 * (e.g. a reload on /app/family/123) to this website, so pass them on;
 * public/index.html in the Kokohor repo restores the address from `to`.
 */
export default function OpenWebApp() {
  useEffect(() => {
    const { pathname, search } = window.location;
    window.location.replace(`${WEB_APP}?to=${encodeURIComponent(pathname + search)}`);
  }, []);
  return null;
}
