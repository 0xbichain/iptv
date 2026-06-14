import defaultChannels from "@/data/channels.json";
import { readCustomChannels } from "./custom-channels";

export type Channel = {
  id: string;
  name: string;
  category: string;
  logo: string;
  streamUrl: string;
};

const builtInChannels = defaultChannels as Channel[];

export async function getChannels(): Promise<Channel[]> {
  const custom = await readCustomChannels();
  return [...builtInChannels, ...custom];
}

export async function getChannelById(id: string): Promise<Channel | undefined> {
  const channels = await getChannels();
  return channels.find((channel) => channel.id === id);
}

export async function getCategories(): Promise<string[]> {
  const channels = await getChannels();
  return [...new Set(channels.map((channel) => channel.category))].sort();
}

export function getBuiltInChannels(): Channel[] {
  return builtInChannels;
}
