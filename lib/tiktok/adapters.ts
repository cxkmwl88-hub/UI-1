/**
 * TikTok Shop API → 内部数据模型 适配器
 *
 * 将 TikTok Open API 原始字段映射为项目内部的 Product / Order / FlashSale / Store 类型，
 * 保持 UI 组件完全不感知 API 字段变化。
 *
 * 字段说明参考：
 * - 商品：GET /product/202309/products
 * - 订单：GET /order/202309/orders/search
 * - 促销：GET /promotion/202309/flash_sales
 * - 店铺：GET /shop/202309/shops
 */

import type { Product, Order, FlashSale, Store } from "@/lib/mock-data"

// ─── TikTok 原始类型（仅列出需要的字段）─────────────────────────────────────

export interface TKProduct {
  id: string
  title: string
  status: string // "ACTIVATE" | "REVIEWING" | "SELLER_DEACTIVATED" | "PLATFORM_DEACTIVATED" | "DRAFT"
  skus: { price: { original_price: string; currency: string }; stock_infos: { available_stock: number }[] }[]
  update_time: number // Unix timestamp
  category_chains: { local_display_name: string }[]
  main_images: { thumb_urls: string[] }[]
}

export interface TKOrder {
  id: string
  status: string // "UNPAID" | "AWAITING_SHIPMENT" | "AWAITING_COLLECTION" | "IN_TRANSIT" | "DELIVERED" | "COMPLETED" | "CANCELLED"
  create_time: number
  update_time: number
  payment_info: { total_amount: string; currency: string }
  line_items: {
    product_name: string
    sku_id: string
    quantity: number
    sku_sale_price: string
    currency: string
  }[]
  recipient_address: {
    full_address: string
    phone_number: string
    first_name: string
    last_name: string
  }
  tracking_info?: { tracking_number: string; provider_name: string }
  shop_name?: string
}

export interface TKFlashSale {
  flash_sale_id: string
  title: string
  status: string // "UPCOMING" | "ONGOING" | "ENDED"
  begin_time: number
  end_time: number
  product_count: number
  discount_rate: number
}

export interface TKShop {
  id: string
  name: string
  region: string
  seller_type: string
  cipher: string
}

// ─── 状态映射 ────────────────────────────────────────────────────────────────

const PRODUCT_STATUS_MAP: Record<string, Product["status"]> = {
  ACTIVATE: "在售",
  REVIEWING: "审核中",
  SELLER_DEACTIVATED: "已下架",
  PLATFORM_DEACTIVATED: "需要关注",
  DRAFT: "草稿",
}

const ORDER_STATUS_MAP: Record<string, Order["status"]> = {
  AWAITING_SHIPMENT: "待打单",
  AWAITING_COLLECTION: "待备货",
  IN_TRANSIT: "已发货",
  DELIVERED: "已发货",
  COMPLETED: "已完成",
  CANCELLED: "已取消",
  UNPAID: "待打单",
}

const FLASH_SALE_STATUS_MAP: Record<string, FlashSale["status"]> = {
  UPCOMING: "未开始",
  ONGOING: "进行中",
  ENDED: "已结束",
}

// ─── 适配函数 ────────────────────────────────────────────────────────────────

/** TikTok 商品 → 内部 Product */
export function adaptProduct(tk: TKProduct, shopName = "TikTok Shop"): Product {
  const sku = tk.skus?.[0]
  const stock = sku?.stock_infos?.reduce((acc, s) => acc + (s.available_stock ?? 0), 0) ?? 0
  const currency = sku?.price?.currency ?? ""
  const priceRaw = sku?.price?.original_price ?? "0"
  const price = `${currency} ${parseFloat(priceRaw).toFixed(2)}`
  const category = tk.category_chains?.map((c) => c.local_display_name).join(" / ") ?? "未分类"
  const updatedAt = new Date(tk.update_time * 1000).toLocaleString("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

  return {
    id: tk.id,
    title: tk.title,
    store: shopName,
    status: PRODUCT_STATUS_MAP[tk.status] ?? "在售",
    stock,
    price,
    updatedAt,
    category,
    sellingPoints: [],
    specs: [],
    variants: [],
    description: "",
  }
}

/** TikTok 订单 → 内部 Order */
export function adaptOrder(tk: TKOrder): Order {
  const item = tk.line_items?.[0]
  const currency = tk.payment_info?.currency ?? ""
  const amount = `${currency} ${parseFloat(tk.payment_info?.total_amount ?? "0").toFixed(2)}`
  const updatedAt = new Date(tk.update_time * 1000).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
  const buyer = tk.recipient_address
    ? `${tk.recipient_address.first_name} ${tk.recipient_address.last_name}`.trim()
    : "买家"

  return {
    id: tk.id,
    product: item?.product_name ?? "商品",
    store: tk.shop_name ?? "TikTok Shop",
    buyer,
    country: "—",
    status: ORDER_STATUS_MAP[tk.status] ?? "待打单",
    amount,
    logistics: tk.tracking_info?.provider_name ?? "平台物流",
    owner: "—",
    updatedAt,
    items: (tk.line_items ?? []).map((l) => ({
      name: l.product_name,
      sku: l.sku_id,
      qty: l.quantity,
      price: `${l.currency} ${parseFloat(l.sku_sale_price).toFixed(2)}`,
    })),
    address: tk.recipient_address?.full_address ?? "—",
    phone: tk.recipient_address?.phone_number ?? "—",
    trackingNo: tk.tracking_info?.tracking_number ?? "—",
    timeline: [
      {
        time: new Date(tk.create_time * 1000).toLocaleString("zh-CN"),
        event: "订单创建",
      },
    ],
  }
}

/** TikTok 促销活动 → 内部 FlashSale */
export function adaptFlashSale(tk: TKFlashSale, shopName = "TikTok Shop"): FlashSale {
  const start = new Date(tk.begin_time * 1000)
  const end = new Date(tk.end_time * 1000)
  const fmt = (d: Date) =>
    `${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`

  return {
    id: tk.flash_sale_id,
    name: tk.title,
    store: shopName,
    platform: "TikTok Shop",
    status: FLASH_SALE_STATUS_MAP[tk.status] ?? "未开始",
    dateRange: `${fmt(start)} - ${fmt(end)}`,
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
    productCount: tk.product_count ?? 0,
    discount: Math.round((tk.discount_rate ?? 0) * 100),
    owner: "—",
    productIds: [],
  }
}

/** TikTok 店铺 → 内部 Store */
export function adaptStore(tk: TKShop): Store {
  return {
    name: tk.name,
    platform: "TikTok Shop",
    site: tk.region ?? "—",
    status: "正常",
    expireAt: "—",
    feeRate: "—",
    note: tk.seller_type ?? "",
  }
}
