"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CircleDollarSign,
  FileBox,
  Flag,
  ImageIcon,
  Link2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Save,
  Send,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { DEV_SOURCES, DEV_STAGES, MARKETS, OWNERS, type DevStage, type NewProductDev } from "@/lib/mock-data"
import { FieldBlock, SectionCard } from "@/components/seller-os/editors/product-editor"

interface NewProductEditorPageProps {
  item: NewProductDev | null // null = 新建
  items?: NewProductDev[] // 快捷切换列表
  onBack: () => void
  onSave: (item: NewProductDev) => void
}

/* ============ 主组件:整页新品开发编辑器(左侧快捷切换 + 右侧表单) ============ */

export function NewProductEditorPage({ item, items = [], onBack, onSave }: NewProductEditorPageProps) {
  const [current, setCurrent] = useState<NewProductDev | null>(item)
  const [listOpen, setListOpen] = useState(true)
  const showRail = items.length > 0

  return (
    <div className="flex items-start gap-4">
      {/* 左侧:新品快捷切换列表 */}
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
                aria-label="收起新品列表"
              >
                <PanelLeftClose className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <ul className="flex max-h-[calc(100vh-12rem)] flex-col overflow-y-auto">
              {items.map((p) => {
                const active = current?.id === p.id
                return (
                  <li key={p.id} className="border-b border-border last:border-b-0">
                    <button
                      type="button"
                      onClick={() => setCurrent(p)}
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
                        <ImageIcon
                          className={cn("size-5", active ? "text-primary" : "text-muted-foreground/50")}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className="line-clamp-2 text-xs leading-snug text-foreground">{p.name}</span>
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[11px] text-muted-foreground">
                            {p.id} · {p.stage}
                          </span>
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
              <span>共 {items.length} 条</span>
              <span>1 / 1 页</span>
            </div>
          </aside>
        ) : (
          <Button
            variant="outline"
            size="icon"
            className="sticky top-4 shrink-0 bg-card"
            onClick={() => setListOpen(true)}
            aria-label="展开新品列表"
          >
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          </Button>
        ))}

      {/* 右侧:编辑表单 */}
      <div className="min-w-0 flex-1">
        <NewProductEditorForm key={current?.id ?? "new"} item={current} onBack={onBack} onSave={onSave} />
      </div>
    </div>
  )
}

/* ============ 编辑表单 ============ */

const SCORE_DIMS = [
  { key: "market", label: "市场容量", hint: "需求规模与增长趋势" },
  { key: "competition", label: "竞争度", hint: "5 分 = 竞争小,机会大" },
  { key: "margin", label: "毛利空间", hint: "定价减成本后的利润潜力" },
  { key: "logistics", label: "物流难度", hint: "5 分 = 轻小好运,无认证风险" },
] as const

function NewProductEditorForm({ item, onBack, onSave }: Omit<NewProductEditorPageProps, "items">) {
  const isNew = !item

  // 基本信息
  const [name, setName] = useState(item?.name ?? "")
  const [source, setSource] = useState(item?.source ?? "")
  const [category, setCategory] = useState(item?.category ?? "")
  const [markets, setMarkets] = useState<string[]>(item?.markets ?? [])
  const [stage, setStage] = useState<DevStage>(item?.stage ?? "线索池")
  const [owner, setOwner] = useState(item?.owner ?? "")
  const [refImages, setRefImages] = useState<number[]>(item ? [0, 1] : [])
  const [nameError, setNameError] = useState(false)

  // 评估打分
  const [scores, setScores] = useState(item?.scores ?? { market: 3, competition: 3, margin: 3, logistics: 3 })
  const opportunityScore = useMemo(() => {
    const sum = scores.market + scores.competition + scores.margin + scores.logistics
    return Math.round((sum / 20) * 100)
  }, [scores])

  // 核价测算
  const [costing, setCosting] = useState(
    item?.costing ?? { purchase: "", freight: "", commission: "8", lastMile: "", targetPrice: "" },
  )
  const costResult = useMemo(() => {
    const purchase = Number(costing.purchase) || 0
    const freight = Number(costing.freight) || 0
    const lastMile = Number(costing.lastMile) || 0
    const price = Number(costing.targetPrice) || 0
    const commissionFee = price * ((Number(costing.commission) || 0) / 100)
    const totalCost = purchase + freight + lastMile + commissionFee
    const profit = price - totalCost
    const marginRate = price > 0 ? (profit / price) * 100 : 0
    return { totalCost, profit, marginRate, valid: price > 0 }
  }, [costing])

  // 竞品参考
  const [competitors, setCompetitors] = useState<string[]>(item?.competitors ?? [])
  const [competitorInput, setCompetitorInput] = useState("")

  // 跟进记录
  const [followUps, setFollowUps] = useState(item?.followUps ?? [])
  const [followUpInput, setFollowUpInput] = useState("")

  const setCost = (key: keyof typeof costing, v: string) => setCosting((p) => ({ ...p, [key]: v }))

  const handleSave = () => {
    if (!name.trim()) {
      setNameError(true)
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    onSave({
      id: item?.id ?? `NPD-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      name,
      source: source || "手动录入",
      category,
      markets,
      stage,
      owner: owner || "未分配",
      scores,
      costing,
      competitors,
      followUps,
      createdAt: item?.createdAt ?? "2026-06-12",
    })
    onBack()
  }

  const addFollowUp = () => {
    if (!followUpInput.trim()) return
    setFollowUps((p) => [{ time: "06/12 现在", user: "我", note: followUpInput.trim() }, ...p])
    setFollowUpInput("")
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 顶栏 */}
      <div className="sticky top-0 z-10 flex items-center gap-3 rounded-xl border border-border bg-background/95 px-4 py-3 backdrop-blur">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 text-muted-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />
          返回
        </Button>
        <span className="text-sm text-muted-foreground">/</span>
        <h2 className="text-sm font-semibold text-foreground">{isNew ? "新建新品" : "编辑新品"}</h2>
        {!isNew && (
          <Badge variant="outline" className="border-primary/30 bg-accent text-xs text-accent-foreground">
            {item.id}
          </Badge>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5 bg-card" onClick={handleSave}>
            <Save className="size-4" aria-hidden="true" />
            保存
          </Button>
          <Button size="sm" className="gap-1.5" onClick={handleSave}>
            <Send className="size-4" aria-hidden="true" />
            转商品档案
          </Button>
        </div>
      </div>

      {/* 基本信息 */}
      <SectionCard title="基本信息">
        <div className="grid gap-5 lg:grid-cols-2">
          <FieldBlock required label="新品名称" error={nameError ? "请输入新品名称" : undefined}>
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (nameError && e.target.value.trim()) setNameError(false)
              }}
              placeholder="输入新品名称 / 开发方向"
              aria-invalid={nameError}
              className="bg-card"
            />
          </FieldBlock>
          <FieldBlock label="线索来源">
            <Select value={source || null} onValueChange={(v: string | null) => v && setSource(v)}>
              <SelectTrigger className="w-full bg-card">
                <SelectValue placeholder="请选择来源" />
              </SelectTrigger>
              <SelectContent>
                {DEV_SOURCES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldBlock>
          <FieldBlock label="类目方向" hint="内部参考,不调用平台类目接口">
            <Input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="如:家居照明 / 厨房收纳"
              className="bg-card"
            />
          </FieldBlock>
          <div className="grid grid-cols-2 gap-4">
            <FieldBlock label="开发阶段">
              <Select value={stage} onValueChange={(v: string | null) => v && setStage(v as DevStage)}>
                <SelectTrigger className="w-full bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEV_STAGES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldBlock>
            <FieldBlock label="负责人">
              <Select value={owner || null} onValueChange={(v: string | null) => v && setOwner(v)}>
                <SelectTrigger className="w-full bg-card">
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
          </div>
        </div>
        <FieldBlock
          label="目标市场"
          hint="计划销往的国家/地区,影响核价货币、物流方案与合规要求,可多选"
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              {MARKETS.map((m) => {
                const selected = markets.includes(m.code)
                return (
                  <button
                    key={m.code}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setMarkets((p) => (selected ? p.filter((c) => c !== m.code) : [...p, m.code]))
                    }
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-accent/50",
                    )}
                  >
                    {selected && <Check className="size-3" aria-hidden="true" />}
                    {m.name}
                    <span className={cn("text-[10px]", selected ? "text-primary-foreground/75" : "text-muted-foreground")}>
                      {m.code}
                    </span>
                  </button>
                )
              })}
            </div>
            {markets.length > 0 && (
              <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
                {markets.map((code) => {
                  const m = MARKETS.find((x) => x.code === code)
                  if (!m) return null
                  return (
                    <div key={code} className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium text-foreground">{m.name}</span>
                      <span className="text-muted-foreground">货币:{m.currency}</span>
                      {m.compliance && (
                        <span className="flex items-center gap-1 text-warning">
                          <AlertTriangle className="size-3 shrink-0" aria-hidden="true" />
                          {m.compliance}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </FieldBlock>
        <FieldBlock label="参考图片" hint="竞品图 / 样品图,最多 6 张,仅内部参考">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setRefImages((p) => (p.length < 6 ? [...p, p.length] : p))}
              className="flex size-24 flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-primary/50 bg-accent/30 text-xs text-muted-foreground transition-colors hover:border-primary hover:bg-accent/60"
            >
              <Upload className="size-4 text-primary" aria-hidden="true" />
              上传图片
            </button>
            {refImages.map((_, i) => (
              <div
                key={i}
                className="relative flex size-24 items-center justify-center rounded-lg border border-primary/40 bg-accent"
              >
                <ImageIcon className="size-6 text-primary" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setRefImages((p) => p.slice(0, -1))}
                  aria-label="删除图片"
                  className="absolute -right-1.5 -top-1.5 rounded-full bg-foreground p-0.5 text-background"
                >
                  <Trash2 className="size-2.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </FieldBlock>
      </SectionCard>

      {/* 评估打分 */}
      <SectionCard title="评估打分" badge="自动计算机会评分">
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="grid flex-1 gap-5 sm:grid-cols-2">
            {SCORE_DIMS.map((dim) => (
              <div key={dim.key} className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">{dim.label}</Label>
                  <span className="text-xs font-medium text-primary">{scores[dim.key]} 分</span>
                </div>
                <p className="text-xs text-muted-foreground">{dim.hint}</p>
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label={`${dim.label}打分`}>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={scores[dim.key] === v}
                      aria-label={`${v} 分`}
                      onClick={() => setScores((p) => ({ ...p, [dim.key]: v }))}
                      className={cn(
                        "flex h-8 flex-1 items-center justify-center rounded-md border text-xs font-medium transition-colors",
                        v <= scores[dim.key]
                          ? "border-primary/50 bg-primary/10 text-primary"
                          : "border-border bg-card text-muted-foreground hover:border-primary/30",
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {/* 机会评分结果 */}
          <div className="flex w-full shrink-0 flex-col items-center justify-center gap-2 rounded-xl border border-primary/30 bg-accent/40 p-6 lg:w-52">
            <Star className="size-5 text-primary" aria-hidden="true" />
            <span className="text-4xl font-bold text-primary">{opportunityScore}</span>
            <span className="text-xs text-muted-foreground">机会评分(满分 100)</span>
            <Badge
              variant="outline"
              className={cn(
                "border-transparent text-xs",
                opportunityScore >= 75
                  ? "bg-success-muted text-success"
                  : opportunityScore >= 55
                    ? "bg-warning-muted text-warning"
                    : "bg-destructive/10 text-destructive",
              )}
            >
              {opportunityScore >= 75 ? "优质机会" : opportunityScore >= 55 ? "继续观察" : "谨慎开发"}
            </Badge>
          </div>
        </div>
      </SectionCard>

      {/* 核价测算 */}
      <SectionCard title="核价测算" badge="自动计算毛利">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <FieldBlock compact label="采购成本">
            <CostInput value={costing.purchase} onChange={(v) => setCost("purchase", v)} prefix="¥" />
          </FieldBlock>
          <FieldBlock compact label="头程运费">
            <CostInput value={costing.freight} onChange={(v) => setCost("freight", v)} prefix="¥" />
          </FieldBlock>
          <FieldBlock compact label="平台佣金">
            <CostInput value={costing.commission} onChange={(v) => setCost("commission", v)} suffix="%" />
          </FieldBlock>
          <FieldBlock compact label="尾程物流">
            <CostInput value={costing.lastMile} onChange={(v) => setCost("lastMile", v)} prefix="¥" />
          </FieldBlock>
          <FieldBlock compact label="目标售价">
            <CostInput value={costing.targetPrice} onChange={(v) => setCost("targetPrice", v)} prefix="¥" />
          </FieldBlock>
        </div>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-lg border border-border bg-muted/40 px-5 py-4">
          <CostStat label="总成本" value={costResult.valid ? `¥ ${costResult.totalCost.toFixed(2)}` : "--"} />
          <CostStat
            label="预计毛利"
            value={costResult.valid ? `¥ ${costResult.profit.toFixed(2)}` : "--"}
            tone={costResult.valid ? (costResult.profit > 0 ? "good" : "bad") : undefined}
          />
          <CostStat
            label="毛利率"
            value={costResult.valid ? `${costResult.marginRate.toFixed(1)}%` : "--"}
            tone={costResult.valid ? (costResult.marginRate >= 30 ? "good" : costResult.marginRate >= 15 ? "warn" : "bad") : undefined}
          />
          <span className="text-xs text-muted-foreground">建议毛利率 ≥ 30%,低于 15% 建议淘汰或重新议价</span>
        </div>
      </SectionCard>

      {/* 竞品参考 */}
      <SectionCard title="竞品参考">
        <div className="flex gap-2">
          <Input
            value={competitorInput}
            onChange={(e) => setCompetitorInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && competitorInput.trim()) {
                setCompetitors((p) => [...p, competitorInput.trim()])
                setCompetitorInput("")
              }
            }}
            placeholder="粘贴竞品链接后回车添加"
            className="bg-card"
            aria-label="竞品链接"
          />
          <Button
            type="button"
            variant="outline"
            className="shrink-0 gap-1.5 bg-card"
            onClick={() => {
              if (competitorInput.trim()) {
                setCompetitors((p) => [...p, competitorInput.trim()])
                setCompetitorInput("")
              }
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            添加
          </Button>
        </div>
        {competitors.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无竞品链接</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {competitors.map((url, i) => (
              <li
                key={`${url}-${i}`}
                className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/30 px-3 py-2"
              >
                <Link2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{url}</span>
                <button
                  type="button"
                  onClick={() => setCompetitors((p) => p.filter((_, idx) => idx !== i))}
                  aria-label="删除竞品链接"
                  className="text-muted-foreground transition-colors hover:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {/* 跟进记录 */}
      <SectionCard title="跟进记录">
        <div className="flex flex-col gap-2">
          <Textarea
            value={followUpInput}
            onChange={(e) => setFollowUpInput(e.target.value)}
            placeholder="记录询价、打样、测试等跟进进展…"
            rows={3}
            className="bg-card"
            aria-label="跟进内容"
          />
          <Button type="button" variant="outline" className="self-end gap-1.5 bg-card" onClick={addFollowUp}>
            <Plus className="size-4" aria-hidden="true" />
            添加记录
          </Button>
        </div>
        {followUps.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无跟进记录</p>
        ) : (
          <ol className="flex flex-col">
            {followUps.map((f, i) => (
              <li key={`${f.time}-${i}`} className="relative flex gap-3 pb-5 last:pb-0">
                {/* 时间线 */}
                <div className="flex flex-col items-center">
                  <span className="mt-1 size-2.5 shrink-0 rounded-full border-2 border-primary bg-card" aria-hidden="true" />
                  {i < followUps.length - 1 && <span className="w-px flex-1 bg-border" aria-hidden="true" />}
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">
                    {f.time} · {f.user}
                  </span>
                  <p className="text-sm leading-relaxed text-foreground">{f.note}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </SectionCard>

      {/* 底部操作 */}
      <div className="flex items-center justify-end gap-2 rounded-xl border border-border bg-card px-4 py-3">
        <Button variant="ghost" onClick={onBack}>
          取消
        </Button>
        <Button variant="outline" className="gap-1.5 bg-card" onClick={handleSave}>
          <Save className="size-4" aria-hidden="true" />
          保存
        </Button>
        <Button className="gap-1.5" onClick={handleSave}>
          <FileBox className="size-4" aria-hidden="true" />
          转商品档案
        </Button>
      </div>
    </div>
  )
}

/* ============ 小组件 ============ */

function CostInput({
  value,
  onChange,
  prefix,
  suffix,
}: {
  value: string
  onChange: (v: string) => void
  prefix?: string
  suffix?: string
}) {
  return (
    <div className="relative">
      {prefix && (
        <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
          {prefix}
        </span>
      )}
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type="number"
        className={cn("bg-card", prefix && "pl-7", suffix && "pr-7")}
        aria-label="金额"
      />
      {suffix && (
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
          {suffix}
        </span>
      )}
    </div>
  )
}

function CostStat({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" | "bad" }) {
  return (
    <div className="flex items-center gap-2">
      <CircleDollarSign className="size-4 text-muted-foreground" aria-hidden="true" />
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-base font-bold",
          tone === "good" ? "text-success" : tone === "warn" ? "text-warning" : tone === "bad" ? "text-destructive" : "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  )
}
