import { NextRequest, NextResponse } from "next/server";
import { readSiteState, writeSiteState } from "@/lib/storage";
import { SiteState } from "@/lib/types";

export async function GET() {
  const state = await readSiteState();
  return NextResponse.json(state);
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as SiteState;
    if (!body || !Array.isArray(body.blocks) || !body.palette) {
      return NextResponse.json({ error: "Invalid site state payload" }, { status: 400 });
    }
    const saved = await writeSiteState(body);
    return NextResponse.json(saved);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save site state" },
      { status: 500 }
    );
  }
}
