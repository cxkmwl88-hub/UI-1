"use client"

import { PageHeader, PlaceholderView } from "@/components/seller-os/shared"
import { useTikTokAnalytics } from "@/lib/tiktok/hooks"

const DATA_SOURCES = ["TikTok 订单同步", "商品列表/详情同步", "售后原因同步", "素材/视频关联"]
const FUNNEL = ["采集", "商品档案", "资料整理", "上架", "订单表现", "商品/售后分析", "反哺优化"]

export function AnalyticsView({ item }: { item: string }) {
  const { analytics, source, isLoading } = useTikTokAnalytics()

  if (item !== "订单分析") {
    return <PlaceholderView title={item} note={`「${item}」属于框架占位页,接入同步数据后开放。`} />
  }

  const isConnected = source === "tiktok" && analytics !== null

  const KPI_CARDS = isConnected
    ? [
        { label: "销量", value: analytics!.unitsSold.toLocaleString() },
        { label: "GMV", value: analytics!.gmv },
        { label: "订单数", value: analytics!.orderCount.toLocaleString() },
        { label: "取消率", value: analytics!.cancelRate },
      ]
    : [
        { label: "销量", value: "--" },
        { label: "GMV", value: "--" },
        { label: "取消订单", value: "--" },
        { label: "履约超时", value: "--" },
      ]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader module="数据分析" title="订单分析" description="同步订单后分析销量、GMV、取消、履约时效和店铺趋势。" />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((kpi) => (
          <div key={kpi.label} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
            <span className="text-sm font-medium text-card-foreground">{kpi.label}</span>
            <span className={`text-2xl font-bold ${isLoading ? "animate-pulse text-muted-foreground" : isConnected ? "text-foreground" : "text-muted-foreground"}`}>
              {isLoading ? "..." : kpi.value}
            </span>
            <span className="text-xs text-muted-foreground">
              {isConnected ? "近 7 天" : "待接入真实数据"}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-card-foreground">订单分析</h2>
            <span className="text-sm text-muted-foreground">近7天</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-card-foreground">
              {isConnected ? "TikTok Shop 数据已接入" : "等待订单同步任务接入"}
            </h3>
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
              {isConnected
                ? "数据来源：TikTok Shop Open API，每次访问实时拉取。"
                : "同步订单后分析销量、GMV、取消、履约时效和店铺趋势。"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isConnected
                ? `近 7 天数据 · 实时刷新 · source: tiktok`
                : "当前不会展示模拟数据;订单、商品、售后接口接入后这里自动显示真实分析。"}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-card-foreground">数据来源</h2>
            <span className="text-sm text-muted-foreground">规划中</span>
          </div>
          <div className="flex flex-col gap-2">
            {DATA_SOURCES.map((src) => (
              <div key={src} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                <span className="text-sm font-medium text-card-foreground">{src}</span>
                <span className={`text-xs ${isConnected ? "text-success font-medium" : "text-muted-foreground"}`}>
                  {isConnected ? "已接入" : "待接入"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-card-foreground">商品链路</h2>
          <span className="text-sm text-muted-foreground">闭环</span>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
          {FUNNEL.map((step, i) => (
            <div key={step} className="flex flex-col items-center gap-2 rounded-xl border border-border p-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {i + 1}
              </span>
              <span className="text-sm font-medium text-card-foreground">{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
