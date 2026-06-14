"use client";

import Hls from "hls.js";
import { useCallback, useEffect, useRef, useState } from "react";
import { getProxiedStreamUrl } from "@/lib/stream-proxy";

export type PlaybackMode = "direct" | "proxy";

type VideoPlayerProps = {
  streamUrl: string;
  channelName: string;
  onModeChange?: (mode: PlaybackMode | null) => void;
};

export function VideoPlayer({
  streamUrl,
  channelName,
  onModeChange,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const modeRef = useRef<PlaybackMode>("direct");
  const [loading, setLoading] = useState(true);
  const [loadingHint, setLoadingHint] = useState("Memuat stream...");
  const [error, setError] = useState<string | null>(null);

  const cleanup = useCallback(() => {
    hlsRef.current?.destroy();
    hlsRef.current = null;

    const video = videoRef.current;
    if (video) {
      video.removeAttribute("src");
      video.load();
    }
  }, []);

  const loadStream = useCallback(
    (startMode: PlaybackMode = "direct") => {
      const video = videoRef.current;
      if (!video) return;

      cleanup();
      modeRef.current = startMode;
      setLoading(true);
      setLoadingHint(
        startMode === "direct" ? "Memuat stream..." : "Nyoba lewat server..."
      );
      setError(null);
      onModeChange?.(null);

      const sourceUrl =
        startMode === "direct" ? streamUrl : getProxiedStreamUrl(streamUrl);

      const onSuccess = () => {
        setLoading(false);
        onModeChange?.(modeRef.current);
        video.play().catch(() => {});
      };

      const onFatal = () => {
        if (modeRef.current === "direct") {
          loadStream("proxy");
          return;
        }

        setLoading(false);
        onModeChange?.(null);
        setError(
          "Stream gagal dimuat. Coba channel lain atau tekan coba lagi."
        );
      };

      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });

        hlsRef.current = hls;
        hls.loadSource(sourceUrl);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, onSuccess);
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data.fatal) {
            onFatal();
          }
        });

        return;
      }

      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        const handleLoaded = () => {
          video.removeEventListener("loadedmetadata", handleLoaded);
          video.removeEventListener("error", handleError);
          onSuccess();
        };

        const handleError = () => {
          video.removeEventListener("loadedmetadata", handleLoaded);
          video.removeEventListener("error", handleError);
          onFatal();
        };

        video.addEventListener("loadedmetadata", handleLoaded);
        video.addEventListener("error", handleError);
        video.src = sourceUrl;
        return;
      }

      setLoading(false);
      onModeChange?.(null);
      setError("Browser tidak mendukung HLS. Gunakan Chrome atau Edge.");
    },
    [cleanup, onModeChange, streamUrl]
  );

  useEffect(() => {
    loadStream("direct");

    return () => {
      cleanup();
    };
  }, [cleanup, loadStream]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-line bg-black">
      <div className="relative aspect-video w-full">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full bg-black object-contain"
          controls
          playsInline
          aria-label={`Player ${channelName}`}
        />

        {loading && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-200" />
            <p className="text-[13px] text-muted">{loadingHint}</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/90 px-6 text-center">
            <p className="max-w-xs text-[13px] leading-relaxed text-zinc-400">
              {error}
            </p>
            <button
              type="button"
              onClick={() => loadStream("direct")}
              className="rounded-lg bg-zinc-100 px-4 py-2 text-[13px] font-medium text-zinc-900 transition-colors hover:bg-white"
            >
              Coba lagi
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
