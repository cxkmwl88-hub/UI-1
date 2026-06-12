"use client"

import { MapPin, Package2, Phone, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { StatusBadge } from "@/components/seller-os/shared"
import type { Order } from "@/lib/mock-data"

interface OrderDetailProps {
  open: boolean
  order: Order | null
  onClose: () => void
}

export function OrderDetail({ open, order, onClose }: OrderDetailProps) {
  if (!order) return null

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <SheetHeader className="border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <SheetTitle className="text-lg font-bold">订单 {order.id}</SheetTitle>
            <StatusBadge status={order.status} dot />
          </div>
          <p className="text-xs text-muted-foreground">
            {order.store} · 更新于 {order.updatedAt}
          </p>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-6">
            {/* 商品明细 */}
            <section className="flex flex-col gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Package2 className="size-4 text-primary" aria-hidden="true" />
                商品明细
              </h3>
              <div className="flex flex-col gap-2 rounded-lg border border-border">
                {order.items.map((item) => (
                  <div key={item.sku} className="flex items-center justify-between gap-4 p-3">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">{item.name}</span>
                      <span className="text-xs text-muted-foreground">{item.sku}</span>
                    </div>
                    <div className="flex shrink-0 flex-col items-end">
                      <span className="text-sm font-semibold text-foreground">{item.price}</span>
                      <span className="text-xs text-muted-foreground">x {item.qty}</span>
                    </div>
                  </div>
                ))}
                <Separator />
                <div className="flex items-center justify-between p-3 pt-1">
                  <span className="text-sm text-muted-foreground">订单总额</span>
                  <span className="text-base font-bold text-foreground">{order.amount}</span>
                </div>
              </div>
            </section>

            {/* 收件信息 */}
            <section className="flex flex-col gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <MapPin className="size-4 text-primary" aria-hidden="true" />
                收件信息
              </h3>
              <div className="flex flex-col gap-2 rounded-lg border border-border p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">
                    {order.buyer} / {order.country}
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Phone className="size-3.5" aria-hidden="true" />
                    {order.phone}
                  </span>
                </div>
                <p className="leading-relaxed text-muted-foreground">{order.address}</p>
              </div>
            </section>

            {/* 物流 */}
            <section className="flex flex-col gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Truck className="size-4 text-primary" aria-hidden="true" />
                物流信息
              </h3>
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-border p-3 text-sm">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">物流渠道</span>
                  <span className="font-medium text-foreground">{order.logistics}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">运单号</span>
                  <span className="font-medium text-foreground">{order.trackingNo}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">负责人</span>
                  <span className="font-medium text-foreground">{order.owner}</span>
                </div>
              </div>
            </section>

            {/* 订单动态 */}
            <section className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-foreground">订单动态</h3>
              <ol className="flex flex-col">
                {order.timeline.map((t, i) => (
                  <li key={i} className="relative flex gap-3 pb-5 last:pb-0">
                    <div className="flex flex-col items-center">
                      <span
                        className={
                          i === 0 ? "mt-1 size-2.5 rounded-full bg-primary" : "mt-1 size-2.5 rounded-full bg-border"
                        }
                        aria-hidden="true"
                      />
                      {i < order.timeline.length - 1 && <span className="w-px flex-1 bg-border" aria-hidden="true" />}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">{t.event}</span>
                      <span className="text-xs text-muted-foreground">{t.time}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        <SheetFooter className="flex-row justify-end gap-2 border-t border-border px-6 py-4">
          <Button variant="outline" onClick={onClose} className="bg-transparent">
            关闭
          </Button>
          <Button variant="outline" className="bg-transparent">
            打印面单
          </Button>
          <Button>标记发货</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
