"use client"

import { useMemo, useState } from "react"
import { Eye, SquarePen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PLATFORMS, STORES_SIMPLE, type FlashSale } from "@/lib/mock-data"
import { useTikTokPromotions } from "@/lib/tiktok/hooks"
import { PageHeader, PaginationFooter, SearchToolbar, StatusBadge } from "@/components/seller-os/shared"
import { FlashSaleEditor } from "@/components/seller-os/editors/flash-sale-editor"

export function MarketingView({ itemKey }: { itemKey: string }) {
  const { flashSales: apiSales, source, isLoading, refresh } = useTikTokPromotions()
  const [localSales, setLocalSales] = useState<FlashSale[] | null>(null)
  const sales = localSales ?? apiSales
  const [query, setQuery] = useState("")
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<FlashSale | null>(null)

  const filtered = useMemo(
    () => sales.filter((s) => !query || s.id.toLowerCase().includes(query.toLowerCase()) || s.name.includes(query) || s.store.includes(query)),
    [sales, query],
  )

  const handleSave = (saved: FlashSale) => {
    setLocalSales((prev) => {
      const base = prev ?? apiSales
      const exists = base.some((s) => s.id === saved.id)
      return exists ? base.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...base]
    })
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        module="营销"
        title={itemKey}
        description="营销活动管理:配置秒杀档期、让利与活动商品。"
        actions={
          <Button
            onClick={() => {
              if (source === "tiktok") {
                refresh()
              } else {
                setEditing(null)
                setEditorOpen(true)
              }
            }}
            variant={source === "tiktok" ? "outline" : "default"}
            disabled={isLoading}
            className={source === "tiktok" ? "bg-card gap-2" : "gap-2"}
          >
            {isLoading ? "同步中..." : source === "tiktok" ? "已连接 TikTok" : `新增${itemKey}`}
          </Button>
        }
      />

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
        <SearchToolbar placeholder="搜索活动编号、名称、店铺" value={query} onChange={setQuery}>
          <Select defaultValue="全部店铺">
            <SelectTrigger className="w-36 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部店铺">全部店铺</SelectItem>
              {STORES_SIMPLE.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select defaultValue="全部平台">
            <SelectTrigger className="w-36 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部平台">全部平台</SelectItem>
              {PLATFORMS.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select defaultValue="全部状态">
            <SelectTrigger className="w-32 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部状态">全部状态</SelectItem>
              <SelectItem value="未开始">未开始</SelectItem>
              <SelectItem value="报名中">报名中</SelectItem>
              <SelectItem value="进行中">进行中</SelectItem>
              <SelectItem value="已结束">已结束</SelectItem>
            </SelectContent>
          </Select>
        </SearchToolbar>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox aria-label="全选" />
              </TableHead>
              <TableHead>活动编号</TableHead>
              <TableHead>活动名称</TableHead>
              <TableHead>店铺</TableHead>
              <TableHead>平台</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>活动时间</TableHead>
              <TableHead className="text-right">商品数</TableHead>
              <TableHead>预算/让利</TableHead>
              <TableHead>负责人</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <Checkbox aria-label={`选择活动 ${s.id}`} />
                </TableCell>
                <TableCell className="font-semibold text-foreground">{s.id}</TableCell>
                <TableCell>{s.name}</TableCell>
                <TableCell className="whitespace-nowrap">{s.store}</TableCell>
                <TableCell className="whitespace-nowrap">{s.platform}</TableCell>
                <TableCell>
                  <StatusBadge status={s.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap">{s.dateRange}</TableCell>
                <TableCell className="text-right">{s.productCount} 个</TableCell>
                <TableCell className="whitespace-nowrap">{s.discount}% 让利</TableCell>
                <TableCell>{s.owner}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label={`查看活动 ${s.id}`}>
                      <Eye className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`编辑活动 ${s.id}`}
                      onClick={() => {
                        setEditing(s)
                        setEditorOpen(true)
                      }}
                    >
                      <SquarePen className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={11} className="py-12 text-center text-muted-foreground">
                  暂无符合条件的活动
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <PaginationFooter total={filtered.length} />
      </div>

      <FlashSaleEditor open={editorOpen} sale={editing} onClose={() => setEditorOpen(false)} onSave={handleSave} />
    </div>
  )
}
