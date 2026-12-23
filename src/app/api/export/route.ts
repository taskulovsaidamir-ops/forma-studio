import { NextRequest, NextResponse } from "next/server";
import { buildSiteExportZip } from "@/lib/export-site";
import { readCmsDb, readSiteState } from "@/lib/storage";
import { SiteState } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    let site: SiteState | null = null;
    try {
      const body = (await request.json()) as { site?: SiteState };
      if (body?.site && Array.isArray(body.site.blocks)) {
        site = body.site;
      }
    } catch {
      // allow empty POST body
    }

    const activeSite = site ?? (await readSiteState());
    const cms = await readCmsDb();
    const zipBuffer = await buildSiteExportZip(activeSite, cms);

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="forma-site-${activeSite.templateId}.zip"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Export failed" },
      { status: 500 }
    );
  }
}
