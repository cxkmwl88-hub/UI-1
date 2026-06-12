/**
 * GET /api/tiktok/products
 *
 * 拉取 TikTok Shop 商品列表，适配为内部 Product 类型。
 * 若 API 凭证未配置或请求失败，自动降级返回 Mock 数据。
 */

import { NextResponse } from "next/server"
import { tiktokGet } from "@/lib/tiktok/client"
import { adaptProduct, type TKProduct } from "@/lib/tiktok/adapters"
import { PRODUCTS } from "@/lib/mock-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const pageSize = Number(searchParams.get("page_size") ?? 20)
  const pageToken = searchParams.get("page_token") ?? undefined

  // 若环境变量未配置，直接返回 Mock
  if (!process.env.TIKTOK_APP_KEY || !process.env.TIKTOK_ACCESS_TOKEN) {
    return NextResponse.json({ data: PRODUCTS, source: "mock", total: PRODUCTS.length })
  }

  try {
    const params: Record<string, string | number> = {
      page_size: pageSize,
      status: "ACTIVATE,REVIEWING,SELLER_DEACTIVATED,DRAFT",
    }
    if (pageToken) params.page_token = pageToken

    const res = await tiktokGet<{
      products: TKProduct[]
      total_count: number
      next_page_token: string
    }>("product", "products", params)

    const products = (res.data.products ?? []).map((p) => adaptProduct(p))

    return NextResponse.json({
      data: products,
      source: "tiktok",
      total: res.data.total_count,
      nextPageToken: res.data.next_page_token,
    })
  } catch (err) {
    console.error("[TikTok /products]", err)
    // 降级到 Mock 数据，保证页面不崩溃
    return NextResponse.json({ data: PRODUCTS, source: "mock", total: PRODUCTS.length })
  }
}
