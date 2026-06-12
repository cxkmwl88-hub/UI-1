/**
 * TikTok Shop Open API — 基础请求客户端（服务端专用）
 *
 * 负责：
 * 1. 拼装签名参数
 * 2. 发送 HTTP 请求
 * 3. 统一错误处理与响应解析
 */

import { buildSignedParams } from "./sign"

const BASE_URL = "https://open-api.tiktokglobalshop.com"
/** API 版本前缀，TikTok Shop Open Platform 最新版本为 202309 */
const API_VERSION = "202309"

export interface TikTokResponse<T = unknown> {
  code: number
  message: string
  request_id: string
  data: T
}

export class TikTokAPIError extends Error {
  constructor(
    public code: number,
    message: string,
    public requestId: string,
  ) {
    super(`TikTok API Error [${code}]: ${message} (request_id: ${requestId})`)
    this.name = "TikTokAPIError"
  }
}

/**
 * 发起 GET 请求
 * @param resource 资源路径，例如 "products"，自动拼装为 /product/{version}/products
 * @param module   API 模块，例如 "product"、"order"、"promotion"
 * @param queryParams 额外查询参数
 */
export async function tiktokGet<T>(
  module: string,
  resource: string,
  queryParams: Record<string, string | number> = {},
): Promise<TikTokResponse<T>> {
  const path = `/${module}/${API_VERSION}/${resource}`
  const signedParams = buildSignedParams(path, queryParams)

  const url = new URL(`${BASE_URL}${path}`)
  for (const [k, v] of Object.entries(signedParams)) {
    url.searchParams.set(k, v)
  }

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    // Next.js 16：不缓存，每次实时拉取
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`)
  }

  const json = (await res.json()) as TikTokResponse<T>

  if (json.code !== 0) {
    throw new TikTokAPIError(json.code, json.message, json.request_id)
  }

  return json
}

/**
 * 发起 POST 请求
 */
export async function tiktokPost<T>(
  module: string,
  resource: string,
  body: Record<string, unknown>,
  queryParams: Record<string, string | number> = {},
): Promise<TikTokResponse<T>> {
  const path = `/${module}/${API_VERSION}/${resource}`
  const bodyStr = JSON.stringify(body)
  const signedParams = buildSignedParams(path, queryParams, bodyStr)

  const url = new URL(`${BASE_URL}${path}`)
  for (const [k, v] of Object.entries(signedParams)) {
    url.searchParams.set(k, v)
  }

  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: bodyStr,
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`)
  }

  const json = (await res.json()) as TikTokResponse<T>

  if (json.code !== 0) {
    throw new TikTokAPIError(json.code, json.message, json.request_id)
  }

  return json
}
