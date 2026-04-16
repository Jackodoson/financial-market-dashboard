import { load } from "cheerio";
import type { DashboardItem, ProviderIssue, ProviderResult } from "@/lib/types";
import { fetchLegacyTlsText, toAbsoluteUrl } from "@/lib/server/http";

const bankProductListUrl = "https://www.cscb.cn/site/col87/index.html";
const infoDisclosureUrl = "https://www.cscb.cn/site/col356/list.html";

const fallbackProducts: DashboardItem[] = [
  {
    id: "bochs-wealth-1",
    name: "宁银理财宁欣天天鎏金现金管理类理财产品 2 号 E 份额",
    value: "2025 年度年化 1.54%",
    summary: "现金管理类。长沙银行产品查询页优先抓公告，收益口径来自官方季报。",
    updatedAt: "2025-12-31",
    sourceName: "长沙银行理财产品查询页 + 产品季报",
    sourceUrl: bankProductListUrl,
    status: "fallback",
    expectedYield: "2025 年度年化 1.54%",
    termDays: "开放式",
    riskLevel: "低",
  },
  {
    id: "bochs-wealth-2",
    name: "宁银理财宁欣日日薪固定收益类日开理财 25 号 E",
    value: "成立以来年化 2.69%",
    summary: "固定收益类。历史收益口径来自官方披露，不代表未来收益。",
    updatedAt: "2025-12-31",
    sourceName: "长沙银行理财产品查询页 + 产品季报",
    sourceUrl: bankProductListUrl,
    status: "fallback",
    expectedYield: "成立以来年化 2.69%",
    termDays: "14 天",
    riskLevel: "中低",
  },
  {
    id: "bochs-trust-1",
    name: "华鑫信托湘信 1 号长利一年集合资金信托计划",
    value: "公开未披露收益",
    summary: "信托公示通常仅披露名称与风险等级，未见长沙银行公开收益区间。",
    updatedAt: "2025-01-24",
    sourceName: "长沙银行代销信托计划公示",
    sourceUrl: "https://www.cscb.cn/upload/cn/file/2025-01/col155/1737861238266.pdf",
    status: "fallback",
    expectedYield: "未披露",
    termDays: "365 天",
    riskLevel: "中",
  },
  {
    id: "bochs-am-1",
    name: "长沙银行资管产品公开信息",
    value: "暂未获取到最新数据",
    summary: "当前官网未检索到独立资管产品清单，保留 fallback 占位并继续尝试官方列表。",
    updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    sourceName: "长沙银行理财产品查询页",
    sourceUrl: bankProductListUrl,
    status: "fallback",
    expectedYield: "未披露",
    termDays: "未披露",
    riskLevel: "未知",
  },
];

function inferRisk(name: string, termDays: string) {
  if (name.includes("现金管理")) {
    return "低（按产品类型估算）";
  }

  if (termDays.includes("28天") || termDays.includes("91天")) {
    return "中低（按期限估算）";
  }

  return "中低（按产品形态估算）";
}

function parseProductCards(html: string): DashboardItem[] {
  const $ = load(html);
  const items: DashboardItem[] = [];

  $(".list.list1 ul li").each((index, element) => {
    const name = $(element).find(".tit").text().replace(/\s+/g, " ").trim();
    const productType = $(element).find(".sort").text().replace(/\s+/g, " ").trim();
    const yieldValue = $(element).find(".number i").text().replace(/\s+/g, " ").trim();
    const yieldBasis = $(element).find(".number p").text().replace(/\s+/g, " ").trim();
    const detailText = $(element).find(".other").text().replace(/\s+/g, " ").trim();
    const href = $(element).find("a").attr("href") ?? "";

    if (!name || !yieldValue || !detailText) {
      return;
    }

    const startAmountMatch = detailText.match(/起点金额：(.+?)理财期限：/);
    const termMatch = detailText.match(/理财期限：(.+)$/);
    const startAmount = startAmountMatch?.[1]?.trim() ?? "未披露";
    const term = termMatch?.[1]?.trim() ?? "未披露";

    items.push({
      id: `bank-live-${index + 1}`,
      name,
      value: `${yieldValue} ${yieldBasis}`,
      summary: `${productType}，起点金额 ${startAmount}，理财期限 ${term}。`,
      updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      sourceName: "长沙银行投资理财页",
      sourceUrl: toAbsoluteUrl(href || infoDisclosureUrl, bankProductListUrl),
      status: "live",
      expectedYield: yieldValue,
      termDays: term,
      riskLevel: inferRisk(name, term),
    });
  });

  return items.slice(0, 4);
}

export async function fetchBankProductsSection(): Promise<ProviderResult> {
  const issues: ProviderIssue[] = [];
  let items: DashboardItem[] = fallbackProducts;

  try {
    const html = await fetchLegacyTlsText(bankProductListUrl);
    const parsed = parseProductCards(html);

    if (parsed.length === 0) {
      throw new Error("页面可访问，但未解析到产品卡片");
    }

    items = [
      ...parsed,
      {
        id: "bochs-am-live-placeholder",
        name: "长沙银行资管公开信息",
        value: "暂未获取到独立产品清单",
        summary: "当前官网未检索到独立资管产品公开入口，保留占位并继续尝试官方列表。",
        updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
        sourceName: "长沙银行投资理财页",
        sourceUrl: bankProductListUrl,
        status: "fallback",
        expectedYield: "未披露",
        termDays: "未披露",
        riskLevel: "未知",
      },
      {
        id: "bochs-trust-live-placeholder",
        name: "长沙银行信托公开信息",
        value: "暂未获取到最新公开收益",
        summary: "信托产品当前仍沿用公开公示口径，后续可继续补信托清单抓取。",
        updatedAt: "2025-01-24 00:00",
        sourceName: "长沙银行代销信托计划公示",
        sourceUrl: "https://www.cscb.cn/upload/cn/file/2025-01/col155/1737861238266.pdf",
        status: "fallback",
        expectedYield: "未披露",
        termDays: "未披露",
        riskLevel: "中高，待公示确认",
      },
    ];
  } catch (error) {
    issues.push({
      provider: "bank_products",
      sourceUrl: bankProductListUrl,
      message: `长沙银行投资理财页抓取失败，已使用已知官方公示作为 fallback：${
        error instanceof Error ? error.message : "未知错误"
      }`,
    });
  }

  return {
    section: {
      key: "bank_products",
      title: "长沙银行产品",
      updatedAt: items[0]?.updatedAt ?? new Date().toISOString(),
      status: issues.length > 0 ? "fallback" : "partial",
      message:
        "理财产品优先抓取长沙银行投资理财页；资管和信托继续保留官方公示 fallback 与结构化占位。",
      items,
    },
    issues,
  };
}
