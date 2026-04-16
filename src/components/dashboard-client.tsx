"use client";

import { useState, useTransition } from "react";
import { SectionCard } from "@/components/section-card";
import { getBasePath } from "@/lib/base-path";
import type { DashboardSnapshot } from "@/lib/types";

export function DashboardClient({
  initialSnapshot,
}: {
  initialSnapshot: DashboardSnapshot;
}) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const basePath = getBasePath();

  const handleRefresh = () => {
    setError(null);

    startTransition(async () => {
      try {
        const response = await fetch(`${basePath}/dashboard-data.json?ts=${Date.now()}`);

        if (!response.ok) {
          throw new Error(`重新加载失败：${response.status}`);
        }

        const data = (await response.json()) as DashboardSnapshot;
        setSnapshot(data);
      } catch (refreshError) {
        setError(refreshError instanceof Error ? refreshError.message : "重新加载失败");
      }
    });
  };

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 md:px-6 md:py-8">
      <header className="mb-6 rounded-[32px] border border-stone-200/80 bg-white/75 p-6 shadow-soft backdrop-blur md:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-stone-500">
              Daily 08:00 Dashboard
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 md:text-5xl">
              金融市场晨间看板
            </h1>
            <p className="mt-4 text-sm leading-7 text-stone-600 md:text-base">
              聚合 A 股指数、长沙银行理财与贵金属信息。GitHub Pages 版本优先展示最近一次发布的数据，
              点击按钮会重新加载当前站点已发布的最新 JSON 缓存。
            </p>
          </div>

          <div className="grid gap-3 rounded-3xl border border-stone-200 bg-stone-50/90 p-4 md:min-w-80">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-stone-500">最后更新时间</p>
              <p className="mt-1 text-base font-semibold text-stone-900">
                {snapshot.generatedAt}
              </p>
            </div>
            <button
              className="rounded-2xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-400"
              disabled={isPending}
              onClick={handleRefresh}
              type="button"
            >
              {isPending ? "重新加载中..." : "重新加载数据"}
            </button>
            {error ? <p className="text-sm text-rose-700">{error}</p> : null}
          </div>
        </div>
      </header>

      <div className="grid gap-5">
        {snapshot.sections.map((section) => (
          <SectionCard key={section.key} section={section} />
        ))}
      </div>
    </main>
  );
}
