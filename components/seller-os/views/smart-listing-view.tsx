"use client"

/**
 * 智能上架 — 队列流水线(商品闭环的组装车间)
 *
 * 闭环链路:新品开发 →(转档案)→ 商品档案 →(送入队列)→ 智能上架 → 发布商品/在线商品
 *
 * 执行模型(与产品定义对齐):
 * - 队列化执行,不直接打 API(限流保护 + 断点续跑)
 * - 五步流水线:提取资料 → 生成图片 → 生成文案 → 算价 → 组装提交
 * - 图片:单图槽重试,耗尽跳过(缺图非致命);文案:只重试禁止跳过,耗尽挂起
 * - 算价:纯本地计算(成本 + 定价规则 + 店铺费率 + 利润率/折扣率),零外部依赖
 * - 双终点:直接上架 / 上架草稿(草稿暂停在提交步,人工确认放行)
 * - 防同质化:每次执行实时润色出新 Prompt 方案(promptVariant 挂任务,不挂规则)
 *
 * TODO(API-INTEGRATION): 本视图为 [MOCK] 队列演示。真实接入点:
 * - 图片/文案生成:AI 生成服务(读取 AI 中心规则的转译 Prompt → 实时润色 → 调用生成模型)
 * - 组装提交:各平台商品发布 API(TikTok Shop / Shopee / Amazon,按店铺授权)
 * - 队列本体:服务端任务队列(并发/速率控制、断点续跑、状态持久化),前端仅轮询/订阅状态
 */

import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock,
  ImageIcon,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { PageHeader, PaginationFooter, SearchToolbar } from "@/components/seller-os/shared"
import {
  LISTING_TASKS,
  LISTING_TASK_STATUSES,
  type ListingStep,
  type ListingTask,
  type ListingTaskStatus,
} from "@/lib/mock-data"

const STATUS_TONE: Record<ListingTaskStatus, string> = {
  排队中: "bg-muted text-muted-foreground",
  执行中: "bg-chart-4/15 text-chart-4",
  待确认: "bg-warning/15 text-warning",
  挂起: "bg-destructive/10 text-destructive",
  已上架: "bg-success/15 text-success",
}

function StepIcon({ step }: { step: ListingStep }) {
  if (step.status === "完成") return <Check className="size-3.5 text-success" aria-hidden="true" />
  if (step.status === "部分完成") return <Check className="size-3.5 text-warning" aria-hidden="true" />
  if (step.status === "进行中") return <Loader2 className="size-3.5 animate-spin text-chart-4" aria-hidden="true" />
  if (step.status === "失败") return <CircleAlert className="size-3.5 text-destructive" aria-hidden="true" />
  return <Clock className="size-3.5 text-muted-foreground/50" aria-hidden="true" />
}

/** 流水线详情:五步状态 + 图片槽进度 + 文案重试 + 算价说明 + 终点操作 */
function PipelineDetail({ task }: { task: ListingTask }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-muted/30 p-4">
      {/* 五步流水线 */}
      <ol className="flex flex-col gap-2.5">
        {task.steps.map((step, i) => (
          <li key={step.key} className="flex items-start gap-2.5">
            <span
              className={cn(
                "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border",
                step.status === "完成" && "border-success/40 bg-success/10",
                step.status === "部分完成" && "border-warning/40 bg-warning/10",
                step.status === "进行中" && "border-chart-4/40 bg-chart-4/10",
                step.status === "失败" && "border-destructive/40 bg-destructive/10",
                step.status === "等待" && "border-border bg-card",
              )}
            >
              <StepIcon step={step} />
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
                {i + 1}. {step.label}
                {step.key === "images" && (
                  <span className="text-xs font-normal text-muted-foreground">
                    单槽重试,耗尽可跳过 · {task.imageSlots.done}/{task.imageSlots.total} 张
                    {task.imageSlots.skipped > 0 && `,跳过 ${task.imageSlots.skipped} 槽`}
                    {task.imageSlots.retries > 0 && `,累计重试 ${task.imageSlots.retries} 次`}
                  </span>
                )}
                {step.key === "copy" && (
                  <span className="text-xs font-normal text-muted-foreground">
                    只重试禁止跳过{task.copyRetries > 0 && ` · 已重试 ${task.copyRetries}/3`}
                  </span>
                )}
                {step.key === "pricing" && (
                  <span className="text-xs font-normal text-muted-foreground">本地计算,零外部依赖</span>
                )}
              </span>
              {step.note && <span className="text-xs text-muted-foreground">{step.note}</span>}
            </div>
          </li>
        ))}
      </ol>

      {/* 图片槽可视化 */}
      <div className="flex flex-wrap items-center gap-1.5">
        <ImageIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
        {Array.from({ length: task.imageSlots.total }).map((_, i) => {
          const isDone = i < task.imageSlots.done
          const isSkipped = i >= task.imageSlots.total - task.imageSlots.skipped
          return (
            <span
              key={i}
              className={cn(
                "flex size-7 items-center justify-center rounded border text-[10px]",
                isDone && !isSkipped && "border-success/40 bg-success/10 text-success",
                isSkipped && "border-dashed border-muted-foreground/40 bg-muted text-muted-foreground/60",
                !isDone && !isSkipped && "border-border bg-card text-muted-foreground/40",
              )}
              title={isSkipped ? "重试耗尽,已跳过" : isDone ? "已生成" : "待生成"}
            >
              {isSkipped ? "跳" : isDone ? <Check className="size-3" aria-hidden="true" /> : i + 1}
            </span>
          )
        })}
      </div>

      {/* 本次润色方案(防同质化) + 算价结果 */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          本次润色方案:<span className="text-foreground">{task.promptVariant}</span>
        </span>
        <span className="text-muted-foreground">
          算价:利润率 {task.profitRate}% / 折扣 {task.discountRate}% →{" "}
          <span className="font-medium text-foreground">{task.computedPrice}</span>
        </span>
      </div>

      {/* 终点操作:按任务状态出现 */}
      <div className="flex flex-wrap gap-2">
        {task.status === "待确认" && (
          <>
            <Button className="h-8 gap-1.5 text-xs">
              <Send className="size-3.5" aria-hidden="true" />
              确认放行,提交上架
            </Button>
            <Button variant="outline" className="h-8 gap-1.5 bg-card text-xs">
              <RotateCcw className="size-3.5" aria-hidden="true" />
              重新生成(新润色方案)
            </Button>
          </>
        )}
        {task.status === "挂起" && (
          <Button variant="outline" className="h-8 gap-1.5 bg-card text-xs">
            <RotateCcw className="size-3.5" aria-hidden="true" />
            从断点恢复(重试文案步骤)
          </Button>
        )}
        {task.status === "已上架" && (
          <span className="flex items-center gap-1.5 text-xs text-success">
            <Check className="size-3.5" aria-hidden="true" />
            已发布,可在「在线商品」查看
          </span>
        )}
      </div>
    </div>
  )
}

export function SmartListingView() {
  const [tasks] = useState<ListingTask[]>(LISTING_TASKS)
  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<ListingTaskStatus | "全部">("全部")
  const [expanded, setExpanded] = useState<string | null>("LT-0002")

  const filtered = useMemo(
    () =>
      tasks.filter(
        (t) =>
          (statusFilter === "全部" || t.status === statusFilter) &&
          (t.spuName.toLowerCase().includes(query.toLowerCase()) ||
            t.id.toLowerCase().includes(query.toLowerCase()) ||
            t.archiveId.toLowerCase().includes(query.toLowerCase())),
      ),
    [tasks, query, statusFilter],
  )

  const countByStatus = useMemo(() => {
    const m = new Map<string, number>()
    for (const t of tasks) m.set(t.status, (m.get(t.status) ?? 0) + 1)
    return m
  }, [tasks])

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        module="商品"
        title="智能上架"
        description="队列流水线:读取档案原料 + AI 中心规则 → 实时润色生成图片/文案 → 本地算价 → 组装提交(直接上架 / 草稿待确认)"
      />

      {/* 状态 Tab */}
      <div className="flex flex-wrap gap-2">
        {(["全部", ...LISTING_TASK_STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            aria-pressed={statusFilter === s}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs transition-colors",
              statusFilter === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/50",
            )}
          >
            {s}
            <span className="ml-1 opacity-75">{s === "全部" ? tasks.length : (countByStatus.get(s) ?? 0)}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
        <SearchToolbar placeholder="搜索任务编号 / SPU 名称 / 档案编号" value={query} onChange={setQuery} />
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8" />
                <TableHead>任务</TableHead>
                <TableHead>来源档案</TableHead>
                <TableHead>目标店铺</TableHead>
                <TableHead>模式</TableHead>
                <TableHead>流水线进度</TableHead>
                <TableHead>算价结果</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => {
                const doneSteps = t.steps.filter((s) => s.status === "完成" || s.status === "部分完成").length
                const isOpen = expanded === t.id
                return (
                  <>
                    <TableRow
                      key={t.id}
                      className="cursor-pointer"
                      onClick={() => setExpanded(isOpen ? null : t.id)}
                      aria-expanded={isOpen}
                    >
                      <TableCell>
                        {isOpen ? (
                          <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium text-foreground">{t.spuName}</span>
                          <span className="text-xs text-muted-foreground">
                            {t.id} · {t.createdAt}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{t.archiveId}</TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-foreground">{t.store}</span>
                          <span className="text-xs text-muted-foreground">
                            {t.platform} · {t.market}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            "border-transparent font-normal",
                            t.mode === "直接上架" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                          )}
                        >
                          {t.mode}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                t.status === "挂起" ? "bg-destructive" : "bg-primary",
                              )}
                              style={{ width: `${(doneSteps / 5) * 100}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">{doneSteps}/5</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground">{t.computedPrice}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("border-transparent", STATUS_TONE[t.status])}>
                          {t.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                    {isOpen && (
                      <TableRow key={`${t.id}-detail`} className="hover:bg-transparent">
                        <TableCell colSpan={8} className="bg-muted/20 p-3">
                          <PipelineDetail task={t} />
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                )
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                    暂无任务。在「商品档案」中将就绪档案送入智能上架
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <PaginationFooter total={filtered.length} />
      </div>
    </div>
  )
}
