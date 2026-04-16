import type { DashboardSection, DashboardSnapshot, ProviderIssue, ProviderResult } from "@/lib/types";
import { readDashboardCache, writeDashboardCache } from "@/lib/server/cache-store";
import { fetchAStockSection } from "@/lib/server/providers/astock";
import { fetchBankProductsSection } from "@/lib/server/providers/bank-products";
import { fetchMetalsSection } from "@/lib/server/providers/metals";
import { fetchNoticesSection } from "@/lib/server/providers/notices";

type SectionKey = DashboardSection["key"];

const providerEntries: Array<{
  key: SectionKey;
  fetcher: () => Promise<ProviderResult>;
}> = [
  { key: "a_stock", fetcher: fetchAStockSection },
  { key: "metals", fetcher: fetchMetalsSection },
  { key: "bank_products", fetcher: fetchBankProductsSection },
  { key: "other_news", fetcher: fetchNoticesSection },
];

function makeEmptySection(key: SectionKey): DashboardSection {
  const titles: Record<SectionKey, string> = {
    a_stock: "A股指数",
    metals: "黄金 / 贵金属",
    bank_products: "长沙银行产品",
    other_news: "其他资讯",
  };

  return {
    key,
    title: titles[key],
    updatedAt: new Date().toISOString(),
    status: "error",
    message: "暂未获取到最新数据",
    items: [
      {
        id: `${key}-empty`,
        name: titles[key],
        value: "暂未获取到最新数据",
        summary: "当前抓取失败且没有可用缓存。",
        updatedAt: new Date().toISOString(),
        sourceName: "本地缓存",
        status: "error",
      },
    ],
  };
}

export async function refreshDashboardSnapshot(): Promise<DashboardSnapshot> {
  const previous = await readDashboardCache();
  const issues: ProviderIssue[] = [];
  const sections: DashboardSection[] = [];

  const results = await Promise.allSettled(
    providerEntries.map(async (entry) => ({
      key: entry.key,
      result: await entry.fetcher(),
    })),
  );

  results.forEach((settled, index) => {
    const key = providerEntries[index]?.key;

    if (settled.status === "fulfilled") {
      sections.push(settled.value.result.section);
      issues.push(...settled.value.result.issues);
      return;
    }

    const cachedSection = previous?.sections.find((section) => section.key === key);

    if (key) {
      issues.push({
        provider: key,
        message: settled.reason instanceof Error ? settled.reason.message : "未知错误",
      });
    }

    if (cachedSection) {
      sections.push({
        ...cachedSection,
        status: "fallback",
        message: `${cachedSection.message} 本次刷新失败，已保留最近一次成功缓存。`,
      });
      return;
    }

    if (key) {
      sections.push(makeEmptySection(key));
    }
  });

  const snapshot: DashboardSnapshot = {
    generatedAt: new Date().toISOString().replace("T", " ").slice(0, 19),
    sections,
    issues,
  };

  await writeDashboardCache(snapshot);
  return snapshot;
}

export async function getDashboardSnapshot(options?: {
  forceRefresh?: boolean;
}): Promise<DashboardSnapshot> {
  if (options?.forceRefresh) {
    return refreshDashboardSnapshot();
  }

  const cached = await readDashboardCache();
  if (cached) {
    return cached;
  }

  return refreshDashboardSnapshot();
}
