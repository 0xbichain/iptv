const fs = require("fs");
const path = require("path");

const m3u = fs.readFileSync(path.join(__dirname, "input.m3u"), "utf-8");

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseExtinf(line) {
  const result = {
    name: "",
    category: "Lainnya",
    logo: "/channel-placeholder.svg",
  };

  const groupMatch = line.match(/group-title="([^"]*)"/i);
  if (groupMatch) {
    const raw = groupMatch[1].split(/[;,]/)[0].trim();
    if (raw && raw.toLowerCase() !== "undefined") {
      result.category = raw.charAt(0).toUpperCase() + raw.slice(1);
    }
  }

  const logoMatch = line.match(/tvg-logo="([^"]*)"/i);
  if (logoMatch && logoMatch[1].trim()) {
    const logo = logoMatch[1].trim();
    if (logo.startsWith("http")) {
      result.logo = logo;
    }
  }

  const commaIndex = line.lastIndexOf(",");
  if (commaIndex !== -1) {
    const afterComma = line.slice(commaIndex + 1).trim();
    if (afterComma) {
      result.name = afterComma.replace(/\s*\[[^\]]*\]\s*/g, " ").trim();
    }
  }

  if (!result.name) {
    result.name = "Channel";
  }

  return result;
}

function findStreamLine(lines, startIndex) {
  for (let j = startIndex + 1; j < lines.length; j += 1) {
    const line = lines[j].trim();
    if (!line) {
      continue;
    }
    if (line.startsWith("#EXTINF")) {
      break;
    }
    if (line.startsWith("#")) {
      continue;
    }
    return line;
  }
  return null;
}

function cleanStreamUrl(raw) {
  return raw.split("|")[0].trim();
}

function isSupportedStream(raw) {
  const url = cleanStreamUrl(raw);

  if (!/^https?:\/\//i.test(url)) {
    return false;
  }

  if (/\.mpd(?:\?|$|\/)/i.test(url)) {
    return false;
  }

  return /\.m3u8|smil:|chunklist_|\/playlist|master\.m3u8|abr\.m3u8|\.smil\/|\/live\/|\/live\.|index\.m3u8|\/hls\//i.test(
    url
  );
}

const lines = m3u.split(/\r?\n/);
const channels = [];
const usedIds = new Set();

for (let i = 0; i < lines.length; i += 1) {
  const line = lines[i].trim();
  if (!line.startsWith("#EXTINF")) {
    continue;
  }

  const streamLine = findStreamLine(lines, i);
  if (!streamLine || !isSupportedStream(streamLine)) {
    continue;
  }

  const meta = parseExtinf(line);
  const streamUrl = cleanStreamUrl(streamLine);

  let baseId = slugify(meta.name) || "channel";
  let id = baseId;
  let suffix = 2;

  while (usedIds.has(id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  usedIds.add(id);

  channels.push({
    id,
    name: meta.name,
    category: meta.category,
    logo: meta.logo,
    streamUrl,
  });
}

fs.writeFileSync(
  path.join(__dirname, "..", "data", "channels.json"),
  `${JSON.stringify(channels, null, 2)}\n`,
  "utf-8"
);

fs.writeFileSync(
  path.join(__dirname, "..", "data", "custom-channels.json"),
  "[]\n",
  "utf-8"
);

console.log(`Wrote ${channels.length} channels`);
