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
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Filter } from "lucide-react"
import { cn } from "@/lib/utils"

export type AgentStatus = "unknown" | "running" | "stopped"
export type CommandStatus = "unknown" | "success" | "failed" | "timeout"

export interface EquipmentData {
  id: string
  pc: string
  agentStatus: AgentStatus
  commandStatus: CommandStatus
  version: string
}

interface EquipmentTableProps {
  data: EquipmentData[]
  selectedPCs: string[]
  onSelectionChange: (selectedPCs: string[]) => void
  onGetConfig: (pc: string) => void
}

const agentStatusColors: Record<AgentStatus, string> = {
  unknown: "bg-muted text-muted-foreground",
  running: "bg-green-500/20 text-green-400 border-green-500/30",
  stopped: "bg-red-500/20 text-red-400 border-red-500/30",
}

const commandStatusColors: Record<CommandStatus, string> = {
  unknown: "bg-muted text-muted-foreground",
  success: "bg-green-500/20 text-green-400 border-green-500/30",
  failed: "bg-red-500/20 text-red-400 border-red-500/30",
  timeout: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
}

export function EquipmentTable({
  data,
  selectedPCs,
  onSelectionChange,
  onGetConfig,
}: EquipmentTableProps) {
  const [agentStatusFilter, setAgentStatusFilter] = useState<AgentStatus[]>([])
  const [commandStatusFilter, setCommandStatusFilter] = useState<CommandStatus[]>([])

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      if (agentStatusFilter.length > 0 && !agentStatusFilter.includes(item.agentStatus)) {
        return false
      }
      if (commandStatusFilter.length > 0 && !commandStatusFilter.includes(item.commandStatus)) {
        return false
      }
      return true
    })
  }, [data, agentStatusFilter, commandStatusFilter])

  const handleSelectAll = () => {
    if (selectedPCs.length === filteredData.length) {
      onSelectionChange([])
    } else {
      onSelectionChange(filteredData.map((item) => item.pc))
    }
  }

  const handleSelectPC = (pc: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedPCs, pc])
    } else {
      onSelectionChange(selectedPCs.filter((p) => p !== pc))
    }
  }

  const toggleAgentStatusFilter = (status: AgentStatus) => {
    if (agentStatusFilter.includes(status)) {
      setAgentStatusFilter(agentStatusFilter.filter((s) => s !== status))
    } else {
      setAgentStatusFilter([...agentStatusFilter, status])
    }
  }

  const toggleCommandStatusFilter = (status: CommandStatus) => {
    if (commandStatusFilter.includes(status)) {
      setCommandStatusFilter(commandStatusFilter.filter((s) => s !== status))
    } else {
      setCommandStatusFilter([...commandStatusFilter, status])
    }
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox
                checked={selectedPCs.length === filteredData.length && filteredData.length > 0}
                onCheckedChange={handleSelectAll}
              />
            </TableHead>
            <TableHead>Equipment PC</TableHead>
            <TableHead>
              <div className="flex items-center gap-2">
                Agent Status
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-6 w-6",
                        agentStatusFilter.length > 0 && "text-accent"
                      )}
                    >
                      <Filter className="h-3 w-3" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-48 p-2" align="start">
                    <div className="space-y-2">
                      {(["unknown", "running", "stopped"] as AgentStatus[]).map((status) => (
                        <div key={status} className="flex items-center space-x-2">
                          <Checkbox
                            id={`agent-${status}`}
                            checked={agentStatusFilter.includes(status)}
                            onCheckedChange={() => toggleAgentStatusFilter(status)}
                          />
                          <label htmlFor={`agent-${status}`} className="text-sm cursor-pointer">
                            {status}
                          </label>
                        </div>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </TableHead>
            <TableHead>
              <div className="flex items-center gap-2">
                Command Status
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-6 w-6",
                        commandStatusFilter.length > 0 && "text-accent"
                      )}
                    >
                      <Filter className="h-3 w-3" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-48 p-2" align="start">
                    <div className="space-y-2">
                      {(["unknown", "success", "failed", "timeout"] as CommandStatus[]).map((status) => (
                        <div key={status} className="flex items-center space-x-2">
                          <Checkbox
                            id={`command-${status}`}
                            checked={commandStatusFilter.includes(status)}
                            onCheckedChange={() => toggleCommandStatusFilter(status)}
                          />
                          <label htmlFor={`command-${status}`} className="text-sm cursor-pointer">
                            {status}
                          </label>
                        </div>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </TableHead>
            <TableHead>Version</TableHead>
            <TableHead>Config</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredData.map((item) => (
            <TableRow key={item.id} data-state={selectedPCs.includes(item.pc) ? "selected" : undefined}>
              <TableCell>
                <Checkbox
                  checked={selectedPCs.includes(item.pc)}
                  onCheckedChange={(checked) => handleSelectPC(item.pc, checked as boolean)}
                />
              </TableCell>
              <TableCell className="font-medium">{item.pc}</TableCell>
              <TableCell>
                <Badge variant="outline" className={agentStatusColors[item.agentStatus]}>
                  {item.agentStatus}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className={commandStatusColors[item.commandStatus]}>
                  {item.commandStatus}
                </Badge>
              </TableCell>
              <TableCell>{item.version}</TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onGetConfig(item.pc)}
                >
                  Get
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
