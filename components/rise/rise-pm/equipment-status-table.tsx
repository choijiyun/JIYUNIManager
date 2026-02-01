"use client"

import { useState, useMemo } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Filter } from "lucide-react"
import { cn } from "@/lib/utils"
import type { EquipmentStatus } from "./status-summary"

export interface EquipmentStatusData {
  id: string
  model: string
  equipmentId: string
  status: EquipmentStatus
  elapsedSeconds: number
}

interface EquipmentStatusTableProps {
  data: EquipmentStatusData[]
  selectedEquipmentId: string | null
  onSelectEquipment: (id: string) => void
}

const statusColors: Record<EquipmentStatus, string> = {
  RUN: "bg-green-500/20 text-green-400 border-green-500/30",
  PM: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  IDLE: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  ALARM: "bg-red-500/20 text-red-400 border-red-500/30",
  LOCAL: "bg-purple-500/20 text-purple-400 border-purple-500/30",
}

function formatElapsedTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${hours}h${minutes}m${secs}s`
}

function getElapsedTimeColor(seconds: number): string {
  const hours = seconds / 3600
  if (hours < 1) return "text-green-400"
  if (hours < 4) return "text-yellow-400"
  if (hours < 8) return "text-orange-400"
  return "text-red-400"
}

export function EquipmentStatusTable({
  data,
  selectedEquipmentId,
  onSelectEquipment,
}: EquipmentStatusTableProps) {
  const [statusFilter, setStatusFilter] = useState<EquipmentStatus[]>([])

  const filteredData = useMemo(() => {
    if (statusFilter.length === 0) return data
    return data.filter((item) => statusFilter.includes(item.status))
  }, [data, statusFilter])

  const toggleStatusFilter = (status: EquipmentStatus) => {
    if (statusFilter.includes(status)) {
      setStatusFilter(statusFilter.filter((s) => s !== status))
    } else {
      setStatusFilter([...statusFilter, status])
    }
  }

  return (
    <div className="rounded-md border h-full flex flex-col">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Model</TableHead>
            <TableHead>Equipment ID</TableHead>
            <TableHead>
              <div className="flex items-center gap-2">
                Status
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-6 w-6",
                        statusFilter.length > 0 && "text-accent"
                      )}
                    >
                      <Filter className="h-3 w-3" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-48 p-2" align="start">
                    <div className="space-y-2">
                      {(["RUN", "PM", "IDLE", "ALARM", "LOCAL"] as EquipmentStatus[]).map((status) => (
                        <div key={status} className="flex items-center space-x-2">
                          <Checkbox
                            id={`status-${status}`}
                            checked={statusFilter.includes(status)}
                            onCheckedChange={() => toggleStatusFilter(status)}
                          />
                          <label htmlFor={`status-${status}`} className="text-sm cursor-pointer">
                            {status}
                          </label>
                        </div>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </TableHead>
            <TableHead>Elapsed Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredData.map((item) => (
            <TableRow
              key={item.id}
              className={cn(
                "cursor-pointer",
                selectedEquipmentId === item.id && "bg-muted"
              )}
              onClick={() => onSelectEquipment(item.id)}
            >
              <TableCell className="font-medium">{item.model}</TableCell>
              <TableCell>{item.equipmentId}</TableCell>
              <TableCell>
                <Badge variant="outline" className={statusColors[item.status]}>
                  {item.status}
                </Badge>
              </TableCell>
              <TableCell className={getElapsedTimeColor(item.elapsedSeconds)}>
                {formatElapsedTime(item.elapsedSeconds)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
