"use client"

import React from "react"

import { useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ProcessSegment } from "./state-chart"

export interface LotProgressData {
  lot: string
  stepId: string
  ppid: string
  process: "pre" | "main" | "post"
  startTime: number
  endTime: number
  reportUrl?: string
}

interface LotProgressTableProps {
  data: LotProgressData[]
  selectedSegment: ProcessSegment | null
  onSelectRow: (segment: ProcessSegment) => void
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

export function LotProgressTable({ data, selectedSegment, onSelectRow }: LotProgressTableProps) {
  const selectedRowRef = useRef<HTMLTableRowElement>(null)

  useEffect(() => {
    if (selectedSegment && selectedRowRef.current) {
      selectedRowRef.current.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }, [selectedSegment])

  const isRowSelected = (item: LotProgressData) => {
    if (!selectedSegment) return false
    return (
      selectedSegment.lot === item.lot &&
      selectedSegment.process === item.process &&
      selectedSegment.startTime === item.startTime
    )
  }

  const handleRowClick = (item: LotProgressData) => {
    onSelectRow({
      lot: item.lot,
      stepId: item.stepId,
      ppid: item.ppid,
      process: item.process,
      startTime: item.startTime,
      endTime: item.endTime,
      startPercent: 0,
      widthPercent: 0,
    })
  }

  const handleViewReport = (e: React.MouseEvent, url: string) => {
    e.stopPropagation()
    window.open(url, "_blank", "noopener,noreferrer")
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Lot Progress Information</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-72">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">LOT</TableHead>
                <TableHead className="w-[100px]">StepID</TableHead>
                <TableHead className="w-[100px]">PPID</TableHead>
                <TableHead className="w-[80px]">Process</TableHead>
                <TableHead className="w-[180px]">Start</TableHead>
                <TableHead className="w-[180px]">End</TableHead>
                <TableHead className="w-[80px]">Report</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    Select an equipment to view lot progress
                  </TableCell>
                </TableRow>
              ) : (
                data.map((item, index) => {
                  const selected = isRowSelected(item)
                  return (
                    <TableRow
                      key={`${item.lot}-${item.process}-${item.startTime}-${index}`}
                      ref={selected ? selectedRowRef : null}
                      className={cn(
                        "cursor-pointer transition-colors",
                        selected && "bg-primary/10 hover:bg-primary/20"
                      )}
                      onClick={() => handleRowClick(item)}
                    >
                      <TableCell className="font-medium">{item.lot}</TableCell>
                      <TableCell>{item.stepId}</TableCell>
                      <TableCell>{item.ppid}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded text-xs font-medium text-white",
                            item.process === "pre" && "bg-cyan-500",
                            item.process === "main" && "bg-emerald-500",
                            item.process === "post" && "bg-amber-500"
                          )}
                        >
                          {item.process}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">{formatTimestamp(item.startTime)}</TableCell>
                      <TableCell className="text-sm">{formatTimestamp(item.endTime)}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs bg-transparent"
                          onClick={(e) =>
                            handleViewReport(
                              e,
                              item.reportUrl ||
                                `https://example.com/report/${item.lot}/${item.stepId}/${item.process}`
                            )
                          }
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
