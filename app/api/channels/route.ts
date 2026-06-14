import {
  addCustomChannel,
  readCustomChannels,
  removeCustomChannel,
} from "@/lib/custom-channels";
import { getChannels } from "@/lib/channels";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const custom = await readCustomChannels();
  return NextResponse.json({ channels: custom });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name : "";
    const streamUrl = typeof body.streamUrl === "string" ? body.streamUrl : "";
    const category = typeof body.category === "string" ? body.category : "";
    const logo = typeof body.logo === "string" ? body.logo : "";

    if (!name.trim() || !streamUrl.trim()) {
      return NextResponse.json(
        { error: "Nama dan URL stream wajib diisi." },
        { status: 400 }
      );
    }

    try {
      new URL(streamUrl.trim());
    } catch {
      return NextResponse.json(
        { error: "URL stream tidak valid." },
        { status: 400 }
      );
    }

    const all = await getChannels();
    const existingIds = new Set(all.map((channel) => channel.id));

    const channel = await addCustomChannel(
      { name, streamUrl, category, logo },
      existingIds
    );

    return NextResponse.json({ channel }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Gagal nyimpen channel." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID channel kosong." }, { status: 400 });
  }

  const removed = await removeCustomChannel(id);

  if (!removed) {
    return NextResponse.json(
      { error: "Channel custom tidak ketemu." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
