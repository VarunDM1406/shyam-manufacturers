"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { adminNavigation } from "./navigation";

const groups = [...new Set(adminNavigation.map((item) => item.group))];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the phone menu after navigating.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to route change
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      {/* Phone: menu button in the top bar's left corner */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="fixed left-3 top-3 z-30 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden"
      >
        <Menu size={20} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

    <aside
      className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white text-slate-700 transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
        open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Close menu"
        className="absolute right-3 top-5 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
      >
        <X size={18} />
      </button>

      {/* Brand */}
      <Link href="/admin" className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 p-1 ring-1 ring-slate-200">
          <Image src="/assets/logo.png" alt="" width={36} height={36} className="object-contain" />
        </span>
        <span>
          <span className="block text-[17px] font-semibold leading-tight text-slate-900">Shyam</span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-600">
            Factory Admin
          </span>
        </span>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group}>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              {group}
            </p>

            <div className="space-y-0.5">
              {adminNavigation
                .filter((item) => item.group === group)
                .map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon size={18} className={active ? "text-white" : "text-slate-400"} />
                      <span>{item.title}</span>
                    </Link>
                  );
                })}
            </div>
          </div>
        ))}
      </nav>

      <p className="border-t border-slate-200 px-6 py-4 text-[11px] text-slate-400">
        Samana, Punjab · Paper cups
      </p>
    </aside>
    </>
  );
}
