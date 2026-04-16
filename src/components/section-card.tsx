import type { DashboardSection } from "@/lib/types";

const statusMap: Record<DashboardSection["status"], string> = {
  live: "bg-emerald-100 text-emerald-800",
  partial: "bg-amber-100 text-amber-800",
  fallback: "bg-slate-100 text-slate-700",
  error: "bg-rose-100 text-rose-700",
};

export function SectionCard({ section }: { section: DashboardSection }) {
  return (
    <section className="rounded-[28px] border border-stone-200/80 bg-white/80 p-5 shadow-soft backdrop-blur md:p-6">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            {section.key.replaceAll("_", " ")}
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-900">{section.title}</h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">{section.message}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${statusMap[section.status]}`}
          >
            {section.status}
          </span>
          <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
            更新时间 {section.updatedAt}
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {section.items.map((item) => (
          <article
            key={item.id}
            className="rounded-3xl border border-stone-200 bg-stone-50/85 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-stone-900">{item.name}</h3>
                <p className="mt-1 text-sm text-stone-500">{item.updatedAt}</p>
              </div>
              <span className="rounded-full bg-stone-900 px-3 py-1 text-xs font-semibold text-white">
                {item.status}
              </span>
            </div>

            <p className="mt-4 text-2xl font-bold text-stone-900">{item.value}</p>
            <p className="mt-3 text-sm leading-6 text-stone-600">{item.summary}</p>

            {(item.expectedYield || item.termDays || item.riskLevel) && (
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                <div className="rounded-2xl border border-stone-200 bg-white p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-stone-500">预估收益</p>
                  <p className="mt-1 text-sm font-semibold text-stone-900">
                    {item.expectedYield ?? "未披露"}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-stone-500">期限</p>
                  <p className="mt-1 text-sm font-semibold text-stone-900">
                    {item.termDays ?? "未披露"}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-stone-500">风险</p>
                  <p className="mt-1 text-sm font-semibold text-stone-900">
                    {item.riskLevel ?? "未知"}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 rounded-2xl bg-white p-3 text-sm text-stone-600">
              <p>
                来源：
                {item.sourceUrl ? (
                  <a
                    className="ml-1 text-amber-700 underline decoration-amber-300 underline-offset-2"
                    href={item.sourceUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {item.sourceName}
                  </a>
                ) : (
                  <span className="ml-1">{item.sourceName}</span>
                )}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
