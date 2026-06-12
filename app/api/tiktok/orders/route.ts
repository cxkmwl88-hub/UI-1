/**
 * GET /api/tiktok/orders
 *
 * 拉取 TikTok Shop 订单列表（近 30 天），适配为内部 Order 类型。
 * 若凭证未配置或请求失败，降级返回 Mock 数据。
 */

import { NextResponse } from "next/server"
import { tiktokPost } from "@/lib/tiktok/client"
import { adaptOrder, type TKOrder } from "@/lib/tiktok/adapters"
import { ORDERS } from "@/lib/mock-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const pageSize = Number(searchParams.get("page_size") ?? 20)
  const cursor = searchParams.get("cursor") ?? undefined

  if (!process.env.TIKTOK_APP_KEY || !process.env.TIKTOK_ACCESS_TOKEN) {
    return NextResponse.json({ data: ORDERS, source: "mock", total: ORDERS.length })
  }

  try {
    // TikTok Shop 订单搜索接口是 POST
    const now = Math.floor(Date.now() / 1000)
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60

    const body: Record<string, unknown> = {
      page_size: pageSize,
      create_time_from: thirtyDaysAgo,
      create_time_to: now,
      sort_field: "CREATE_TIME",
      sort_order: "DESC",
    }
    if (cursor) body.cursor = cursor

    const res = await tiktokPost<{
      orders: TKOrder[]
      total_count: number
      next_cursor: string
      more: boolean
    }>("order", "orders/search", body)

    const orders = (res.data.orders ?? []).map((o) => adaptOrder(o))

    return NextResponse.json({
      data: orders,
      source: "tiktok",
      total: res.data.total_count,
      nextCursor: res.data.next_cursor,
      hasMore: res.data.more,
    })
  } catch (err) {
    console.error("[TikTok /orders]", err)
    return NextResponse.json({ data: ORDERS, source: "mock", total: ORDERS.length })
  }
}
