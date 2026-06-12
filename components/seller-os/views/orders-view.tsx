"use client"

import { useMemo, useState } from "react"
import { Eye, SquarePen } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { STORES_SIMPLE, type Order } from "@/lib/mock-data"
import { useTikTokOrders } from "@/lib/tiktok/hooks"
import { PageHeader, PaginationFooter, SearchToolbar, StatusBadge } from "@/components/seller-os/shared"
import { OrderDetail } from "@/components/seller-os/editors/order-detail"

export function OrdersView({ itemKey }: { itemKey: string }) {
  const { orders, source, isLoading, refresh } = useTikTokOrders()
  const [query, setQuery] = useState("")
  const [storeFilter, setStoreFilter] = useState("全部店铺")
  const [selected, setSelected] = useState<Order | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const filtered = useMemo(
    () =>
      orders.filter(
        (o) =>
          (storeFilter === "全部店铺" || o.store === storeFilter) &&
          (!query ||
            o.id.toLowerCase().includes(query.toLowerCase()) ||
            o.product.includes(query) ||
            o.buyer.includes(query)),
      ),
    [orders, query, storeFilter],
  )

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        module="订单"
        title={itemKey}
        description="处理订单打单、备货与发货流程,跟踪履约时效。"
        actions={
          <Button onClick={() => refresh()} disabled={isLoading} variant="outline" className="bg-card gap-2">
            {isLoading ? "同步中..." : source === "tiktok" ? "已连接 TikTok" : "新增" + itemKey}
          </Button>
        }
      />

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5">
        <SearchToolbar placeholder="搜索订单号、商品、买家" value={query} onChange={setQuery}>
          <Select value={storeFilter} onValueChange={(v) => setStoreFilter(v ?? "全部店铺")}>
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
          <Select defaultValue="全部状态">
            <SelectTrigger className="w-32 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部状态">全部状态</SelectItem>
              <SelectItem value="待打单">待打单</SelectItem>
              <SelectItem value="待备货">待备货</SelectItem>
              <SelectItem value="缺货">缺货</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="全部物流">
            <SelectTrigger className="w-32 bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="全部物流">全部物流</SelectItem>
              <SelectItem value="J&T">J&T</SelectItem>
              <SelectItem value="DHL">DHL</SelectItem>
              <SelectItem value="Flash Express">Flash Express</SelectItem>
            </SelectContent>
          </Select>
        </SearchToolbar>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox aria-label="全选" />
              </TableHead>
              <TableHead>订单号</TableHead>
              <TableHead>商品</TableHead>
              <TableHead>店铺</TableHead>
              <TableHead>买家/国家</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>金额</TableHead>
              <TableHead>物流</TableHead>
              <TableHead>负责人</TableHead>
              <TableHead>更新时间</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((o) => (
              <TableRow key={o.id}>
                <TableCell>
                  <Checkbox aria-label={`选择订单 ${o.id}`} />
                </TableCell>
                <TableCell className="font-semibold text-foreground">{o.id}</TableCell>
                <TableCell>{o.product}</TableCell>
                <TableCell className="whitespace-nowrap">{o.store}</TableCell>
                <TableCell className="whitespace-nowrap">
                  {o.buyer} / {o.country}
                </TableCell>
                <TableCell>
                  <StatusBadge status={o.status} />
                </TableCell>
                <TableCell className="whitespace-nowrap font-medium">{o.amount}</TableCell>
                <TableCell className="whitespace-nowrap">{o.logistics}</TableCell>
                <TableCell>{o.owner}</TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{o.updatedAt}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`查看订单 ${o.id}`}
                      onClick={() => {
                        setSelected(o)
                        setDetailOpen(true)
                      }}
                    >
                      <Eye className="size-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`编辑订单 ${o.id}`}
                      onClick={() => {
                        setSelected(o)
                        setDetailOpen(true)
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
                  暂无符合条件的订单
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <PaginationFooter total={filtered.length} />
      </div>

      <OrderDetail open={detailOpen} order={selected} onClose={() => setDetailOpen(false)} />
    </div>
  )
}
