"use client"

import { useEffect, useMemo, useState } from "react"
import {
  AlignLeft,
  ArrowLeft,
  Bold,
  ChevronDown,
  CircleHelp,
  Expand,
  FileText,
  GripVertical,
  ImageIcon,
  ImagePlus,
  Italic,
  Flag,
  Link2,
  List,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Redo2,
  Scissors,
  Send,
  Settings2,
  Trash2,
  Underline,
  Undo2,
  Upload,
  Video,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import type { Product } from "@/lib/mock-data"
import {
  CATEGORY_TREE,
  categoryPathLabel,
  flattenCategoryPaths,
  getCategorySchema,
  type CategoryAttribute,
  type CategoryNode,
  type CategorySchema,
} from "@/lib/category-schema"

/* ============ 类型 ============ */

interface VariantOptionDraft {
  name: string
  options: string[]
}

interface SkuRow {
  key: string
  combo: string[]
  stock: string
  price: string
  weight: string
  sellerSku: string
}

interface ProductEditorPageProps {
  product: Product | null // null = 新建
  products?: Product[] // 商品快捷切换列表(批量编辑场景)
  onBack: () => void
  onSave: (product: Product) => void
}

/* ============ 主组件:整页商品编辑器(左侧快捷切换 + 右侧表单) ============ */

export function ProductEditorPage({ product, products = [], onBack, onSave }: ProductEditorPageProps) {
  const [current, setCurrent] = useState<Product | null>(product)
  const [listOpen, setListOpen] = useState(true)
  const showRail = products.length > 0

  return (
    <div className="flex items-start gap-4">
      {/* 左侧:商品快捷切换列表 */}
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
                aria-label="收起商品列表"
              >
                <PanelLeftClose className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <ul className="flex max-h-[calc(100vh-12rem)] flex-col overflow-y-auto">
              {products.map((p) => {
                const active = current?.id === p.id
                return (
                  <li key={p.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      onClick={() => setCurrent(p)}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "flex w-full items-start gap-2.5 px-3 py-3 text-left transition-colors",
                        active ? "border-l-2 border-l-primary bg-accent" : "border-l-2 border-l-transparent hover:bg-muted/60",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-12 shrink-0 items-center justify-center rounded-md border",
                          active ? "border-primary/40 bg-primary/10" : "border-border bg-muted",
                        )}
                      >
                        <ImageIcon
                          className={cn("size-5", active ? "text-primary" : "text-muted-foreground/50")}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="line-clamp-2 text-xs leading-snug text-foreground">{p.title}</span>
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[11px] text-muted-foreground">ID:{p.id}</span>
                          <X className="size-3 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                          <Flag className="size-3 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="flex items-center justify-between border-t border-border px-3 py-2 text-xs text-muted-foreground">
              <span>共 {products.length} 条</span>
              <span>1 / 1 页</span>
            </div>
          </aside>
        ) : (
          <Button
            variant="outline"
            size="icon"
            className="sticky top-4 shrink-0 bg-card"
            onClick={() => setListOpen(true)}
            aria-label="展开商品列表"
          >
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          </Button>
        ))}

      {/* 右侧:编辑表单(key 驱动切换商品时整体重载) */}
      <div className="min-w-0 flex-1">
        <ProductEditorForm key={current?.id ?? "new"} product={current} onBack={onBack} onSave={onSave} />
      </div>
    </div>
  )
}

/* ============ 编辑表单 ============ */

function ProductEditorForm({ product, onBack, onSave }: Omit<ProductEditorPageProps, "products">) {
  // 基本信息
  const [images, setImages] = useState<number[]>(product ? [0, 1, 2] : [])
  const [title, setTitle] = useState(product?.title ?? "")
  const [categoryPath, setCategoryPath] = useState<CategoryNode[]>([])
  // 商品详情
  const [description, setDescription] = useState(product?.description ?? "")
  const [hasVideo, setHasVideo] = useState(false)
  // 类目映射(品牌/属性/认证/尺码)
  const [brand, setBrand] = useState("")
  const [attrValues, setAttrValues] = useState<Record<string, string>>({})
  const [showOptional, setShowOptional] = useState(false)
  // 销售信息
  const [variantsEnabled, setVariantsEnabled] = useState(false)
  const [variantDims, setVariantDims] = useState<VariantOptionDraft[]>([{ name: "", options: [] }])
  const [skuRows, setSkuRows] = useState<SkuRow[]>([])
  const [bulkStock, setBulkStock] = useState("")
  const [bulkPrice, setBulkPrice] = useState("")
  // 无变体时的单 SKU 行
  const [singleSku, setSingleSku] = useState({ stock: "", price: "", discount: "", sellerSku: "" })
  // 合规
  const [complianceFiles, setComplianceFiles] = useState<Record<string, number>>({})
  // 尺码表
  const [sizeChartValues, setSizeChartValues] = useState<Record<string, string>>({})
  // 物流信息
  const [pkgHeight, setPkgHeight] = useState("")
  const [pkgWidth, setPkgWidth] = useState("")
  const [pkgLength, setPkgLength] = useState("")
  const [shippingMode, setShippingMode] = useState<"default" | "custom">("default")
  const [codEnabled, setCodEnabled] = useState(true)
  // 校验
  const [submitted, setSubmitted] = useState(false)

  const leafCategory = categoryPath.length === 3 ? categoryPath[2] : null
  const schema: CategorySchema | null = leafCategory ? getCategorySchema(leafCategory.id) : null

  // 编辑已有商品时,预填一个示例类目,方便查看映射效果
  useEffect(() => {
    if (product?.category.includes("照明")) {
      const home = CATEGORY_TREE.find((n) => n.id === "home")
      const lighting = home?.children?.find((n) => n.id === "home-lighting")
      const strip = lighting?.children?.find((n) => n.id === "led-strip")
      if (home && lighting && strip) setCategoryPath([home, lighting, strip])
    }
  }, [product])

  // 生成 SKU 行(变体维度笛卡尔积)
  const skuCombos = useMemo(() => {
    const dims = variantDims.filter((d) => d.name.trim() && d.options.length > 0)
    if (!variantsEnabled || dims.length === 0) return []
    let combos: string[][] = [[]]
    for (const dim of dims) {
      combos = combos.flatMap((c) => dim.options.map((o) => [...c, o]))
    }
    return combos
  }, [variantDims, variantsEnabled])

  useEffect(() => {
    setSkuRows((prev) =>
      skuCombos.map((combo) => {
        const key = combo.join(" / ")
        const exist = prev.find((r) => r.key === key)
        return exist ?? { key, combo, stock: "", price: "", weight: "", sellerSku: "" }
      }),
    )
  }, [skuCombos])

  const titleError = submitted && !title.trim()
  const descError = submitted && !description.trim()
  const categoryError = submitted && !leafCategory

  const setAttr = (id: string, value: string) => setAttrValues((p) => ({ ...p, [id]: value }))

  const handleSubmit = (asDraft: boolean) => {
    setSubmitted(true)
    if (!asDraft && (!title.trim() || !description.trim() || !leafCategory)) return
    onSave({
      id: product?.id ?? `17${Date.now()}`,
      title: title.trim() || "(未命名商品)",
      store: product?.store ?? "Hank Mall - MY",
      status: asDraft ? "草稿" : "审核中",
      stock: variantsEnabled
        ? skuRows.reduce((s, r) => s + (Number(r.stock) || 0), 0)
        : Number(singleSku.stock) || 0,
      price: variantsEnabled
        ? skuRows.find((r) => r.price)?.price
          ? `MYR ${skuRows.find((r) => r.price)!.price}`
          : (product?.price ?? "")
        : singleSku.price
          ? `MYR ${singleSku.price}`
          : (product?.price ?? ""),
      updatedAt: "06/12/2026 " + new Date().toTimeString().slice(0, 5),
      category: categoryPath.length ? categoryPathLabel(categoryPath) : (product?.category ?? ""),
      sellingPoints: product?.sellingPoints ?? [],
      specs: product?.specs ?? [],
      variants: variantDims.filter((d) => d.name && d.options.length).map((d) => ({ name: d.name, values: d.options })),
      description,
    })
    onBack()
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 顶栏 */}
      <div className="sticky top-0 z-10 flex items-center gap-3 rounded-xl border border-border bg-background/95 px-4 py-3 backdrop-blur">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="返回商品列表">
          <ArrowLeft className="size-4" aria-hidden="true" />
        </Button>
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-base font-bold text-foreground">{product ? "编辑商品" : "新增商品"}</h2>
          {product && <span className="text-xs text-muted-foreground">ID:{product.id}</span>}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" className="gap-2 bg-card" onClick={() => handleSubmit(true)}>
            <FileText className="size-4" aria-hidden="true" />
            另存为草稿
          </Button>
          <Button className="gap-2" onClick={() => handleSubmit(false)}>
            <Send className="size-4" aria-hidden="true" />
            提交审核
          </Button>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-10">
        {/* ============ 基本信息 ============ */}
        <SectionCard title="基本信息">
          {/* 图片 + 视频(并排) */}
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="min-w-0 flex-[2]">
              <FieldBlock
                required
                label="图片"
                hint="尺寸:600 × 600 px,最大文件大小:5 MB(最多 9 个文件)。格式:JPG、JPEG、PNG"
              >
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setImages((p) => (p.length < 9 ? [...p, p.length] : p))}
                    className="flex size-32 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/50 bg-accent/30 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-accent/60"
                  >
                    <Upload className="size-5 text-primary" aria-hidden="true" />
                    上传主图
                  </button>
                  <div className="grid grid-cols-4 gap-3">
                    {Array.from({ length: 8 }).map((_, i) => {
                      const filled = i < images.length
                      return (
                        <div
                          key={i}
                          className={cn(
                            "relative flex size-[3.625rem] items-center justify-center rounded-lg border",
                            filled ? "border-primary/40 bg-accent" : "border-border bg-muted/50",
                          )}
                        >
                          <ImageIcon className={cn("size-5", filled ? "text-primary" : "text-muted-foreground/40")} aria-hidden="true" />
                          {filled && (
                            <button
                              type="button"
                              onClick={() => setImages((p) => p.slice(0, -1))}
                              aria-label="删除图片"
                              className="absolute -right-1.5 -top-1.5 rounded-full bg-foreground p-0.5 text-background"
                            >
                              <Trash2 className="size-2.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </FieldBlock>
            </div>

            <div className="min-w-0 flex-1">
              <FieldBlock label="视频" hint="宽高比 9:16 到 16:9,上限 100 MB。格式:MP4、MOV、MKV、AVI">
                {hasVideo ? (
                  <div className="relative flex h-32 w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-primary/40 bg-accent text-xs text-accent-foreground">
                    <Video className="size-7 text-primary" aria-hidden="true" />
                    已上传
                    <button
                      type="button"
                      onClick={() => setHasVideo(false)}
                      aria-label="删除视频"
                      className="absolute -right-1.5 -top-1.5 rounded-full bg-foreground p-0.5 text-background"
                    >
                      <Trash2 className="size-2.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setHasVideo(true)}
                    className="flex h-32 w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-border text-xs text-muted-foreground transition-colors hover:border-primary hover:bg-accent/40"
                  >
                    <Upload className="size-4" aria-hidden="true" />
                    视频
                  </button>
                )}
              </FieldBlock>
            </div>
          </div>

          {/* 商品名称 */}
          <FieldBlock required label="商品名称" error={titleError ? "输入商品名称" : undefined}>
            <div className="relative">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, 255))}
                placeholder="输入商品名称"
                aria-invalid={titleError}
                className={cn("pr-16", titleError && "border-destructive focus-visible:ring-destructive/30")}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                {title.length}/255
              </span>
            </div>
          </FieldBlock>

          {/* 类目(API 映射) */}
          <FieldBlock required label="类目" error={categoryError ? "请选择类目" : undefined} apiMapped>
            <CategoryCascader value={categoryPath} onChange={(path) => { setCategoryPath(path); setBrand(""); setAttrValues({}) }} invalid={categoryError} />
          </FieldBlock>

          {/* 品牌(选类目后出现,API 映射) */}
          {schema && (
            <FieldBlock required label="品牌" apiMapped>
              <Select value={brand} onValueChange={(v) => v && setBrand(v)}>
                <SelectTrigger className="w-full bg-card">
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
            </FieldBlock>
          )}

          {/* 属性(选类目后出现,API 映射) */}
          {schema && (schema.requiredAttributes.length > 0 || schema.keyAttributes.length > 0) && (
            <FieldBlock required label="属性" apiMapped>
              <div className="flex flex-col gap-4 rounded-lg bg-muted/60 p-4">
                {schema.requiredAttributes.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <span className="text-xs font-medium text-muted-foreground">必填</span>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {schema.requiredAttributes.map((attr) => (
                        <AttributeField key={attr.id} attr={attr} value={attrValues[attr.id] ?? ""} onChange={(v) => setAttr(attr.id, v)} required />
                      ))}
                    </div>
                  </div>
                )}
                {schema.keyAttributes.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                      关键属性
                      <CircleHelp className="size-3" aria-hidden="true" />
                    </span>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {schema.keyAttributes.map((attr) => (
                        <AttributeField key={attr.id} attr={attr} value={attrValues[attr.id] ?? ""} onChange={(v) => setAttr(attr.id, v)} />
                      ))}
                    </div>
                  </div>
                )}
                {schema.optionalAttributes.length > 0 && (
                  <>
                    {showOptional && (
                      <div className="flex flex-col gap-3">
                        <span className="text-xs font-medium text-muted-foreground">选填属性</span>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {schema.optionalAttributes.map((attr) => (
                            <AttributeField key={attr.id} attr={attr} value={attrValues[attr.id] ?? ""} onChange={(v) => setAttr(attr.id, v)} />
                          ))}
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowOptional((s) => !s)}
                      className="mx-auto flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                    >
                      {showOptional ? "收起选填属性" : "显示选填属性"}
                      <ChevronDown className={cn("size-3.5 transition-transform", showOptional && "rotate-180")} aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </FieldBlock>
          )}
        </SectionCard>

        {/* ============ 商品详情 ============ */}
        <SectionCard title="商品详情">
          <FieldBlock required label="描述" error={descError ? "输入描述" : undefined}>
            <div className={cn("overflow-hidden rounded-lg border", descError ? "border-destructive" : "border-input")}>
              {/* 富文本工具栏(界面示意) */}
              <div className="flex items-center gap-0.5 border-b border-border bg-muted/50 px-2 py-1.5">
                {[
                  { icon: Undo2, label: "撤销" },
                  { icon: Redo2, label: "重做" },
                  { icon: Scissors, label: "剪切" },
                  { icon: ImagePlus, label: "插入图片" },
                ].map(({ icon: Icon, label }) => (
                  <Button key={label} type="button" variant="ghost" size="icon" className="size-7" aria-label={label}>
                    <Icon className="size-3.5" aria-hidden="true" />
                  </Button>
                ))}
                <Separator orientation="vertical" className="mx-1 h-4" />
                {[
                  { icon: Bold, label: "加粗" },
                  { icon: Italic, label: "斜体" },
                  { icon: Underline, label: "下划线" },
                  { icon: List, label: "列表" },
                  { icon: AlignLeft, label: "对齐" },
                  { icon: Link2, label: "链接" },
                ].map(({ icon: Icon, label }) => (
                  <Button key={label} type="button" variant="ghost" size="icon" className="size-7" aria-label={label}>
                    <Icon className="size-3.5" aria-hidden="true" />
                  </Button>
                ))}
                <Button type="button" variant="ghost" size="icon" className="ml-auto size-7" aria-label="全屏编辑">
                  <Expand className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="输入商品描述,支持图文混排"
                rows={9}
                aria-invalid={descError}
                className="min-h-48 resize-y rounded-none border-0 shadow-none focus-visible:ring-0"
              />
            </div>
          </FieldBlock>

        </SectionCard>

        {/* ============ 销售信息(依赖类目) ============ */}
        <SectionCard title="销售信息">
          {!schema ? (
            <EmptyHint />
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-foreground">添加销售变体</span>
                  <Switch checked={variantsEnabled} onCheckedChange={setVariantsEnabled} aria-label="添加销售变体" />
                </div>
                <p className="text-xs text-muted-foreground">
                  最多可以添加 3 个包含不同尺寸、颜色、材质等信息的商品销售变体。推荐维度:{schema.suggestedVariants.join("、")}
                </p>
              </div>

              {!variantsEnabled && (
                /* 无变体:价格和库存(单 SKU 行) */
                <div className="flex flex-col gap-3">
                  <span className="text-sm font-medium text-foreground">价格和库存</span>
                  <BulkToolbar
                    bulkStock={bulkStock}
                    bulkPrice={bulkPrice}
                    onBulkStock={setBulkStock}
                    onBulkPrice={setBulkPrice}
                    onApply={() =>
                      setSingleSku((p) => ({
                        ...p,
                        stock: bulkStock || p.stock,
                        price: bulkPrice || p.price,
                      }))
                    }
                  />
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/50">
                          <TableHead><Required>库存</Required></TableHead>
                          <TableHead><Required>零售价</Required></TableHead>
                          <TableHead>折扣</TableHead>
                          <TableHead>商家 SKU</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell>
                            <Input
                              value={singleSku.stock}
                              onChange={(e) => setSingleSku((p) => ({ ...p, stock: e.target.value }))}
                              className="h-8 w-32 bg-card"
                              aria-label="库存"
                            />
                          </TableCell>
                          <TableCell>
                            <div className="relative">
                              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                                ฿
                              </span>
                              <Input
                                value={singleSku.price}
                                onChange={(e) => setSingleSku((p) => ({ ...p, price: e.target.value }))}
                                className="h-8 w-36 bg-card pl-7"
                                aria-label="零售价"
                              />
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="relative">
                              <Input
                                value={singleSku.discount}
                                onChange={(e) => setSingleSku((p) => ({ ...p, discount: e.target.value }))}
                                className="h-8 w-32 bg-card pr-7"
                                aria-label="折扣"
                              />
                              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                                %
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              value={singleSku.sellerSku}
                              onChange={(e) => setSingleSku((p) => ({ ...p, sellerSku: e.target.value }))}
                              className="h-8 w-40 bg-card"
                              aria-label="商家 SKU"
                            />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              {variantsEnabled && (
                <>
                  {variantDims.map((dim, di) => (
                    <div key={di} className="flex flex-col gap-3 rounded-lg bg-muted/60 p-4">
                      <div className="flex items-center gap-2">
                        <GripVertical className="size-4 text-muted-foreground" aria-hidden="true" />
                        <span className="text-sm font-medium text-foreground">商品变量</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="ml-auto size-7 text-muted-foreground hover:text-destructive"
                          aria-label="删除变体维度"
                          onClick={() => setVariantDims((p) => p.filter((_, i) => i !== di))}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                      <FieldBlock required label="销售变体名称" compact>
                        <Select
                          value={dim.name || null}
                          onValueChange={(v) => {
                            if (!v) return
                            setVariantDims((p) => p.map((d, i) => (i === di ? { ...d, name: v } : d)))
                          }}
                        >
                          <SelectTrigger className="w-full bg-card">
                            <SelectValue placeholder="请选择或输入销售属性" />
                          </SelectTrigger>
                          <SelectContent>
                            {["颜色", "尺码", "长度", "容量", "层数", "颜色模式", "套餐"].map((n) => (
                              <SelectItem key={n} value={n}>
                                {n}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FieldBlock>
                      <FieldBlock required label="选项" compact>
                        <OptionsInput
                          options={dim.options}
                          onChange={(options) => setVariantDims((p) => p.map((d, i) => (i === di ? { ...d, options } : d)))}
                        />
                      </FieldBlock>
                    </div>
                  ))}
                  {variantDims.length < 3 && (
                    <button
                      type="button"
                      onClick={() => setVariantDims((p) => [...p, { name: "", options: [] }])}
                      className="flex items-center gap-1 self-start text-sm font-medium text-primary hover:underline"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      添加销售变体
                    </button>
                  )}

                  {/* 销售变体列表 */}
                  <div className="flex flex-col gap-3">
                    <span className="text-sm font-medium text-foreground">销售变体列表</span>
                    <BulkToolbar
                      bulkStock={bulkStock}
                      bulkPrice={bulkPrice}
                      onBulkStock={setBulkStock}
                      onBulkPrice={setBulkPrice}
                      onApply={() =>
                        setSkuRows((p) =>
                          p.map((r) => ({
                            ...r,
                            stock: bulkStock || r.stock,
                            price: bulkPrice || r.price,
                          })),
                        )
                      }
                    />
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead>变体名称</TableHead>
                            <TableHead><Required>库存</Required></TableHead>
                            <TableHead><Required>零售价</Required></TableHead>
                            <TableHead><Required>包裹重量 (kg)</Required></TableHead>
                            <TableHead>商家 SKU</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {skuRows.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                                暂无有效的 SKU,请先完善变体名称与选项
                              </TableCell>
                            </TableRow>
                          ) : (
                            skuRows.map((row, ri) => (
                              <TableRow key={row.key}>
                                <TableCell className="whitespace-nowrap font-medium">{row.key}</TableCell>
                                {(["stock", "price", "weight", "sellerSku"] as const).map((f) => (
                                  <TableCell key={f}>
                                    <Input
                                      value={row[f]}
                                      onChange={(e) =>
                                        setSkuRows((p) => p.map((r, i) => (i === ri ? { ...r, [f]: e.target.value } : r)))
                                      }
                                      className="h-8 w-28 bg-card"
                                      aria-label={`${row.key} ${f}`}
                                    />
                                  </TableCell>
                                ))}
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </SectionCard>

        {/* ============ 尺码表(服饰类目,API 映射) ============ */}
        {schema?.sizeChart && (
          <SectionCard title="尺码表" badge="API 映射">
            <p className="text-xs text-muted-foreground">该类目要求提供尺码表,度量字段由官方类目规则返回。</p>
            <div className="overflow-x-auto rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>尺码</TableHead>
                    {schema.sizeChart.measurements.map((m) => (
                      <TableHead key={m}>{m}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schema.sizeChart.sizes.map((size) => (
                    <TableRow key={size}>
                      <TableCell className="font-medium">{size}</TableCell>
                      {schema.sizeChart!.measurements.map((m) => {
                        const k = `${size}-${m}`
                        return (
                          <TableCell key={k}>
                            <Input
                              value={sizeChartValues[k] ?? ""}
                              onChange={(e) => setSizeChartValues((p) => ({ ...p, [k]: e.target.value }))}
                              className="h-8 w-24 bg-card"
                              aria-label={`${size} ${m}`}
                            />
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </SectionCard>
        )}

        {/* ============ 商品合规(依赖类����,API 映射) ============ */}
        {schema && schema.compliance.length > 0 && (
          <SectionCard title="商品合规" badge="API 映射">
            {schema.compliance.map((c) => {
              const count = complianceFiles[c.id] ?? 0
              return (
                <FieldBlock key={c.id} label={c.title} hint={c.description}>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setComplianceFiles((p) => ({ ...p, [c.id]: Math.min(count + 1, c.maxFiles) }))}
                      className="flex size-24 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-border text-xs text-muted-foreground transition-colors hover:border-primary hover:bg-accent/40"
                    >
                      <Upload className="size-4" aria-hidden="true" />
                      添加文件
                      <span>({count}/{c.maxFiles})</span>
                    </button>
                    {count > 0 && (
                      <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setComplianceFiles((p) => ({ ...p, [c.id]: 0 }))}>
                        清空
                      </Button>
                    )}
                  </div>
                </FieldBlock>
              )
            })}
          </SectionCard>
        )}

        {/* ============ 物流信息(依赖类目) ============ */}
        <SectionCard title="物流信息">
          {!schema ? (
            <EmptyHint />
          ) : (
            <>
              <FieldBlock required label="包裹尺寸" compact>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { v: pkgHeight, set: setPkgHeight, label: "高度" },
                    { v: pkgWidth, set: setPkgWidth, label: "宽度" },
                    { v: pkgLength, set: setPkgLength, label: "长度" },
                  ].map(({ v, set, label }) => (
                    <div key={label} className="relative">
                      <Input value={v} onChange={(e) => set(e.target.value)} placeholder={label} aria-label={`包裹${label}`} className="pr-16 bg-card" />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">厘米 (cm)</span>
                    </div>
                  ))}
                </div>
              </FieldBlock>

              <FieldBlock required label="物流方式" compact>
                <div className="flex items-center gap-5" role="radiogroup" aria-label="物流方式">
                  {(
                    [
                      { key: "default", label: "默认" },
                      { key: "custom", label: "自定义" },
                    ] as const
                  ).map(({ key, label }) => (
                    <button key={key} type="button" role="radio" aria-checked={shippingMode === key} onClick={() => setShippingMode(key)} className="flex items-center gap-2 text-sm text-foreground">
                      <span
                        className={cn(
                          "flex size-4 items-center justify-center rounded-full border-2",
                          shippingMode === key ? "border-primary" : "border-muted-foreground/40",
                        )}
                      >
                        {shippingMode === key && <span className="size-2 rounded-full bg-primary" />}
                      </span>
                      {label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">预计运费 -- 由平台根据包裹尺寸与重量计算</p>
              </FieldBlock>

              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">货到付款</span>
                <Switch checked={codEnabled} onCheckedChange={setCodEnabled} aria-label="货到付款" />
              </div>
            </>
          )}
        </SectionCard>
      </div>
    </div>
  )
}

/* ============ 子组件 ============ */

export function SectionCard({ title, badge, children }: { title: string; badge?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-xl border border-border bg-card p-6">
      <div className="flex items-center gap-2">
        <h3 className="text-base font-bold text-foreground">{title}</h3>
        {badge && (
          <Badge variant="outline" className="border-primary/30 bg-accent text-xs text-accent-foreground">
            {badge}
          </Badge>
        )}
      </div>
      {children}
    </section>
  )
}

export function FieldBlock({
  label,
  required,
  hint,
  error,
  apiMapped,
  compact,
  children,
}: {
  label: string
  required?: boolean
  hint?: string
  error?: string
  apiMapped?: boolean
  compact?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col", compact ? "gap-1.5" : "gap-2")}>
      <div className="flex items-center gap-1.5">
        <Label className="gap-1 text-sm">
          {required && <span className="text-destructive">*</span>}
          {label}
          <CircleHelp className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </Label>
        {apiMapped && (
          <Badge variant="outline" className="border-primary/30 bg-accent px-1.5 py-0 text-[0.625rem] leading-4 text-accent-foreground">
            API 映射
          </Badge>
        )}
      </div>
      {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function Required({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-0.5">
      <span className="text-destructive">*</span>
      {children}
    </span>
  )
}

function EmptyHint() {
  return <p className="text-sm text-muted-foreground">请先选择类目</p>
}

/** 价格库存批量编辑工具栏(数量 + ฿零售价 + 应用,右侧:选项 / 展开) */
function BulkToolbar({
  bulkStock,
  bulkPrice,
  onBulkStock,
  onBulkPrice,
  onApply,
}: {
  bulkStock: string
  bulkPrice: string
  onBulkStock: (v: string) => void
  onBulkPrice: (v: string) => void
  onApply: () => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        value={bulkStock}
        onChange={(e) => onBulkStock(e.target.value)}
        placeholder="数量"
        className="w-32 bg-card"
        aria-label="批量库存"
      />
      <div className="relative">
        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
          ฿
        </span>
        <Input
          value={bulkPrice}
          onChange={(e) => onBulkPrice(e.target.value)}
          placeholder="零售价"
          className="w-36 bg-card pl-7"
          aria-label="批量零售价"
        />
      </div>
      <div className="flex items-center">
        <Button type="button" variant="outline" className="rounded-r-none bg-card" onClick={onApply}>
          应用
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="rounded-l-none border-l-0 bg-card"
          aria-label="更多批量操作"
        >
          <ChevronDown className="size-4" aria-hidden="true" />
        </Button>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <Button type="button" variant="ghost" className="gap-1.5 text-muted-foreground">
          <Settings2 className="size-4" aria-hidden="true" />
          选项
        </Button>
        <Button type="button" variant="ghost" size="icon" className="text-muted-foreground" aria-label="展开表格">
          <Maximize2 className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}

/** 单个类目属性字段(根据 API 返回的 inputType 渲染输入控件) */
function AttributeField({
  attr,
  value,
  onChange,
  required,
}: {
  attr: CategoryAttribute
  value: string
  onChange: (v: string) => void
  required?: boolean
}) {
  const labelText = attr.unit ? `${attr.name} (${attr.unit})` : attr.name
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="gap-1 text-xs font-normal text-muted-foreground">
        {required && <span className="text-destructive">*</span>}
        {labelText}
      </Label>
      {attr.inputType === "select" ? (
        <Select value={value || null} onValueChange={(v: string | null) => v && onChange(v)}>
          <SelectTrigger className="w-full bg-card">
            <SelectValue placeholder="请选择" />
          </SelectTrigger>
          <SelectContent>
            {(attr.options ?? []).map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={attr.inputType === "number" ? "number" : "text"}
          className="bg-card"
          aria-label={labelText}
        />
      )}
    </div>
  )
}

/** 类目三级级联选择(数据来自 CATEGORY_TREE,即官方类目树 API)
 *  样式参照平台官方:搜索框 + 面包屑 + 三列米勒列面板 */
function CategoryCascader({
  value,
  onChange,
  invalid,
}: {
  value: CategoryNode[]
  onChange: (path: CategoryNode[]) => void
  invalid?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [l1, setL1] = useState<CategoryNode | null>(value[0] ?? null)
  const [l2, setL2] = useState<CategoryNode | null>(value[1] ?? null)

  // 打开面板时,将列状态与已选路径同步
  useEffect(() => {
    if (open) {
      setL1(value[0] ?? null)
      setL2(value[1] ?? null)
      setQuery("")
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // 类目搜索:匹配任意层级名称,返回完整路径
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null
    return flattenCategoryPaths().filter((path) => path.some((n) => n.name.toLowerCase().includes(q)))
  }, [query])

  const pick = (path: CategoryNode[]) => {
    onChange(path)
    setOpen(false)
  }

  return (
    <div className="relative">
      {/* 触发框:显示已选完整路径 */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "flex h-9 w-full items-center justify-between rounded-lg border bg-card px-3 text-sm transition-colors",
          invalid ? "border-destructive" : open ? "border-primary ring-2 ring-primary/20" : "border-input",
          value.length === 0 && "text-muted-foreground",
        )}
      >
        {value.length === 3 ? categoryPathLabel(value) : "请选择类目"}
        <ChevronDown
          className={cn("size-4 text-muted-foreground transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-20 mt-1 w-full rounded-lg border border-border bg-popover shadow-lg">
          {/* 搜索框 */}
          <div className="border-b border-border p-2">
            <div className="relative">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索"
                className="h-8 bg-card pr-8"
                aria-label="搜索类目"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="清除搜索"
                  className="absolute right-2 top-1/2 flex size-4 -translate-y-1/2 items-center justify-center rounded-full bg-muted-foreground/60 text-[10px] leading-none text-background"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {searchResults ? (
            /* 搜索结果:完整路径列表 */
            <ul className="max-h-72 overflow-y-auto py-1" role="listbox" aria-label="类目搜索结果">
              {searchResults.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-muted-foreground">未找到匹配类目</li>
              )}
              {searchResults.map((path) => (
                <li key={path.map((n) => n.id).join("/")}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={value[2]?.id === path[2].id}
                    onClick={() => pick(path)}
                    className={cn(
                      "w-full px-3 py-2 text-left text-sm transition-colors hover:bg-accent",
                      value[2]?.id === path[2].id ? "bg-accent font-medium text-accent-foreground" : "text-foreground",
                    )}
                  >
                    {path.map((n) => n.name).join(" > ")}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <>
              {/* 面包屑 */}
              <div className="flex flex-wrap items-center gap-1 border-b border-border px-3 py-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setL1(null)
                    setL2(null)
                  }}
                  className="text-muted-foreground transition-colors hover:text-primary"
                >
                  所有类目
                </button>
                {l1 && (
                  <>
                    <span className="text-muted-foreground/50">{">"}</span>
                    <button
                      type="button"
                      onClick={() => setL2(null)}
                      className="text-muted-foreground transition-colors hover:text-primary"
                    >
                      {l1.name}
                    </button>
                  </>
                )}
                {l2 && (
                  <>
                    <span className="text-muted-foreground/50">{">"}</span>
                    <span className="text-muted-foreground">{l2.name}</span>
                  </>
                )}
                {value.length === 3 && l1?.id === value[0].id && l2?.id === value[1].id && (
                  <>
                    <span className="text-muted-foreground/50">{">"}</span>
                    <span className="font-medium text-foreground">{value[2].name}</span>
                  </>
                )}
              </div>

              {/* 三列米勒列 */}
              <div className="flex">
                <CascaderColumn
                  nodes={CATEGORY_TREE}
                  active={l1?.id}
                  onSelect={(n) => {
                    setL1(n)
                    setL2(null)
                  }}
                />
                <CascaderColumn
                  nodes={l1?.children ?? []}
                  active={l2?.id}
                  onSelect={(n) => setL2(n)}
                  emptyHint={l1 ? undefined : "请先选择一级类目"}
                />
                <CascaderColumn
                  nodes={l2?.children ?? []}
                  active={value[2]?.id}
                  onSelect={(n) => {
                    if (l1 && l2) pick([l1, l2, n])
                  }}
                  emptyHint={l2 ? undefined : "请先选择二级类目"}
                />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function CascaderColumn({
  nodes,
  active,
  onSelect,
  emptyHint,
}: {
  nodes: CategoryNode[]
  active?: string
  onSelect: (n: CategoryNode) => void
  emptyHint?: string
}) {
  return (
    <ul className="h-64 flex-1 overflow-y-auto border-r border-border py-1 last:border-r-0" role="listbox">
      {nodes.length === 0 && emptyHint && (
        <li className="px-3 py-4 text-center text-xs text-muted-foreground/60">{emptyHint}</li>
      )}
      {nodes.map((n) => (
        <li key={n.id}>
          <button
            type="button"
            role="option"
            aria-selected={active === n.id}
            onClick={() => onSelect(n)}
            className={cn(
              "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-accent",
              active === n.id ? "bg-accent font-medium text-accent-foreground" : "text-foreground",
            )}
          >
            <span className="truncate">{n.name}</span>
            {n.children && (
              <ChevronDown className="size-3.5 shrink-0 -rotate-90 text-muted-foreground" aria-hidden="true" />
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}

/** 变体选项输入(回车添加标签) */
function OptionsInput({ options, onChange }: { options: string[]; onChange: (v: string[]) => void }) {
  const [input, setInput] = useState("")
  const add = () => {
    const v = input.trim()
    if (!v || options.includes(v)) return
    onChange([...options, v])
    setInput("")
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value.slice(0, 50))}
          placeholder="输入选项后回车添加"
          className="pr-14 bg-card"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              add()
            }
          }}
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
          {input.length}/50
        </span>
      </div>
      {options.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {options.map((o, i) => (
            <Badge key={o} variant="secondary" className="gap-1 py-1 pl-2.5 pr-1 font-normal">
              {o}
              <button
                type="button"
                onClick={() => onChange(options.filter((_, idx) => idx !== i))}
                aria-label={`删除选项 ${o}`}
                className="rounded-full p-0.5 hover:bg-foreground/10"
              >
                <Trash2 className="size-2.5" aria-hidden="true" />
              </button>
            </Badge>
          ))}
        </div>
      )}
      <button type="button" onClick={add} className="flex items-center gap-1 self-start text-xs text-primary hover:underline">
        <Plus className="size-3.5" aria-hidden="true" />
        添加选项
      </button>
    </div>
  )
}
