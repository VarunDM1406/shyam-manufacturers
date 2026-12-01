import type { Metadata } from "next";
import AdminLoginForm from "@/features/admin/components/admin-login-form";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main
      className="flex min-h-screen items-center justify-center bg-slate-950 px-6 py-16"
      style={{
        backgroundImage:
          "radial-gradient(circle at 20% 20%, rgba(37,99,235,0.18), transparent 40%), radial-gradient(circle at 80% 80%, rgba(59,130,246,0.10), transparent 40%)",
      }}
    >
      <AdminLoginForm />
    </main>
  );
}
