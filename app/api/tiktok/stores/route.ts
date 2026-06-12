/**
 * GET /api/tiktok/stores
 *
 * 拉取已授权的 TikTok Shop 店铺列表，适配为内部 Store 类型。
 * 若凭证未配置或请求失败，降级返回 Mock 数据。
 */

import { NextResponse } from "next/server"
import { tiktokGet } from "@/lib/tiktok/client"
import { adaptStore, type TKShop } from "@/lib/tiktok/adapters"
import { STORES } from "@/lib/mock-data"

export async function GET() {
  if (!process.env.TIKTOK_APP_KEY || !process.env.TIKTOK_ACCESS_TOKEN) {
    return NextResponse.json({ data: STORES, source: "mock", total: STORES.length })
  }

  try {
    const res = await tiktokGet<{
      shops: TKShop[]
      total_count: number
    }>("shop", "shops", { page_size: 50 })

    const stores = (res.data.shops ?? []).map((s) => adaptStore(s))

    return NextResponse.json({
      data: stores,
      source: "tiktok",
      total: res.data.total_count,
    })
  } catch (err) {
    console.error("[TikTok /stores]", err)
    return NextResponse.json({ data: STORES, source: "mock", total: STORES.length })
  }
}

// ─── 售后/退款路由 ─────────────────────────────────────────────────────────────
// GET /api/tiktok/returns — 独立文件见 returns/route.ts
