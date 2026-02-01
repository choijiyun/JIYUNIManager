"use client"

import React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Wrench, Clock, AlertTriangle, MapPin } from "lucide-react"

export type EquipmentStatus = "RUN" | "PM" | "IDLE" | "ALARM" | "LOCAL"

interface StatusSummaryProps {
  statusCounts: Record<EquipmentStatus, number>
}

const statusConfig: Record<EquipmentStatus, { label: string; icon: React.ElementType; color: string; bgColor: string }> = {
  RUN: { label: "RUN", icon: Activity, color: "text-green-400", bgColor: "bg-green-500/10" },
  PM: { label: "PM", icon: Wrench, color: "text-blue-400", bgColor: "bg-blue-500/10" },
  IDLE: { label: "IDLE", icon: Clock, color: "text-yellow-400", bgColor: "bg-yellow-500/10" },
  ALARM: { label: "ALARM", icon: AlertTriangle, color: "text-red-400", bgColor: "bg-red-500/10" },
  LOCAL: { label: "LOCAL", icon: MapPin, color: "text-purple-400", bgColor: "bg-purple-500/10" },
}

export function StatusSummary({ statusCounts }: StatusSummaryProps) {
  const total = Object.values(statusCounts).reduce((sum, count) => sum + count, 0)

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Equipment Status Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {(Object.keys(statusConfig) as EquipmentStatus[]).map((status) => {
            const config = statusConfig[status]
            const count = statusCounts[status] || 0
            const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : "0"
            const Icon = config.icon

            return (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-md ${config.bgColor}`}>
                    <Icon className={`h-4 w-4 ${config.color}`} />
                  </div>
                  <span className="text-sm font-medium">{config.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${config.bgColor.replace("/10", "/50")}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold w-8 text-right">{count}</span>
                </div>
              </div>
            )
          })}
          <div className="pt-3 border-t flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">Total</span>
            <span className="text-sm font-semibold">{total}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
