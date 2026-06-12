"use client"

import { Suspense, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { TopNav } from "@/components/seller-os/top-nav"
import { Sidebar } from "@/components/seller-os/sidebar"
import { getModule, getDefaultItem } from "@/lib/nav-config"
import { ProductsView } from "@/components/seller-os/views/products-view"
import { OrdersView } from "@/components/seller-os/views/orders-view"
import { MarketingView } from "@/components/seller-os/views/marketing-view"
import { AssetsView } from "@/components/seller-os/views/assets-view"
import { AiView } from "@/components/seller-os/views/ai-view"
import { WarehouseView } from "@/components/seller-os/views/warehouse-view"
import { SettingsView } from "@/components/seller-os/views/settings-view"
import { OperationView } from "@/components/seller-os/views/operation-view"
import { DataView } from "@/components/seller-os/views/data-view"
import { AnalyticsView } from "@/components/seller-os/views/analytics-view"

function ModuleContent({ moduleKey, item }: { moduleKey: string; item: string }) {
  switch (moduleKey) {
    case "products":
      return <ProductsView itemKey={item} />
    case "orders":
      return <OrdersView itemKey={item} />
    case "marketing":
      return <MarketingView itemKey={item} />
    case "assets":
      return <AssetsView item={item} />
    case "ai":
      return <AiView item={item} />
    case "warehouse":
      return <WarehouseView item={item} />
    case "settings":
      return <SettingsView item={item} />
    case "operation":
      return <OperationView item={item} />
    case "analytics":
      return <AnalyticsView item={item} />
    case "data":
    default:
      return <DataView />
  }
}

function SellerOSApp() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const moduleKey = searchParams.get("module") ?? "data"
  const mod = getModule(moduleKey)
  const item = searchParams.get("item") ?? (mod ? getDefaultItem(mod) : "")

  const navigate = useCallback(
    (m: string, i?: string) => {
      const target = getModule(m)
      const targetItem = i ?? (target ? getDefaultItem(target) : undefined)
      router.push(targetItem ? `/?module=${m}&item=${encodeURIComponent(targetItem)}` : `/?module=${m}`)
    },
    [router],
  )

  const showSidebar = moduleKey !== "data"

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TopNav activeModule={moduleKey} onNavigate={navigate} />
      <div className="flex flex-1">
        {showSidebar && mod && <Sidebar module={mod} activeItem={item} onSelect={(i) => navigate(moduleKey, i)} />}
        <main className="min-w-0 flex-1 p-6">
          <ModuleContent moduleKey={moduleKey} item={item} />
        </main>
      </div>
    </div>
  )
}

export default function Page() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-background" />}>
      <SellerOSApp />
    </Suspense>
  )
}
