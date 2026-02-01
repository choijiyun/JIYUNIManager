"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { EquipmentStatus } from "./status-summary"

export interface LotProgressEvent {
  lot: string
  stepId: string
  ppid: string
  process: "pre" | "main" | "post"
  action: "start" | "end"
  time: number
}

export interface ProcessSegment {
  lot: string
  stepId: string
  ppid: string
  process: "pre" | "main" | "post"
  startTime: number
  endTime: number
  startPercent: number
  widthPercent: number
}

interface EquipmentStateSegment {
  status: EquipmentStatus
  startPercent: number
  widthPercent: number
  startTime: number
  endTime: number
}

export interface StateChartData {
  equipmentId: string
  equipmentStates: EquipmentStateSegment[]
  processSegments: ProcessSegment[]
  timeRange: { min: number; max: number }
}

interface StateChartProps {
  data: StateChartData | null
  onSelectSegment: (segment: ProcessSegment | null) => void
  selectedSegment: ProcessSegment | null
}

const statusColors: Record<string, string> = {
  RUN: "bg-green-500",
  PM: "bg-blue-500",
  IDLE: "bg-yellow-500",
  ALARM: "bg-red-500",
  LOCAL: "bg-purple-500",
}

const processColors: Record<string, string> = {
  pre: "bg-cyan-500",
  main: "bg-emerald-500",
  post: "bg-amber-500",
}

function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000)
  return date.toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })
}

export function StateChart({ data, onSelectSegment, selectedSegment }: StateChartProps) {
  const [hoveredSegment, setHoveredSegment] = useState<ProcessSegment | null>(null)

  if (!data) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Equipment State Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 text-muted-foreground">
            Select an equipment to view state timeline
          </div>
        </CardContent>
      </Card>
    )
  }

  // Group segments by lot
  const lots = [...new Set(data.processSegments.map((s) => s.lot))]

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Equipment State Timeline - {data.equipmentId}</CardTitle>
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-cyan-500" />
              <span>Pre</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-emerald-500" />
              <span>Main</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-amber-500" />
              <span>Post</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <TooltipProvider delayDuration={0}>
          {/* Equipment Status Row */}
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground font-medium">Equipment Status</div>
            <div className="relative h-8 bg-muted rounded-md overflow-hidden">
              {data.equipmentStates.map((segment, idx) => (
                <Tooltip key={idx}>
                  <TooltipTrigger asChild>
                    <div
                      className={`absolute top-0 h-full ${statusColors[segment.status]} opacity-80 cursor-pointer hover:opacity-100 transition-opacity`}
                      style={{
                        left: `${segment.startPercent}%`,
                        width: `${segment.widthPercent}%`,
                      }}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="text-sm space-y-1">
                      <div className="font-medium">{segment.status}</div>
                      <div>Start: {formatTimestamp(segment.startTime)}</div>
                      <div>End: {formatTimestamp(segment.endTime)}</div>
                    </div>
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
          </div>

          {/* Lot Rows */}
          {lots.map((lot) => {
            const lotSegments = data.processSegments.filter((s) => s.lot === lot)
            return (
              <div key={lot} className="space-y-1">
                <div className="text-xs text-muted-foreground font-medium">Lot: {lot}</div>
                <div className="relative h-7 bg-muted/50 rounded-md overflow-hidden">
                  {lotSegments.map((segment, idx) => {
                    const isSelected =
                      selectedSegment &&
                      selectedSegment.lot === segment.lot &&
                      selectedSegment.process === segment.process &&
                      selectedSegment.startTime === segment.startTime
                    return (
                      <Tooltip key={idx}>
                        <TooltipTrigger asChild>
                          <div
                            className={`absolute top-0 h-full ${processColors[segment.process]} rounded cursor-pointer transition-all ${
                              isSelected
                                ? "ring-2 ring-primary ring-offset-1 opacity-100"
                                : "opacity-70 hover:opacity-100"
                            }`}
                            style={{
                              left: `${segment.startPercent}%`,
                              width: `${Math.max(segment.widthPercent, 1)}%`,
                            }}
                            onClick={() => onSelectSegment(segment)}
                            onMouseEnter={() => setHoveredSegment(segment)}
                            onMouseLeave={() => setHoveredSegment(null)}
                          />
                        </TooltipTrigger>
                        <TooltipContent side="top" className="z-50">
                          <div className="text-sm space-y-1">
                            <div className="font-medium">
                              {segment.lot} - {segment.process.toUpperCase()}
                            </div>
                            <div>StepID: {segment.stepId}</div>
                            <div>PPID: {segment.ppid}</div>
                            <div>Start: {formatTimestamp(segment.startTime)}</div>
                            <div>End: {formatTimestamp(segment.endTime)}</div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </TooltipProvider>

        {/* Time Scale */}
        <div className="flex justify-between text-xs text-muted-foreground pt-2 border-t">
          <span>{formatTimestamp(data.timeRange.min)}</span>
          <span>{formatTimestamp(data.timeRange.max)}</span>
        </div>

        {/* Status Legend */}
        <div className="flex items-center gap-4 text-xs pt-2 border-t">
          <span className="text-muted-foreground">Status:</span>
          {Object.entries(statusColors).map(([status, color]) => (
            <div key={status} className="flex items-center gap-1">
              <div className={`w-3 h-3 rounded ${color}`} />
              <span>{status}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
