"use client"

import { useState } from "react"
import { Upload, FolderPlus, Folder, ImageIcon, Video, FileText, Trash2, CheckCircle2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { ASSETS, ASSET_FOLDERS } from "@/lib/mock-data"
import { PaginationFooter } from "@/components/seller-os/shared"

const ICON_COLORS: Record<string, string> = {
  "bg-sky-100": "text-sky-500",
  "bg-amber-100": "text-amber-500",
  "bg-violet-100": "text-violet-500",
  "bg-emerald-100": "text-emerald-500",
}

type UploadingFile = {
  name: string
  size: string
  progress: number
  done: boolean
}

export function AssetsView({ item }: { item: string }) {
  const [activeFolder, setActiveFolder] = useState("全部素材")
  const [selected, setSelected] = useState<string[]>([])
  const [uploadOpen, setUploadOpen] = useState(false)
  const [folderOpen, setFolderOpen] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState<UploadingFile[]>([])

  const filtered = activeFolder === "全部素材" ? ASSETS : ASSETS.filter((a) => a.folder === activeFolder)

  const toggle = (id: string) => setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const simulateUpload = () => {
    const demo: UploadingFile[] = [
      { name: "夏季新品主图.png", size: "2.1 MB", progress: 0, done: false },
      { name: "场景展示图.jpg", size: "3.4 MB", progress: 0, done: false },
    ]
    setUploading(demo)
    demo.forEach((_, i) => {
      let p = 0
      const timer = setInterval(() => {
        p += Math.random() * 25
        setUploading((prev) => prev.map((f, idx) => (idx === i ? { ...f, progress: Math.min(100, p), done: p >= 100 } : f)))
        if (p >= 100) clearInterval(timer)
      }, 400)
    })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 容量卡片 */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-baseline gap-3">
            <h2 className="text-base font-semibold text-card-foreground">素材容量</h2>
            <span className="text-xs text-muted-foreground">专业版套餐自动分配</span>
          </div>
          <div className="flex items-center gap-3">
            <Progress value={76.8} className="h-2 max-w-md flex-1" />
            <span className="text-sm font-medium text-card-foreground">384 / 500 MB</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setFolderOpen(true)}>
            <FolderPlus className="size-4" aria-hidden="true" />
            新建文件夹
          </Button>
          <Button onClick={() => setUploadOpen(true)}>
            <Upload className="size-4" aria-hidden="true" />
            上传素材
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        {/* 文件夹列表 */}
        <nav className="flex w-full flex-col gap-1 rounded-xl border border-border bg-card p-3 lg:w-56" aria-label="素材文件夹">
          {ASSET_FOLDERS.map((folder) => (
            <button
              key={folder}
              type="button"
              onClick={() => setActiveFolder(folder)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors",
                activeFolder === folder ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-muted",
              )}
            >
              <Folder className="size-4 shrink-0" aria-hidden="true" />
              {folder}
            </button>
          ))}
        </nav>

        {/* 素材网格 */}
        <div className="flex flex-1 flex-col gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox
                checked={selected.length === filtered.length && filtered.length > 0}
                onCheckedChange={(v) => setSelected(v ? filtered.map((a) => a.id) : [])}
              />
              全选当前页
            </label>
            <Button variant="outline" size="sm" disabled={selected.length === 0} className="bg-transparent text-destructive hover:text-destructive">
              <Trash2 className="size-4" aria-hidden="true" />
              删除选中
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
            {filtered.map((asset) => {
              const Icon = asset.type === "视频" ? Video : asset.type === "文案" ? FileText : ImageIcon
              return (
                <div
                  key={asset.id}
                  className={cn(
                    "group relative flex flex-col overflow-hidden rounded-xl border transition-shadow hover:shadow-md",
                    selected.includes(asset.id) ? "border-primary ring-1 ring-primary" : "border-border",
                  )}
                >
                  <div className={cn("relative flex aspect-[4/3] items-center justify-center", asset.color, ICON_COLORS[asset.color])}>
                    <Icon className="size-8" aria-hidden="true" />
                    <span className="absolute left-2 top-2">
                      <Checkbox
                        checked={selected.includes(asset.id)}
                        onCheckedChange={() => toggle(asset.id)}
                        className="bg-card"
                        aria-label={`选择 ${asset.name}`}
                      />
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 p-3">
                    <span className="truncate text-sm font-medium text-card-foreground">{asset.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {asset.folder} · {asset.size}
                    </span>
                    <span className="text-xs text-muted-foreground">{asset.date}</span>
                  </div>
                </div>
              )
            })}
          </div>

          <PaginationFooter total={filtered.length} />
        </div>
      </div>

      {/* 上传弹窗 */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>上传素材</DialogTitle>
          </DialogHeader>
          <div
            role="button"
            tabIndex={0}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              simulateUpload()
            }}
            onClick={simulateUpload}
            onKeyDown={(e) => e.key === "Enter" && simulateUpload()}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-10 text-center transition-colors",
              dragging ? "border-primary bg-accent" : "border-input hover:border-primary/50",
            )}
          >
            <Upload className="size-8 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">点击或拖拽文件到此处上传</p>
            <p className="text-xs text-muted-foreground">支持 PNG、JPG、MP4、PDF,单文件不超过 20 MB</p>
          </div>

          {uploading.length > 0 && (
            <div className="flex flex-col gap-3">
              {uploading.map((f) => (
                <div key={f.name} className="flex items-center gap-3 rounded-lg border border-border p-3">
                  {f.done ? (
                    <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden="true" />
                  ) : (
                    <Loader2 className="size-5 shrink-0 animate-spin text-primary" aria-hidden="true" />
                  )}
                  <div className="flex flex-1 flex-col gap-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-card-foreground">{f.name}</span>
                      <span className="text-xs text-muted-foreground">{f.size}</span>
                    </div>
                    <Progress value={f.progress} className="h-1.5" />
                  </div>
                </div>
              ))}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setUploadOpen(false)}>
              关闭
            </Button>
            <Button
              disabled={!uploading.some((f) => f.done)}
              onClick={() => {
                setUploadOpen(false)
                setUploading([])
              }}
            >
              完成
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新建文件夹弹窗 */}
      <Dialog open={folderOpen} onOpenChange={setFolderOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>新建文件夹</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="folder-name">文件夹名称</Label>
            <Input id="folder-name" placeholder="如:秋季新品素材" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFolderOpen(false)}>
              取消
            </Button>
            <Button onClick={() => setFolderOpen(false)}>创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
