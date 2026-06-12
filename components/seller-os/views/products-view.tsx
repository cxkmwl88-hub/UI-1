"use client"

import { useMemo, useState } from "react"
import { ImageIcon, MoreHorizontal, RefreshCw, SquarePen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { type Product } from "@/lib/mock-data"
import { useTikTokProducts } from "@/lib/tiktok/hooks"
import { PageHeader, PaginationFooter, SearchToolbar, StatusBadge } from "@/components/seller-os/shared"
import { ProductEditorPage } from "@/components/seller-os/editors/product-editor"
import { NewProductView } from "@/components/seller-os/views/new-product-view"
import { ArchiveView } from "@/components/seller-os/views/archive-view"
import { SmartListingView } from "@/components/seller-os/views/smart-listing-view"
import { cn } from "@/lib/utils"

const TABS: { label: string; status: Product["status"] | "全部" }[] = [
  { label: "在售", status: "在售" },
  { label: "审核中", status: "审核中" },
  { label: "需要关注", status: "需要关注" },
  { label: "已下架", status: "已下架" },
  { label: "草稿", status: "草稿" },
]

export function ProductsView({ itemKey }: { itemKey: string }) {
  if (itemKey === "新品开发") {
    return <NewProductView />
  }
  if (itemKey === "商品档案") {
    return <ArchiveView />
  }
  if (itemKey === "智能上架") {
    return <SmartListingView />
  }
  return <ProductListView itemKey={itemKey} />
}

function ProductListView({ itemKey }: { itemKey: string }) {
  const { products: apiProducts, source, isLoading, refresh } = useTikTokProducts()
  const [localProducts, setLocalProducts] = useState<Product[] | null>(null)
  const products = localProducts ?? apiProducts
  const [tab, setTab] = useState<string>("在售")
  const [query, setQuery] = useState("")
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  const filtered = useMemo(
    () =>
      products.filter(
        (p) => (tab === "全部" || p.status === tab) && (!query || p.title.toLowerCase().includes(query.toLowerCase())),
      ),
    [products, tab, query],
  )

  const counts = useMemo(() => {
    const map: Record<string, number> = {}
    for (const p of products) map[p.status] = (map[p.status] ?? 0) + 1
    return map
  }, [products])

  const handleSave = (saved: Product) => {
    setLocalProducts((prev) => {
      const base = prev ?? apiProducts
      const exists = base.some((p) => p.id === saved.id)
      return exists ? base.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...base]
    })
  }

  if (editorOpen) {
    return (
      <ProductEditorPage
        product={editing}
        products={editing ? products : []}
        onBack={() => setEditorOpen(false)}
        onSave={handleSave}
      />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        module="商品"
        title={itemKey}
        description="管理多平台在线商品资产,同步状态、库存与定价。"
        actions={
          <>
            <Button variant="outline" className="gap-2 bg-card" onClick={() => refresh()} disabled={isLoading}>
              <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} aria-hidden="true" />
              {isLoading ? "同步中..." : source === "tiktok" ? "已连接 TikTok" : "同步商品"}
            </Button>
            <Button
              className="gap-2"
              onClick={() => {
                setEditing(null)
                setEditorOpen(true)
              }}
            >
              新建商品
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
        {/* 状态 Tab */}
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setTab(t.status)}
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                tab === t.status ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted",
              )}
            >
              {t.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs",
                  tab === t.status ? "bg-primary-foreground/20" : "bg-muted",
                )}
              >
                {counts[t.status] ?? 0}
              </span>
            </button>
          ))}
        </div>

        <SearchToolbar placeholder="输入商品名称" value={query} onChange={setQuery}>
          <Select defaultValue="模糊匹配">
            <SelectTrigger className="w-32 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="模糊匹配">模糊匹配</SelectItem>
              <SelectItem value="精确匹配">精确匹配</SelectItem>
            </SelectContent>
          </Select>
          <Select>
            <SelectTrigger className="w-28 bg-card">
              <SelectValue placeholder="类目" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="家居照明">家居照明</SelectItem>
              <SelectItem value="家居收纳">家居收纳</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="更新时间(由近到远)">
            <SelectTrigger className="w-48 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="更新时间(由近到远)">更新时间(由近到远)</SelectItem>
              <SelectItem value="库存(由高到低)">库存(由高到低)</SelectItem>
            </SelectContent>
          </Select>
        </SearchToolbar>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox aria-label="全选" />
              </TableHead>
              <TableHead>商品</TableHead>
              <TableHead>所属店铺</TableHead>
              <TableHead>状态</TableHead>
              <TableHead className="text-right">库存</TableHead>
              <TableHead>零售价</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell>
                  <Checkbox aria-label={`选择 ${p.title}`} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <ImageIcon className="size-5" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="max-w-md truncate font-medium text-foreground">{p.title}</span>
                      <span className="text-xs text-muted-foreground">ID:{p.id}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{p.store}</TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <StatusBadge status={p.status} dot />
                    <span className="text-xs text-muted-foreground">{p.updatedAt}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">{p.stock.toLocaleString()}</TableCell>
                <TableCell className="whitespace-nowrap">{p.price}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`编辑 ${p.title}`}
                      onClick={() => {
                        setEditing(p)
                        setEditorOpen(true)
                      }}
                    >
                      <SquarePen className="size-4" aria-hidden="true" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button variant="ghost" size="icon" aria-label="更多操作">
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditing(p)
                            setEditorOpen(true)
                          }}
                        >
                          编辑商品
                        </DropdownMenuItem>
                        <DropdownMenuItem>复制商品</DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => setLocalProducts((prev) => (prev ?? apiProducts).filter((x) => x.id !== p.id))}
                        >
                          删除商品
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                  暂无符合条件的商品
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <PaginationFooter total={filtered.length} />
      </div>
    </div>
  )
}
