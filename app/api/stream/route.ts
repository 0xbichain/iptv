import { rewritePlaylist } from "@/lib/stream-proxy";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "URL stream kosong nih." }, { status: 400 });
  }

  let targetUrl: string;

  try {
    targetUrl = decodeURIComponent(url);
    new URL(targetUrl);
  } catch {
    return NextResponse.json({ error: "URL stream invalid." }, { status: 400 });
  }

  try {
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "*/*",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Gagal ambil stream dari sumber." },
        { status: response.status }
      );
    }

    const contentType = response.headers.get("content-type") ?? "";
    const isPlaylist =
      targetUrl.includes(".m3u8") ||
      contentType.includes("mpegurl") ||
      contentType.includes("x-mpegURL");

    if (isPlaylist) {
      const playlist = await response.text();

      if (playlist.includes("#EXTM3U")) {
        const rewritten = rewritePlaylist(
          playlist,
          new URL(targetUrl),
          request.nextUrl.origin
        );

        return new NextResponse(rewritten, {
          headers: {
            "Content-Type": "application/vnd.apple.mpegurl",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-cache",
          },
        });
      }
    }

    const buffer = await response.arrayBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType || "application/octet-stream",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Stream lagi error, coba lagi bentar." },
      { status: 502 }
    );
  }
}
