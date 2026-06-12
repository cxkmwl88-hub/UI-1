/**
 * GET /api/tiktok/promotions
 *
 * 拉取 TikTok Shop 秒杀活动列表，适配为内部 FlashSale 类型。
 * 若凭证未配置或请求失败，降级返回 Mock 数据。
 */

import { NextResponse } from "next/server"
import { tiktokGet } from "@/lib/tiktok/client"
import { adaptFlashSale, type TKFlashSale } from "@/lib/tiktok/adapters"
import { FLASH_SALES } from "@/lib/mock-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const pageSize = Number(searchParams.get("page_size") ?? 20)

  if (!process.env.TIKTOK_APP_KEY || !process.env.TIKTOK_ACCESS_TOKEN) {
    return NextResponse.json({ data: FLASH_SALES, source: "mock", total: FLASH_SALES.length })
  }

  try {
    const now = Math.floor(Date.now() / 1000)
    const sixtyDaysAgo = now - 60 * 24 * 60 * 60

    const res = await tiktokGet<{
      flash_sales: TKFlashSale[]
      total_count: number
    }>("promotion", "flash_sales", {
      page_size: pageSize,
      create_time_from: sixtyDaysAgo,
      create_time_to: now,
    })

    const flashSales = (res.data.flash_sales ?? []).map((s) => adaptFlashSale(s))

    return NextResponse.json({
      data: flashSales,
      source: "tiktok",
      total: res.data.total_count,
    })
  } catch (err) {
    console.error("[TikTok /promotions]", err)
    return NextResponse.json({ data: FLASH_SALES, source: "mock", total: FLASH_SALES.length })
  }
}
