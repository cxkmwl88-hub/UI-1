// SellerOS UI 演示数据(纯前端模拟,无后端)

import { getBoundAiRules, getCategorySchema } from "@/lib/platform-api"

export interface Product {
  id: string
  title: string
  store: string
  status: "在售" | "审核中" | "需要关注" | "已下架" | "草稿"
  stock: number
  price: string
  updatedAt: string
  category: string
  sellingPoints: string[]
  specs: string[]
  variants: { name: string; values: string[] }[]
  description: string
}

export const PRODUCTS: Product[] = [
  {
    id: "1732248397085770807",
    title: "Sync Lampu Latar TV, Ke Skrin, Tersedia dalam 3 Saiz",
    store: "Hank Mall - MY",
    status: "在售",
    stock: 102,
    price: "MYR 240 - MYR 245",
    updatedAt: "06/02/2026 14:53",
    category: "家居照明 / 氛围灯",
    sellingPoints: ["同步屏幕色彩", "三种尺寸可选", "安装简单"],
    specs: ["USB 供电", "支持 55-85 寸电视", "RGB 16M 色"],
    variants: [{ name: "尺寸", values: ["55寸", "65寸", "75寸"] }],
    description: "电视背景同步氛围灯,可实时同步屏幕色彩,提升观影沉浸感。",
  },
  {
    id: "1730157311255152695",
    title: "ไฟแถบ LED, RGB, 5M, 10M, 15M, 20M, แถบไฟ LED",
    store: "Hank Mall - TH",
    status: "在售",
    stock: 351748,
    price: "THB 174.96 - THB 434.88",
    updatedAt: "06/02/2026 08:17",
    category: "家居照明 / 灯带",
    sellingPoints: ["多长度可选", "遥控调色", "可裁剪"],
    specs: ["5050 灯珠", "12V 低压安全", "IP65 防水"],
    variants: [{ name: "长度", values: ["5M", "10M", "15M", "20M"] }],
    description: "RGB LED 灯带,支持 App 与遥控双控制,适合卧室、客厅氛围装饰。",
  },
  {
    id: "1729611507217433655",
    title: "Lampu Jalur LED, RGB, Fleksibel, SMD 5050",
    store: "Hank Mall - MY",
    status: "在售",
    stock: 364437,
    price: "MYR 23.98 - MYR 57.99",
    updatedAt: "06/02/2026 07:37",
    category: "家居照明 / 灯带",
    sellingPoints: ["柔性可弯折", "高亮 5050 芯片", "低功耗"],
    specs: ["SMD 5050", "DC 12V", "60 灯/米"],
    variants: [{ name: "长度", values: ["5M", "10M"] }],
    description: "柔性 RGB 灯带,可随意弯折塑形,适配各种安装场景。",
  },
  {
    id: "1731411535202845872",
    title: "2835RGB LED แถบไฟ, 10 เมตร, 5050RGB",
    store: "RED Lighting - TH",
    status: "在售",
    stock: 147,
    price: "THB 290 - THB 570.24",
    updatedAt: "05/30/2026 22:57",
    category: "家居照明 / 灯带",
    sellingPoints: ["双芯片方案", "10 米超长", "色彩均匀"],
    specs: ["2835+5050 混合", "遥控器控制", "可定时"],
    variants: [{ name: "套餐", values: ["10M 标准", "10M 豪华"] }],
    description: "10 米长 RGB 灯带套装,含遥控器与电源适配器。",
  },
  {
    id: "1731411441766335664",
    title: "ARGB ไฟนีออน, WS2812B, USB, 1-15 เมตร",
    store: "RED Lighting - TH",
    status: "在售",
    stock: 197,
    price: "THB 454.95 - THB 1784.82",
    updatedAt: "05/30/2026 22:37",
    category: "家居照明 / 氛围灯",
    sellingPoints: ["幻彩流动效果", "USB 即插即用", "1-15 米可选"],
    specs: ["WS2812B 芯片", "5V USB", "支持音乐律动"],
    variants: [{ name: "长度", values: ["1M", "5M", "10M", "15M"] }],
    description: "ARGB 幻彩霓虹灯带,支持流水、追逐等动态效果。",
  },
  {
    id: "1735762434681111607",
    title: "Lampu Jalur RGBIC, Kawalan Bluetooth Pintar",
    store: "Hank Mall - MY",
    status: "审核中",
    stock: 2000,
    price: "MYR 63.98 - MYR 153.98",
    updatedAt: "05/25/2026 22:01",
    category: "家居照明 / 灯带",
    sellingPoints: ["RGBIC 分段控色", "蓝牙 App 控制", "语音兼容"],
    specs: ["RGBIC IC 芯片", "蓝牙 5.0", "支持 Alexa"],
    variants: [{ name: "长度", values: ["5M", "10M"] }],
    description: "RGBIC 智能灯带,单根灯带可同时显示多种颜色。",
  },
]

export interface Order {
  id: string
  product: string
  store: string
  buyer: string
  country: string
  status: "待打单" | "待备货" | "缺货" | "已发货" | "已完成" | "已取消"
  amount: string
  logistics: string
  owner: string
  updatedAt: string
  items: { name: string; sku: string; qty: number; price: string }[]
  address: string
  phone: string
  trackingNo: string
  timeline: { time: string; event: string }[]
}

export const ORDERS: Order[] = [
  {
    id: "SO-00260000",
    product: "厨房多层置物架",
    store: "北美一店",
    buyer: "买家 01",
    country: "美国",
    status: "待打单",
    amount: "$ 42.99",
    logistics: "J&T",
    owner: "李娜",
    updatedAt: "2026-06-01 09:00",
    items: [{ name: "厨房多层置物架(三层 / 白色)", sku: "SKU-100482", qty: 1, price: "$ 42.99" }],
    address: "1234 Maple Street, Los Angeles, CA 90001, USA",
    phone: "+1 213-555-0182",
    trackingNo: "JT2026060100182US",
    timeline: [
      { time: "2026-06-01 09:00", event: "订单创建,等待打单" },
      { time: "2026-06-01 08:52", event: "买家完成支付" },
      { time: "2026-06-01 08:50", event: "买家提交订单" },
    ],
  },
  {
    id: "SO-00260001",
    product: "折叠收纳箱三件套",
    store: "欧洲精品店",
    buyer: "买家 02",
    country: "德国",
    status: "待备货",
    amount: "€ 18.9",
    logistics: "Flash Express",
    owner: "王强",
    updatedAt: "2026-06-02 10:07",
    items: [{ name: "折叠收纳箱三件套(灰色)", sku: "SKU-100483", qty: 1, price: "€ 18.9" }],
    address: "Hauptstrasse 12, 10115 Berlin, Germany",
    phone: "+49 30 5550 1133",
    trackingNo: "-",
    timeline: [
      { time: "2026-06-02 10:07", event: "进入备货队列" },
      { time: "2026-06-02 09:58", event: "买家完成支付" },
    ],
  },
  {
    id: "SO-00260002",
    product: "夏季凉感床品套件",
    store: "日本生活馆",
    buyer: "买家 03",
    country: "日本",
    status: "缺货",
    amount: "RM 39.9",
    logistics: "DHL",
    owner: "赵敏",
    updatedAt: "2026-06-03 11:14",
    items: [{ name: "夏季凉感床品套件(双人)", sku: "SKU-100484", qty: 2, price: "RM 19.95" }],
    address: "2-8-1 Nishi-Shinjuku, Tokyo 163-8001, Japan",
    phone: "+81 3-5555-0246",
    trackingNo: "-",
    timeline: [
      { time: "2026-06-03 11:14", event: "库存不足,标记缺货" },
      { time: "2026-06-03 10:40", event: "买家完成支付" },
    ],
  },
  {
    id: "SO-00260003",
    product: "浴室防滑地垫",
    store: "澳洲家居店",
    buyer: "买家 04",
    country: "澳大利亚",
    status: "待打单",
    amount: "Rp 129.000",
    logistics: "云途",
    owner: "周航",
    updatedAt: "2026-06-04 12:21",
    items: [{ name: "浴室防滑地垫(60x90cm)", sku: "SKU-100485", qty: 1, price: "Rp 129.000" }],
    address: "45 George Street, Sydney NSW 2000, Australia",
    phone: "+61 2 5550 7788",
    trackingNo: "YT2026060400777AU",
    timeline: [
      { time: "2026-06-04 12:21", event: "订单创建,等待打单" },
      { time: "2026-06-04 12:15", event: "买家完成支付" },
    ],
  },
  {
    id: "SO-00260004",
    product: "RGB 氛围灯",
    store: "东南亚旗舰店",
    buyer: "买家 05",
    country: "印度尼西亚",
    status: "待备货",
    amount: "$ 42.99",
    logistics: "平台物流",
    owner: "陈明",
    updatedAt: "2026-06-05 13:28",
    items: [{ name: "RGB 氛围灯(10M)", sku: "SKU-100486", qty: 1, price: "$ 42.99" }],
    address: "Jl. Sudirman No.52, Jakarta 12190, Indonesia",
    phone: "+62 21 5550 9911",
    trackingNo: "-",
    timeline: [
      { time: "2026-06-05 13:28", event: "进入备货队列" },
      { time: "2026-06-05 13:02", event: "买家完成支付" },
    ],
  },
  {
    id: "SO-00260005",
    product: "旅行压缩收纳袋",
    store: "北美一店",
    buyer: "买家 06",
    country: "马来西亚",
    status: "缺货",
    amount: "€ 18.9",
    logistics: "海外仓自发",
    owner: "李娜",
    updatedAt: "2026-06-06 14:35",
    items: [{ name: "旅行压缩收纳袋(8 件装)", sku: "SKU-100487", qty: 1, price: "€ 18.9" }],
    address: "12 Jalan Bukit Bintang, 55100 Kuala Lumpur, Malaysia",
    phone: "+60 3-5550 2244",
    trackingNo: "-",
    timeline: [
      { time: "2026-06-06 14:35", event: "海外仓库存不足" },
      { time: "2026-06-06 14:10", event: "买家完成支付" },
    ],
  },
]

export interface FlashSale {
  id: string
  name: string
  store: string
  platform: "TikTok Shop" | "Shopee" | "Amazon"
  status: "未开始" | "报名中" | "进行中" | "已结束"
  dateRange: string
  startDate: string
  endDate: string
  productCount: number
  discount: number
  owner: string
  productIds: string[]
}

export const FLASH_SALES: FlashSale[] = [
  { id: "MK-FS-0001", name: "夏季家居限时秒杀", store: "北美一店", platform: "TikTok Shop", status: "未开始", dateRange: "06/01 - 06/03", startDate: "2026-06-01", endDate: "2026-06-03", productCount: 3, discount: 12, owner: "陈明", productIds: [] },
  { id: "MK-FS-0002", name: "厨房收纳爆款秒杀", store: "欧洲精品店", platform: "Shopee", status: "报名中", dateRange: "06/02 - 06/04", startDate: "2026-06-02", endDate: "2026-06-04", productCount: 4, discount: 13, owner: "李娜", productIds: [] },
  { id: "MK-FS-0003", name: "周末清仓秒杀", store: "日本生活馆", platform: "Amazon", status: "进行中", dateRange: "06/03 - 06/05", startDate: "2026-06-03", endDate: "2026-06-05", productCount: 5, discount: 14, owner: "王强", productIds: [] },
  { id: "MK-FS-0004", name: "新品冷启动秒杀", store: "澳洲家居店", platform: "TikTok Shop", status: "已结束", dateRange: "06/04 - 06/06", startDate: "2026-06-04", endDate: "2026-06-06", productCount: 6, discount: 15, owner: "赵敏", productIds: [] },
  { id: "MK-FS-0005", name: "夏季家居限时秒杀", store: "东南亚旗舰店", platform: "Shopee", status: "未开始", dateRange: "06/05 - 06/07", startDate: "2026-06-05", endDate: "2026-06-07", productCount: 7, discount: 16, owner: "周航", productIds: [] },
  { id: "MK-FS-0006", name: "厨房收纳爆款秒杀", store: "北美一店", platform: "Amazon", status: "报名中", dateRange: "06/06 - 06/08", startDate: "2026-06-06", endDate: "2026-06-08", productCount: 8, discount: 17, owner: "陈明", productIds: [] },
]

export interface AssetFile {
  id: string
  name: string
  folder: string
  size: string
  date: string
  color: string
  type: "图片" | "视频" | "文案" | "其他"
}

export const ASSETS: AssetFile[] = [
  { id: "a1", name: "收纳盒主图", folder: "家居用品", size: "2.4 MB", date: "2026-06-10 10:20", color: "bg-sky-100", type: "图片" },
  { id: "a2", name: "厨房置物架详情", folder: "家居用品", size: "3.1 MB", date: "2026-06-10 09:42", color: "bg-amber-100", type: "图片" },
  { id: "a3", name: "夏季活动海报", folder: "活动素材", size: "1.8 MB", date: "2026-06-09 18:12", color: "bg-violet-100", type: "图片" },
  { id: "a4", name: "帆布��场景图", folder: "服饰配件", size: "2.9 MB", date: "2026-06-09 15:30", color: "bg-emerald-100", type: "图片" },
]

export const ASSET_FOLDERS = ["全部素材", "家居用品", "服饰配件", "活动素材"]

export interface InventoryItem {
  sku: string
  product: string
  warehouse: string
  available: number
  locked: number
  dailyOut: number
  daysLeft: number
  status: "正常" | "预警"
}

export const INVENTORY: InventoryItem[] = [
  { sku: "SKU-100482", product: "厨房多层置物架", warehouse: "东南亚仓", available: 24, locked: 0, dailyOut: 2, daysLeft: 12, status: "正常" },
  { sku: "SKU-100483", product: "折叠收纳箱三件套", warehouse: "国内仓", available: 41, locked: 1, dailyOut: 3, daysLeft: 14, status: "正常" },
  { sku: "SKU-100484", product: "浴室防滑地垫", warehouse: "美西仓", available: 58, locked: 2, dailyOut: 4, daysLeft: 15, status: "正常" },
  { sku: "SKU-100485", product: "RGB 氛围灯", warehouse: "德国仓", available: 75, locked: 3, dailyOut: 5, daysLeft: 15, status: "正常" },
  { sku: "SKU-100486", product: "厨房多层置物架", warehouse: "东南亚仓", available: 92, locked: 4, dailyOut: 6, daysLeft: 15, status: "正常" },
  { sku: "SKU-100487", product: "折叠收纳箱三件套", warehouse: "国内仓", available: 109, locked: 0, dailyOut: 7, daysLeft: 16, status: "正常" },
]

export interface Store {
  name: string
  platform: string
  site: string
  status: "正常" | "异常"
  expireAt: string
  feeRate: string
  note: string
}

export const STORES: Store[] = [
  { name: "GooveLED", platform: "TikTok Shop", site: "PH", status: "正常", expireAt: "2026-06-18 16:35", feeRate: "总费率 31.6%", note: "真实授权账号" },
  { name: "Me RGBW", platform: "TikTok Shop", site: "MY", status: "正常", expireAt: "2026-06-18 16:33", feeRate: "总费率 31.6%", note: "真实授权账号" },
  { name: "RED Lighting", platform: "TikTok Shop", site: "TH", status: "正常", expireAt: "2026-06-18 16:32", feeRate: "总费率 31.6%", note: "真实授权账号" },
  { name: "Hank Mall", platform: "TikTok Shop", site: "MY", status: "正常", expireAt: "2026-06-18 16:30", feeRate: "总费率 31.6%", note: "真实授权账号" },
  { name: "Hank Mall", platform: "TikTok Shop", site: "PH", status: "正常", expireAt: "2026-06-18 16:30", feeRate: "总费率 31.6%", note: "真实授权账号" },
  { name: "Hank Mall", platform: "TikTok Shop", site: "TH", status: "正常", expireAt: "2026-06-18 16:30", feeRate: "总费率 31.6%", note: "真实授权账号" },
]

export interface Collection {
  id: string
  keyword: string
  source: string
  category: string
  priceRange: string
  score: number
  status: "待分析" | "已入库" | "已转新品" | "已淘汰"
  owner: string
}

export const COLLECTIONS: Collection[] = [
  { id: "COL-0001", keyword: "LED night light", source: "TikTok 热榜", category: "家居照明", priceRange: "$9.99 - $18.99", score: 68, status: "待分析", owner: "陈明" },
  { id: "COL-0002", keyword: "kitchen rack", source: "Shopee 榜单", category: "厨房收纳", priceRange: "Rp 99.000 - Rp 159.000", score: 69, status: "已入库", owner: "李娜" },
  { id: "COL-0003", keyword: "bath mat", source: "竞品链接", category: "浴室用品", priceRange: "€12.90 - €24.90", score: 70, status: "已转新品", owner: "王强" },
  { id: "COL-0004", keyword: "storage box", source: "手动录入", category: "家居收纳", priceRange: "$9.99 - $18.99", score: 71, status: "已淘汰", owner: "赵敏" },
  { id: "COL-0005", keyword: "LED night light", source: "TikTok 热榜", category: "家居照明", priceRange: "Rp 99.000 - Rp 159.000", score: 72, status: "待分析", owner: "周航" },
  { id: "COL-0006", keyword: "kitchen rack", source: "Shopee 榜单", category: "厨房收纳", priceRange: "€12.90 - €24.90", score: 73, status: "已入库", owner: "陈明" },
]

export const OWNERS = ["陈明", "��娜", "王强", "赵敏", "周航"]
export const STORES_SIMPLE = ["北美一店", "欧洲精品店", "日本生活馆", "澳洲家居店", "东南亚旗舰店"]
export const PLATFORMS = ["TikTok Shop", "Shopee", "Amazon"]

/* ===== 新品开发 ===== */

export type DevStage = "线索池" | "待评估" | "开发中" | "打样核价" | "待上架" | "已淘汰"

export interface DevFollowUp {
  time: string
  user: string
  note: string
}

export interface NewProductDev {
  id: string
  name: string
  source: string
  category: string
  /** 目标市场(国家/地区代码) */
  markets: string[]
  stage: DevStage
  owner: string
  /** 评估打分 1-5 */
  scores: { market: number; competition: number; margin: number; logistics: number }
  /** 核价测算 */
  costing: { purchase: string; freight: string; commission: string; lastMile: string; targetPrice: string }
  competitors: string[]
  followUps: DevFollowUp[]
  createdAt: string
}

export const NEW_PRODUCT_DEVS: NewProductDev[] = [
  {
    id: "NPD-0001",
    name: "RGB 氛围灯带 Pro(语音控制版)",
    source: "TikTok 热榜",
    category: "家居照明",
    markets: ["TH", "MY", "ID"],
    stage: "开发中",
    owner: "陈明",
    scores: { market: 4, competition: 3, margin: 4, logistics: 5 },
    costing: { purchase: "18.50", freight: "6.20", commission: "8", lastMile: "9.80", targetPrice: "89.00" },
    competitors: ["https://shop.example.com/item/88231", "https://shop.example.com/item/55102"],
    followUps: [
      { time: "06/10 14:20", user: "陈明", note: "已联系 2 家供应商询价,样品周五到" },
      { time: "06/08 09:35", user: "李娜", note: "竞品月销 1.2 万单,价格带 79-99,有差异化空间" },
    ],
    createdAt: "2026-06-05",
  },
  {
    id: "NPD-0002",
    name: "折叠收纳箱升级款(加厚带轮)",
    source: "Shopee 榜单",
    category: "家居收纳",
    markets: ["MY", "SG"],
    stage: "打样核价",
    owner: "李娜",
    scores: { market: 5, competition: 2, margin: 3, logistics: 3 },
    costing: { purchase: "32.00", freight: "12.50", commission: "6", lastMile: "15.00", targetPrice: "129.00" },
    competitors: ["https://shop.example.com/item/77364"],
    followUps: [{ time: "06/09 16:42", user: "李娜", note: "打样完成,重量超预期需要重新核物流费" }],
    createdAt: "2026-06-02",
  },
  {
    id: "NPD-0003",
    name: "浴室防滑垫(硅藻泥速干款)",
    source: "竞品链接",
    category: "浴室用品",
    markets: ["TH", "VN"],
    stage: "待评估",
    owner: "王强",
    scores: { market: 3, competition: 4, margin: 3, logistics: 4 },
    costing: { purchase: "14.80", freight: "5.10", commission: "8", lastMile: "7.50", targetPrice: "59.00" },
    competitors: [],
    followUps: [],
    createdAt: "2026-06-08",
  },
  {
    id: "NPD-0004",
    name: "厨房磁吸置物架(免打孔)",
    source: "手动录入",
    category: "厨房收纳",
    markets: [],
    stage: "线索池",
    owner: "赵敏",
    scores: { market: 3, competition: 3, margin: 3, logistics: 3 },
    costing: { purchase: "", freight: "", commission: "8", lastMile: "", targetPrice: "" },
    competitors: [],
    followUps: [],
    createdAt: "2026-06-10",
  },
  {
    id: "NPD-0005",
    name: "USB 屏幕同步灯条(电竞款)",
    source: "TikTok 热榜",
    category: "家居照明",
    markets: ["US", "GB", "DE"],
    stage: "待上架",
    owner: "周航",
    scores: { market: 4, competition: 4, margin: 5, logistics: 5 },
    costing: { purchase: "22.00", freight: "5.80", commission: "8", lastMile: "8.20", targetPrice: "99.00" },
    competitors: ["https://shop.example.com/item/33019", "https://shop.example.com/item/12480"],
    followUps: [
      { time: "06/11 10:05", user: "周航", note: "核价通过,毛利 41%,准备生成商品档案" },
      { time: "06/07 15:30", user: "陈明", note: "样品测试 OK,APP 配对稳定" },
    ],
    createdAt: "2026-05-28",
  },
  {
    id: "NPD-0006",
    name: "宠物自动喂食器(摄像头版)",
    source: "竞品链接",
    category: "宠物用品",
    markets: ["US"],
    stage: "已淘汰",
    owner: "王强",
    scores: { market: 4, competition: 5, margin: 2, logistics: 2 },
    costing: { purchase: "85.00", freight: "28.00", commission: "8", lastMile: "22.00", targetPrice: "199.00" },
    competitors: ["https://shop.example.com/item/90553"],
    followUps: [{ time: "06/06 11:18", user: "王强", note: "头部卖家价格战激烈,毛利不足 15%,建议淘汰" }],
    createdAt: "2026-05-20",
  },
]

export const DEV_STAGES: DevStage[] = ["线索池", "待评估", "开发中", "打样核价", "待上架", "已淘汰"]
export const DEV_SOURCES = ["TikTok 热榜", "Shopee 榜单", "竞品链接", "手动录入"]

/** 目标市场(跨境常用站点,含货币与合规提示) */
export interface Market {
  code: string
  name: string
  currency: string
  /** 该市场需要注意的认证/合规(内部提示) */
  compliance?: string
}

export const MARKETS: Market[] = [
  { code: "TH", name: "泰国", currency: "THB ฿", compliance: "电器类需 TIS 认证" },
  { code: "MY", name: "马来西亚", currency: "MYR RM", compliance: "电器类需 SIRIM 认证" },
  { code: "ID", name: "印度尼西亚", currency: "IDR Rp", compliance: "部分类目需 SNI 认证" },
  { code: "VN", name: "越南", currency: "VND ₫" },
  { code: "PH", name: "菲律宾", currency: "PHP ₱" },
  { code: "SG", name: "新加坡", currency: "SGD $" },
  { code: "US", name: "美国", currency: "USD $", compliance: "电器类需 FCC / UL" },
  { code: "GB", name: "英国", currency: "GBP £", compliance: "需 UKCA 标志" },
  { code: "DE", name: "德国", currency: "EUR €", compliance: "需 CE / 包装法 LUCID" },
  { code: "JP", name: "日本", currency: "JPY ¥", compliance: "电器类需 PSE 认证" },
  { code: "AU", name: "澳大利亚", currency: "AUD $", compliance: "电器类需 RCM 标志" },
  { code: "BR", name: "巴西", currency: "BRL R$", compliance: "需 ANATEL(电子类)" },
]

/* ===== 商品档案(本地商品资源库,存"��实",不存"结果") ===== */

export type ArchiveStatus = "草稿" | "完善中" | "就绪" | "已上架" | "归档"

/** 档案 SKU:事实数据,成本/尺寸/重量供智能上架算价 */
export interface ArchiveSku {
  skuCode: string
  variantName: string
  costPrice: string // 成本价 CNY
  weight: string // 克
  length: string // cm
  width: string
  height: string
}

/** 变体维度(笛卡尔组合的来源,如 长度: 5M/10M/30M × 颜色: RGB/RGBW) */
export interface ArchiveVariantDim {
  name: string
  options: string[]
}

/**
 * 平台映射:平台 × 站点 × 店铺类型,数据来自平台 API(见 lib/platform-api.ts)
 * attributes 的 key 为类目属性 id(getCategorySchema 返回),value 为平台合法值。
 * 完成度/合规/尺码图要求均由 schema 实时派生(平台按类目决定是否需要),不冗余存储。
 */
export interface PlatformMapping {
  platform: string
  market: string
  shopType: "local" | "crossborder"
  categoryId: string
  categoryPath: string
  brand: string
  attributes: Record<string, string>
  complianceUploaded: boolean
  /** 仅当 schema.sizeChartRequired 为 true 时有意义(服饰/鞋类等) */
  sizeChartUploaded: boolean
}

/** 销售���现:由订单数据自动聚合,只读;广告花费在接口接通前可手动录入 */
export interface ArchiveSales {
  totalUnits: number
  totalRevenue: string // CNY 折算
  adSpend: string // 手动录入
  byStore: { store: string; units: number; revenue: string }[]
}

export interface ProductArchive {
  id: string
  spuName: string
  status: ArchiveStatus
  source: "新品开发转入" | "手动创建" | "采集转入"
  owner: string
  refImages: number
  sellingPoints: string[]
  specs: { name: string; value: string }[]
  /** 变体维度,空数组 = 无变体单品 */
  variantDims: ArchiveVariantDim[]
  skus: ArchiveSku[]
  mappings: PlatformMapping[]
  sales: ArchiveSales | null // 未上架为 null
  publishedStores: string[]
  createdAt: string
}

export const PRODUCT_ARCHIVES: ProductArchive[] = [
  {
    id: "SPU-10001",
    spuName: "RGB 霓虹灯带 5050(APP+遥控双控)",
    status: "已上架",
    source: "新品开发转入",
    owner: "陈明",
    refImages: 6,
    sellingPoints: ["双控模式 APP+遥控", "IP65 防水", "支持音乐律动", "可裁剪自由拼接"],
    specs: [
      { name: "灯珠型号", value: "SMD 5050" },
      { name: "电压", value: "DC 12V" },
      { name: "长度", value: "5M / 10M / 30M" },
    ],
    variantDims: [{ name: "长度", options: ["5M", "10M", "30M"] }],
    skus: [
      { skuCode: "NL-5050-5M", variantName: "5M", costPrice: "18.50", weight: "320", length: "18", width: "18", height: "5" },
      { skuCode: "NL-5050-10M", variantName: "10M", costPrice: "29.80", weight: "560", length: "20", width: "20", height: "6" },
      { skuCode: "NL-5050-30M", variantName: "30M", costPrice: "72.00", weight: "1450", length: "24", width: "24", height: "9" },
    ],
    mappings: [
      {
        platform: "TikTok Shop", market: "TH", shopType: "local",
        categoryId: "tt-th-601234", categoryPath: "家居用品 > 家居照明 > LED 灯带",
        brand: "无品牌",
        attributes: {
          power_source: "DC 12V", waterproof: "IP65", led_type: "SMD 5050",
          length: "5-30", color_mode: "RGB", warranty: "1 年", remote: "APP+遥控",
        },
        complianceUploaded: true,
        sizeChartUploaded: false,
      },
      {
        platform: "Shopee", market: "MY", shopType: "crossborder",
        categoryId: "sp-my-200133", categoryPath: "Home & Living > Lighting > LED Strips",
        brand: "No Brand",
        attributes: {
          power: "DC 12V", ip_rating: "IP65", strip_len: "5-30", color: "RGB", ship_from: "China",
        },
        complianceUploaded: true,
        sizeChartUploaded: false,
      },
    ],
    sales: {
      totalUnits: 1862, totalRevenue: "86,520.00", adSpend: "6,800.00",
      byStore: [
        { store: "Hank Mall - TH", units: 1240, revenue: "52,360.00" },
        { store: "Hank Mall - MY", units: 622, revenue: "34,160.00" },
      ],
    },
    publishedStores: ["Hank Mall - TH", "Hank Mall - MY"],
    createdAt: "2026-05-12",
  },
  {
    id: "SPU-10002",
    spuName: "USB 屏幕同步灯条(电竞氛围款)",
    status: "就绪",
    source: "新品开发转入",
    owner: "周航",
    refImages: 4,
    sellingPoints: ["屏幕色彩实时同步", "免驱动 USB 供电", "适配 24-34 寸显示器"],
    specs: [
      { name: "适配尺寸", value: "24-34 英寸" },
      { name: "供电", value: "USB 5V" },
    ],
    variantDims: [{ name: "贴附方式", options: ["三面贴附", "四面贴附"] }],
    skus: [
      { skuCode: "SL-SYNC-3S", variantName: "三面贴附", costPrice: "22.00", weight: "280", length: "22", width: "16", height: "4" },
      { skuCode: "SL-SYNC-4S", variantName: "四面贴附", costPrice: "26.50", weight: "330", length: "22", width: "16", height: "4" },
    ],
    mappings: [
      {
        platform: "TikTok Shop", market: "MY", shopType: "crossborder",
        categoryId: "tt-my-704411", categoryPath: "Home Supplies > Lighting > LED Strip",
        brand: "GooveLED",
        attributes: { origin: "China", material_g: "ABS + LED" },
        complianceUploaded: true,
        sizeChartUploaded: false,
      },
    ],
    sales: null,
    publishedStores: [],
    createdAt: "2026-06-01",
  },
  {
    id: "SPU-10003",
    spuName: "厨房磁吸置物架(免打孔)",
    status: "完善中",
    source: "新品开发转入",
    owner: "赵敏",
    refImages: 3,
    sellingPoints: ["强磁免打孔", "承重 15kg"],
    specs: [{ name: "材质", value: "碳钢 + 磁铁" }],
    variantDims: [{ name: "层数", options: ["单层", "双层"] }],
    skus: [
      { skuCode: "KR-MAG-S", variantName: "单层", costPrice: "14.20", weight: "780", length: "32", width: "14", height: "8" },
      { skuCode: "KR-MAG-D", variantName: "双层", costPrice: "23.60", weight: "1350", length: "32", width: "14", height: "16" },
    ],
    mappings: [
      {
        platform: "TikTok Shop", market: "TH", shopType: "local",
        categoryId: "tt-th-601250", categoryPath: "家居用品 > 家居收纳 > 置物架",
        brand: "",
        attributes: { material: "碳钢", install: "免打孔磁吸" },
        complianceUploaded: false,
        sizeChartUploaded: false,
      },
    ],
    sales: null,
    publishedStores: [],
    createdAt: "2026-06-09",
  },
  {
    id: "SPU-10004",
    spuName: "浴室防滑垫(硅藻泥速干款)",
    status: "草稿",
    source: "新品开发转入",
    owner: "王强",
    refImages: 2,
    sellingPoints: [],
    specs: [],
    variantDims: [],
    skus: [],
    mappings: [],
    sales: null,
    publishedStores: [],
    createdAt: "2026-06-11",
  },
  {
    id: "SPU-10005",
    spuName: "旅行压缩收纳袋(真空抽气款)",
    status: "归档",
    source: "手动创建",
    owner: "李娜",
    refImages: 5,
    sellingPoints: ["真空压缩省 60% 空间", "免抽气泵设计"],
    specs: [{ name: "规格", value: "S/M/L 三件套" }],
    variantDims: [],
    skus: [
      { skuCode: "TB-VAC-SET", variantName: "三件套", costPrice: "11.80", weight: "420", length: "26", width: "20", height: "4" },
    ],
    mappings: [
      {
        platform: "Shopee", market: "SG", shopType: "crossborder",
        categoryId: "sp-sg-300101", categoryPath: "Home & Living > Storage > Travel Organizers",
        brand: "无品牌 / No Brand",
        attributes: { origin: "China", material_g: "PA+PE 复合膜" },
        complianceUploaded: false,
        sizeChartUploaded: false,
      },
    ],
    sales: {
      totalUnits: 214, totalRevenue: "7,490.00", adSpend: "1,950.00",
      byStore: [{ store: "北美一店", units: 214, revenue: "7,490.00" }],
    },
    publishedStores: [],
    createdAt: "2026-04-18",
  },
]

export const ARCHIVE_STATUSES: ArchiveStatus[] = ["草稿", "完善中", "就绪", "已上架", "归档"]

/** 上架就绪度校验(就绪状态由此自动判定,而非人工标记) */
export interface ReadinessCheck {
  key: string
  label: string
  passed: boolean
}

/**
 * 上架就绪度校验:档案就绪 = 原料齐(AI 生成发生在智能上架流水线,不在档案前置)
 * 映射完整度按 getCategorySchema 实时派生;规则绑定按 getBoundAiRules 反查(AI 中心维护)。
 */
export function getArchiveReadiness(a: ProductArchive): ReadinessCheck[] {
  const skusComplete =
    a.skus.length > 0 &&
    a.skus.every((s) => s.costPrice && s.weight && s.length && s.width && s.height)
  const mappingComplete =
    a.mappings.length > 0 &&
    a.mappings.every((m) => {
      if (!m.categoryId || !m.brand) return false
      const schema = getCategorySchema(m.platform, m.market, m.categoryId)
      const requiredOk = schema.attributes.filter((attr) => attr.required).every((attr) => m.attributes[attr.id])
      const complianceOk = schema.compliance.length === 0 || m.complianceUploaded
      const sizeChartOk = !schema.sizeChartRequired || m.sizeChartUploaded
      return requiredOk && complianceOk && sizeChartOk
    })
  const boundRules = getBoundAiRules(a.id)
  const rulesBound = boundRules.some((r) => r.type === "图片规则") && boundRules.some((r) => r.type === "文案规则")
  return [
    { key: "sku", label: "SKU 成本/尺寸/重量齐全(算价依赖)", passed: skusComplete },
    { key: "mapping", label: "平台映射完整(类目/品牌/必填属性/合规)", passed: mappingComplete },
    { key: "points", label: "卖点与规格参数已填写(AI 生成原料)", passed: a.sellingPoints.length > 0 && a.specs.length > 0 },
    { key: "rules", label: "已被图片规则 + 文案规则绑定(AI 中心配置)", passed: rulesBound },
    { key: "ref", label: "参考图已上传", passed: a.refImages > 0 },
  ]
}

/* ===== 智能上架(队列流水线,商品闭环的组装车间) =====
 *
 * 闭环链路:新品开发 →(转档案)→ 商品档案 →(送入队列)→ 智能上架 → 发布商品/在线商品
 *
 * 执行模型(与产品定义对齐):
 * - 队列化执行,不直接打 API(限流保护 + 断点续跑载体)
 * - 五步流水线:提取资料 → 生成图片 → 生成文案 → 算价 → 组装提交
 * - 图片:单图槽重试 N 次,仍失败则跳过该槽(概率性失败,缺图非致命)
 * - 标题/详情:只重试禁止跳过,重试耗尽整任务挂起(失败 = 文本 API 死了)
 * - 算价:纯本地计算(成本 + 定价规则 + 店铺费率 + 利润率),零外部依赖,无失败场景
 * - 双终点:直接上架 / 上架草稿(草稿 = 待人工确认,人工审完批量放行)
 * - 防同质化:每次执行读取规则的转译 Prompt → 实时润色出新方案(promptVariant 记录本次方案,挂任务不挂规则)
 */

export type ListingMode = "直接上架" | "上架草稿"
export type ListingTaskStatus = "排队中" | "执行中" | "待确认" | "挂起" | "已上架"
export type ListingStepStatus = "等待" | "进行中" | "完成" | "部分完成" | "失败"

export interface ListingStep {
  key: "extract" | "images" | "copy" | "pricing" | "submit"
  label: string
  status: ListingStepStatus
  note: string
}

export interface ListingTask {
  id: string
  archiveId: string
  spuName: string
  store: string
  platform: string
  market: string
  mode: ListingMode
  profitRate: string // 输入利润率 %
  discountRate: string // 折扣率 %
  status: ListingTaskStatus
  steps: ListingStep[]
  /** 图片槽:total 总槽位,done 已生成,skipped 重试耗尽跳过,retries 累计重试次数 */
  imageSlots: { total: number; done: number; skipped: number; retries: number }
  /** 文案重试计数(禁止跳过,耗尽 → 任务挂起) */
  copyRetries: number
  /** 算价结果(本地计算,含币种) */
  computedPrice: string
  /** 本次润色方案标���(每次执行都是新方案,防同质化;挂任务不挂规则) */
  promptVariant: string
  createdAt: string
}

export const LISTING_TASKS: ListingTask[] = [
  {
    id: "LT-0001",
    archiveId: "SPU-10001",
    spuName: "RGB 霓虹灯带 5050(APP+遥控双控)",
    store: "Hank Mall - TH",
    platform: "TikTok Shop",
    market: "TH",
    mode: "直接上架",
    profitRate: "35",
    discountRate: "10",
    status: "已上架",
    steps: [
      { key: "extract", label: "提取资料", status: "完成", note: "类目/品牌/属性/合规已读取" },
      { key: "images", label: "生成图片", status: "完成", note: "9/9 张全部生成,重试 2 次" },
      { key: "copy", label: "生成文案", status: "完成", note: "标题 + 详情(泰语)" },
      { key: "pricing", label: "算价", status: "完成", note: "成本 18.50 + 运费 + 费率 8% → ฿329" },
      { key: "submit", label: "组装提交", status: "完成", note: "平台审核通过,已上架" },
    ],
    imageSlots: { total: 9, done: 9, skipped: 0, retries: 2 },
    copyRetries: 0,
    computedPrice: "฿329.00",
    promptVariant: "V20260611-A3(泰式生活场景 · 暖光氛围)",
    createdAt: "06/11 09:20",
  },
  {
    id: "LT-0002",
    archiveId: "SPU-10001",
    spuName: "RGB 霓虹灯带 5050(APP+遥控双控)",
    store: "Hank Mall - MY",
    platform: "Shopee",
    market: "MY",
    mode: "上架草稿",
    profitRate: "32",
    discountRate: "5",
    status: "待确认",
    steps: [
      { key: "extract", label: "提取资料", status: "完成", note: "Shopee MY 跨境店映射已读取" },
      { key: "images", label: "生成图片", status: "部分完成", note: "8/9 张,1 槽重试 3 次后跳过" },
      { key: "copy", label: "生成文案", status: "完成", note: "标题 + 详情(英语/马来语)" },
      { key: "pricing", label: "算价", status: "完成", note: "成本 18.50 + 跨境运费 + 费率 6% → RM45.90" },
      { key: "submit", label: "组装提交", status: "进行中", note: "草稿模式:已暂停,等待人工确认放行" },
    ],
    imageSlots: { total: 9, done: 8, skipped: 1, retries: 3 },
    copyRetries: 0,
    computedPrice: "RM45.90",
    promptVariant: "V20260612-B1(简约白底 · 功能特写)",
    createdAt: "06/12 10:05",
  },
  {
    id: "LT-0003",
    archiveId: "SPU-10002",
    spuName: "USB 屏幕同步灯条(电竞氛围款)",
    store: "Hank Mall - MY",
    platform: "TikTok Shop",
    market: "MY",
    mode: "直接上架",
    profitRate: "40",
    discountRate: "0",
    status: "执行中",
    steps: [
      { key: "extract", label: "提取资料", status: "完成", note: "档案原料 + 绑定规则已读取" },
      { key: "images", label: "生成图片", status: "进行中", note: "5/9 张,第 6 槽重试中(1/3)" },
      { key: "copy", label: "生成文案", status: "等待", note: "排队等待图片步骤" },
      { key: "pricing", label: "算价", status: "等待", note: "本地计算,无外部依赖" },
      { key: "submit", label: "组装提交", status: "等待", note: "直接上架模式" },
    ],
    imageSlots: { total: 9, done: 5, skipped: 0, retries: 1 },
    copyRetries: 0,
    computedPrice: "--",
    promptVariant: "V20260612-C2(电竞暗黑风 · RGB 光效)",
    createdAt: "06/12 14:30",
  },
  {
    id: "LT-0004",
    archiveId: "SPU-10005",
    spuName: "旅行压缩收纳袋(真空抽气款)",
    store: "北美一店",
    platform: "Amazon",
    market: "US",
    mode: "上架草稿",
    profitRate: "30",
    discountRate: "15",
    status: "挂起",
    steps: [
      { key: "extract", label: "提取资料", status: "完成", note: "档案原料已读取" },
      { key: "images", label: "生成图片", status: "完成", note: "7/7 张全部生成" },
      { key: "copy", label: "生成文案", status: "失败", note: "文本 API 连续失败,重试 3/3 耗尽 → 任务挂起(禁止跳过)" },
      { key: "pricing", label: "算价", status: "等待", note: "等待文案步骤恢复" },
      { key: "submit", label: "组装提交", status: "等待", note: "草稿模式" },
    ],
    imageSlots: { total: 7, done: 7, skipped: 0, retries: 0 },
    copyRetries: 3,
    computedPrice: "--",
    promptVariant: "V20260612-D1(北美简约 · 场景对比)",
    createdAt: "06/12 11:48",
  },
  {
    id: "LT-0005",
    archiveId: "SPU-10002",
    spuName: "USB 屏幕同步灯条(电竞氛围款)",
    store: "Hank Mall - TH",
    platform: "TikTok Shop",
    market: "TH",
    mode: "上架草稿",
    profitRate: "38",
    discountRate: "5",
    status: "排队中",
    steps: [
      { key: "extract", label: "提取资料", status: "等待", note: "队列位置 #1" },
      { key: "images", label: "生成图片", status: "等待", note: "" },
      { key: "copy", label: "生成文案", status: "等待", note: "" },
      { key: "pricing", label: "算价", status: "等待", note: "" },
      { key: "submit", label: "组装提交", status: "等待", note: "" },
    ],
    imageSlots: { total: 9, done: 0, skipped: 0, retries: 0 },
    copyRetries: 0,
    computedPrice: "--",
    promptVariant: "待执行时实时润色生成",
    createdAt: "06/12 15:02",
  },
]

export const LISTING_TASK_STATUSES: ListingTaskStatus[] = ["排队中", "执行中", "待确认", "挂起", "已上架"]
