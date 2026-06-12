/**
 * TikTok Shop Open API — HMAC-SHA256 签名工具
 * 仅在服务端使用，不能 import 到客户端组件。
 *
 * 签名算法参考：
 * https://partner.tiktokshop.com/docv2/page/6507fffae12b5f0236c98d85
 *
 * 签名字符串构成：
 *   {app_secret}{path}{sorted_params_concat}{body?}{app_secret}
 */

import { createHmac } from "crypto"

export interface SignParams {
  /** API path，例如 /product/202309/products */
  path: string
  /** 除 sign、access_token 以外的所有查询参数 */
  params: Record<string, string | number>
  /** POST body 字符串（GET 请求传空字符串） */
  body?: string
  /** Unix 时间戳（秒），不传则自动取当前时间 */
  timestamp?: number
}

/**
 * 生成 TikTok Shop API 请求签名
 * @returns 签名字符串（32 位 hex）
 */
export function generateSign({ path, params, body = "", timestamp }: SignParams): string {
  const appSecret = process.env.TIKTOK_APP_SECRET
  if (!appSecret) {
    throw new Error("TIKTOK_APP_SECRET 未配置")
  }

  // 对参数按 key 字母序排列，然后拼接 key+value
  const sortedKeys = Object.keys(params).sort()
  const paramStr = sortedKeys.map((k) => `${k}${params[k]}`).join("")

  // 签名原文：app_secret + path + sorted_params + body + app_secret
  const signStr = `${appSecret}${path}${paramStr}${body}${appSecret}`

  return createHmac("sha256", appSecret).update(signStr).digest("hex")
}

/**
 * 构建完整的带签名查询字符串（供 Route Handler 调用）
 */
export function buildSignedParams(
  path: string,
  extraParams: Record<string, string | number> = {},
  body = "",
): Record<string, string> {
  const appKey = process.env.TIKTOK_APP_KEY
  const accessToken = process.env.TIKTOK_ACCESS_TOKEN
  if (!appKey) throw new Error("TIKTOK_APP_KEY 未配置")
  if (!accessToken) throw new Error("TIKTOK_ACCESS_TOKEN 未配置")

  const timestamp = Math.floor(Date.now() / 1000)

  const baseParams: Record<string, string | number> = {
    app_key: appKey,
    timestamp,
    ...extraParams,
  }

  const sign = generateSign({ path, params: baseParams, body, timestamp })

  return {
    ...Object.fromEntries(Object.entries(baseParams).map(([k, v]) => [k, String(v)])),
    access_token: accessToken,
    sign,
  }
}
