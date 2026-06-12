/**
 * TikTok Shop 数据 SWR Hooks（客户端专用）
 *
 * 所有 Hook 统一通过 /api/tiktok/* 路由获取数据，
 * 不在客户端直接调用 TikTok API（避免暴露密钥）。
 *
 * fallbackData：API 未配置或请求失败时自动降级到 Mock 数据，保证页面正常展示。
 */

"use client"

import useSWR from "swr"
import type { Product, Order, FlashSale, Store } from "@/lib/mock-data"
import { PRODUCTS, ORDERS, FLASH_SALES, STORES } from "@/lib/mock-data"

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  })

// ─── 响应类型 ────────────────────────────────────────────────────────────────

interface APIResponse<T> {
  data: T
  source: "tiktok" | "mock"
  total?: number
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

/**
 * 商品列表
 * source="tiktok" 时为真实数据，"mock" 时为降级模拟数据
 */
export function useTikTokProducts(pageSize = 20) {
  const { data, error, isLoading, mutate } = useSWR<APIResponse<Product[]>>(
    `/api/tiktok/products?page_size=${pageSize}`,
    fetcher,
    { fallbackData: { data: PRODUCTS, source: "mock" } },
  )

  return {
    products: data?.data ?? PRODUCTS,
    source: data?.source ?? "mock",
    isLoading,
    isError: !!error,
    refresh: mutate,
  }
}

/**
 * 订单列表
 */
export function useTikTokOrders(pageSize = 20) {
  const { data, error, isLoading, mutate } = useSWR<APIResponse<Order[]>>(
    `/api/tiktok/orders?page_size=${pageSize}`,
    fetcher,
    { fallbackData: { data: ORDERS, source: "mock" } },
  )

  return {
    orders: data?.data ?? ORDERS,
    source: data?.source ?? "mock",
    isLoading,
    isError: !!error,
    refresh: mutate,
  }
}

/**
 * 促销活动（秒杀）列表
 */
export function useTikTokPromotions(pageSize = 20) {
  const { data, error, isLoading, mutate } = useSWR<APIResponse<FlashSale[]>>(
    `/api/tiktok/promotions?page_size=${pageSize}`,
    fetcher,
    { fallbackData: { data: FLASH_SALES, source: "mock" } },
  )

  return {
    flashSales: data?.data ?? FLASH_SALES,
    source: data?.source ?? "mock",
    isLoading,
    isError: !!error,
    refresh: mutate,
  }
}

/**
 * 数据分析概览（GMV / 订单数 / 销量 / 取消率）
 */
export interface AnalyticsOverview {
  gmv: string
  orderCount: number
  unitsSold: number
  cancelRate: string
}

export function useTikTokAnalytics() {
  const { data, error, isLoading } = useSWR<APIResponse<AnalyticsOverview>>(
    `/api/tiktok/analytics`,
    fetcher,
  )

  return {
    analytics: data?.data ?? null,
    source: data?.source ?? "mock",
    isLoading,
    isError: !!error,
  }
}

/**
 * 授权店铺列表
 */
export function useTikTokStores() {
  const { data, error, isLoading, mutate } = useSWR<APIResponse<Store[]>>(
    `/api/tiktok/stores`,
    fetcher,
    { fallbackData: { data: STORES, source: "mock" } },
  )

  return {
    stores: data?.data ?? STORES,
    source: data?.source ?? "mock",
    isLoading,
    isError: !!error,
    refresh: mutate,
  }
}

/**
 * 售后/退款列表（结构复用 Order 类型，退款订单子集）
 */
export function useTikTokReturns(pageSize = 20) {
  const { data, error, isLoading, mutate } = useSWR<APIResponse<Order[]>>(
    `/api/tiktok/returns?page_size=${pageSize}`,
    fetcher,
    { fallbackData: { data: [], source: "mock" } },
  )

  return {
    returns: data?.data ?? [],
    source: data?.source ?? "mock",
    isLoading,
    isError: !!error,
    refresh: mutate,
  }
}
