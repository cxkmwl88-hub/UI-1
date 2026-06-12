"use client"

import type React from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

// 状态徽章:根据状态文字自动配色
const STATUS_COLORS: Record<string, string> = {
  在售: "bg-success-muted text-success",
  正常: "bg-success-muted text-success",
  已完成: "bg-success-muted text-success",
  已入库: "bg-success-muted text-success",
  进行中: "bg-success-muted text-success",
  审核中: "bg-warning-muted text-warning",
  待打单: "bg-warning-muted text-warning",
  待备货: "bg-warning-muted text-warning",
  待分析: "bg-warning-muted text-warning",
  报名中: "bg-warning-muted text-warning",
  未开始: "bg-secondary text-secondary-foreground",
  草稿: "bg-secondary text-secondary-foreground",
  已结束: "bg-secondary text-secondary-foreground",
  已下架: "bg-secondary text-secondary-foreground",
  已淘汰: "bg-secondary text-secondary-foreground",
  缺货: "bg-destructive/10 text-destructive",
  需要关注: "bg-destructive/10 text-destructive",
  异常: "bg-destructive/10 text-destructive",
  已取消: "bg-secondary text-secondary-foreground",
  已发货: "bg-accent text-accent-foreground",
  已转新品: "bg-accent text-accent-foreground",
}

export function StatusBadge({ status, dot = false }: { status: string; dot?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        STATUS_COLORS[status] ?? "bg-secondary text-secondary-foreground",
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
      {status}
    </span>
  )
}

// 页面标题区
export function PageHeader({
  module: moduleLabel,
  title,
  description,
  actions,
}: {
  module: string
  title: string
  description?: string
  actions?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-sm text-muted-foreground">{moduleLabel}</span>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

// 搜索工具条
export function SearchToolbar({
  placeholder,
  value,
  onChange,
  children,
}: {
  placeholder: string
  value: string
  onChange: (v: string) => void
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-64 flex-1 max-w-xl">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="bg-card pl-9"
          aria-label={placeholder}
        />
      </div>
      {children}
    </div>
  )
}

// 分页脚注
export function PaginationFooter({ total, page = 1, pages = 1 }: { total: number; page?: number; pages?: number }) {
  return (
    <div className="flex items-center justify-between pt-2">
      <span className="text-sm text-muted-foreground">
        第 1-{total} 条,共 {total} 条
      </span>
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" disabled className="gap-1 bg-transparent">
          <ChevronLeft className="size-4" aria-hidden="true" />
          上一页
        </Button>
        <span className="text-sm font-medium text-foreground">
          {page} / {pages}
        </span>
        <Button variant="outline" size="sm" disabled={pages <= 1} className="gap-1 bg-transparent">
          下一页
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}

// 占位视图(尚未设计的页面)
export function PlaceholderView({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-24 text-center">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {note ?? "该页面属于框架占位,功能设计将在后续迭代中补充。"}
      </p>
    </div>
  )
}
