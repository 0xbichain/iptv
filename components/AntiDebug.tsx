"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const ADMIN_PREFIX = "/x/kelola";

function isDevToolsShortcut(event: KeyboardEvent) {
  const key = event.key.toUpperCase();

  if (key === "F12") {
    return true;
  }

  if (event.ctrlKey && event.shiftKey && ["I", "J", "C", "K"].includes(key)) {
    return true;
  }

  if (event.metaKey && event.altKey && ["I", "J", "C"].includes(key)) {
    return true;
  }

  if (event.ctrlKey && key === "U") {
    return true;
  }

  if (event.metaKey && key === "U") {
    return true;
  }

  return false;
}

export function AntiDebug() {
  const pathname = usePathname();
  const [detected, setDetected] = useState(false);
  const disabled = pathname.startsWith(ADMIN_PREFIX);

  useEffect(() => {
    if (disabled) {
      return;
    }

    const markDetected = () => {
      setDetected(true);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isDevToolsShortcut(event)) {
        event.preventDefault();
        event.stopPropagation();
        markDetected();
      }
    };

    const onContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    const onDimensionCheck = () => {
      const gapX = window.outerWidth - window.innerWidth;
      const gapY = window.outerHeight - window.innerHeight;

      if (gapX > 160 || gapY > 160) {
        markDetected();
      }
    };

    const debuggerTrap = window.setInterval(() => {
      const start = performance.now();
      // Pause hanya aktif kalau DevTools terbuka.
      debugger;
      if (performance.now() - start > 120) {
        markDetected();
      }
    }, 2500);

    const dimensionTrap = window.setInterval(onDimensionCheck, 1500);

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("resize", onDimensionCheck);

    return () => {
      window.clearInterval(debuggerTrap);
      window.clearInterval(dimensionTrap);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("resize", onDimensionCheck);
    };
  }, [disabled]);

  if (disabled || !detected) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 px-6 backdrop-blur-sm">
      <div className="max-w-md text-center">
        <p className="text-lg font-semibold text-zinc-100">
          DevTools nggak boleh dibuka di sini
        </p>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          Tutup DevTools dulu buat lanjut nonton.
        </p>
        <button
          type="button"
          onClick={() => setDetected(false)}
          className="mt-6 rounded-lg bg-zinc-100 px-4 py-2 text-[13px] font-medium text-zinc-900 hover:bg-white"
        >
          Udah ditutup
        </button>
      </div>
    </div>
  );
}
