"use client";

import dynamic from "next/dynamic";

// The cookie notice isn't needed to render the page, so it loads as a
// separate chunk after hydration instead of sitting on the critical path.
const ConsentManager = dynamic(() => import("./consent-manager"), {
  ssr: false,
});

export default function ConsentLoader() {
  return <ConsentManager />;
}
