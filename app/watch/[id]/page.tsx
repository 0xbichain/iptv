export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";

type WatchPageProps = {
  params: Promise<{ id: string }>;
};

export default async function WatchPage({ params }: WatchPageProps) {
  const { id } = await params;
  redirect(`/?ch=${encodeURIComponent(id)}`);
}
