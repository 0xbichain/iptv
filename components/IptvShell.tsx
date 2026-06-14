"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Channel } from "@/lib/channels";
import { AppFooter } from "./AppFooter";
import { AppHeader } from "./AppHeader";
import { ChannelSidebar } from "./ChannelSidebar";
import { PlayerPanel } from "./PlayerPanel";

type IptvShellProps = {
  channels: Channel[];
  categories: string[];
};

export function IptvShell({ channels, categories }: IptvShellProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedId = searchParams.get("ch");
  const [mobileShowPlayer, setMobileShowPlayer] = useState(Boolean(selectedId));

  const selectedChannel = useMemo(
    () => channels.find((channel) => channel.id === selectedId) ?? null,
    [channels, selectedId]
  );

  const handleSelect = useCallback(
    (channel: Channel) => {
      router.replace(`/?ch=${encodeURIComponent(channel.id)}`, {
        scroll: false,
      });
      setMobileShowPlayer(true);
    },
    [router]
  );

  const footerHint = selectedChannel
    ? `Lagi nonton ${selectedChannel.name}`
    : "Tinggal pilih channel aja";

  return (
    <div className="flex h-dvh flex-col">
      <AppHeader
        channelCount={channels.length}
        categoryCount={categories.length}
      />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <ChannelSidebar
          channels={channels}
          categories={categories}
          selectedId={selectedId}
          onSelect={handleSelect}
          mobileHidden={mobileShowPlayer}
          onCloseMobile={() => setMobileShowPlayer(true)}
        />

        <PlayerPanel
          channel={selectedChannel}
          showListButton={mobileShowPlayer}
          onShowList={() => setMobileShowPlayer(false)}
        />
      </div>

      <AppFooter hint={footerHint} />
    </div>
  );
}
