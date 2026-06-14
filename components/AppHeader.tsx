"use client";

type AppHeaderProps = {
  channelCount: number;
  categoryCount: number;
};

export function AppHeader({ channelCount, categoryCount }: AppHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4 sm:px-5">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 font-display text-sm font-bold text-zinc-100">
          G
        </div>
        <div>
          <p className="text-[15px] font-semibold leading-none tracking-tight text-zinc-50">
            GasNonton
          </p>
          <p className="mt-1 text-[11px] text-muted">live iptv</p>
        </div>
      </div>

      <div className="hidden items-center gap-3 text-[13px] text-muted sm:flex">
        <span>{channelCount} channel</span>
        <span className="text-subtle">·</span>
        <span>{categoryCount} kategori</span>
      </div>
    </header>
  );
}
