/**
 * ============================================================
 * 平台 API 适配层 [MOCK]
 * ============================================================
 *
 * TODO(API-INTEGRATION): 本文件全部为模拟数据,接口形状按真实平台 API 设计。
 * 后续接入时,只需替换各函数内部实现,UI 与数据模型零改动。
 *
 * 关键维度:平台 × 站点(market) × 店铺类型(本土店/跨境店)
 * - 同一平台不同站点的类目树、属性、品牌库、合规要求均不同
 * - 本土店(local)与跨境店(crossborder)可上架的类目范围不同
 *
 * 待接入接口清单:
 * - TikTok Shop: GET /product/categories          (类目树, 按 market)
 *                GET /product/attributes          (类目属性, 按 categoryId)
 *                GET /product/brands              (品牌库, 按 categoryId)
 *                GET /product/compliance_rules    (合规认证要求)
 * - Shopee:      v2.product.get_category / get_attributes / get_brand_list
 * - 调用时机:档案编辑器中添加"平台映射"并选定 平台+站点+店铺类型 后拉取
 */

export type ShopType = "local" | "crossborder"

export interface PlatformOption {
  platform: string
  markets: string[]
  shopTypes: ShopType[]
}

/** 已授权可用的平台与站点 [MOCK] — 真实数据来自店铺管理的授权记录 */
export const PLATFORM_OPTIONS: PlatformOption[] = [
  { platform: "TikTok Shop", markets: ["TH", "MY", "PH", "VN"], shopTypes: ["local", "crossborder"] },
  { platform: "Shopee", markets: ["TH", "MY", "ID", "SG"], shopTypes: ["local", "crossborder"] },
  { platform: "Amazon", markets: ["US", "DE", "JP"], shopTypes: ["crossborder"] },
]

export const SHOP_TYPE_LABEL: Record<ShopType, string> = {
  local: "本土店",
  crossborder: "跨境店",
}

export interface PlatformCategory {
  id: string
  path: string // 完整类目路径文本
}

/**
 * [MOCK] 获取平台类目建议
 * TODO(API-INTEGRATION): 替换为真实类目树接口,按 platform+market+shopType 返回。
 * 注意:此处仅返回少量示例;真实实现应是完整类目树 + 级联选择(可复用商品编辑器的 CategoryCascader)。
 */
export function getPlatformCategories(platform: string, market: string, _shopType: ShopType): PlatformCategory[] {
  const seed = `${platform}-${market}`
  const presets: Record<string, PlatformCategory[]> = {
    "TikTok Shop-TH": [
      { id: "tt-th-601234", path: "家居用品 > 家居照明 > LED 灯带" },
      { id: "tt-th-601250", path: "家居用品 > 家居收纳 > 置物架" },
      { id: "tt-th-601307", path: "家电 > 生活家电 > 加湿器" },
      { id: "tt-th-601999", path: "时尚服饰 > 女装 > T恤" },
    ],
    "TikTok Shop-MY": [
      { id: "tt-my-704411", path: "Home Supplies > Lighting > LED Strip" },
      { id: "tt-my-704482", path: "Home Supplies > Storage > Racks" },
    ],
    "Shopee-TH": [
      { id: "sp-th-100912", path: "บ้านและไลฟ์สไตล์ > ไฟตกแต่ง > ไฟเส้น LED" },
      { id: "sp-th-100977", path: "บ้านและไลฟ์สไตล์ > การจัดเก็บ > ชั้นวางของ" },
    ],
    "Shopee-MY": [
      { id: "sp-my-200133", path: "Home & Living > Lighting > LED Strips" },
      { id: "sp-my-200191", path: "Home & Living > Storage > Shelves & Racks" },
    ],
  }
  return (
    presets[seed] ?? [
      { id: `${seed}-generic-01`, path: "Home > General > Misc" },
      { id: `${seed}-generic-02`, path: "Home > Lighting > LED" },
    ]
  )
}

/* ============================================================
 * 类目属性 Schema(选什么,出现什么 — 动态表单的数据源)
 * ============================================================ */

export interface CategoryAttribute {
  id: string
  name: string
  required: boolean
  /** 关键属性:非必填但平台标记为影响流量/搜索的重要属性(与必填、选填分组展示) */
  key?: boolean
  /** select=单选(values 为合法值) text=自由文本 */
  type: "select" | "text"
  values?: string[]
  unit?: string
}

export interface CategorySchema {
  /** 品牌合法值 [MOCK] — 真实来自品牌库接口,通常支持搜索分页 */
  brands: string[]
  brandRequired: boolean
  attributes: CategoryAttribute[]
  /**
   * 合规认证要求,空数组 = 该类目无认证要求。
   * 注意:认证是否需要由平台按类目返回,不是每个类目都要证书,UI 仅在非空时渲染。
   */
  compliance: { name: string; desc: string }[]
  /**
   * 尺码图要求:由平台按类目返回(服饰/鞋类等才需要),非服饰类目为 false,UI 仅在 true 时渲染上传位。
   * TODO(API-INTEGRATION): TikTok Shop GET /product/prerequisites 中 size_chart.is_required
   */
  sizeChartRequired: boolean
}

/**
 * [MOCK] 获取类目属性 Schema
 * TODO(API-INTEGRATION): 替换为真实属性接口。
 * - TikTok Shop: GET /product/attributes?category_id=xxx (按站点返回本地化属性)
 * - Shopee: v2.product.get_attributes
 * - 同一商品在 TikTok TH 与 Shopee MY 的属性集不同,故按 (platform, market, categoryId) 取值
 * - 属性 values 为平台合法值,智能上架直接填入,禁止自由文本替代 select
 */
export function getCategorySchema(platform: string, market: string, categoryId: string): CategorySchema {
  // 灯带类目(TikTok TH)— 演示:本土店中文属性 + TIS 认证
  if (categoryId === "tt-th-601234") {
    return {
      brands: ["无品牌", "GooveLED", "Vibelite", "NeonFlex"],
      brandRequired: true,
      attributes: [
        { id: "power_source", name: "供电方式", required: true, type: "select", values: ["USB", "DC 12V", "DC 24V", "电池"] },
        { id: "waterproof", name: "防水等级", required: true, type: "select", values: ["不防水", "IP44", "IP65", "IP67"] },
        { id: "led_type", name: "灯珠型号", required: true, type: "select", values: ["SMD 2835", "SMD 5050", "WS2812B", "COB"] },
        { id: "length", name: "长度", required: true, type: "text", unit: "米" },
        { id: "color_mode", name: "发光模式", required: true, type: "select", values: ["单色", "RGB", "RGBIC", "RGBW"] },
        { id: "warranty", name: "保修期", required: true, type: "select", values: ["无保修", "6 个月", "1 年", "2 年"] },
        { id: "remote", name: "控制方式", required: false, key: true, type: "select", values: ["遥控器", "APP", "APP+遥控", "语音"] },
        { id: "scene", name: "适用场景", required: false, type: "text" },
      ],
      compliance: [{ name: "TIS 认证", desc: "泰国工业标准认证,电器类目必传证书文件" }],
      sizeChartRequired: false,
    }
  }
  // 灯带类目(Shopee MY)— 演示:跨境店英文属性 + SIRIM,属性集与 TikTok TH 不同
  if (categoryId === "sp-my-200133") {
    return {
      brands: ["No Brand", "GooveLED", "Philips", "Yeelight"],
      brandRequired: true,
      attributes: [
        { id: "power", name: "Power Source", required: true, type: "select", values: ["USB", "DC 12V", "Battery"] },
        { id: "ip_rating", name: "Water Resistance", required: true, type: "select", values: ["None", "IP44", "IP65"] },
        { id: "strip_len", name: "Length", required: true, type: "text", unit: "m" },
        { id: "color", name: "Light Color", required: true, type: "select", values: ["Warm White", "RGB", "RGBIC"] },
        { id: "ship_from", name: "Ship From", required: true, type: "select", values: ["China", "Malaysia Overseas Warehouse"] },
        { id: "wattage", name: "Wattage", required: false, key: true, type: "text", unit: "W" },
      ],
      compliance: [{ name: "SIRIM 认证", desc: "马来西亚电器强制认证,跨境电器类必传" }],
      sizeChartRequired: false,
    }
  }
  // 置物架类目(TikTok TH)— 无认证要求示例
  if (categoryId === "tt-th-601250") {
    return {
      brands: ["无品牌", "HomeMax", "KingRack"],
      brandRequired: true,
      attributes: [
        { id: "material", name: "材质", required: true, type: "select", values: ["碳钢", "不锈钢", "塑料", "实木"] },
        { id: "install", name: "安装方式", required: true, type: "select", values: ["免打孔磁吸", "打孔安装", "免打孔贴墙"] },
        { id: "load", name: "承重", required: true, type: "text", unit: "kg" },
        { id: "layer", name: "层数", required: false, key: true, type: "select", values: ["单层", "双层", "三层"] },
      ],
      compliance: [], // 置物架类目无认证要求 — 演示"认证按类目出现"
      sizeChartRequired: false,
    }
  }
  // 女装 T 恤类目(TikTok TH)— 演示:服饰类目需尺码图,无认证证书
  if (categoryId === "tt-th-601999") {
    return {
      brands: ["无品牌", "Yuemai", "CottonDay"],
      brandRequired: true,
      attributes: [
        { id: "material_c", name: "面料材质", required: true, type: "select", values: ["纯棉", "涤棉", "莫代尔", "冰丝"] },
        { id: "sleeve", name: "袖长", required: false, key: true, type: "select", values: ["短袖", "长袖", "七分袖", "无袖"] },
        { id: "neckline", name: "领型", required: false, type: "select", values: ["圆领", "V领", "Polo领"] },
        { id: "season", name: "适用季节", required: false, type: "select", values: ["春夏", "秋冬", "四季"] },
      ],
      compliance: [], // 服饰无认证证书要求
      sizeChartRequired: true, // 服饰类目平台强制尺码图
    }
  }
  // 兜底:通用最小属性集
  return {
    brands: ["无品牌 / No Brand"],
    brandRequired: true,
    attributes: [
      { id: "origin", name: "产地 / Origin", required: true, type: "text" },
      { id: "material_g", name: "材质 / Material", required: true, type: "text" },
    ],
    compliance: [],
    sizeChartRequired: false,
  }
}

/* ============================================================
 * AI 规则绑定(绑定关系维护在 AI 中心,档案侧只读反查)
 * ============================================================ */

export interface BoundAiRule {
  type: "图片规则" | "文案规则"
  name: string
}

/**
 * [MOCK] 反查档案被哪些 AI 规则绑定
 * TODO(API-INTEGRATION): 绑定关系存储在 AI 中心规则实体上(rule.boundArchiveIds),
 * 此处为档案侧反查接口。绑定/解绑操作只在 AI 中心进行,档案侧只读展示。
 * 约束:同类型规则(图片/文案)一个档案只能被绑定一条。
 */
export function getBoundAiRules(archiveId: string): BoundAiRule[] {
  const presets: Record<string, BoundAiRule[]> = {
    "SPU-10001": [
      { type: "图片规则", name: "灯带类目-泰国电商风" },
      { type: "文案规则", name: "东南亚多语言-家居类" },
    ],
    "SPU-10002": [{ type: "图片规则", name: "电竞外设-暗色氛围风" }],
    "SPU-10005": [
      { type: "图片规则", name: "收纳类目-清新简约风" },
      { type: "文案规则", name: "东南亚多语言-家居类" },
    ],
  }
  return presets[archiveId] ?? []
}
