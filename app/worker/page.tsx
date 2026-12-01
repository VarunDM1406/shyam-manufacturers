import type { Metadata, Viewport } from "next";
import Image from "next/image";

import WorkerLogin from "@/features/workers/worker-login";
import WorkerPortal from "@/features/workers/worker-portal";
import { getWorkerContext, getWorkerNames } from "@/features/workers/portal-actions";

export const metadata: Metadata = {
  title: "Factory floor",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#2563eb" };

export default async function WorkerPage() {
  const ctx = await getWorkerContext();
  const names = ctx ? [] : await getWorkerNames();

  return (
    <main className="min-h-screen bg-slate-100 font-sans">
      <header className="flex items-center gap-3 bg-white px-5 py-4 shadow-sm">
        <Image src="/assets/logo.png" alt="" width={32} height={32} className="object-contain" />
        <div>
          <p className="font-semibold leading-tight text-slate-900">Shyam Manufacturers</p>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">Factory floor</p>
        </div>
      </header>
      <div className="mx-auto max-w-md px-5 py-6">
        {ctx ? <WorkerPortal ctx={ctx} /> : <WorkerLogin names={names} />}
      </div>
    </main>
  );
}
