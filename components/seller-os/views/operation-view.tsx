"use client"

import { useState } from "react"
import { Plus, Eye, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { COLLECTIONS } from "@/lib/mock-data"
import { PageHeader, SearchToolbar, StatusBadge, PaginationFooter, PlaceholderView } from "@/components/seller-os/shared"

export function OperationView({ item }: { item: string }) {
  const [search, setSearch] = useState("")

  if (item !== "商品采集") {
    return <PlaceholderView title={item} note={`「${item}」属于框架占位页,可参照商品采集的列表规范继续设计。`} />
  }

  const filtered = COLLECTIONS.filter((c) => c.id.includes(search) || c.keyword.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        module="运营"
        title="商品采集"
        description="运营模块用于选品、采集、分析和规则判断,后续接采集与分析 API。"
        actions={
          <Button>
            <Plus className="size-4" aria-hidden="true" />
            新增商品采集
          </Button>
        }
      />

      <SearchToolbar placeholder="搜索编号、关键词、对象、规则" value={search} onChange={setSearch}>
        <Select defaultValue="全部来源">
          <SelectTrigger className="w-32 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部来源">全部来源</SelectItem>
            <SelectItem value="TikTok 热榜">TikTok 热榜</SelectItem>
            <SelectItem value="Shopee 榜单">Shopee 榜单</SelectItem>
            <SelectItem value="竞品链接">竞品链接</SelectItem>
            <SelectItem value="手动录入">手动录入</SelectItem>
          </SelectContent>
        </Select>
        <Select defaultValue="全部状态">
          <SelectTrigger className="w-32 bg-card">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部状态">全部状态</SelectItem>
            <SelectItem value="待分析">待分析</SelectItem>
            <SelectItem value="已入库">已入库</SelectItem>
            <SelectItem value="已转新品">已转新品</SelectItem>
            <SelectItem value="已淘汰">已淘汰</SelectItem>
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
              <TableHead>采集编号</TableHead>
              <TableHead>关键词/链接</TableHead>
              <TableHead>来源</TableHead>
              <TableHead>类目</TableHead>
              <TableHead>价格段</TableHead>
              <TableHead className="text-right">机会评分</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>负责人</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <Checkbox aria-label={`选择 ${row.id}`} />
                </TableCell>
                <TableCell className="font-medium text-card-foreground">{row.id}</TableCell>
                <TableCell>{row.keyword}</TableCell>
                <TableCell>{row.source}</TableCell>
                <TableCell>{row.category}</TableCell>
                <TableCell>{row.priceRange}</TableCell>
                <TableCell className="text-right font-medium text-card-foreground">{row.score}</TableCell>
                <TableCell>
                  <StatusBadge status={row.status} />
                </TableCell>
                <TableCell>{row.owner}</TableCell>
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
