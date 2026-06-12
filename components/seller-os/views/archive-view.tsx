"use client"

/**
 * 商品档案列表 — 本地商品资源库
 * 状态流:草稿 → 完善中 → 就绪(自动判定) → 已上架 → 归档
 */

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileBox, Pencil, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader, PaginationFooter, SearchToolbar } from "@/components/seller-os/shared"
import { ArchiveEditorPage } from "@/components/seller-os/editors/archive-editor"
import {
  ARCHIVE_STATUSES,
  PRODUCT_ARCHIVES,
  getArchiveReadiness,
  type ArchiveStatus,
  type ProductArchive,
} from "@/lib/mock-data"

const STATUS_TONE: Record<ArchiveStatus, string> = {
  草稿: "bg-muted text-muted-foreground",
  完善中: "bg-chart-4/15 text-chart-4",
  就绪: "bg-success/15 text-success",
  已上架: "bg-primary/15 text-primary",
  归档: "bg-secondary text-secondary-foreground",
}

export function ArchiveView() {
  const [archives, setArchives] = useState<ProductArchive[]>(PRODUCT_ARCHIVES)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<ArchiveStatus | "全部">("全部")
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<ProductArchive | null>(null)

  const filtered = useMemo(
    () =>
      archives.filter(
        (a) =>
          (statusFilter === "全部" || a.status === statusFilter) &&
          (a.spuName.toLowerCase().includes(query.toLowerCase()) || a.id.toLowerCase().includes(query.toLowerCase())),
      ),
    [archives, query, statusFilter],
  )

  const countByStatus = useMemo(() => {
    const m = new Map<string, number>()
    for (const a of archives) m.set(a.status, (m.get(a.status) ?? 0) + 1)
    return m
  }, [archives])

  const handleSave = (saved: ProductArchive) => {
    setArchives((prev) => {
      const i = prev.findIndex((x) => x.id === saved.id)
      if (i === -1) return [saved, ...prev]
      return prev.map((x) => (x.id === saved.id ? saved : x))
    })
  }

  if (editorOpen) {
    return (
      <ArchiveEditorPage
        archive={editing}
        archives={editing ? archives : []}
        onBack={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        module="商品"
        title="商品档案"
        description="本地商品资源库:存成本/尺寸/重量等事实数据与平台映射,供智能上架计算售价并直接填入"
        actions={
          <Button
            className="gap-1.5"
            onClick={() => {
              setEditing(null)
              setEditorOpen(true)
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            新建档案
          </Button>
        }
      />

      {/* 状态 Tab */}
      <div className="flex flex-wrap gap-2">
        {(["全部", ...ARCHIVE_STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            aria-pressed={statusFilter === s}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs transition-colors",
              statusFilter === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/50",
            )}
          >
            {s}
            <span className="ml-1 opacity-75">{s === "全部" ? archives.length : (countByStatus.get(s) ?? 0)}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        <SearchToolbar placeholder="搜索 SPU 名称 / 档案编号" value={query} onChange={setQuery} />
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>档案</TableHead>
                <TableHead>SKU 数</TableHead>
                <TableHead>平台映射</TableHead>
                <TableHead>就绪度</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>累计销量</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                    暂无符合条件的档案
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((a) => {
                const readiness = getArchiveReadiness(a)
                const passed = readiness.filter((r) => r.passed).length
                const ready = passed === readiness.length
                return (
                  <TableRow key={a.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted">
                          <FileBox className="size-4 text-muted-foreground/60" aria-hidden="true" />
                        </span>
                        <div className="flex min-w-0 flex-col">
                          <span className="max-w-64 truncate text-sm font-medium text-foreground">{a.spuName}</span>
                          <span className="text-xs text-muted-foreground">
                            {a.id} · {a.source}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{a.skus.length}</TableCell>
                    <TableCell>
                      {a.mappings.length > 0 ? (
                        <span className="flex flex-wrap gap-1">
                          {a.mappings.slice(0, 2).map((m, i) => (
                            <Badge
                              key={i}
                              variant="outline"
                              className="border-border bg-muted/50 px-1.5 text-[11px] font-normal text-muted-foreground"
                            >
                              {m.platform.replace(" Shop", "")} {m.market}
                            </Badge>
                          ))}
                          {a.mappings.length > 2 && (
                            <Badge variant="outline" className="border-border bg-muted/50 px-1.5 text-[11px] font-normal text-muted-foreground">
                              +{a.mappings.length - 2}
                            </Badge>
                          )}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">--</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                          <div
                            className={cn("h-full rounded-full", ready ? "bg-success" : "bg-warning")}
                            style={{ width: `${(passed / readiness.length) * 100}%` }}
                          />
                        </div>
                        <span className={cn("text-xs", ready ? "text-success" : "text-muted-foreground")}>
                          {passed}/{readiness.length}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("border-transparent", STATUS_TONE[a.status])}>
                        {a.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {a.sales ? `${a.sales.totalUnits} 件` : "--"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{a.owner}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditing(a)
                          setEditorOpen(true)
                        }}
                        aria-label={`编辑 ${a.spuName}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
        <PaginationFooter total={filtered.length} />
      </div>
    </div>
  )
}
