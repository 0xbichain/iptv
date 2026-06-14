"use client";

import { useMemo, useState } from "react";
import type { Channel } from "@/lib/channels";

type ChannelSidebarProps = {
  channels: Channel[];
  categories: string[];
  selectedId: string | null;
  onSelect: (channel: Channel) => void;
  mobileHidden?: boolean;
  onCloseMobile?: () => void;
};

function groupChannels(channels: Channel[]) {
  const groups = new Map<string, Channel[]>();

  for (const channel of channels) {
    const key = channel.category || "Lainnya";
    const list = groups.get(key) ?? [];
    list.push(channel);
    groups.set(key, list);
  }

  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export function ChannelSidebar({
  channels,
  selectedId,
  onSelect,
  mobileHidden = false,
  onCloseMobile,
}: ChannelSidebarProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return channels.filter((channel) => {
      const matchesQuery =
        !normalized ||
        channel.name.toLowerCase().includes(normalized) ||
        channel.category.toLowerCase().includes(normalized);

      const matchesCategory =
        !activeCategory || channel.category === activeCategory;

      return matchesQuery && matchesCategory;
    });
  }, [channels, query, activeCategory]);

  const groups = useMemo(() => groupChannels(filtered), [filtered]);
  const categoryFilters = useMemo(
    () => [...new Set(channels.map((c) => c.category))].sort(),
    [channels]
  );

  function toggleGroup(name: string) {
    setCollapsed((current) => ({
      ...current,
      [name]: !current[name],
    }));
  }

  return (
    <aside
      className={`flex w-full shrink-0 flex-col border-line bg-surface lg:w-[320px] xl:w-[360px] lg:border-r ${
        mobileHidden ? "hidden lg:flex" : "flex"
      }`}
    >
      <div className="space-y-3 border-b border-line p-3">
        <label htmlFor="channel-search" className="sr-only">
          Cari channel
        </label>
        <input
          id="channel-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari channel..."
          className="h-9 w-full rounded-lg border border-line bg-background px-3 text-[13px] text-zinc-100 placeholder:text-subtle focus:border-zinc-600 focus:outline-none"
        />

        <div className="app-scroll flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              activeCategory === null
                ? "bg-zinc-100 text-zinc-900"
                : "bg-surface-hover text-muted hover:text-zinc-200"
            }`}
          >
            Semua
          </button>
          {categoryFilters.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() =>
                setActiveCategory((current) =>
                  current === category ? null : category
                )
              }
              className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                activeCategory === category
                  ? "bg-zinc-100 text-zinc-900"
                  : "bg-surface-hover text-muted hover:text-zinc-200"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="app-scroll min-h-0 flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-5 text-center">
            <p className="text-[13px] font-medium text-zinc-300">
              Nggak ketemu
            </p>
            <p className="mt-1 text-[12px] text-muted">Coba kata lain</p>
          </div>
        ) : (
          groups.map(([groupName, groupChannelsList]) => {
            const isCollapsed = collapsed[groupName] ?? false;

            return (
              <section key={groupName}>
                <button
                  type="button"
                  onClick={() => toggleGroup(groupName)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-surface-hover"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-subtle">
                    {groupName}
                  </span>
                  <span className="text-[11px] tabular-nums text-muted">
                    {groupChannelsList.length}
                  </span>
                </button>

                {!isCollapsed &&
                  groupChannelsList.map((channel) => {
                    const isActive = channel.id === selectedId;

                    return (
                      <button
                        key={channel.id}
                        type="button"
                        onClick={() => {
                          onSelect(channel);
                          onCloseMobile?.();
                        }}
                        className={`flex w-full items-center gap-2.5 border-l-2 py-2 pl-2.5 pr-3 text-left transition-colors ${
                          isActive
                            ? "border-zinc-100 bg-surface-hover"
                            : "border-transparent hover:bg-surface-hover/70"
                        }`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-background ring-1 ring-line">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={channel.logo}
                            alt=""
                            className="h-full w-full object-contain p-0.5"
                            loading="lazy"
                          />
                        </span>

                        <span
                          className={`min-w-0 flex-1 truncate text-[13px] leading-tight ${
                            isActive
                              ? "font-medium text-zinc-50"
                              : "text-zinc-400"
                          }`}
                        >
                          {channel.name}
                        </span>
                      </button>
                    );
                  })}
              </section>
            );
          })
        )}
      </div>
    </aside>
  );
}
