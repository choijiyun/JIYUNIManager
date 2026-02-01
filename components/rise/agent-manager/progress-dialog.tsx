"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, Clock, Loader2 } from "lucide-react"
import type { CommandStatus } from "./equipment-table"

export interface ProgressItem {
  pc: string
  status: "pending" | "processing" | CommandStatus
}

interface ProgressDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  items: ProgressItem[]
  onComplete: (results: Record<string, CommandStatus>) => void
}

export function ProgressDialog({
  open,
  onOpenChange,
  title,
  items,
  onComplete,
}: ProgressDialogProps) {
  const [progressItems, setProgressItems] = useState<ProgressItem[]>([])
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (open && items.length > 0) {
      setProgressItems(items.map((item) => ({ ...item, status: "pending" })))
      setIsComplete(false)

      // Simulate processing each item
      const processItems = async () => {
        const results: Record<string, CommandStatus> = {}
        
        for (let i = 0; i < items.length; i++) {
          // Set current item to processing
          setProgressItems((prev) =>
            prev.map((item, idx) =>
              idx === i ? { ...item, status: "processing" } : item
            )
          )

          // Simulate processing delay
          await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 500))

          // Randomly assign result
          const resultOptions: CommandStatus[] = ["success", "failed", "timeout"]
          const result = resultOptions[Math.floor(Math.random() * resultOptions.length)]
          results[items[i].pc] = result

          setProgressItems((prev) =>
            prev.map((item, idx) =>
              idx === i ? { ...item, status: result } : item
            )
          )
        }

        setIsComplete(true)
        onComplete(results)
      }

      processItems()
    }
  }, [open, items, onComplete])

  const completedCount = progressItems.filter(
    (item) => item.status !== "pending" && item.status !== "processing"
  ).length
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0

  const getStatusIcon = (status: ProgressItem["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-muted-foreground" />
      case "processing":
        return <Loader2 className="h-4 w-4 text-accent animate-spin" />
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-400" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-400" />
      case "timeout":
        return <Clock className="h-4 w-4 text-yellow-400" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: ProgressItem["status"]) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary">Pending</Badge>
      case "processing":
        return <Badge variant="outline" className="border-accent text-accent">Processing</Badge>
      case "success":
        return <Badge variant="outline" className="border-green-500/30 bg-green-500/20 text-green-400">Success</Badge>
      case "failed":
        return <Badge variant="outline" className="border-red-500/30 bg-red-500/20 text-red-400">Failed</Badge>
      case "timeout":
        return <Badge variant="outline" className="border-yellow-500/30 bg-yellow-500/20 text-yellow-400">Timeout</Badge>
      default:
        return null
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{completedCount} / {items.length}</span>
            </div>
            <Progress value={progress} />
          </div>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {progressItems.map((item) => (
              <div
                key={item.pc}
                className="flex items-center justify-between p-2 rounded-md bg-muted/50"
              >
                <div className="flex items-center gap-2">
                  {getStatusIcon(item.status)}
                  <span className="text-sm font-medium">{item.pc}</span>
                </div>
                {getStatusBadge(item.status)}
              </div>
            ))}
          </div>
          {isComplete && (
            <p className="text-sm text-muted-foreground text-center">
              Operation completed. You can close this dialog.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
