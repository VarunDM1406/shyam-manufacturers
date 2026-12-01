import type { Metadata } from "next";
import AdminGuard from "@/features/admin/components/admin-guard";
import AdminSidebar from "@/features/admin/components/admin-sidebar";
import LogoutButton from "@/features/admin/components/logout-button";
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
  const name = [admin?.first_name, admin?.last_name].filter(Boolean).join(" ");
  const initial = (name || admin?.email || "A").charAt(0).toUpperCase();

  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-neutral-50">
        <AdminSidebar />

        <div className="min-w-0 flex-1">
          <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-6">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-neutral-500 hover:text-black"
            >
              View store ↗
            </a>

            <details className="relative">
              <summary
                aria-label="Account menu"
                className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full bg-black text-sm font-semibold text-white [&::-webkit-details-marker]:hidden"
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
          </header>

          <main className="p-6">
            {children}
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}