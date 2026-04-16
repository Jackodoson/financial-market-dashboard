import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { DashboardSnapshot } from "@/lib/types";

const cacheDir = path.join(process.cwd(), ".cache");
const cacheFile = path.join(cacheDir, "dashboard-cache.json");
const publicDataFile = path.join(process.cwd(), "public", "dashboard-data.json");

export async function readDashboardCache(): Promise<DashboardSnapshot | null> {
  try {
    const content = await readFile(cacheFile, "utf8");
    return JSON.parse(content) as DashboardSnapshot;
  } catch {
    return null;
  }
}

export async function writeDashboardCache(snapshot: DashboardSnapshot): Promise<void> {
  await mkdir(cacheDir, { recursive: true });
  await mkdir(path.dirname(publicDataFile), { recursive: true });
  await writeFile(cacheFile, JSON.stringify(snapshot, null, 2), "utf8");
  await writeFile(publicDataFile, JSON.stringify(snapshot, null, 2), "utf8");
}
