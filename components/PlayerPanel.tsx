"use client";

import { useState } from "react";
import type { Channel } from "@/lib/channels";
import { VideoPlayer, type PlaybackMode } from "./VideoPlayer";

type PlayerPanelProps = {
  channel: Channel | null;
  onShowList?: () => void;
  showListButton?: boolean;
};

function ModeBadge({ mode }: { mode: PlaybackMode }) {
  const isDirect = mode === "direct";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
        isDirect
          ? "bg-emerald-500/10 text-emerald-400"
          : "bg-amber-500/10 text-amber-400"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isDirect ? "bg-emerald-400" : "bg-amber-400"
        }`}
      />
      {isDirect ? "Direct" : "Proxy"}
    </span>
  );
}

export function PlayerPanel({
  channel,
  onShowList,
  showListButton = false,
}: PlayerPanelProps) {
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode | null>(null);

  return (
    <section className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-[#0c0c0e]">
      {showListButton && (
        <div className="shrink-0 border-b border-line px-4 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={onShowList}
            className="text-[13px] font-medium text-zinc-300 hover:text-white"
          >
            ← Daftar channel
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-6 lg:p-8">
        {channel ? (
          <div className="flex w-full max-w-[920px] flex-col items-center">
            <VideoPlayer
              key={channel.id}
              streamUrl={channel.streamUrl}
              channelName={channel.name}
              onModeChange={setPlaybackMode}
            />

            <div className="mt-5 w-full border-t border-line pt-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-800/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                      Live
                    </span>
                    {playbackMode && <ModeBadge mode={playbackMode} />}
                    <span className="text-[12px] text-muted">
                      {channel.category}
                    </span>
                  </div>
                  <h2 className="truncate text-lg font-semibold tracking-tight text-zinc-50 sm:text-xl">
                    {channel.name}
                  </h2>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex max-w-sm flex-col items-center text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-surface">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7 text-subtle"
                aria-hidden
              >
                <rect
                  x="2"
                  y="5"
                  width="20"
                  height="14"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path d="M10 9.5v5l4-2.5-4-2.5z" fill="currentColor" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-zinc-100 sm:text-xl">
              Belum pilih channel
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">
              Pilih dari daftar di samping buat mulai nonton.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
