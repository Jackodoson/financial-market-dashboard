import type { ProviderIssue, ProviderResult } from "@/lib/types";
import { fetchText } from "@/lib/server/http";

const metalsPageUrl = "https://www.bankofchangsha.com/site/col90/12.html";

export async function fetchMetalsSection(): Promise<ProviderResult> {
  const issues: ProviderIssue[] = [];

  try {
    const html = await fetchText(metalsPageUrl);
    if (!html.includes("贵金属")) {
      throw new Error("页面可访问，但未解析到贵金属关键字");
    }
  } catch (error) {
    issues.push({
      provider: "metals",
      sourceUrl: metalsPageUrl,
      message: `长沙银行贵金属说明页抓取失败，已使用已知官方资料 fallback：${
        error instanceof Error ? error.message : "未知错误"
      }`,
    });
  }

  return {
    section: {
      key: "metals",
      title: "黄金 / 贵金属",
      updatedAt: "2026-02-01 00:00",
      status: issues.length > 0 ? "fallback" : "partial",
      message:
        "优先抓取长沙银行贵金属说明页；积存金若没有公开实时报价，只展示规则与费率，不编造报价。",
      items: [
        {
          id: "accumulated-gold",
          name: "长沙银行积存金",
          value: "暂未获取到最新报价",
          summary:
            "最新公开可核参数为买入 / 卖出手续费 0.50%。当日价格需在长沙银行手机银行或网银查看。",
          updatedAt: "2026-02-01 00:00",
          sourceName: "长沙银行服务收费价目表（2026-02）",
          sourceUrl: "https://www.bankofchangsha.com/upload/cn/file/2026-02/col168/1772270185294.pdf",
          status: "fallback",
        },
        {
          id: "gold-bar",
          name: "长沙银行金条",
          value: "部分规格固定价，部分每日报价",
          summary:
            "国尊金 20g 为 17,200 元，国尊金 50g 为 43,000 元；长行金 10g 至 500g 为每日报价。",
          updatedAt: "2025-12-05 00:00",
          sourceName: "长沙银行实物贵金属代销产品列表（2025-12）",
          sourceUrl: "https://www.bankofchangsha.com/upload/cn/file/2025-12/col155/1765192719422.pdf",
          status: "fallback",
        },
      ],
    },
    issues,
  };
}
