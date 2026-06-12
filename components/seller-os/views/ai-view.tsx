'use client'

import { useState } from 'react'
import {
  ImageIcon,
  Plus,
  Sparkles,
  Loader2,
  CheckCircle2,
  Circle,
  Wand2,
  Save,
  Link2,
  Import,
  SlidersHorizontal,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

const sellingPoints = [
  { label: '节省台面空间', checked: true },
  { label: '安装简单', checked: true },
  { label: '适合厨房和浴室', checked: true },
  { label: '结构稳固不晃动', checked: true },
]

const specs = ['三层结构', '免打孔安装', '承重 15kg', '防锈碳钢']

type TaskStep = { label: string; status: 'done' | 'active' | 'pending' }

export function AiView({ item }: { item: string }) {
  const [slots, setSlots] = useState(['主图 1'])
  const [activeSlot, setActiveSlot] = useState(0)
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [steps, setSteps] = useState<TaskStep[]>([
    { label: '商品档案已读取', status: 'done' },
    { label: '等待 Prompt 润色', status: 'pending' },
    { label: '等待生成图片', status: 'pending' },
  ])

  const handleGenerate = () => {
    setGenerating(true)
    setGenerated(false)
    setSteps([
      { label: '商品档案已读取', status: 'done' },
      { label: 'Prompt 润色中…', status: 'active' },
      { label: '等待生成图片', status: 'pending' },
    ])
    setTimeout(() => {
      setSteps([
        { label: '商品档案已读取', status: 'done' },
        { label: 'Prompt 润色完成', status: 'done' },
        { label: '图片生成中…', status: 'active' },
      ])
    }, 1500)
    setTimeout(() => {
      setSteps([
        { label: '商品档案已读取', status: 'done' },
        { label: 'Prompt 润色完成', status: 'done' },
        { label: '图片生成完成', status: 'done' },
      ])
      setGenerating(false)
      setGenerated(true)
    }, 3500)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 页头 */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">AI 图片设计</span>
          <h1 className="text-xl font-semibold text-foreground">规则化图片生产工作台</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm">
            <Import className="size-4" />
            导入商品档案
          </Button>
          <Button variant="outline" size="sm">
            <SlidersHorizontal className="size-4" />
            选择图片规则
          </Button>
          <Button size="sm" onClick={handleGenerate} disabled={generating}>
            {generating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            生成当前图槽
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[280px_1fr_300px]">
        {/* 左栏:商品档案 */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <ImageIcon className="size-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-muted-foreground">当前商品档案</span>
              <span className="text-sm font-semibold text-card-foreground">
                厨房多层置物架
              </span>
            </div>
          </div>

          {[
            { label: '平台 / 站点', value: 'Shopee · 印度尼西亚' },
            { label: '刊登语言', value: 'Indonesia' },
            { label: '类目', value: '家居收纳 / 厨房置物架' },
            { label: '一级变体', value: '颜色 · 4 个' },
          ].map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-0.5 rounded-lg border border-border p-3"
            >
              <span className="text-xs text-muted-foreground">{row.label}</span>
              <span className="text-sm font-medium text-card-foreground">{row.value}</span>
            </div>
          ))}

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-card-foreground">商品卖点</span>
            <div className="flex flex-wrap gap-2">
              {sellingPoints.map((p) => (
                <label
                  key={p.label}
                  className="flex items-center gap-1.5 rounded-md border border-border px-2 py-1.5 text-xs text-card-foreground"
                >
                  <Checkbox defaultChecked={p.checked} className="size-3.5" />
                  {p.label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-card-foreground">规格信息</span>
            <div className="flex flex-wrap gap-2">
              {specs.map((s) => (
                <span
                  key={s}
                  className="rounded-md border border-border px-2 py-1 text-xs text-muted-foreground"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 中栏:图槽与 Prompt 定义 */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <span className="text-sm font-semibold text-card-foreground">图槽</span>
            <div className="flex flex-col gap-2">
              {slots.map((slot, i) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setActiveSlot(i)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium transition-colors',
                    activeSlot === i
                      ? 'border-primary bg-accent text-accent-foreground'
                      : 'border-border text-card-foreground hover:bg-muted',
                  )}
                >
                  <span className="flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    {i + 1}
                  </span>
                  {slot}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSlots((prev) => [...prev, `主图 ${prev.length + 1}`])}
                className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-input px-4 py-3 text-sm text-primary transition-colors hover:bg-accent"
              >
                <Plus className="size-4" />
                新增图槽
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <ImageIcon className="size-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">当前图槽</span>
                <span className="text-sm font-semibold text-card-foreground">
                  {slots[activeSlot]}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">生成模型</span>
                <Select defaultValue="GPT-image-2 Medium">
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GPT-image-2 Medium">GPT-image-2 Medium</SelectItem>
                    <SelectItem value="Nano Banana 2">Nano Banana 2</SelectItem>
                    <SelectItem value="FLUX 1.1 Pro">FLUX 1.1 Pro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">润色模型</span>
                <Select defaultValue="GPT-4.1">
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GPT-4.1">GPT-4.1</SelectItem>
                    <SelectItem value="Claude Sonnet 4.5">Claude Sonnet 4.5</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">尺寸比例</span>
                <Select defaultValue="1:1">
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1:1">1:1</SelectItem>
                    <SelectItem value="3:4">3:4</SelectItem>
                    <SelectItem value="16:9">16:9</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">图片定义</span>
              <Textarea
                defaultValue="为 主图 1 生成适合 Shopee 的电商图片,主体来自商品档案,不改变商品结构。"
                className="min-h-20 resize-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">风格定义</span>
              <Textarea
                defaultValue="干净电商风格,画面明亮,商品主体清晰,背景不抢主体,适合跨境平台展示。"
                className="min-h-20 resize-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">禁止事项</span>
              <Textarea
                defaultValue="禁止改变商品结构;禁止虚构配件;禁止夸张文字;禁止出现平台水印、品牌侵权元素和错误规格。"
                className="min-h-20 resize-none"
              />
            </div>

            <div className="flex flex-col gap-2 rounded-lg bg-muted p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  润色后 Prompt
                </span>
                <Button size="sm" variant="default" className="h-7 text-xs">
                  <Wand2 className="size-3.5" />
                  润色 Prompt
                </Button>
              </div>
              <p className="text-sm text-card-foreground">
                {generated
                  ? '明亮摄影棚环境下的三层碳钢厨房置物架,白色背景,商品居中,柔和阴影,突出免打孔安装结构与防锈材质,Shopee 电商主图风格,1:1 构图。'
                  : '主图 1:读取商品档案、卖点、规格和当前图片规则后生成最终 Prompt。'}
              </p>
            </div>
          </div>
        </div>

        {/* 右栏:生成结果 */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground">生成结果</span>
                <span className="text-sm font-semibold text-card-foreground">
                  {slots[activeSlot]}
                </span>
              </div>
            </div>

            <div className="flex aspect-square items-center justify-center rounded-xl border border-border bg-muted">
              {generating ? (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <span className="text-xs">正在生成…</span>
                </div>
              ) : generated ? (
                <div className="flex flex-col items-center gap-2 text-primary">
                  <CheckCircle2 className="size-8" />
                  <span className="text-xs">生成完成 · 预览已就绪</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <ImageIcon className="size-8" />
                  <span className="text-xs">生成图预览</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className={cn(
                    'flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border text-muted-foreground',
                    generated && n === 1
                      ? 'border-primary bg-accent text-accent-foreground'
                      : 'border-border',
                  )}
                >
                  <ImageIcon className="size-4" />
                  <span className="text-xs">{n}</span>
                </div>
              ))}
            </div>

            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              生成当前图槽
            </Button>
            <Button variant="outline" disabled={!generated}>
              <Save className="size-4" />
              保存到素材
            </Button>
            <Button variant="outline" disabled={!generated}>
              <Link2 className="size-4" />
              绑定到商品档案
            </Button>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
            <span className="text-sm font-semibold text-card-foreground">任务状态</span>
            <div className="flex flex-col gap-2.5">
              {steps.map((step) => (
                <div key={step.label} className="flex items-center gap-2 text-sm">
                  {step.status === 'done' ? (
                    <CheckCircle2 className="size-4 shrink-0 text-success" />
                  ) : step.status === 'active' ? (
                    <Loader2 className="size-4 shrink-0 animate-spin text-primary" />
                  ) : (
                    <Circle className="size-4 shrink-0 text-muted-foreground" />
                  )}
                  <span
                    className={cn(
                      step.status === 'pending'
                        ? 'text-muted-foreground'
                        : 'text-card-foreground',
                    )}
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
