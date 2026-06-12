"use client"

/**
 * 商品档案编辑器 — 本地商品资源库
 * 复用商品编辑器框架:顶栏 + 左侧快捷切换 + 分区卡片
 *
 * 设计原则:
 * - 档案存"事实"(成本/尺寸/重量/卖点/规格),不存"结果"(售价/正式素材)
 * - SKU 由变体维度笛卡尔组合生成(同在线商品编辑器方案),支持批量填充
 * - 售价由智能上架引用定价规则 + 店铺费率自动计算,档案只提供成本与体积重量
 * - 类目/品牌/属性/合规走平台 API 约束(lib/platform-api.ts [MOCK]):选类目 → 动态出属性表单
 * - AI 素材不在档案中:主图/标题/描述由智能上架流水线实时生成(读取 AI 中心规则 + 档案原料)
 * - 图片/文案规则的绑定关系维护在 AI 中心(规则 → 档案),此处只读反查展示
 * - "就绪"状态由 getArchiveReadiness 自动判定,非人工标记
 */

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  ArrowLeft,
  BadgeCheck,
  Bot,
  Check,
  ChevronDown,
  CircleAlert,
  FileBox,
  ImageIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Ruler,
  Save,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { SectionCard, FieldBlock } from "@/components/seller-os/editors/product-editor"
import {
  ARCHIVE_STATUSES,
  OWNERS,
  getArchiveReadiness,
  type ArchiveSku,
  type ArchiveStatus,
  type ArchiveVariantDim,
  type PlatformMapping,
  type ProductArchive,
} from "@/lib/mock-data"
import {
  PLATFORM_OPTIONS,
  SHOP_TYPE_LABEL,
  getBoundAiRules,
  getCategorySchema,
  getPlatformCategories,
  type ShopType,
} from "@/lib/platform-api"

interface ArchiveEditorPageProps {
  archive: ProductArchive | null // null = 新建
  archives?: ProductArchive[]
  onBack: () => void
  onSave: (a: ProductArchive) => void
}

const STATUS_TONE: Record<ArchiveStatus, string> = {
  草稿: "bg-muted text-muted-foreground",
  完善中: "bg-chart-4/15 text-chart-4",
  就绪: "bg-success/15 text-success",
  已上架: "bg-primary/15 text-primary",
  归档: "bg-secondary text-secondary-foreground",
}

/* ============ 主组件:左侧快捷切换 + 右侧表单 ============ */

export function ArchiveEditorPage({ archive, archives = [], onBack, onSave }: ArchiveEditorPageProps) {
  const [current, setCurrent] = useState<ProductArchive | null>(archive)
  const [listOpen, setListOpen] = useState(true)
  const showRail = archives.length > 0

  return (
    <div className="flex items-start gap-4">
      {showRail &&
        (listOpen ? (
          <aside className="sticky top-4 flex w-72 shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
              <span className="text-sm font-semibold text-foreground">快捷切换</span>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 text-muted-foreground"
                onClick={() => setListOpen(false)}
                aria-label="收起档案列表"
              >
                <PanelLeftClose className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <ul className="flex max-h-[calc(100vh-12rem)] flex-col overflow-y-auto">
              {archives.map((a) => {
                const active = current?.id === a.id
                return (
                  <li key={a.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      onClick={() => setCurrent(a)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "flex w-full items-start gap-2.5 px-3 py-3 text-left transition-colors",
                        active
                          ? "border-l-2 border-l-primary bg-accent"
                          : "border-l-2 border-l-transparent hover:bg-muted/60",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-12 shrink-0 items-center justify-center rounded-md border",
                          active ? "border-primary/40 bg-primary/10" : "border-border bg-muted",
                        )}
                      >
                        <FileBox
                          className={cn("size-5", active ? "text-primary" : "text-muted-foreground/50")}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="line-clamp-2 text-xs leading-snug text-foreground">{a.spuName}</span>
                        <span className="flex items-center gap-1.5">
                          <span className="truncate text-[11px] text-muted-foreground">{a.id}</span>
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-px text-[10px]",
                              STATUS_TONE[a.status],
                            )}
                          >
                            {a.status}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-border px-3 py-2 text-xs text-muted-foreground">
              <span>共 {archives.length} 条</span>
              <span>1 / 1 页</span>
            </div>
          </aside>
        ) : (
          <Button
            variant="outline"
            size="icon"
            className="sticky top-4 shrink-0 bg-card"
            onClick={() => setListOpen(true)}
            aria-label="展开档案列表"
          >
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          </Button>
        ))}

      <div className="min-w-0 flex-1">
        <ArchiveEditorForm key={current?.id ?? "new"} archive={current} onBack={onBack} onSave={onSave} />
      </div>
    </div>
  )
}

/* ============ 编辑表单 ============ */

function ArchiveEditorForm({ archive, onBack, onSave }: Omit<ArchiveEditorPageProps, "archives">) {
  const a = archive
  const [spuName, setSpuName] = useState(a?.spuName ?? "")
  const [owner, setOwner] = useState(a?.owner ?? "")
  const [status, setStatus] = useState<ArchiveStatus>(a?.status ?? "草稿")
  const [refImages, setRefImages] = useState(a?.refImages ?? 0)
  const [sellingPoints, setSellingPoints] = useState<string[]>(a?.sellingPoints ?? [])
  const [pointInput, setPointInput] = useState("")
  const [specs, setSpecs] = useState<{ name: string; value: string }[]>(a?.specs ?? [])
  const [variantDims, setVariantDims] = useState<ArchiveVariantDim[]>(a?.variantDims ?? [])
  const [dimOptionInputs, setDimOptionInputs] = useState<string[]>(a?.variantDims?.map(() => "") ?? [])
  const [skus, setSkus] = useState<ArchiveSku[]>(a?.skus ?? [])
  const [mappings, setMappings] = useState<PlatformMapping[]>(a?.mappings ?? [])
  const [adSpend, setAdSpend] = useState(a?.sales?.adSpend ?? "")

  // SKU 批量填充
  const [bulkCost, setBulkCost] = useState("")
  const [bulkWeight, setBulkWeight] = useState("")
  const [bulkL, setBulkL] = useState("")
  const [bulkW, setBulkW] = useState("")
  const [bulkH, setBulkH] = useState("")

  // 映射弹窗编辑器:选平台/站点/类目 → 动态出参数 → 保存(同添加商品逻辑)
  // isNewMapping=true 时取消会丢弃该条草稿映射
  const [editingMapping, setEditingMapping] = useState<number | null>(null)
  const [isNewMapping, setIsNewMapping] = useState(false)
  const [showOptionalAttrs, setShowOptionalAttrs] = useState(false)

  // AI 规则绑定(只读反查,绑定操作在 AI 中心)
  const boundRules = useMemo(() => getBoundAiRules(a?.id ?? ""), [a])

  // 就绪度实时计算(基于当前草稿数据)
  const draft: ProductArchive = useMemo(
    () => ({
      id: a?.id ?? "SPU-新建",
      spuName,
      status,
      source: a?.source ?? "手动创建",
      owner,
      refImages,
      sellingPoints,
      specs,
      variantDims,
      skus,
      mappings,
      sales: a?.sales ? { ...a.sales, adSpend } : null,
      publishedStores: a?.publishedStores ?? [],
      createdAt: a?.createdAt ?? "2026-06-12",
    }),
    [a, spuName, status, owner, refImages, sellingPoints, specs, variantDims, skus, mappings, adSpend],
  )
  const readiness = useMemo(() => getArchiveReadiness(draft), [draft])
  const passedCount = readiness.filter((r) => r.passed).length
  const allPassed = passedCount === readiness.length

  /** 添加映射 = 创建空白草稿并打开弹窗,全部选择在弹窗内完成 */
  const addMapping = () => {
    setMappings((p) => [
      ...p,
      {
        platform: "",
        market: "",
        shopType: "local",
        categoryId: "",
        categoryPath: "",
        brand: "",
        attributes: {},
        complianceUploaded: false,
        sizeChartUploaded: false,
      },
    ])
    setShowOptionalAttrs(false)
    setIsNewMapping(true)
    setEditingMapping(mappings.length)
  }

  /** 关闭弹窗:新建且未选类目的草稿直接丢弃 */
  const closeMappingDialog = (discard: boolean) => {
    if (editingMapping !== null && (discard || !mappings[editingMapping]?.categoryId)) {
      if (isNewMapping) setMappings((p) => p.filter((_, j) => j !== editingMapping))
    }
    setEditingMapping(null)
    setIsNewMapping(false)
  }

  /** 笛卡尔组合生成 SKU 行,按规格名保留已填的成本/重量/尺寸 */
  const generateSkus = () => {
    const dims = variantDims.filter((d) => d.name.trim() && d.options.length > 0)
    if (dims.length === 0) return
    let combos: string[][] = [[]]
    for (const d of dims) {
      combos = combos.flatMap((c) => d.options.map((o) => [...c, o]))
    }
    const prefix = (a?.id ?? "SKU").replace("SPU-", "SKU-")
    setSkus((prev) =>
      combos.map((combo) => {
        const variantName = combo.join(" / ")
        const existing = prev.find((s) => s.variantName === variantName)
        return (
          existing ?? {
            skuCode: `${prefix}-${combo.join("-").replace(/\s+/g, "")}`,
            variantName,
            costPrice: "",
            weight: "",
            length: "",
            width: "",
            height: "",
          }
        )
      }),
    )
  }

  /** 批量填充:空值不覆盖 */
  const applyBulk = () => {
    setSkus((p) =>
      p.map((s) => ({
        ...s,
        costPrice: bulkCost || s.costPrice,
        weight: bulkWeight || s.weight,
        length: bulkL || s.length,
        width: bulkW || s.width,
        height: bulkH || s.height,
      })),
    )
  }

  const profit = useMemo(() => {
    if (!draft.sales) return null
    const rev = Number(draft.sales.totalRevenue.replace(/,/g, "")) || 0
    const ad = Number(adSpend.replace(/,/g, "")) || 0
    // 成本估算:按销量 × 平均 SKU 成本(真实实现应按订单行 SKU 精确归集)
    const avgCost =
      skus.length > 0 ? skus.reduce((s, k) => s + (Number(k.costPrice) || 0), 0) / skus.length : 0
    const cogs = avgCost * draft.sales.totalUnits
    const gross = rev - cogs - ad
    const roi = ad > 0 ? (gross / ad).toFixed(2) : "--"
    return { rev, ad, cogs: cogs.toFixed(2), gross: gross.toFixed(2), roi }
  }, [draft.sales, adSpend, skus])

  const handleSave = () => {
    onSave(draft)
    onBack()
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 顶栏 */}
      <div className="sticky top-0 z-10 flex items-center gap-3 rounded-xl border border-border bg-background/95 px-4 py-3 backdrop-blur">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="返回档案列表">
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Button>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold text-foreground">
            {a ? `编辑档案:${a.spuName}` : "新建商品档案"}
          </span>
          <span className="text-xs text-muted-foreground">{a ? a.id : "本地商品资源,供智能上架取用"}</span>
        </div>
        <Badge variant="outline" className={cn("border-transparent", STATUS_TONE[status])}>
          {status}
        </Badge>
        <div className="ml-auto flex items-center gap-2">
          {/* 送入智能上架 = 加入智能上架待处理队列;生成/算价/提交全部在智能上架模块执行,不在档案内发生 */}
          <Button variant="outline" className="gap-1.5 bg-card" disabled={!allPassed}>
            <Bot className="size-4" aria-hidden="true" />
            送入智能上架
          </Button>
          <Button className="gap-1.5" onClick={handleSave}>
            <Save className="size-4" aria-hidden="true" />
            保存档案
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {/* 基本信息 */}
          <SectionCard title="基本信息">
            <FieldBlock required label="SPU 名称" hint="内部命名,正式商品标题由 AI 按市场语言生成">
              <Input value={spuName} onChange={(e) => setSpuName(e.target.value)} placeholder="如:RGB 霓虹灯带 5050" className="bg-card" />
            </FieldBlock>
            <div className="grid gap-4 md:grid-cols-3">
              <FieldBlock label="状态" hint="“就绪”由系统校验自动判定">
                <Select value={status} onValueChange={(v) => setStatus(v as ArchiveStatus)}>
                  <SelectTrigger className="bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ARCHIVE_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} disabled={s === "就绪" && !allPassed}>
                        {s}
                        {s === "就绪" && !allPassed ? "(校验未通过)" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FieldBlock>
              <FieldBlock label="负责人">
                <Select value={owner} onValueChange={(v) => setOwner(v ?? "")}>
                  <SelectTrigger className="bg-card">
                    <SelectValue placeholder="请选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {OWNERS.map((o) => (
                      <SelectItem key={o} value={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FieldBlock>
              <FieldBlock label="来源">
                <Input value={a?.source ?? "手动创建"} disabled className="bg-muted/50" />
              </FieldBlock>
            </div>
            <FieldBlock
              label="参考图"
              hint="供应商图 / 竞品图 / 样品实拍,作为 AI 生成主图与详情图的原料,非正式素材"
            >
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setRefImages((n) => Math.min(n + 1, 9))}
                  className="flex size-20 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-primary/50 bg-accent/30 text-xs text-muted-foreground transition-colors hover:border-primary hover:bg-accent/60"
                >
                  <Upload className="size-4 text-primary" aria-hidden="true" />
                  上传
                </button>
                {Array.from({ length: refImages }).map((_, i) => (
                  <div
                    key={i}
                    className="relative flex size-20 items-center justify-center rounded-lg border border-primary/40 bg-accent"
                  >
                    <ImageIcon className="size-6 text-primary" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => setRefImages((n) => Math.max(n - 1, 0))}
                      aria-label="删除参考图"
                      className="absolute -right-1.5 -top-1.5 rounded-full bg-foreground p-0.5 text-background"
                    >
                      <Trash2 className="size-2.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </FieldBlock>
          </SectionCard>

          {/* 卖点与规格(AI 生成的原料) */}
          <SectionCard title="卖点与规格参数" badge="AI 生成原料">
            <FieldBlock label="核心卖点" hint="AI 生成标题与详情描述的依据,回车添加">
              <div className="flex flex-col gap-2">
                <Input
                  value={pointInput}
                  onChange={(e) => setPointInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && pointInput.trim()) {
                      e.preventDefault()
                      setSellingPoints((p) => [...p, pointInput.trim()])
                      setPointInput("")
                    }
                  }}
                  placeholder="如:IP65 防水,支持音乐律动"
                  className="bg-card"
                />
                {sellingPoints.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {sellingPoints.map((p, i) => (
                      <Badge key={i} variant="outline" className="gap-1 border-border bg-muted/50 font-normal">
                        {p}
                        <button
                          type="button"
                          onClick={() => setSellingPoints((prev) => prev.filter((_, j) => j !== i))}
                          aria-label={`删除卖点 ${p}`}
                        >
                          <X className="size-3 text-muted-foreground" aria-hidden="true" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </FieldBlock>
            <FieldBlock label="规格参数" hint="产品客观参数,AI 生成规格图与详情的依据">
              <div className="flex flex-col gap-2">
                {specs.map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      value={s.name}
                      onChange={(e) =>
                        setSpecs((p) => p.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))
                      }
                      placeholder="参数名"
                      className="w-40 bg-card"
                      aria-label={`参数名 ${i + 1}`}
                    />
                    <Input
                      value={s.value}
                      onChange={(e) =>
                        setSpecs((p) => p.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))
                      }
                      placeholder="参数值"
                      className="flex-1 bg-card"
                      aria-label={`参数值 ${i + 1}`}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSpecs((p) => p.filter((_, j) => j !== i))}
                      aria-label="删除参数"
                    >
                      <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  className="w-fit gap-1.5 bg-card"
                  onClick={() => setSpecs((p) => [...p, { name: "", value: "" }])}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  添加参数
                </Button>
              </div>
            </FieldBlock>
          </SectionCard>

          {/* SKU 事实数据:变体维度 → 笛卡尔组合(同在线商品编辑器方案) */}
          <SectionCard title="SKU 列表" badge="算价依赖">
            <FieldBlock
              label="变体维度"
              hint="最多 3 个维度(如 长度 × 颜色),选项回车添加;组合自动笛卡尔展开为 SKU 行。无变体单品可直接手动添加一行"
            >
              <div className="flex flex-col gap-3">
                {variantDims.map((dim, di) => (
                  <div key={di} className="flex flex-col gap-2 rounded-lg border border-border bg-muted/30 p-3">
                    <div className="flex items-center gap-2">
                      <Input
                        value={dim.name}
                        onChange={(e) =>
                          setVariantDims((p) => p.map((x, j) => (j === di ? { ...x, name: e.target.value } : x)))
                        }
                        placeholder={`维度名,如 ${di === 0 ? "长度" : "颜色"}`}
                        className="w-40 bg-card"
                        aria-label={`变体维度 ${di + 1} 名称`}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setVariantDims((p) => p.filter((_, j) => j !== di))
                          setDimOptionInputs((p) => p.filter((_, j) => j !== di))
                        }}
                        aria-label="删除维度"
                      >
                        <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {dim.options.map((o, oi) => (
                        <Badge key={oi} variant="outline" className="gap-1 border-primary/30 bg-primary/10 font-normal text-primary">
                          {o}
                          <button
                            type="button"
                            onClick={() =>
                              setVariantDims((p) =>
                                p.map((x, j) => (j === di ? { ...x, options: x.options.filter((_, k) => k !== oi) } : x)),
                              )
                            }
                            aria-label={`删除选项 ${o}`}
                          >
                            <X className="size-3" aria-hidden="true" />
                          </button>
                        </Badge>
                      ))}
                      <Input
                        value={dimOptionInputs[di] ?? ""}
                        onChange={(e) =>
                          setDimOptionInputs((p) => p.map((x, j) => (j === di ? e.target.value : x)))
                        }
                        onKeyDown={(e) => {
                          const val = (dimOptionInputs[di] ?? "").trim()
                          if (e.key === "Enter" && val) {
                            e.preventDefault()
                            setVariantDims((p) =>
                              p.map((x, j) => (j === di && !x.options.includes(val) ? { ...x, options: [...x.options, val] } : x)),
                            )
                            setDimOptionInputs((p) => p.map((x, j) => (j === di ? "" : x)))
                          }
                        }}
                        placeholder="输入选项,回车添加"
                        className="h-7 w-40 bg-card text-xs"
                        aria-label={`维度 ${dim.name || di + 1} 新选项`}
                      />
                    </div>
                  </div>
                ))}
                <div className="flex flex-wrap items-center gap-2">
                  {variantDims.length < 3 && (
                    <Button
                      variant="outline"
                      className="w-fit gap-1.5 bg-card"
                      onClick={() => {
                        setVariantDims((p) => [...p, { name: "", options: [] }])
                        setDimOptionInputs((p) => [...p, ""])
                      }}
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      添加维度
                    </Button>
                  )}
                  {variantDims.some((d) => d.name.trim() && d.options.length > 0) && (
                    <Button className="w-fit gap-1.5" onClick={generateSkus}>
                      <Check className="size-4" aria-hidden="true" />
                      生成 SKU 组合(
                      {variantDims
                        .filter((d) => d.name.trim() && d.options.length > 0)
                        .reduce((acc, d) => acc * d.options.length, 1)}
                      个)
                    </Button>
                  )}
                </div>
              </div>
            </FieldBlock>
            <FieldBlock
              label="成本与体积重量"
              hint="档案不存售价。智能上架时:成本价 + 体积/重量运费(定价规则) + 平台费率(店铺配置) + 利润率/折扣率 → 自动算出各市场售价"
            >
              {skus.length > 1 && (
                <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/30 p-2.5">
                  <span className="text-xs text-muted-foreground">批量填充:</span>
                  <Input value={bulkCost} onChange={(e) => setBulkCost(e.target.value)} placeholder="成本价" className="h-8 w-24 bg-card" aria-label="批量成本价" />
                  <Input value={bulkWeight} onChange={(e) => setBulkWeight(e.target.value)} placeholder="重量 g" className="h-8 w-24 bg-card" aria-label="批量重量" />
                  <div className="flex items-center gap-1">
                    <Input value={bulkL} onChange={(e) => setBulkL(e.target.value)} placeholder="长" className="h-8 w-14 bg-card" aria-label="批量长" />
                    <Input value={bulkW} onChange={(e) => setBulkW(e.target.value)} placeholder="宽" className="h-8 w-14 bg-card" aria-label="批量宽" />
                    <Input value={bulkH} onChange={(e) => setBulkH(e.target.value)} placeholder="高" className="h-8 w-14 bg-card" aria-label="批量高" />
                  </div>
                  <Button variant="outline" className="h-8 bg-card" onClick={applyBulk}>
                    应用到全部
                  </Button>
                </div>
              )}
              <div className="overflow-x-auto rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>SKU 编码</TableHead>
                      <TableHead>规格名</TableHead>
                      <TableHead>成本价(CNY)</TableHead>
                      <TableHead>重量(g)</TableHead>
                      <TableHead>长×宽×高(cm)</TableHead>
                      <TableHead className="w-12" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {skus.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="py-6 text-center text-sm text-muted-foreground">
                          暂无 SKU,点击下方添加
                        </TableCell>
                      </TableRow>
                    )}
                    {skus.map((s, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          <Input
                            value={s.skuCode}
                            onChange={(e) => setSkus((p) => p.map((x, j) => (j === i ? { ...x, skuCode: e.target.value } : x)))}
                            className="h-8 w-32 bg-card"
                            aria-label={`SKU 编码 ${i + 1}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={s.variantName}
                            onChange={(e) => setSkus((p) => p.map((x, j) => (j === i ? { ...x, variantName: e.target.value } : x)))}
                            className="h-8 w-28 bg-card"
                            aria-label={`规格名 ${i + 1}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={s.costPrice}
                            onChange={(e) => setSkus((p) => p.map((x, j) => (j === i ? { ...x, costPrice: e.target.value } : x)))}
                            className="h-8 w-24 bg-card"
                            aria-label={`成本价 ${i + 1}`}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={s.weight}
                            onChange={(e) => setSkus((p) => p.map((x, j) => (j === i ? { ...x, weight: e.target.value } : x)))}
                            className="h-8 w-20 bg-card"
                            aria-label={`重量 ${i + 1}`}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            {(["length", "width", "height"] as const).map((dim) => (
                              <Input
                                key={dim}
                                value={s[dim]}
                                onChange={(e) => setSkus((p) => p.map((x, j) => (j === i ? { ...x, [dim]: e.target.value } : x)))}
                                className="h-8 w-14 bg-card"
                                aria-label={`${dim} ${i + 1}`}
                              />
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSkus((p) => p.filter((_, j) => j !== i))}
                            aria-label="删除 SKU"
                          >
                            <Trash2 className="size-4 text-muted-foreground" aria-hidden="true" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {variantDims.length === 0 && (
                <Button
                  variant="outline"
                  className="mt-3 w-fit gap-1.5 bg-card"
                  onClick={() =>
                    setSkus((p) => [
                      ...p,
                      { skuCode: "", variantName: "单品", costPrice: "", weight: "", length: "", width: "", height: "" },
                    ])
                  }
                >
                  <Plus className="size-4" aria-hidden="true" />
                  添加 SKU(无变体单品)
                </Button>
              )}
            </FieldBlock>
          </SectionCard>

          {/* 平台映射 */}
          <SectionCard title="平台映射" badge="API 映射">
            <FieldBlock
              label="类目 / 品牌 / 属性 / 合规"
              hint="按 平台 × 站点 × 店铺类型 维度配置,数据来自平台 API 合法值(当前为 [MOCK],见 lib/platform-api.ts)。映射完整 = 智能上架直接填入,零阻塞"
            >
              <div className="flex flex-col gap-3">
                {/* 摘要卡:完整表单在弹窗内填写(选什么,出现什么)。完成度由 schema 实时派生 */}
                {/* TODO(API-INTEGRATION): schema 来自 getCategorySchema [MOCK],真实接入按 (platform, market, categoryId) 调平台属性接口 */}
                {mappings.map((m, i) => {
                  const schema = getCategorySchema(m.platform, m.market, m.categoryId)
                  const requiredAttrs = schema.attributes.filter((attr) => attr.required)
                  const filledRequired = requiredAttrs.filter((attr) => m.attributes[attr.id]).length
                  const attrOk = filledRequired >= requiredAttrs.length
                  const compOk = schema.compliance.length === 0 || m.complianceUploaded
                  const sizeOk = !schema.sizeChartRequired || m.sizeChartUploaded
                  const brandOk = !!m.brand
                  const complete = attrOk && compOk && brandOk && sizeOk
                  return (
                    <div key={i} className="flex flex-col gap-2 rounded-lg border border-border bg-muted/30 p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                          {m.platform} · {m.market} · {SHOP_TYPE_LABEL[m.shopType]}
                        </Badge>
                        {complete ? (
                          <span className="flex items-center gap-1 text-xs text-success">
                            <BadgeCheck className="size-3.5" aria-hidden="true" />
                            映射完整
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-warning">
                            <CircleAlert className="size-3.5" aria-hidden="true" />
                            待完善
                          </span>
                        )}
                        <div className="ml-auto flex items-center gap-1">
                          <Button
                            variant="outline"
                            className="h-7 gap-1 bg-card text-xs"
                            onClick={() => {
                              setShowOptionalAttrs(false)
                              setIsNewMapping(false)
                              setEditingMapping(i)
                            }}
                          >
                            <Pencil className="size-3" aria-hidden="true" />
                            编辑映射
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => setMappings((p) => p.filter((_, j) => j !== i))}
                            aria-label="删除映射"
                          >
                            <Trash2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        类目:{m.categoryPath}
                        <span className="ml-2 text-muted-foreground/60">({m.categoryId})</span>
                      </p>
                      {/* 完成度摘要:合规/尺码图按平台 schema 决定是否出现 */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className={cn("flex items-center gap-1", brandOk ? "text-success" : "text-warning")}>
                          {brandOk ? <Check className="size-3" aria-hidden="true" /> : <CircleAlert className="size-3" aria-hidden="true" />}
                          品牌{brandOk ? `:${m.brand}` : "待选择"}
                        </span>
                        <span className={cn("flex items-center gap-1", attrOk ? "text-success" : "text-warning")}>
                          {attrOk ? <Check className="size-3" aria-hidden="true" /> : <CircleAlert className="size-3" aria-hidden="true" />}
                          必填属性 {filledRequired}/{requiredAttrs.length}
                        </span>
                        {schema.compliance.length > 0 && (
                          <span className={cn("flex items-center gap-1", compOk ? "text-success" : "text-warning")}>
                            {compOk ? <Check className="size-3" aria-hidden="true" /> : <CircleAlert className="size-3" aria-hidden="true" />}
                            {schema.compliance[0].name}
                            {compOk ? "已上传" : "待上传"}
                          </span>
                        )}
                        {schema.sizeChartRequired && (
                          <span className={cn("flex items-center gap-1", sizeOk ? "text-success" : "text-warning")}>
                            <Ruler className="size-3" aria-hidden="true" />
                            尺码图{sizeOk ? "已上传" : "待上传"}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}

                {/* 添加新映射:整个流程在弹窗内完成(选平台/站点/类目 → 动态出参数 → 保存) */}
                <Button variant="outline" className="w-fit gap-1.5 bg-card" onClick={addMapping}>
                  <Plus className="size-4" aria-hidden="true" />
                  添加平台映射
                </Button>
              </div>
            </FieldBlock>

            {/* 映射编辑弹窗:选什么,出现什么 — 类目 schema 驱动(必填/关键/选填分组,合规与尺码图由平台按类目决定) */}
            <Dialog open={editingMapping !== null} onOpenChange={(open) => !open && closeMappingDialog(false)}>
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl lg:max-w-5xl">
                {editingMapping !== null && mappings[editingMapping] && (() => {
                  const m = mappings[editingMapping]
                  const hasCategory = !!m.categoryId
                  const dlgPlatformOpt = PLATFORM_OPTIONS.find((p) => p.platform === m.platform)
                  const dlgCategoryOptions =
                    m.platform && m.market && m.shopType ? getPlatformCategories(m.platform, m.market, m.shopType) : []
                  const schema = getCategorySchema(m.platform, m.market, m.categoryId)
                  const requiredAttrs = schema.attributes.filter((attr) => attr.required)
                  const keyAttrs = schema.attributes.filter((attr) => !attr.required && attr.key)
                  const optionalAttrs = schema.attributes.filter((attr) => !attr.required && !attr.key)
                  const setMapping = (patch: Partial<PlatformMapping>) =>
                    setMappings((p) => p.map((x, j) => (j === editingMapping ? { ...x, ...patch } : x)))
                  const renderAttr = (attr: (typeof schema.attributes)[number]) => (
                    <div key={attr.id} className="flex flex-col gap-2">
                      <span className="text-sm text-muted-foreground">
                        {attr.required && <span className="text-destructive">* </span>}
                        {attr.name}
                        {attr.unit && <span className="text-muted-foreground/60"> ({attr.unit})</span>}
                      </span>
                      {attr.type === "select" ? (
                        <Select
                          value={m.attributes[attr.id] ?? ""}
                          onValueChange={(v) => setMapping({ attributes: { ...m.attributes, [attr.id]: v ?? "" } })}
                        >
                          <SelectTrigger className="h-10 w-full rounded-lg bg-card">
                            <SelectValue placeholder="请选择" />
                          </SelectTrigger>
                          <SelectContent>
                            {(attr.values ?? []).map((v) => (
                              <SelectItem key={v} value={v}>
                                {v}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          value={m.attributes[attr.id] ?? ""}
                          onChange={(e) => setMapping({ attributes: { ...m.attributes, [attr.id]: e.target.value } })}
                          className="h-10 rounded-lg bg-card"
                          aria-label={attr.name}
                        />
                      )}
                    </div>
                  )
                  return (
                    <>
                      <DialogHeader>
                        <DialogTitle className="flex flex-wrap items-center gap-2 text-base">
                          {isNewMapping ? "添加平台映射" : "编辑平台映射"}
                          {hasCategory && (
                            <Badge variant="outline" className="border-primary/30 bg-primary/10 font-normal text-primary">
                              {m.platform} · {m.market} · {SHOP_TYPE_LABEL[m.shopType]}
                            </Badge>
                          )}
                        </DialogTitle>
                        <DialogDescription>
                          字段来自平台 API 合法值(当前为 [MOCK])。合规认证与尺码图由平台按类目决定,并非每个类目都需要
                        </DialogDescription>
                      </DialogHeader>

                      <div className="flex flex-col gap-7 py-2">
                        {/* 第一步:选平台/站点/店铺类型/类目。换类目会清空已填属性(不同类目 schema 不同) */}
                        <div className="flex flex-col gap-2.5">
                          <span className="text-base font-semibold text-foreground">
                            <span className="text-destructive">* </span>类目
                            <Badge variant="outline" className="ml-2 border-primary/30 bg-primary/10 font-normal text-primary">API 映射</Badge>
                          </span>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <Select
                              value={m.platform}
                              onValueChange={(v) =>
                                setMapping({ platform: v ?? "", market: "", categoryId: "", categoryPath: "", attributes: {}, complianceUploaded: false, sizeChartUploaded: false, brand: "" })
                              }
                            >
                              <SelectTrigger className="h-10 w-full rounded-lg bg-card">
                                <SelectValue placeholder="选择平台" />
                              </SelectTrigger>
                              <SelectContent>
                                {PLATFORM_OPTIONS.map((p) => (
                                  <SelectItem key={p.platform} value={p.platform}>
                                    {p.platform}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              value={m.market}
                              onValueChange={(v) =>
                                setMapping({ market: v ?? "", categoryId: "", categoryPath: "", attributes: {}, complianceUploaded: false, sizeChartUploaded: false, brand: "" })
                              }
                              disabled={!m.platform}
                            >
                              <SelectTrigger className="h-10 w-full rounded-lg bg-card">
                                <SelectValue placeholder="选择站点" />
                              </SelectTrigger>
                              <SelectContent>
                                {(dlgPlatformOpt?.markets ?? []).map((mk) => (
                                  <SelectItem key={mk} value={mk}>
                                    {mk}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Select
                              value={m.shopType}
                              onValueChange={(v) =>
                                setMapping({ shopType: (v as ShopType) ?? "local", categoryId: "", categoryPath: "", attributes: {}, complianceUploaded: false, sizeChartUploaded: false, brand: "" })
                              }
                              disabled={!m.market}
                            >
                              <SelectTrigger className="h-10 w-full rounded-lg bg-card">
                                <SelectValue placeholder="店铺类型" />
                              </SelectTrigger>
                              <SelectContent>
                                {(dlgPlatformOpt?.shopTypes ?? []).map((t) => (
                                  <SelectItem key={t} value={t}>
                                    {SHOP_TYPE_LABEL[t]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <Select
                            value={m.categoryId}
                            onValueChange={(v) => {
                              const cat = dlgCategoryOptions.find((c) => c.id === v)
                              if (cat)
                                setMapping({ categoryId: cat.id, categoryPath: cat.path, attributes: {}, complianceUploaded: false, sizeChartUploaded: false, brand: "" })
                            }}
                            disabled={dlgCategoryOptions.length === 0}
                          >
                            <SelectTrigger className="h-10 w-full rounded-lg bg-card">
                              <SelectValue placeholder={dlgCategoryOptions.length === 0 ? "先选平台 / 站点 / 店铺类型" : "选择平台类目(API 合法值)"} />
                            </SelectTrigger>
                            <SelectContent>
                              {dlgCategoryOptions.map((c) => (
                                <SelectItem key={c.id} value={c.id}>
                                  {c.path}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* 第二步:选完类目,schema 驱动出现品牌/属性/合规/尺码图 */}
                        {hasCategory && (
                          <>
                        {/* 品牌 */}
                        <div className="flex flex-col gap-2.5">
                          <span className="text-base font-semibold text-foreground">
                            {schema.brandRequired && <span className="text-destructive">* </span>}品牌
                            <Badge variant="outline" className="ml-2 border-primary/30 bg-primary/10 font-normal text-primary">API 映射</Badge>
                          </span>
                          <Select value={m.brand} onValueChange={(v) => setMapping({ brand: v ?? "" })}>
                            <SelectTrigger className="h-10 w-full rounded-lg bg-card">
                              <SelectValue placeholder="请选择品牌" />
                            </SelectTrigger>
                            <SelectContent>
                              {schema.brands.map((b) => (
                                <SelectItem key={b} value={b}>
                                  {b}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* 属性:必填 / 关键 / 选填 分组 */}
                        <div className="flex flex-col gap-2.5">
                          <span className="text-base font-semibold text-foreground">
                            <span className="text-destructive">* </span>属性
                            <Badge variant="outline" className="ml-2 border-primary/30 bg-primary/10 font-normal text-primary">API 映射</Badge>
                          </span>
                          <div className="flex flex-col gap-6 rounded-xl bg-muted/60 p-5">
                            {requiredAttrs.length > 0 && (
                              <div className="flex flex-col gap-4">
                                <span className="text-sm font-semibold text-foreground">必填</span>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{requiredAttrs.map(renderAttr)}</div>
                              </div>
                            )}
                            {keyAttrs.length > 0 && (
                              <div className="flex flex-col gap-4">
                                <span className="text-sm font-semibold text-foreground">关键属性</span>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{keyAttrs.map(renderAttr)}</div>
                              </div>
                            )}
                            {optionalAttrs.length > 0 && (
                              <>
                                {showOptionalAttrs && (
                                  <div className="flex flex-col gap-4">
                                    <span className="text-sm font-semibold text-foreground">选填属性</span>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{optionalAttrs.map(renderAttr)}</div>
                                  </div>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setShowOptionalAttrs((s) => !s)}
                                  className="mx-auto flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                                >
                                  {showOptionalAttrs ? "收起选填属性" : "显示选填属性"}
                                  <ChevronDown className={cn("size-4 transition-transform", showOptionalAttrs && "rotate-180")} aria-hidden="true" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* 合规认证:仅当平台类目要求时出现 */}
                        {schema.compliance.length > 0 && (
                          <div className="flex flex-col gap-2.5">
                            <span className="text-base font-semibold text-foreground">
                              <span className="text-destructive">* </span>合规认证
                              <Badge variant="outline" className="ml-2 border-primary/30 bg-primary/10 font-normal text-primary">平台关联</Badge>
                            </span>
                            {schema.compliance.map((c) => (
                              <div
                                key={c.name}
                                className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-border bg-card/60 px-4 py-3.5"
                              >
                                <span className={cn("flex items-center gap-1.5 text-sm", m.complianceUploaded ? "text-success" : "text-warning")}>
                                  {m.complianceUploaded ? <Check className="size-4" aria-hidden="true" /> : <CircleAlert className="size-4" aria-hidden="true" />}
                                  {c.name}
                                </span>
                                <span className="text-sm text-muted-foreground">{c.desc}</span>
                                <Button
                                  variant="outline"
                                  className="ml-auto h-9 gap-1.5 bg-card"
                                  onClick={() => setMapping({ complianceUploaded: !m.complianceUploaded })}
                                >
                                  <Upload className="size-3.5" aria-hidden="true" />
                                  {m.complianceUploaded ? "已上传,点击移除" : "上传证书"}
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* 尺码图:仅当平台类目要求时出现(服饰/鞋类等) */}
                        {schema.sizeChartRequired && (
                          <div className="flex flex-col gap-2.5">
                            <span className="text-base font-semibold text-foreground">
                              <span className="text-destructive">* </span>尺码图
                              <Badge variant="outline" className="ml-2 border-primary/30 bg-primary/10 font-normal text-primary">平台关联</Badge>
                            </span>
                            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-border bg-card/60 px-4 py-3.5">
                              <span className={cn("flex items-center gap-1.5 text-sm", m.sizeChartUploaded ? "text-success" : "text-warning")}>
                                <Ruler className="size-4" aria-hidden="true" />
                                {m.sizeChartUploaded ? "尺码图已上传" : "该类目平台强制尺码图,待上传"}
                              </span>
                              <Button
                                variant="outline"
                                className="ml-auto h-9 gap-1.5 bg-card"
                                onClick={() => setMapping({ sizeChartUploaded: !m.sizeChartUploaded })}
                              >
                                <Upload className="size-3.5" aria-hidden="true" />
                                {m.sizeChartUploaded ? "已上传,点击移除" : "上传尺码图"}
                              </Button>
                            </div>
                          </div>
                        )}
                          </>
                        )}
                      </div>

                      <DialogFooter>
                        <Button variant="outline" className="bg-card" onClick={() => closeMappingDialog(true)}>
                          取消
                        </Button>
                        <Button onClick={() => closeMappingDialog(false)} disabled={!hasCategory}>
                          保存
                        </Button>
                      </DialogFooter>
                    </>
                  )
                })()}
              </DialogContent>
            </Dialog>
          </SectionCard>

          {/* AI 规则绑定:绑定操作在 AI 中心(规则 → 档案),此处只读反查 */}
          {/* 素材(主图/标题/描述)不在档案中生成或存储:智能上架流水线执行时按绑定规则实时生成 */}
          <SectionCard title="AI 规则绑定" badge="AI 中心维护 · 只读">
            <FieldBlock
              label="图片规则 / 文案规则"
              hint="绑定关系在 AI 中心配置(规则上绑定档案)。智能上架时读取绑定规则 → 润色 → 实时生成图片与标题/描述,档案不存生成产物"
            >
              <div className="flex flex-col gap-2">
                {boundRules.length === 0 ? (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-warning/50 bg-warning/5 px-3 py-2.5">
                    <CircleAlert className="size-4 text-warning" aria-hidden="true" />
                    <span className="text-xs text-foreground">尚未被任何规则绑定,送入智能上架会在生成步骤阻塞</span>
                    <Button variant="outline" className="ml-auto h-7 gap-1 bg-card text-xs">
                      <Bot className="size-3" aria-hidden="true" />
                      前往 AI 中心配置
                    </Button>
                  </div>
                ) : (
                  boundRules.map((r) => (
                    <div
                      key={`${r.type}-${r.name}`}
                      className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2.5"
                    >
                      <Badge variant="outline" className="border-primary/30 bg-primary/10 font-normal text-primary">
                        {r.type}
                      </Badge>
                      <span className="text-sm text-foreground">{r.name}</span>
                      <BadgeCheck className="size-4 text-success" aria-hidden="true" />
                      <Button variant="ghost" className="ml-auto h-7 text-xs text-muted-foreground">
                        在 AI 中心查看
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </FieldBlock>
          </SectionCard>

          {/* 销售表现 */}
          {draft.sales && (
            <SectionCard title="销售表现" badge="订单聚合 · 只读">
              {/* TODO(API-INTEGRATION): 销量/销售额由订单管理数据按 档案↔在线商品 关联自动聚合,当前为 [MOCK];广告花费在广告接口接通前手动录入 */}
              <FieldBlock
                label="全网汇总"
                hint="销量与销售额由订单数据自动聚合(档案 → 在线商品 → 订单行),不可手动修改;广告花费暂为手动录入"
              >
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                    <SaleStat label="累计销量" value={`${draft.sales.totalUnits}`} suffix="件" />
                    <SaleStat label="销售额(CNY)" value={draft.sales.totalRevenue} />
                    <div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-3">
                      <span className="text-xs text-muted-foreground">广告花费(手动)</span>
                      <Input
                        value={adSpend}
                        onChange={(e) => setAdSpend(e.target.value)}
                        className="h-7 bg-card text-sm"
                        aria-label="广告花费"
                      />
                    </div>
                    <SaleStat label="预估毛利(CNY)" value={profit?.gross ?? "--"} tone={Number(profit?.gross) >= 0 ? "good" : "bad"} />
                    <SaleStat label="广告 ROI" value={profit?.roi ?? "--"} tone="accent" />
                  </div>
                  <div className="overflow-hidden rounded-lg border border-border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead>店铺</TableHead>
                          <TableHead className="text-right">销量</TableHead>
                          <TableHead className="text-right">销售额(CNY)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {draft.sales.byStore.map((s) => (
                          <TableRow key={s.store}>
                            <TableCell className="text-foreground">{s.store}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{s.units}</TableCell>
                            <TableCell className="text-right text-muted-foreground">{s.revenue}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </FieldBlock>
            </SectionCard>
          )}
        </div>

        {/* 右侧:上架就绪度 */}
        <aside className="w-full shrink-0 xl:sticky xl:top-20 xl:w-72">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground">上架就绪度</span>
              <span className={cn("text-sm font-semibold", allPassed ? "text-success" : "text-warning")}>
                {passedCount}/{readiness.length}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full transition-all", allPassed ? "bg-success" : "bg-warning")}
                style={{ width: `${(passedCount / readiness.length) * 100}%` }}
              />
            </div>
            <ul className="flex flex-col gap-2.5">
              {readiness.map((r) => (
                <li key={r.key} className="flex items-start gap-2 text-xs leading-snug">
                  {r.passed ? (
                    <Check className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <CircleAlert className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden="true" />
                  )}
                  <span className={r.passed ? "text-muted-foreground" : "text-foreground"}>{r.label}</span>
                </li>
              ))}
            </ul>
            <p className="border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              {allPassed
                ? "全部校验通过,档案可被智能上架取用。"
                : "全部通过后档案自动标记为“就绪”,智能上架仅处理就绪档案,避免中途阻塞。"}
            </p>
            {draft.publishedStores.length > 0 && (
              <div className="border-t border-border pt-3">
                <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <TrendingUp className="size-3.5 text-primary" aria-hidden="true" />
                  已发布店铺
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {draft.publishedStores.map((s) => (
                    <Badge key={s} variant="outline" className="border-border bg-muted/50 text-[11px] font-normal text-muted-foreground">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

function SaleStat({
  label,
  value,
  suffix,
  tone,
}: {
  label: string
  value: string
  suffix?: string
  tone?: "good" | "bad" | "accent"
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-border bg-muted/40 p-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-sm font-semibold",
          tone === "good" && "text-success",
          tone === "bad" && "text-destructive",
          tone === "accent" && "text-primary",
          !tone && "text-foreground",
        )}
      >
        {value}
        {suffix && <span className="ml-0.5 text-xs font-normal text-muted-foreground">{suffix}</span>}
      </span>
    </div>
  )
}
