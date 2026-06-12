"use client"

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { Pencil, Plus } from "lucide-react"
import { NEW_PRODUCT_DEVS, DEV_STAGES, type DevStage, type NewProductDev } from "@/lib/mock-data"
import { PageHeader, PaginationFooter, SearchToolbar } from "@/components/seller-os/shared"
import { NewProductEditorPage } from "@/components/seller-os/editors/new-product-editor"

const STAGE_TONE: Record<DevStage, string> = {
  线索池: "bg-muted text-muted-foreground",
  待评估: "bg-warning-muted text-warning",
  开发中: "bg-accent text-accent-foreground",
  打样核价: "bg-accent text-accent-foreground",
  待上架: "bg-success-muted text-success",
  已淘汰: "bg-destructive/10 text-destructive",
}

export function NewProductView() {
  const [items, setItems] = useState<NewProductDev[]>(NEW_PRODUCT_DEVS)
  const [stageFilter, setStageFilter] = useState<DevStage | "全部">("全部")
  const [query, setQuery] = useState("")
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<NewProductDev | null>(null)

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (stageFilter === "全部" || i.stage === stageFilter) &&
          (!query.trim() || i.name.toLowerCase().includes(query.trim().toLowerCase()) || i.id.includes(query.trim())),
      ),
    [items, stageFilter, query],
  )

  const stageCount = (s: DevStage) => items.filter((i) => i.stage === s).length

  const handleSave = (saved: NewProductDev) => {
    setItems((prev) => {
      const exists = prev.some((p) => p.id === saved.id)
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev]
    })
  }

  if (editorOpen) {
    return (
      <NewProductEditorPage
        item={editing}
        items={editing ? items : []}
        onBack={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    )
  }

  const scoreOf = (i: NewProductDev) =>
    Math.round(((i.scores.market + i.scores.competition + i.scores.margin + i.scores.logistics) / 20) * 100)

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        module="商品"
        title="新品开发"
        description="从线索到上架的新品开发管道,评估打分与核价测算均为内部数据。"
        actions={
          <Button
            className="gap-1.5"
            onClick={() => {
              setEditing(null)
              setEditorOpen(true)
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            新建新品
          </Button>
        }
      />

      {/* 阶段统计 Tab */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStageFilter("全部")}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm transition-colors",
            stageFilter === "全部" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-accent",
          )}
        >
          全部 {items.length}
        </button>
        {DEV_STAGES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStageFilter(s)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm transition-colors",
              stageFilter === s ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-accent",
            )}
          >
            {s} {stageCount(s)}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        <SearchToolbar placeholder="搜索新品名称、编号" value={query} onChange={setQuery} />

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-10">
                  <Checkbox aria-label="全选" />
                </TableHead>
                <TableHead>编号</TableHead>
                <TableHead>新品名称</TableHead>
                <TableHead>来源</TableHead>
                <TableHead>类目方向</TableHead>
                <TableHead>目标市场</TableHead>
                <TableHead>阶段</TableHead>
                <TableHead>机会评分</TableHead>
                <TableHead>负责人</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((i) => (
                <TableRow key={i.id}>
                  <TableCell>
                    <Checkbox aria-label={`选择 ${i.name}`} />
                  </TableCell>
                  <TableCell className="font-medium text-foreground">{i.id}</TableCell>
                  <TableCell className="max-w-64">
                    <span className="line-clamp-2 text-sm">{i.name}</span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{i.source}</TableCell>
                  <TableCell className="text-muted-foreground">{i.category || "--"}</TableCell>
                  <TableCell>
                    {i.markets.length > 0 ? (
                      <span className="flex flex-wrap gap-1">
                        {i.markets.slice(0, 3).map((code) => (
                          <Badge key={code} variant="outline" className="border-border bg-muted/50 px-1.5 text-[11px] font-normal text-muted-foreground">
                            {code}
                          </Badge>
                        ))}
                        {i.markets.length > 3 && (
                          <Badge variant="outline" className="border-border bg-muted/50 px-1.5 text-[11px] font-normal text-muted-foreground">
                            +{i.markets.length - 3}
                          </Badge>
                        )}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">--</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("border-transparent", STAGE_TONE[i.stage])}>
                      {i.stage}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "font-semibold",
                        scoreOf(i) >= 75 ? "text-success" : scoreOf(i) >= 55 ? "text-warning" : "text-destructive",
                      )}
                    >
                      {scoreOf(i)}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{i.owner}</TableCell>
                  <TableCell className="text-muted-foreground">{i.createdAt}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`编辑 ${i.name}`}
                      onClick={() => {
                        setEditing(i)
                        setEditorOpen(true)
                      }}
                    >
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <PaginationFooter total={filtered.length} />
      </div>
    </div>
  )
}
