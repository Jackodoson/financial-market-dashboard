export type DashboardItemStatus = "live" | "fallback" | "error";
export type DashboardSectionStatus = "live" | "partial" | "fallback" | "error";

export interface DashboardItem {
  id: string;
  name: string;
  value: string;
  summary: string;
  updatedAt: string;
  sourceName: string;
  sourceUrl?: string;
  status: DashboardItemStatus;
  expectedYield?: string;
  termDays?: string;
  riskLevel?: string;
}

export interface ProviderIssue {
  provider: string;
  sourceUrl?: string;
  message: string;
}

export interface DashboardSection {
  key: "a_stock" | "metals" | "bank_products" | "other_news";
  title: string;
  updatedAt: string;
  status: DashboardSectionStatus;
  message: string;
  items: DashboardItem[];
}

export interface DashboardSnapshot {
  generatedAt: string;
  sections: DashboardSection[];
  issues: ProviderIssue[];
}

export interface ProviderResult {
  section: DashboardSection;
  issues: ProviderIssue[];
}

