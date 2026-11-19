"use client";

import { useTransition } from "react";
import { logout } from "../actions/logout";

export default function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await logout();
      window.location.href = "/";
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleLogout}
      className="border border-[#dfe2d9] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.1em] text-[#18231e] transition-colors hover:bg-[#f6f2e9] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPending ? "Logging out..." : "Logout"}
    </button>
  );
}
