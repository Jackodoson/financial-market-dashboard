import { load } from "cheerio";
import type { DashboardItem, ProviderIssue, ProviderResult } from "@/lib/types";
import { fetchText, toAbsoluteUrl } from "@/lib/server/http";

const bankProductListUrl = "https://www.bankofchangsha.com/site/col358/list.html";
const metalsPageUrl = "https://www.bankofchangsha.com/site/col90/12.html";

function extractDate(text: string) {
  const matched = text.match(/20\d{2}[-/.年]\d{1,2}[-/.月]\d{1,2}/);
  return matched
    ? matched[0].replaceAll("年", "-").replaceAll("月", "-").replaceAll("/", "-")
    : null;
}

function parseNoticeAnchors(html: string, baseUrl: string): DashboardItem[] {
  const $ = load(html);
  const seen = new Set<string>();
  const items: DashboardItem[] = [];

  $("a[href]").each((_, element) => {
    const text = $(element).text().replace(/\s+/g, " ").trim();
    const href = $(element).attr("href");

    if (!href || text.length < 8 || text.length > 80 || seen.has(text)) {
      return;
    }

    if (!/(理财|贵金属|积存金|金条|公告|产品)/.test(text)) {
      return;
    }

    seen.add(text);
    const parentText = $(element).parent().text();
    const detectedDate = extractDate(parentText) ?? new Date().toISOString().slice(0, 10);

    items.push({
      id: `notice-${items.length + 1}`,
      name: text,
      value: "公告 / 提示",
      summary: "来自官方栏目抓取的公告标题，可作为每日晨间提示。",
      updatedAt: `${detectedDate} 00:00`,
      sourceName: "长沙银行官方栏目",
      sourceUrl: toAbsoluteUrl(href, baseUrl),
      status: "live",
    });
  });

  return items.slice(0, 6);
}

export async function fetchNoticesSection(): Promise<ProviderResult> {
  const issues: ProviderIssue[] = [];
  let items: DashboardItem[] = [];

  try {
    const html = await fetchText(bankProductListUrl);
    items = items.concat(parseNoticeAnchors(html, bankProductListUrl));
  } catch (error) {
    issues.push({
      provider: "other_news",
      sourceUrl: bankProductListUrl,
      message: `理财公告列表抓取失败：${error instanceof Error ? error.message : "未知错误"}`,
    });
  }

  try {
    const html = await fetchText(metalsPageUrl);
    items = items.concat(parseNoticeAnchors(html, metalsPageUrl));
  } catch (error) {
    issues.push({
      provider: "other_news",
      sourceUrl: metalsPageUrl,
      message: `贵金属说明页抓取失败：${error instanceof Error ? error.message : "未知错误"}`,
    });
  }

  if (items.length === 0) {
    items = [
      {
        id: "fallback-notice-1",
        name: "A股数据使用前一交易日收盘值",
        value: "晨间提示",
        summary: "每天早上 8 点开盘前，默认展示前一交易日收盘值，避免盘中波动误判。",
        updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
        sourceName: "系统规则",
        status: "fallback",
      },
      {
        id: "fallback-notice-2",
        name: "积存金价格需要人工复核",
        value: "数据提醒",
        summary: "长沙银行官网未稳定公开积存金当日报价，因此页面只展示已知费率与规则。",
        updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
        sourceName: "长沙银行官方资料",
        sourceUrl: "https://www.bankofchangsha.com/site/col90/12.html",
        status: "fallback",
      },
    ];
  }

  return {
    section: {
      key: "other_news",
      title: "其他资讯",
      updatedAt: items[0]?.updatedAt ?? new Date().toISOString(),
      status: issues.length > 0 ? "partial" : "live",
      message: "聚合理财公告、贵金属说明和晨间提示信息。",
      items,
    },
    issues,
  };
}
