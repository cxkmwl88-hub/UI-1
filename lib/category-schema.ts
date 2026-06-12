// 类目映射结构 —— 模拟官方平台 API(如 TikTok Shop Product API)返回的类目元数据。
// 真实对接时:
//   - CATEGORY_TREE        ← GET /categories(类目树)
//   - CATEGORY_SCHEMAS     ← GET /categories/{id}/attributes(类目属性规则)
//   - 品牌列表             ← GET /brands?category_id=
// UI 不需要改动,只需替换数据来源。

export interface CategoryNode {
  id: string
  name: string
  children?: CategoryNode[]
}

export type AttributeInputType = "text" | "select" | "number"

export interface CategoryAttribute {
  id: string
  name: string
  /** 单位后缀,如 mAh / V / L */
  unit?: string
  inputType: AttributeInputType
  options?: string[]
  required?: boolean
}

export interface ComplianceRequirement {
  id: string
  title: string
  description: string
  maxFiles: number
}

export interface SizeChartRequirement {
  /** 尺码维度,如 ["S","M","L"] */
  sizes: string[]
  /** 度量字段,如 胸围/衣长 */
  measurements: string[]
}

export interface CategorySchema {
  categoryId: string
  /** 官方品牌库(API 映射) */
  brands: string[]
  /** 必填属性 */
  requiredAttributes: CategoryAttribute[]
  /** 关键属性 */
  keyAttributes: CategoryAttribute[]
  /** 选填属性 */
  optionalAttributes: CategoryAttribute[]
  /** 合规认证要求 */
  compliance: ComplianceRequirement[]
  /** 尺码表要求(服饰类目) */
  sizeChart?: SizeChartRequirement
  /** 推荐变体维度 */
  suggestedVariants: string[]
}

export const CATEGORY_TREE: CategoryNode[] = [
  {
    id: "home",
    name: "家居用品",
    children: [
      {
        id: "home-lighting",
        name: "家居照明",
        children: [
          { id: "led-strip", name: "LED 灯带" },
          { id: "night-light", name: "夜灯" },
          { id: "ceiling-lamp", name: "吸顶灯" },
        ],
      },
      {
        id: "home-storage",
        name: "家居收纳",
        children: [
          { id: "kitchen-rack", name: "厨房置物架" },
          { id: "storage-box", name: "收纳箱" },
          { id: "shoe-rack", name: "鞋架" },
        ],
      },
      {
        id: "home-bath",
        name: "浴室用品",
        children: [
          { id: "bath-mat", name: "浴室防滑垫" },
          { id: "shower-shelf", name: "淋浴置物架" },
        ],
      },
    ],
  },
  {
    id: "kitchen",
    name: "厨房用品",
    children: [
      {
        id: "kitchen-tools",
        name: "厨房工具",
        children: [
          { id: "knife-set", name: "刀具套装" },
          { id: "cutting-board", name: "砧板" },
        ],
      },
      {
        id: "kitchen-tableware",
        name: "餐具",
        children: [
          { id: "bowl-set", name: "碗碟套装" },
          { id: "cutlery", name: "刀叉勺" },
        ],
      },
    ],
  },
  {
    id: "textile",
    name: "家纺布艺",
    children: [
      {
        id: "textile-bedding",
        name: "床上用品",
        children: [
          { id: "bed-sheet", name: "床单被罩" },
          { id: "pillow", name: "枕头" },
        ],
      },
      {
        id: "textile-curtain",
        name: "窗帘地毯",
        children: [
          { id: "curtain", name: "窗帘" },
          { id: "carpet", name: "地毯" },
        ],
      },
    ],
  },
  {
    id: "appliance",
    name: "家电",
    children: [
      {
        id: "appliance-kitchen",
        name: "厨房家电",
        children: [
          { id: "rice-cooker", name: "电饭煲" },
          { id: "air-fryer", name: "空气炸锅" },
          { id: "blender", name: "破壁机" },
        ],
      },
      {
        id: "appliance-life",
        name: "生活家电",
        children: [
          { id: "vacuum", name: "吸尘器" },
          { id: "fan", name: "电风扇" },
          { id: "humidifier", name: "加湿器" },
        ],
      },
      {
        id: "appliance-major",
        name: "大家电",
        children: [
          { id: "tv", name: "电视" },
          { id: "air-conditioner", name: "空调" },
          { id: "water-heater", name: "热水器" },
          { id: "washer-dryer", name: "洗衣机 & 干衣机" },
          { id: "fridge", name: "冰箱" },
          { id: "range-hood", name: "抽油烟机" },
          { id: "stove", name: "灶台" },
          { id: "dishwasher", name: "洗碗机" },
          { id: "major-parts", name: "大家电配件" },
        ],
      },
      {
        id: "appliance-commercial",
        name: "商用电器",
        children: [
          { id: "commercial-fridge", name: "商用冷柜" },
          { id: "commercial-oven", name: "商用烤箱" },
        ],
      },
    ],
  },
  {
    id: "fashion",
    name: "女装与女士内衣",
    children: [
      {
        id: "fashion-women",
        name: "女装",
        children: [
          { id: "women-tshirt", name: "T恤" },
          { id: "women-dress", name: "连衣裙" },
          { id: "women-pants", name: "裤装" },
        ],
      },
      {
        id: "fashion-underwear",
        name: "女士内衣",
        children: [
          { id: "women-bra", name: "文胸" },
          { id: "women-sleepwear", name: "家居睡衣" },
        ],
      },
    ],
  },
  {
    id: "muslim",
    name: "穆斯林时尚",
    children: [
      {
        id: "muslim-women",
        name: "女士穆斯林服饰",
        children: [
          { id: "hijab", name: "头巾" },
          { id: "abaya", name: "长袍" },
        ],
      },
    ],
  },
  {
    id: "shoes",
    name: "鞋靴",
    children: [
      {
        id: "shoes-women",
        name: "女鞋",
        children: [
          { id: "sneakers-w", name: "运动鞋" },
          { id: "sandals-w", name: "凉鞋" },
        ],
      },
      {
        id: "shoes-men",
        name: "男鞋",
        children: [
          { id: "sneakers-m", name: "运动鞋" },
          { id: "leather-shoes", name: "皮鞋" },
        ],
      },
    ],
  },
  {
    id: "beauty",
    name: "美妆个护",
    children: [
      {
        id: "beauty-skincare",
        name: "护肤",
        children: [
          { id: "face-cream", name: "面霜" },
          { id: "serum", name: "精华" },
        ],
      },
      {
        id: "beauty-makeup",
        name: "彩妆",
        children: [
          { id: "lipstick", name: "口红" },
          { id: "foundation", name: "粉底" },
        ],
      },
    ],
  },
  {
    id: "digital",
    name: "手机与数码",
    children: [
      {
        id: "digital-acc",
        name: "手机配件",
        children: [
          { id: "phone-case", name: "手机壳" },
          { id: "charger", name: "充电器" },
        ],
      },
      {
        id: "digital-audio",
        name: "影音设备",
        children: [
          { id: "earphone", name: "耳机" },
          { id: "speaker", name: "音箱" },
        ],
      },
    ],
  },
]

export const CATEGORY_SCHEMAS: Record<string, CategorySchema> = {
  "water-heater": {
    categoryId: "water-heater",
    brands: ["通用品牌", "Panasonic", "Toshiba", "Midea", "Haier", "无品牌"],
    requiredAttributes: [
      { id: "warranty-type", name: "保修类型", inputType: "select", options: ["商家保修", "品牌保修", "无保修"], required: true },
      { id: "tis-no", name: "TIS标准编号", inputType: "text", required: true },
    ],
    keyAttributes: [
      { id: "battery", name: "电池容量", unit: "mAh", inputType: "number" },
      { id: "voltage", name: "输入电压", unit: "V", inputType: "number" },
      { id: "power", name: "功耗", unit: "Watts/Hertz", inputType: "number" },
      { id: "volume", name: "体积容量", unit: "L", inputType: "number" },
      { id: "heater-func", name: "热水器功能", inputType: "select", options: ["即热式", "储水式", "恒温", "增压"] },
      { id: "heater-type", name: "热水器类型", inputType: "select", options: ["电热水器", "燃气热水器", "太阳能热水器"] },
      { id: "energy", name: "热水能源", inputType: "select", options: ["电能", "燃气", "太阳能"] },
    ],
    optionalAttributes: [
      { id: "material", name: "外壳材质", inputType: "select", options: ["ABS 塑料", "不锈钢", "金属烤漆"] },
      { id: "origin", name: "产地", inputType: "text" },
      { id: "warranty-months", name: "保修时长", unit: "月", inputType: "number" },
    ],
    compliance: [
      {
        id: "tis-label",
        title: "带有 TIS 认证标志的商品标签",
        description: "上传商品标签上显示泰国工业标准(TIS)证书标志、TIS 编号、制造商名称和二维码的商品标签照片。",
        maxFiles: 10,
      },
    ],
    suggestedVariants: ["颜色", "容量"],
  },
  "led-strip": {
    categoryId: "led-strip",
    brands: ["通用品牌", "GooveLED", "Me RGBW", "RED Lighting", "无品牌"],
    requiredAttributes: [
      { id: "warranty-type", name: "保修类型", inputType: "select", options: ["商家保修", "品牌保修", "无保修"], required: true },
    ],
    keyAttributes: [
      { id: "length", name: "灯带长度", unit: "M", inputType: "number" },
      { id: "voltage", name: "输入电压", unit: "V", inputType: "number" },
      { id: "led-type", name: "灯珠类型", inputType: "select", options: ["SMD 5050", "SMD 2835", "WS2812B", "COB"] },
      { id: "color-mode", name: "发光模式", inputType: "select", options: ["单色", "RGB", "RGBIC", "RGBW"] },
      { id: "waterproof", name: "防水等级", inputType: "select", options: ["IP20", "IP65", "IP67"] },
    ],
    optionalAttributes: [
      { id: "control", name: "控制方式", inputType: "select", options: ["遥控器", "App 控制", "语音控制", "手动开关"] },
      { id: "scene", name: "适用场景", inputType: "text" },
    ],
    compliance: [
      {
        id: "ce-cert",
        title: "CE / RoHS 认证证书",
        description: "上传产品 CE 或 RoHS 认证证书扫描件,需清晰显示证书编号与认证机构。",
        maxFiles: 5,
      },
    ],
    suggestedVariants: ["长度", "颜色模式"],
  },
  "kitchen-rack": {
    categoryId: "kitchen-rack",
    brands: ["通用品牌", "Hank Home", "无品牌"],
    requiredAttributes: [],
    keyAttributes: [
      { id: "layers", name: "层数", inputType: "select", options: ["2 层", "3 层", "4 层", "5 层"] },
      { id: "load", name: "承重", unit: "kg", inputType: "number" },
      { id: "material", name: "材质", inputType: "select", options: ["碳钢", "不锈钢", "塑料"] },
    ],
    optionalAttributes: [
      { id: "install", name: "安装方式", inputType: "select", options: ["免打孔", "打孔安装", "免安装"] },
      { id: "origin", name: "产地", inputType: "text" },
    ],
    compliance: [],
    suggestedVariants: ["层数", "颜色"],
  },
  "women-tshirt": {
    categoryId: "women-tshirt",
    brands: ["通用品牌", "Hank Fashion", "无品牌"],
    requiredAttributes: [
      { id: "fabric", name: "面料成分", inputType: "text", required: true },
    ],
    keyAttributes: [
      { id: "sleeve", name: "袖长", inputType: "select", options: ["短袖", "长袖", "七分袖", "无袖"] },
      { id: "neckline", name: "领型", inputType: "select", options: ["圆领", "V领", "高领", "方领"] },
      { id: "pattern", name: "图案", inputType: "select", options: ["纯色", "印花", "条纹", "格纹"] },
    ],
    optionalAttributes: [
      { id: "season", name: "适用季节", inputType: "select", options: ["春秋", "夏季", "冬季", "四季"] },
      { id: "style", name: "风格", inputType: "text" },
    ],
    compliance: [],
    sizeChart: {
      sizes: ["S", "M", "L", "XL", "2XL"],
      measurements: ["胸围 (cm)", "衣长 (cm)", "肩宽 (cm)", "袖长 (cm)"],
    },
    suggestedVariants: ["颜色", "尺码"],
  },
}

/** 拼接类目路径显示文本,如 家电 - 大家电 - 热水器 */
export function categoryPathLabel(path: CategoryNode[]): string {
  return path.map((n) => n.name).join(" - ")
}

/** 未单独配置规则的类目使用通用规则(真实 API 中每个叶子类目都会返回自己的规则) */
const GENERIC_SCHEMA: Omit<CategorySchema, "categoryId"> = {
  brands: ["通用品牌", "无品牌"],
  requiredAttributes: [],
  keyAttributes: [
    { id: "material", name: "材质", inputType: "text" },
    { id: "origin", name: "产地", inputType: "text" },
    { id: "weight", name: "净重", unit: "g", inputType: "number" },
  ],
  optionalAttributes: [
    { id: "model", name: "型号", inputType: "text" },
    { id: "season", name: "适用场景", inputType: "text" },
  ],
  compliance: [],
  suggestedVariants: ["颜色", "规格"],
}

/** 获取叶子类目规则(API 映射,带通用兜底) */
export function getCategorySchema(leafId: string): CategorySchema {
  return CATEGORY_SCHEMAS[leafId] ?? { categoryId: leafId, ...GENERIC_SCHEMA }
}

/** 展平所有完整三级路径,用于类目搜索 */
export function flattenCategoryPaths(): CategoryNode[][] {
  const paths: CategoryNode[][] = []
  for (const l1 of CATEGORY_TREE) {
    for (const l2 of l1.children ?? []) {
      for (const l3 of l2.children ?? []) {
        paths.push([l1, l2, l3])
      }
    }
  }
  return paths
}
