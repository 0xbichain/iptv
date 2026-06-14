"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { Channel } from "@/lib/channels";

type FormState = {
  name: string;
  streamUrl: string;
  category: string;
  logo: string;
};

const initialForm: FormState = {
  name: "",
  streamUrl: "",
  category: "",
  logo: "",
};

export default function KelolaChannelPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [customChannels, setCustomChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadCustomChannels = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/channels");
      const data = await response.json();
      setCustomChannels(data.channels ?? []);
    } catch {
      setError("Gagal load channel custom.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomChannels();
  }, [loadCustomChannels]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Gagal tambah channel.");
        return;
      }

      setMessage(`Channel "${data.channel.name}" udah ke-save.`);
      setForm(initialForm);
      await loadCustomChannels();
    } catch {
      setError("Gagal tambah channel.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Hapus channel "${name}"?`)) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      const response = await fetch(`/api/channels?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Gagal hapus channel.");
        return;
      }

      setMessage(`Channel "${name}" udah dihapus.`);
      await loadCustomChannels();
    } catch {
      setError("Gagal hapus channel.");
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-8 space-y-2">
        <h1 className="font-display text-3xl font-bold text-white">
          Kelola channel
        </h1>
        <p className="text-sm text-zinc-500">
          Halaman ini nggak muncul di menu. Channel custom ke-save ke server.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6"
      >
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm text-zinc-400">
            Nama channel *
          </label>
          <input
            id="name"
            required
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none"
            placeholder="Contoh: RCTI"
          />
        </div>

        <div>
          <label
            htmlFor="streamUrl"
            className="mb-1.5 block text-sm text-zinc-400"
          >
            URL stream (m3u8) *
          </label>
          <input
            id="streamUrl"
            required
            type="url"
            value={form.streamUrl}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                streamUrl: event.target.value,
              }))
            }
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none"
            placeholder="https://..."
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="mb-1.5 block text-sm text-zinc-400"
          >
            Kategori
          </label>
          <input
            id="category"
            value={form.category}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                category: event.target.value,
              }))
            }
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none"
            placeholder="Lokal / Berita / Hiburan..."
          />
        </div>

        <div>
          <label htmlFor="logo" className="mb-1.5 block text-sm text-zinc-400">
            URL logo (opsional)
          </label>
          <input
            id="logo"
            type="url"
            value={form.logo}
            onChange={(event) =>
              setForm((current) => ({ ...current, logo: event.target.value }))
            }
            className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white focus:border-violet-500/50 focus:outline-none"
            placeholder="https://..."
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {message && (
          <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-violet-600 py-3 font-semibold text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
        >
          {submitting ? "Nyimpen..." : "Tambah channel"}
        </button>
      </form>

      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold text-white">
          Channel custom ({customChannels.length})
        </h2>

        {loading ? (
          <p className="text-zinc-500">Loading...</p>
        ) : customChannels.length === 0 ? (
          <p className="text-zinc-500">Belum ada channel custom.</p>
        ) : (
          <ul className="space-y-3">
            {customChannels.map((channel) => (
              <li
                key={channel.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-white">
                    {channel.name}
                  </p>
                  <p className="truncate font-mono text-xs text-zinc-500">
                    /watch/{channel.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(channel.id, channel.name)}
                  className="shrink-0 rounded-lg border border-red-500/20 px-3 py-1.5 text-sm text-red-400 transition-colors hover:bg-red-500/10"
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
