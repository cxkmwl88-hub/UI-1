"use client"

import { useEffect, useMemo, useState } from "react"
import { ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { FLASH_SALES, OWNERS, PLATFORMS, PRODUCTS, STORES_SIMPLE, type FlashSale } from "@/lib/mock-data"

const EMPTY: FlashSale = {
  id: "",
  name: "",
  store: STORES_SIMPLE[0],
  platform: "TikTok Shop",
  status: "未开始",
  dateRange: "",
  startDate: "",
  endDate: "",
  productCount: 0,
  discount: 10,
  owner: OWNERS[0],
  productIds: [],
}

interface FlashSaleEditorProps {
  open: boolean
  sale: FlashSale | null
  onClose: () => void
  onSave: (sale: FlashSale) => void
}

export function FlashSaleEditor({ open, sale, onClose, onSave }: FlashSaleEditorProps) {
  const [draft, setDraft] = useState<FlashSale>(EMPTY)

  useEffect(() => {
    if (open) setDraft(sale ? { ...sale, productIds: [...sale.productIds] } : { ...EMPTY })
  }, [open, sale])

  const set = <K extends keyof FlashSale>(key: K, value: FlashSale[K]) => setDraft((d) => ({ ...d, [key]: value }))

  const toggleProduct = (id: string) => {
    set(
      "productIds",
      draft.productIds.includes(id) ? draft.productIds.filter((x) => x !== id) : [...draft.productIds, id],
    )
  }

  const dateRange = useMemo(() => {
    if (!draft.startDate || !draft.endDate) return draft.dateRange
    return `${draft.startDate.slice(5).replace("-", "/")} - ${draft.endDate.slice(5).replace("-", "/")}`
  }, [draft.startDate, draft.endDate, draft.dateRange])

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <SheetHeader className="border-b border-border px-6 py-4">
          <SheetTitle className="text-lg font-bold">{sale ? "编辑秒杀活动" : "新增秒杀活动"}</SheetTitle>
          {sale && <p className="text-xs text-muted-foreground">活动编号: {sale.id}</p>}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-foreground">活动信息</h3>
              <div className="flex flex-col gap-2">
                <Label htmlFor="fs-name">活动名称</Label>
                <Input
                  id="fs-name"
                  value={draft.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="如:夏季家居限时秒杀"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label>店铺</Label>
                  <Select value={draft.store} onValueChange={(v) => v && set("store", v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STORES_SIMPLE.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>平台</Label>
                  <Select value={draft.platform} onValueChange={(v) => set("platform", v as FlashSale["platform"])}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PLATFORMS.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="fs-start">开始日期</Label>
                  <Input id="fs-start" type="date" value={draft.startDate} onChange={(e) => set("startDate", e.target.value)} />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="fs-end">结束日期</Label>
                  <Input id="fs-end" type="date" value={draft.endDate} onChange={(e) => set("endDate", e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="fs-discount">让利比例(%)</Label>
                  <Input
                    id="fs-discount"
                    type="number"
                    min={1}
                    max={90}
                    value={draft.discount}
                    onChange={(e) => set("discount", Number(e.target.value) || 0)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label>负责人</Label>
                  <Select value={draft.owner} onValueChange={(v) => v && set("owner", v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OWNERS.map((o) => (
                        <SelectItem key={o} value={o}>
                          {o}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </section>

            <Separator />

            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">选择活动商品</h3>
                <span className="text-sm text-muted-foreground">已选 {draft.productIds.length} 个</span>
              </div>
              <div className="flex flex-col gap-2 rounded-lg border border-border p-2">
                {PRODUCTS.map((p) => (
                  <label
                    key={p.id}
                    className="flex cursor-pointer items-center gap-3 rounded-md p-2 transition-colors hover:bg-muted"
                  >
                    <Checkbox
                      checked={draft.productIds.includes(p.id)}
                      onCheckedChange={() => toggleProduct(p.id)}
                      aria-label={`选择商品 ${p.title}`}
                    />
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
                      <ImageIcon className="size-4" aria-hidden="true" />
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate text-sm font-medium text-foreground">{p.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {p.store} · {p.price}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </section>
          </div>
        </div>

        <SheetFooter className="flex-row justify-end gap-2 border-t border-border px-6 py-4">
          <Button variant="outline" onClick={onClose} className="bg-transparent">
            取消
          </Button>
          <Button
            disabled={!draft.name.trim()}
            onClick={() => {
              onSave({
                ...draft,
                id: draft.id || `MK-FS-${String(FLASH_SALES.length + 1).padStart(4, "0")}`,
                dateRange,
                productCount: draft.productIds.length,
              })
              onClose()
            }}
          >
            保存活动
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
