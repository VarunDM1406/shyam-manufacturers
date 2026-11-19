"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Script from "next/script";

import { OPEN_COOKIE_SETTINGS_EVENT } from "./events";

const STORAGE_KEY = "dt-cookie-consent";

// Optional. When unset there are no analytics cookies at all, so the
// banner is purely informational instead of asking a question that
// changes nothing.
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";

type Choice = "accepted" | "declined" | "";

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): Choice | "server" {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "accepted" || value === "declined" ? value : "";
  } catch {
    return "";
  }
}

// Sentinel for the server / hydration pass: nothing is rendered, so the
// banner can never cause a hydration mismatch.
function getServerSnapshot(): Choice | "server" {
  return "server";
}

function clearAnalyticsCookies() {
  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0].trim();

    if (name.startsWith("_ga")) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${location.hostname}`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    }
  });
}

export default function ConsentManager() {
  const stored = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    function reopen() {
      setReopened(true);
    }

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);

    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    };
  }, []);

  function choose(value: "accepted" | "declined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage blocked — the choice just won't persist.
    }

    if (value === "declined") clearAnalyticsCookies();

    listeners.forEach((callback) => callback());
    setReopened(false);
  }

  const open = stored === "" || (stored !== "server" && reopened);
  const analyticsAllowed = stored === "accepted" && GA_ID !== "";

  return (
    <>
      {analyticsAllowed && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      )}

      {open && (
        <div
          role="region"
          aria-label="Cookie notice"
          className="fixed inset-x-4 bottom-4 z-[60] border border-[#dfe2d9] bg-white p-5 shadow-[0_12px_40px_-12px_rgba(16,63,53,0.35)] sm:right-auto sm:max-w-[420px]"
        >
          <p className="text-[13px] leading-6 text-[#171717]">
            {GA_ID ? (
              <>
                We use essential cookies to keep you signed in and remember
                your bag. With your OK, we&apos;d also like to use analytics
                cookies to understand how the site is used.
              </>
            ) : (
              <>
                We use only essential cookies — to keep you signed in and
                remember your bag and wishlist. No advertising or tracking
                cookies.
              </>
            )}{" "}
            <Link
              href="/privacy#cookies"
              className="font-medium text-[#18231e] underline underline-offset-4"
            >
              Learn more
            </Link>
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            {GA_ID ? (
              <>
                <button
                  type="button"
                  onClick={() => choose("accepted")}
                  className="bg-[#18231e] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#0f1a14]"
                >
                  Accept
                </button>

                <button
                  type="button"
                  onClick={() => choose("declined")}
                  className="border border-[#18231e]/40 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#18231e] transition-colors hover:border-[#18231e]"
                >
                  Decline
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => choose("accepted")}
                className="bg-[#18231e] px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#0f1a14]"
              >
                Got it
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
