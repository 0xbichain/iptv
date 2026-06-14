export function getProxiedStreamUrl(streamUrl: string, origin?: string): string {
  const base = origin ?? "";
  return `${base}/api/stream?url=${encodeURIComponent(streamUrl)}`;
}

export function rewritePlaylist(
  playlist: string,
  baseUrl: URL,
  origin: string
): string {
  return playlist
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();

      if (trimmed.startsWith("#")) {
        if (trimmed.includes('URI="')) {
          return trimmed.replace(/URI="([^"]+)"/g, (_, uri: string) => {
            const absolute = new URL(uri, baseUrl).href;
            return `URI="${getProxiedStreamUrl(absolute, origin)}"`;
          });
        }
        return line;
      }

      if (!trimmed) {
        return line;
      }

      const absolute = new URL(trimmed, baseUrl).href;
      return getProxiedStreamUrl(absolute, origin);
    })
    .join("\n");
}
