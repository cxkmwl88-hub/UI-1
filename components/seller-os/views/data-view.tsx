"use client"

const SUMMARY_CARDS = [
  { title: "授权店铺", note: "来自店铺管理授权记录" },
  { title: "同步任务", note: "来自队列任务状态" },
  { title: "今日订单", note: "来自订单同步" },
  { title: "待处理事项", note: "来自订单、商品、售后异常" },
]

const DATA_SOURCES = ["店铺授权", "订单同步", "商品同步", "售后同步", "AI 任务", "素材任务"]

export function DataView() {
  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {SUMMARY_CARDS.map((card) => (
          <div key={card.title} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5">
            <span className="text-sm font-medium text-card-foreground">{card.title}</span>
            <span className="text-2xl font-bold text-muted-foreground">--</span>
            <span className="text-xs text-muted-foreground">{card.note}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-card-foreground">系统总览</h2>
            <span className="text-sm text-muted-foreground">待接入</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-card-foreground">等待订单、商品、队列数据接入</h3>
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
              数据页只做系统总览,不承载深度分析。真实同步接上后,这里显示店铺、订单、任务和异常的总体状态。
            </p>
            <p className="text-xs text-muted-foreground">当前不展示模拟销售额、模拟订单数或模拟排行。</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-card-foreground">数据来源</h2>
            <span className="text-sm text-muted-foreground">总览</span>
          </div>
          <div className="flex flex-col gap-2">
            {DATA_SOURCES.map((source) => (
              <div key={source} className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
                <span className="text-sm font-medium text-card-foreground">{source}</span>
                <span className="text-xs text-muted-foreground">待接入</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
