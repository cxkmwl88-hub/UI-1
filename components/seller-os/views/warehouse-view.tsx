"use client"

import { useState } from "react"
import { Plus, Eye, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { INVENTORY } from "@/lib/mock-data"
import { PageHeader, SearchToolbar, StatusBadge, PaginationFooter, PlaceholderView } from "@/components/seller-os/shared"

export function WarehouseView({ item }: { item: string }) {
  const [search, setSearch] = useState("")

  if (item !== "仓储库存") {
    return <PlaceholderView title={item} note={`「${item}」属于框架占位页,可参照仓储库存的列表规范继续设计。`} />
  }

  const filtered = INVENTORY.filter((row) => row.sku.includes(search) || row.product.includes(search))

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        module="仓储"
        title="仓储库存"
        description="仓储模块先模拟库存、备货流程,后续接入真实 WMS 数据。"
        actions={
          <Button>
            <Plus className="size-4" aria-hidden="true" />
            新增仓储库存
          </Button>
        }
      />

      <SearchToolbar placeholder="搜索 SKU、商品" value={search} onChange={setSearch}>
        <Select defaultValue="全部状态">
          <SelectTrigger className="w-32 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部状态">全部状态</SelectItem>
            <SelectItem value="正常">正常</SelectItem>
            <SelectItem value="预警">预警</SelectItem>
          </SelectContent>
        </Select>
        <Select defaultValue="全部仓库">
          <SelectTrigger className="w-32 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部仓库">全部仓库</SelectItem>
            <SelectItem value="东南亚仓">东南亚仓</SelectItem>
            <SelectItem value="国内仓">国内仓</SelectItem>
            <SelectItem value="美西仓">美西仓</SelectItem>
            <SelectItem value="德国仓">德国仓</SelectItem>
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
              <TableHead>SKU</TableHead>
              <TableHead>商品</TableHead>
              <TableHead>仓库</TableHead>
              <TableHead className="text-right">可用库存</TableHead>
              <TableHead className="text-right">锁定</TableHead>
              <TableHead className="text-right">日均出库</TableHead>
              <TableHead className="text-right">可售天数</TableHead>
              <TableHead>状态</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((row) => (
              <TableRow key={row.sku}>
                <TableCell>
                  <Checkbox aria-label={`选择 ${row.sku}`} />
                </TableCell>
                <TableCell className="font-medium text-card-foreground">{row.sku}</TableCell>
                <TableCell>{row.product}</TableCell>
                <TableCell>{row.warehouse}</TableCell>
                <TableCell className="text-right">{row.available}</TableCell>
                <TableCell className="text-right">{row.locked}</TableCell>
                <TableCell className="text-right">{row.dailyOut}</TableCell>
                <TableCell className="text-right">{row.daysLeft} 天</TableCell>
                <TableCell>
                  <StatusBadge status={row.status} />
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1">
                    <Button variant="ghost" size="icon" className="size-8" aria-label="查看">
                      <Eye className="size-4" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8" aria-label="编辑">
                      <Pencil className="size-4" aria-hidden="true" />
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
