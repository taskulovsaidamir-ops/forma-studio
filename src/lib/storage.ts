import fs from "fs/promises";
import path from "path";
import { INITIAL_CMS_DB, STARTER_TEMPLATES } from "./templates";
import { ChromeBlockImport, CmsDatabase, SiteState } from "./types";

export function getDataDir(): string {
  const configured = process.env.DATA_DIR || "./data";
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

export function getUploadsDir(): string {
  return path.join(getDataDir(), "uploads");
}

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function readJsonFile<T>(filePath: string, fallback: () => T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    const data = fallback();
    await ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
    return data;
  }
}

async function writeJsonFile<T>(filePath: string, data: T): Promise<void> {
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

export async function readSiteState(): Promise<SiteState> {
  const filePath = path.join(getDataDir(), "site-state.json");
  return readJsonFile<SiteState>(filePath, () => {
    const tpl = STARTER_TEMPLATES.shop;
    return {
      templateId: tpl.id,
      siteName: tpl.name,
      palette: tpl.palette,
      blocks: tpl.blocks,
      updatedAt: new Date().toISOString(),
    };
  });
}

export async function writeSiteState(state: SiteState): Promise<SiteState> {
  const next: SiteState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  await writeJsonFile(path.join(getDataDir(), "site-state.json"), next);
  return next;
}

export async function readCmsDb(): Promise<CmsDatabase> {
  const filePath = path.join(getDataDir(), "cms.json");
  return readJsonFile<CmsDatabase>(filePath, () => structuredClone(INITIAL_CMS_DB));
}

export async function writeCmsDb(db: CmsDatabase): Promise<CmsDatabase> {
  await writeJsonFile(path.join(getDataDir(), "cms.json"), db);
  return db;
}

export async function readChromeBlocks(): Promise<ChromeBlockImport[]> {
  const filePath = path.join(getDataDir(), "chrome-blocks.json");
  return readJsonFile<ChromeBlockImport[]>(filePath, () => []);
}

export async function writeChromeBlocks(blocks: ChromeBlockImport[]): Promise<ChromeBlockImport[]> {
  await writeJsonFile(path.join(getDataDir(), "chrome-blocks.json"), blocks);
  return blocks;
}

export async function ensureUploadsDir(): Promise<string> {
  const dir = getUploadsDir();
  await ensureDir(dir);
  return dir;
}
