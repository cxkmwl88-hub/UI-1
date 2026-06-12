import {
  BarChart3,
  LineChart,
  ClipboardList,
  Package,
  Megaphone,
  Boxes,
  Sparkles,
  ImageIcon,
  Database,
  Settings,
  type LucideIcon,
} from "lucide-react"

export interface NavItem {
  label: string
  key: string
}

export interface NavGroup {
  label: string
  items: NavItem[]
}

export interface NavModule {
  key: string
  label: string
  icon: LucideIcon
  groups: NavGroup[]
}

export const NAV_MODULES: NavModule[] = [
  {
    key: "data",
    label: "数据",
    icon: BarChart3,
    groups: [{ label: "系统总览", items: [{ label: "数据总览", key: "数据总览" }] }],
  },
  {
    key: "analytics",
    label: "数据分析",
    icon: LineChart,
    groups: [
      {
        label: "核心功能",
        items: [
          { label: "订单分析", key: "订单分析" },
          { label: "链路分析", key: "链路分析" },
        ],
      },
      { label: "常用功能", items: [{ label: "商品分析", key: "商品分析" }] },
      { label: "其他", items: [{ label: "售后分析", key: "售后分析" }] },
    ],
  },
  {
    key: "orders",
    label: "订单",
    icon: ClipboardList,
    groups: [
      {
        label: "订单处理",
        items: [
          { label: "未发货订单", key: "未发货订单" },
          { label: "已取消订单", key: "已取消订单" },
          { label: "待补发订单", key: "待补发订单" },
        ],
      },
      {
        label: "售后履约",
        items: [
          { label: "未揽收订单", key: "未揽收订单" },
          { label: "已完成订单", key: "已完成订单" },
        ],
      },
      {
        label: "其他",
        items: [
          { label: "已发货订单", key: "已发货订单" },
          { label: "待售后订单", key: "待售后订单" },
        ],
      },
    ],
  },
  {
    key: "products",
    label: "商品",
    icon: Package,
    // 按商品闭环顺序排列:新品开发 → 商品档案 → 智能上架 → 发布商品 → 在线商品
    groups: [
      {
        label: "开发链路",
        items: [
          { label: "新品开发", key: "新品开发" },
          { label: "商品档案", key: "商品档案" },
          { label: "智能上架", key: "智能上架" },
        ],
      },
      {
        label: "商品资产",
        items: [
          { label: "发布商品", key: "发布商品" },
          { label: "在线商品", key: "在线商品" },
        ],
      },
      { label: "定价", items: [{ label: "定价规则", key: "定价规则" }] },
    ],
  },
  {
    key: "marketing",
    label: "营销",
    icon: Megaphone,
    groups: [
      { label: "活动管理", items: [{ label: "秒杀活动", key: "秒杀活动" }] },
      { label: "投放工具", items: [{ label: "折扣活动", key: "折扣活动" }] },
    ],
  },
  {
    key: "warehouse",
    label: "仓储",
    icon: Boxes,
    groups: [
      {
        label: "库存协作",
        items: [
          { label: "仓储库存", key: "仓储库存" },
          { label: "备货订单", key: "备货订单" },
        ],
      },
      { label: "工单管理", items: [{ label: "备货工单", key: "备货工单" }] },
      { label: "其他", items: [{ label: "材料工单", key: "材料工单" }] },
    ],
  },
  {
    key: "ai",
    label: "AI",
    icon: Sparkles,
    groups: [
      {
        label: "AI 生成",
        items: [
          { label: "图片设计", key: "图片设计" },
          { label: "图片规则", key: "图片规则" },
        ],
      },
      {
        label: "规则资产",
        items: [
          { label: "文案设计", key: "文案设计" },
          { label: "文案规则", key: "文案规则" },
        ],
      },
      // 智能上架已移至「商品」模块(闭环组装车间);AI 中心专注规则设计与绑定
      {
        label: "流程任务",
        items: [{ label: "任务列表", key: "任务列表" }],
      },
    ],
  },
  {
    key: "assets",
    label: "素材",
    icon: ImageIcon,
    groups: [
      {
        label: "素材类型",
        items: [
          { label: "图片素材", key: "图片素材" },
          { label: "其他素材", key: "其他素材" },
        ],
      },
      {
        label: "素材任务",
        items: [
          { label: "文案素材", key: "文案素材" },
          { label: "上传任务", key: "上传任务" },
        ],
      },
      { label: "其他", items: [{ label: "视频素材", key: "视频素材" }] },
    ],
  },
  {
    key: "operation",
    label: "运营",
    icon: Database,
    groups: [
      {
        label: "选品采集",
        items: [
          { label: "商品采集", key: "商品采集" },
          { label: "分析规则", key: "分析规则" },
        ],
      },
    ],
  },
  {
    key: "settings",
    label: "设置",
    icon: Settings,
    groups: [
      {
        label: "业务配置",
        items: [
          { label: "店铺管理", key: "店铺管理" },
          { label: "订阅服务", key: "订阅服务" },
        ],
      },
      {
        label: "权限账号",
        items: [
          { label: "角色配置", key: "角色配置" },
          { label: "信息发送", key: "信息发送" },
        ],
      },
      {
        label: "系统记录",
        items: [
          { label: "员工管理", key: "员工管理" },
          { label: "日志记录", key: "日志记录" },
        ],
      },
    ],
  },
]

export function getModule(key: string): NavModule {
  return NAV_MODULES.find((m) => m.key === key) ?? NAV_MODULES[0]
}

export function getDefaultItem(mod: NavModule): string {
  return mod.groups[0].items[0].key
}
