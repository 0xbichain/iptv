export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { IptvShell } from "@/components/IptvShell";
import { getCategories, getChannels } from "@/lib/channels";

function ShellFallback() {
  return (
    <div className="flex h-dvh items-center justify-center bg-black font-mono text-xs uppercase tracking-widest text-signal-muted">
      Initializing...
    </div>
  );
}

export default async function HomePage() {
  const channels = await getChannels();
  const categories = await getCategories();

  return (
    <Suspense fallback={<ShellFallback />}>
      <IptvShell channels={channels} categories={categories} />
    </Suspense>
  );
}
