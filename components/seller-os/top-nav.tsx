"use client"

import { useState } from "react"
import { Bell, CircleUser, Cloud } from "lucide-react"
import { NAV_MODULES } from "@/lib/nav-config"
import { cn } from "@/lib/utils"

interface TopNavProps {
  activeModule: string
  onNavigate: (moduleKey: string, itemKey: string) => void
}

export function TopNav({ activeModule, onNavigate }: TopNavProps) {
  const [hovered, setHovered] = useState<string | null>(null)
  const hoveredModule = NAV_MODULES.find((m) => m.key === hovered)

  return (
    <header className="relative z-50 bg-primary text-primary-foreground">
      <div className="flex h-14 items-center gap-6 px-6">
        <div className="flex items-center gap-2">
          <Cloud className="size-7" aria-hidden="true" />
          <span className="text-xl font-bold tracking-tight">SellerOS</span>
        </div>

        <nav aria-label="主导航" className="flex flex-1 items-center gap-1">
          {NAV_MODULES.map((mod) => {
            const Icon = mod.icon
            const isActive = activeModule === mod.key
            return (
              <div
                key={mod.key}
                className="relative"
                onMouseEnter={() => setHovered(mod.key)}
                onMouseLeave={() => setHovered(null)}
              >
                <button
                  type="button"
                  onClick={() => {
                    onNavigate(mod.key, mod.groups[0].items[0].key)
                    setHovered(null)
                  }}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-primary-foreground/20" : "hover:bg-primary-foreground/10",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {mod.label}
                </button>

                {hovered === mod.key && hoveredModule && (
                  <div className="absolute left-0 top-full pt-2">
                    <div className="w-max min-w-96 rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-xl">
                      <div className="flex flex-col gap-5">
                        {hoveredModule.groups.map((group, gi) => (
                          <div key={group.label}>
                            {gi > 0 && <div className="mb-5 border-t border-dashed border-border" />}
                            <div className="grid grid-cols-[7rem_1fr] gap-4">
                              <span className="text-sm font-semibold text-muted-foreground">{group.label}</span>
                              <div className="grid grid-cols-2 gap-x-12 gap-y-3">
                                {group.items.map((item) => (
                                  <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => {
                                      onNavigate(mod.key, item.key)
                                      setHovered(null)
                                    }}
                                    className="text-left text-sm font-medium text-foreground transition-colors hover:text-primary"
                                  >
                                    {item.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        <div className="flex items-center gap-4">
          <button type="button" className="rounded-md p-1.5 hover:bg-primary-foreground/10" aria-label="通知">
            <Bell className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-medium hover:bg-primary-foreground/10"
          >
            <CircleUser className="size-5" aria-hidden="true" />
            个人中心
          </button>
        </div>
      </div>
    </header>
  )
}
