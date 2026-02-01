"use client"

import { useState, useEffect } from "react"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

// Data mappings
const modelsByProcess: Record<string, string[]> = {
  PHOTO: ["PHOTO_MODEL1", "PHOTO_MODEL2", "PHOTO_MODEL3"],
  CVD: ["CVD_MODEL1", "CVD_MODEL2", "CVD_MODEL3"],
  METAL: ["METAL_MODEL1", "METAL_MODEL2", "METAL_MODEL3"],
}

const divisionsByModel: Record<string, string[]> = {
  PHOTO_MODEL1: ["PHOTO_MODEL1_Division1", "PHOTO_MODEL1_Division2"],
  PHOTO_MODEL2: ["PHOTO_MODEL2_Division1", "PHOTO_MODEL2_Division2"],
  PHOTO_MODEL3: ["PHOTO_MODEL3_Division1", "PHOTO_MODEL3_Division2"],
  CVD_MODEL1: ["CVD_MODEL1_Division1", "CVD_MODEL1_Division2"],
  CVD_MODEL2: ["CVD_MODEL2_Division1", "CVD_MODEL2_Division2"],
  CVD_MODEL3: ["CVD_MODEL3_Division1", "CVD_MODEL3_Division2"],
  METAL_MODEL1: ["METAL_MODEL1_Division1", "METAL_MODEL1_Division2"],
  METAL_MODEL2: ["METAL_MODEL2_Division1", "METAL_MODEL2_Division2"],
  METAL_MODEL3: ["METAL_MODEL3_Division1", "METAL_MODEL3_Division2"],
}

interface AgentManagerSidebarProps {
  isCollapsed: boolean
  onCollapsedChange: (collapsed: boolean) => void
}

export function AgentManagerSidebar({ isCollapsed, onCollapsedChange }: AgentManagerSidebarProps) {
  const [agent, setAgent] = useState<string>("")
  const [process, setProcess] = useState<string>("")
  const [model, setModel] = useState<string>("")
  const [selectedDivisions, setSelectedDivisions] = useState<string[]>([])

  // Reset dependent selections when parent changes
  useEffect(() => {
    setModel("")
    setSelectedDivisions([])
  }, [process])

  useEffect(() => {
    setSelectedDivisions([])
  }, [model])

  const availableModels = process ? modelsByProcess[process] || [] : []
  const availableDivisions = model ? divisionsByModel[model] || [] : []

  const handleDivisionChange = (division: string, checked: boolean) => {
    if (checked) {
      setSelectedDivisions([...selectedDivisions, division])
    } else {
      setSelectedDivisions(selectedDivisions.filter((d) => d !== division))
    }
  }

  const handleSelectAllDivisions = () => {
    if (selectedDivisions.length === availableDivisions.length) {
      setSelectedDivisions([])
    } else {
      setSelectedDivisions([...availableDivisions])
    }
  }

  if (isCollapsed) {
    return (
      <div className="w-12 border-r bg-sidebar flex flex-col items-center py-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onCollapsedChange(false)}
          className="mb-4"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="w-72 border-r bg-sidebar flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="font-semibold text-sidebar-foreground">Filters</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onCollapsedChange(true)}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
      <div className="p-4 space-y-6 flex-1 overflow-y-auto">
        {/* Agent Select */}
        <div className="space-y-2">
          <Label className="text-sidebar-foreground">Agent</Label>
          <Select value={agent} onValueChange={setAgent}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Agent" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="EARS">EARS</SelectItem>
              <SelectItem value="SEAM">SEAM</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Process Select */}
        <div className="space-y-2">
          <Label className="text-sidebar-foreground">Process</Label>
          <Select value={process} onValueChange={setProcess}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Process" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PHOTO">PHOTO</SelectItem>
              <SelectItem value="CVD">CVD</SelectItem>
              <SelectItem value="METAL">METAL</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Model Select */}
        <div className="space-y-2">
          <Label className="text-sidebar-foreground">Model</Label>
          <Select value={model} onValueChange={setModel} disabled={!process}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Model" />
            </SelectTrigger>
            <SelectContent>
              {availableModels.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Division Multi-Select */}
        <div className="space-y-2">
          <Label className="text-sidebar-foreground">Division</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal bg-transparent",
                  !model && "opacity-50 pointer-events-none"
                )}
              >
                {selectedDivisions.length > 0
                  ? `${selectedDivisions.length} selected`
                  : "Select Divisions"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-0" align="start">
              <div className="p-2 border-b">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start"
                  onClick={handleSelectAllDivisions}
                >
                  {selectedDivisions.length === availableDivisions.length
                    ? "Deselect All"
                    : "Select All"}
                </Button>
              </div>
              <div className="p-2 space-y-2 max-h-48 overflow-y-auto">
                {availableDivisions.map((division) => (
                  <div key={division} className="flex items-center space-x-2">
                    <Checkbox
                      id={division}
                      checked={selectedDivisions.includes(division)}
                      onCheckedChange={(checked) =>
                        handleDivisionChange(division, checked as boolean)
                      }
                    />
                    <label
                      htmlFor={division}
                      className="text-sm cursor-pointer flex-1"
                    >
                      {division}
                    </label>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  )
}
