"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

import { ADMIN_THEME_COOKIE } from "../theme-cookie";

// The admin layout reads the cookie on the server, so the chosen theme
// is in the first HTML — no flash and no hydration mismatch.
export default function ThemeToggle({ initialDark }: { initialDark: boolean }) {
  const [dark, setDark] = useState(initialDark);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.querySelector(".admin-shell")?.classList.toggle("admin-dark", next);
    document.cookie = `${ADMIN_THEME_COOKIE}=${next ? "dark" : "light"}; path=/admin; max-age=31536000; samesite=lax`;
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-600 hover:text-blue-600"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
