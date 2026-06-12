/**
 * GET /api/tiktok/analytics
 *
 * 拉取 TikTok Shop 数据概览（GMV、订单数、销量、取消率）。
 * 若凭证未配置或请求失败，返回 null（analytics-view 已处理空状态）。
 *
 * TikTok Shop Analytics API:
 * GET /analytics/202309/performance — 店铺综合绩效数据
 */

import { NextResponse } from "next/server"
import { tiktokGet } from "@/lib/tiktok/client"
import type { AnalyticsOverview } from "@/lib/tiktok/hooks"

interface TKPerformance {
  gmv: { amount: string; currency: string }
  order_cnt: number
  sold_count: number
  cancellation_rate: string
}

export async function GET() {
  if (!process.env.TIKTOK_APP_KEY || !process.env.TIKTOK_ACCESS_TOKEN) {
    return NextResponse.json({ data: null, source: "mock" })
  }

  try {
    const now = Math.floor(Date.now() / 1000)
    const sevenDaysAgo = now - 7 * 24 * 60 * 60

    const res = await tiktokGet<TKPerformance>("analytics", "performance", {
      date_from: sevenDaysAgo,
      date_to: now,
      dimensions: "OVERALL",
    })

    const raw = res.data
    const overview: AnalyticsOverview = {
      gmv: `${raw.gmv?.currency ?? ""} ${parseFloat(raw.gmv?.amount ?? "0").toLocaleString("zh-CN", { minimumFractionDigits: 2 })}`,
      orderCount: raw.order_cnt ?? 0,
      unitsSold: raw.sold_count ?? 0,
      cancelRate: `${(parseFloat(raw.cancellation_rate ?? "0") * 100).toFixed(1)}%`,
    }

    return NextResponse.json({ data: overview, source: "tiktok" })
  } catch (err) {
    console.error("[TikTok /analytics]", err)
    return NextResponse.json({ data: null, source: "mock" })
  }
}
