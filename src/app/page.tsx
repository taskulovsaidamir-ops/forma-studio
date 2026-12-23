import React from "react";
import { StudioApp } from "@/components/StudioApp";
import { readChromeBlocks, readCmsDb, readSiteState } from "@/lib/storage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [initialSite, initialCms, initialChromeImports] = await Promise.all([
    readSiteState(),
    readCmsDb(),
    readChromeBlocks(),
  ]);

  return (
    <StudioApp
      initialSite={initialSite}
      initialCms={initialCms}
      initialChromeImports={initialChromeImports}
    />
  );
}
