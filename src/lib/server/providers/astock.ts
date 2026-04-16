import type { DashboardItem, ProviderIssue, ProviderResult } from "@/lib/types";
import { fetchJson, fetchText } from "@/lib/server/http";

const sseUrl = "https://www.sse.com.cn/market/sseindex/quotation/";
const cnindexUrl = "https://www.cnindex.com.cn/module/index-series.html?act_menu=1&index_type=-1";

const indexConfig = [
  {
    id: "shanghai-composite",
    name: "上证指数",
    secid: "1.000001",
    sourceUrl: sseUrl,
  },
  {
    id: "sz-component",
    name: "深证成指",
    secid: "0.399001",
    sourceUrl: cnindexUrl,
  },
  {
    id: "chinext",
    name: "创业板指",
    secid: "0.399006",
    sourceUrl: cnindexUrl,
  },
] as const;

interface EastmoneyQuoteResponse {
  data?: {
    f43: number;
    f57: string;
    f58: string;
    f59: number;
    f60: number;
    f169: number;
    f170: number;
    f171: number;
  };
}

function buildEastmoneyQuoteUrl(secid: string) {
  return `https://push2.eastmoney.com/api/qt/stock/get?secid=${secid}&fields=f43,f57,f58,f59,f60,f169,f170,f171`;
}

function formatNumber(raw: number) {
  return (raw / 100).toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

async function probeOfficialSources(issues: ProviderIssue[]) {
  try {
    const html = await fetchText(sseUrl);
    if (!html.includes("上证")) {
      throw new Error("页面可访问，但未解析到上证指数关键字");
    }
  } catch (error) {
    issues.push({
      provider: "a_stock",
      sourceUrl: sseUrl,
      message: `上交所官方页面抓取未成功，已回退到公开行情接口：${
        error instanceof Error ? error.message : "未知错误"
      }`,
    });
  }

  try {
    const html = await fetchText(cnindexUrl);
    if (!html.includes("指数")) {
      throw new Error("页面可访问，但未解析到国证指数关键字");
    }
  } catch (error) {
    issues.push({
      provider: "a_stock",
      sourceUrl: cnindexUrl,
      message: `国证指数官方页面抓取未成功，已回退到公开行情接口：${
        error instanceof Error ? error.message : "未知错误"
      }`,
    });
  }
}

async function fetchIndexItem(
  id: string,
  name: string,
  secid: string,
  sourceUrl: string,
): Promise<DashboardItem> {
  const payload = await fetchJson<EastmoneyQuoteResponse>(buildEastmoneyQuoteUrl(secid));

  if (!payload.data) {
    throw new Error(`${name} 未返回 quote 数据`);
  }

  return {
    id,
    name,
    value: `${formatNumber(payload.data.f43)} 点`,
    summary: `较前值变动 ${formatNumber(payload.data.f169)} 点，涨跌幅 ${formatNumber(
      payload.data.f170,
    )}%，振幅 ${formatNumber(payload.data.f171)}%，前值 ${formatNumber(payload.data.f60)} 点。`,
    updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    sourceName: "公开行情接口（官方页抓取失败时回退）",
    sourceUrl,
    status: "live",
  };
}

export async function fetchAStockSection(): Promise<ProviderResult> {
  const issues: ProviderIssue[] = [];
  await probeOfficialSources(issues);

  const items = await Promise.all(
    indexConfig.map((item) =>
      fetchIndexItem(item.id, item.name, item.secid, item.sourceUrl),
    ),
  );

  return {
    section: {
      key: "a_stock",
      title: "A股指数",
      updatedAt: items[0]?.updatedAt ?? new Date().toISOString(),
      status: issues.length > 0 ? "partial" : "live",
      message:
        "优先尝试官方页面；若官方页面无法稳定解析，则回退到公开行情接口获取最新指数数据。",
      items,
    },
    issues,
  };
}
