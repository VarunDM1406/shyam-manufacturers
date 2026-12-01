import type { Metadata } from "next";
import AdminGuard from "@/features/admin/components/admin-guard";
import AdminSidebar from "@/features/admin/components/admin-sidebar";
import LogoutButton from "@/features/admin/components/logout-button";
import { cookies } from "next/headers";
import ThemeToggle from "@/features/admin/components/theme-toggle";
import { ADMIN_THEME_COOKIE } from "@/features/admin/theme-cookie";
import { getAdminUser } from "@/features/admin/actions/get-admin-user";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdminUser();
  const dark = (await cookies()).get(ADMIN_THEME_COOKIE)?.value === "dark";
  const name = [admin?.first_name, admin?.last_name].filter(Boolean).join(" ");
  const initial = (name || admin?.email || "A").charAt(0).toUpperCase();

  return (
    <AdminGuard>
      <div className={`admin-shell flex min-h-screen bg-slate-100 ${dark ? "admin-dark" : ""}`}>
        <AdminSidebar />

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 pl-16 pr-4 backdrop-blur sm:pr-6 lg:px-6">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:border-blue-600 hover:text-blue-600 sm:px-4"
            >
              View store ↗
            </a>

            <div className="flex items-center gap-3">
            <ThemeToggle initialDark={dark} />

            <details className="relative">
              <summary
                aria-label="Account menu"
                className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white ring-4 ring-blue-600/15 [&::-webkit-details-marker]:hidden"
              >
                {initial}
              </summary>

              <div className="absolute right-0 z-20 mt-2 w-60 rounded-xl border bg-white p-2 shadow-lg">
                <div className="border-b px-3 py-2">
                  <p className="text-sm font-medium">{name || "Admin"}</p>
                  {admin?.email && (
                    <p className="truncate text-xs text-neutral-500">{admin.email}</p>
                  )}
                </div>
                <a href="/admin/settings" className="block rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-black">
                  Settings
                </a>
                <LogoutButton />
              </div>
            </details>
            </div>
          </header>

          <main className="mx-auto max-w-[1400px] p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}