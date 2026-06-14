import { promises as fs } from "fs";
import path from "path";
import type { Channel } from "./channels";

const CUSTOM_CHANNELS_PATH = path.join(
  process.cwd(),
  "data",
  "custom-channels.json"
);

export async function readCustomChannels(): Promise<Channel[]> {
  try {
    const raw = await fs.readFile(CUSTOM_CHANNELS_PATH, "utf-8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed as Channel[];
  } catch {
    return [];
  }
}

export async function writeCustomChannels(channels: Channel[]): Promise<void> {
  await fs.writeFile(
    CUSTOM_CHANNELS_PATH,
    `${JSON.stringify(channels, null, 2)}\n`,
    "utf-8"
  );
}

export function slugifyId(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function addCustomChannel(
  input: Omit<Channel, "id"> & { id?: string },
  existingIds: Set<string>
): Promise<Channel> {
  const baseId = input.id?.trim() || slugifyId(input.name) || "channel";
  let id = baseId;
  let suffix = 2;

  while (existingIds.has(id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  const channel: Channel = {
    id,
    name: input.name.trim(),
    category: input.category.trim() || "Lainnya",
    logo: input.logo.trim() || "/channel-placeholder.svg",
    streamUrl: input.streamUrl.trim(),
  };

  const custom = await readCustomChannels();
  custom.push(channel);
  await writeCustomChannels(custom);

  return channel;
}

export async function removeCustomChannel(id: string): Promise<boolean> {
  const custom = await readCustomChannels();
  const next = custom.filter((channel) => channel.id !== id);

  if (next.length === custom.length) {
    return false;
  }

  await writeCustomChannels(next);
  return true;
}
