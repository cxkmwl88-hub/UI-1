"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { NavModule } from "@/lib/nav-config"
import { cn } from "@/lib/utils"

interface SidebarProps {
  module: NavModule
  activeItem: string
  onSelect: (itemKey: string) => void
}

export function Sidebar({ module: mod, activeItem, onSelect }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const Icon = mod.icon
  const items = mod.groups.flatMap((g) => g.items)

  if (collapsed) {
    return (
      <aside className="flex w-14 flex-col items-center border-r border-border bg-sidebar py-4">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="rounded-full border border-border bg-card p-1.5 text-muted-foreground hover:text-foreground"
          aria-label="展开侧边栏"
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-sidebar">
      <div className="flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2 font-semibold text-sidebar-foreground">
          <Icon className="size-5" aria-hidden="true" />
          {mod.label}
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="rounded-full border border-border bg-card p-1.5 text-muted-foreground hover:text-foreground"
          aria-label="收起侧边栏"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
      </div>
      <nav aria-label={`${mod.label}子菜单`} className="flex flex-col gap-1 px-3">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelect(item.key)}
            className={cn(
              "rounded-lg px-4 py-2.5 text-left text-sm font-medium transition-colors",
              activeItem === item.key
                ? "border border-accent bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  )
}
