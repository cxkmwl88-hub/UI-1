"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTikTokStores } from "@/lib/tiktok/hooks"
import { PageHeader, SearchToolbar, StatusBadge, PaginationFooter, PlaceholderView } from "@/components/seller-os/shared"

const PLATFORM_CARDS = [
  { name: "TikTok", status: "可授权", active: true },
  { name: "Shopee", status: "待开发中", active: false },
  { name: "Amazon", status: "待开发中", active: false },
  { name: "TEMU", status: "待开发中", active: false },
  { name: "拼多多", status: "待开发中", active: false },
  { name: "OZON", status: "待开发中", active: false },
  { name: "抖音小店", status: "待开发中", active: false },
  { name: "淘宝", status: "待开发中", active: false },
]

export function SettingsView({ item }: { item: string }) {
  const { stores, source, isLoading, refresh } = useTikTokStores()
  const [search, setSearch] = useState("")

  if (item !== "店铺管理") {
    return <PlaceholderView title={item} note={`「${item}」属于框架占位页,可参照店铺管理的页面规范继续设计。`} />
  }

  const filtered = stores.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))

  const stats = [
    { label: "全部店铺", value: stores.length },
    { label: "授权正常", value: stores.filter((s) => s.status === "正常").length },
    { label: "授权异常", value: stores.filter((s) => s.status === "异常").length },
    { label: "即将到期", value: 0 },
  ]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        module="设置"
        title="平台授权"
        description="当前仅开放 TikTok Shop Beta 授权;未授权前不显示任何模拟店铺。"
        actions={
          <Button onClick={() => refresh()} disabled={isLoading}>
            {isLoading ? (
              "同步中..."
            ) : source === "tiktok" ? (
              "刷新授权列表"
            ) : (
              <>
                <Plus className="size-4" aria-hidden="true" />
                授权新店铺
              </>
            )}
          </Button>
        }
      />

      {/* 平台卡片 */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {PLATFORM_CARDS.map((p) => (
          <div
            key={p.name}
            className={`flex items-center justify-between rounded-xl border p-4 ${
              p.active ? "border-primary bg-card" : "border-border bg-card opacity-70"
            }`}
          >
            <span className="text-sm font-semibold text-card-foreground">{p.name}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                p.active ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"
              }`}
            >
              {p.status}
            </span>
          </div>
        ))}
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col gap-1 rounded-xl border border-border bg-card p-5">
            <span className="text-sm text-muted-foreground">{s.label}</span>
            <span className="text-3xl font-bold text-card-foreground">{s.value}</span>
          </div>
        ))}
      </div>

      <SearchToolbar placeholder="搜索店铺名称、负责人" value={search} onChange={setSearch}>
        <Select defaultValue="全部状态">
          <SelectTrigger className="w-32 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部状态">全部状态</SelectItem>
            <SelectItem value="正常">正常</SelectItem>
            <SelectItem value="异常">异常</SelectItem>
          </SelectContent>
        </Select>
      </SearchToolbar>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox aria-label="全选" />
              </TableHead>
              <TableHead>店铺名称</TableHead>
              <TableHead>平台</TableHead>
              <TableHead>国家/站点</TableHead>
              <TableHead>授权状态</TableHead>
              <TableHead>授权到期</TableHead>
              <TableHead>费率</TableHead>
              <TableHead>店铺备注</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((store, i) => (
              <TableRow key={`${store.name}-${store.site}-${i}`}>
                <TableCell>
                  <Checkbox aria-label={`选择 ${store.name}`} />
                </TableCell>
                <TableCell className="font-medium text-card-foreground">{store.name}</TableCell>
                <TableCell>{store.platform}</TableCell>
                <TableCell>{store.site}</TableCell>
                <TableCell>
                  <StatusBadge status={store.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">{store.expireAt}</TableCell>
                <TableCell>{store.feeRate}</TableCell>
                <TableCell className="text-muted-foreground">{store.note}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    <Button size="sm" className="h-7 bg-success px-2.5 text-xs text-primary-foreground hover:bg-success/90">
                      配置
                    </Button>
                    <Button size="sm" className="h-7 px-2.5 text-xs">
                      重新授权
                    </Button>
                    <Button size="sm" variant="destructive" className="h-7 px-2.5 text-xs">
                      删除授权
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="border-t border-border px-4 pb-4">
          <PaginationFooter total={filtered.length} />
        </div>
      </div>
    </div>
  )
}
