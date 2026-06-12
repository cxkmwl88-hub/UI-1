/**
 * GET /api/tiktok/returns
 *
 * 拉取 TikTok Shop 售后/退款订单列表（状态为 REVERSE_PROCESSING 的订单）。
 * 降级时返回空数组，售后页面会显示空状态占位。
 */

import { NextResponse } from "next/server"
import { tiktokPost } from "@/lib/tiktok/client"
import { adaptOrder, type TKOrder } from "@/lib/tiktok/adapters"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const pageSize = Number(searchParams.get("page_size") ?? 20)

  if (!process.env.TIKTOK_APP_KEY || !process.env.TIKTOK_ACCESS_TOKEN) {
    return NextResponse.json({ data: [], source: "mock", total: 0 })
  }

  try {
    const now = Math.floor(Date.now() / 1000)
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60

    const res = await tiktokPost<{
      orders: TKOrder[]
      total_count: number
      next_cursor: string
      more: boolean
    }>("order", "orders/search", {
      page_size: pageSize,
      // 仅拉取有退款/售后的订单
      order_status: "REVERSE_PROCESSING",
      create_time_from: thirtyDaysAgo,
      create_time_to: now,
      sort_field: "CREATE_TIME",
      sort_order: "DESC",
    })

    const returns = (res.data.orders ?? []).map((o) => adaptOrder(o))

    return NextResponse.json({
      data: returns,
      source: "tiktok",
      total: res.data.total_count,
    })
  } catch (err) {
    console.error("[TikTok /returns]", err)
    return NextResponse.json({ data: [], source: "mock", total: 0 })
  }
}
