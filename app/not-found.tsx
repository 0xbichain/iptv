import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center bg-background px-4 text-center">
      <p className="text-lg font-semibold text-zinc-100">Channel nggak ada</p>
      <p className="mt-2 text-[13px] text-muted">
        Link salah atau channel udah dihapus.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-zinc-100 px-5 py-2.5 text-[13px] font-medium text-zinc-900 hover:bg-white"
      >
        Balik ke home
      </Link>
    </div>
  );
}
