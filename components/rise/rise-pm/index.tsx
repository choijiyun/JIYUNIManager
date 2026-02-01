"use client"

import { useState, useMemo } from "react"
import { RisePMSidebar } from "./sidebar"
import { StatusSummary, type EquipmentStatus } from "./status-summary"
import { EquipmentStatusTable, type EquipmentStatusData } from "./equipment-status-table"
import { StateChart, type StateChartData, type ProcessSegment, type LotProgressEvent } from "./state-chart"
import { LotProgressTable, type LotProgressData } from "./lot-progress-table"
import { Card, CardContent } from "@/components/ui/card"

// Generate sample equipment data
const models = ["PHOTO_MODEL1", "CVD_MODEL1", "METAL_MODEL1", "PHOTO_MODEL2", "CVD_MODEL2"]
const statuses: EquipmentStatus[] = ["RUN", "PM", "IDLE", "ALARM", "LOCAL"]

const generateEquipmentData = (): EquipmentStatusData[] => {
  return Array.from({ length: 20 }, (_, i) => ({
    id: `eq-${i + 1}`,
    model: models[Math.floor(Math.random() * models.length)],
    equipmentId: `EQ${i + 1}`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    elapsedSeconds: Math.floor(Math.random() * 36000), // 0-10 hours
  }))
}

// Sample Lot progress events from the specification
const sampleLotEvents: LotProgressEvent[] = [
  { lot: "AAA", stepId: "Step1", ppid: "PPIDA", process: "pre", action: "start", time: 1769677251 },
  { lot: "AAA", stepId: "Step1", ppid: "PPIDA", process: "pre", action: "end", time: 1769678451 },
  { lot: "AAA", stepId: "Step1", ppid: "PPIDA", process: "main", action: "start", time: 1769679951 },
  { lot: "AAA", stepId: "Step1", ppid: "PPIDA", process: "main", action: "end", time: 1769680191 },
  { lot: "AAA", stepId: "Step1", ppid: "PPIDA", process: "post", action: "start", time: 1769681751 },
  { lot: "AAA", stepId: "Step1", ppid: "PPIDA", process: "post", action: "end", time: 1769681931 },
  { lot: "BBB", stepId: "Step2", ppid: "PPIDB", process: "pre", action: "start", time: 1769677671 },
  { lot: "BBB", stepId: "Step2", ppid: "PPIDB", process: "pre", action: "end", time: 1769678031 },
  { lot: "BBB", stepId: "Step2", ppid: "PPIDB", process: "main", action: "start", time: 1769679411 },
  { lot: "BBB", stepId: "Step2", ppid: "PPIDB", process: "main", action: "end", time: 1769680731 },
  { lot: "BBB", stepId: "Step2", ppid: "PPIDB", process: "post", action: "start", time: 1769681271 },
  { lot: "BBB", stepId: "Step2", ppid: "PPIDB", process: "post", action: "end", time: 1769682411 },
]

// Parse events into segments
function parseEventsToSegments(events: LotProgressEvent[]): { segments: ProcessSegment[]; timeRange: { min: number; max: number } } {
  const segments: ProcessSegment[] = []
  const times = events.map((e) => e.time)
  const minTime = Math.min(...times)
  const maxTime = Math.max(...times)
  const timeRange = maxTime - minTime

  // Group events by lot, stepId, ppid, process to pair start/end
  const grouped: Record<string, LotProgressEvent[]> = {}
  events.forEach((event) => {
    const key = `${event.lot}-${event.stepId}-${event.ppid}-${event.process}`
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(event)
  })

  Object.values(grouped).forEach((eventPairs) => {
    // Sort by time
    eventPairs.sort((a, b) => a.time - b.time)
    
    // Pair start/end events
    for (let i = 0; i < eventPairs.length; i++) {
      const startEvent = eventPairs[i]
      if (startEvent.action === "start") {
        // Find matching end
        const endEvent = eventPairs.find(
          (e, idx) => idx > i && e.action === "end"
        )
        if (endEvent) {
          const startPercent = ((startEvent.time - minTime) / timeRange) * 100
          const endPercent = ((endEvent.time - minTime) / timeRange) * 100
          segments.push({
            lot: startEvent.lot,
            stepId: startEvent.stepId,
            ppid: startEvent.ppid,
            process: startEvent.process,
            startTime: startEvent.time,
            endTime: endEvent.time,
            startPercent,
            widthPercent: endPercent - startPercent,
          })
          // Mark the end event as used by removing it
          const endIdx = eventPairs.indexOf(endEvent)
          eventPairs.splice(endIdx, 1)
        }
      }
    }
  })

  return { segments, timeRange: { min: minTime, max: maxTime } }
}

const generateStateChartData = (equipmentId: string): StateChartData => {
  const { segments, timeRange } = parseEventsToSegments(sampleLotEvents)
  const timeRangeDuration = timeRange.max - timeRange.min

  // Generate equipment states that span the time range
  const equipmentStates = [
    {
      status: "RUN" as EquipmentStatus,
      startPercent: 0,
      widthPercent: 25,
      startTime: timeRange.min,
      endTime: timeRange.min + timeRangeDuration * 0.25,
    },
    {
      status: "IDLE" as EquipmentStatus,
      startPercent: 25,
      widthPercent: 10,
      startTime: timeRange.min + timeRangeDuration * 0.25,
      endTime: timeRange.min + timeRangeDuration * 0.35,
    },
    {
      status: "RUN" as EquipmentStatus,
      startPercent: 35,
      widthPercent: 35,
      startTime: timeRange.min + timeRangeDuration * 0.35,
      endTime: timeRange.min + timeRangeDuration * 0.7,
    },
    {
      status: "PM" as EquipmentStatus,
      startPercent: 70,
      widthPercent: 15,
      startTime: timeRange.min + timeRangeDuration * 0.7,
      endTime: timeRange.min + timeRangeDuration * 0.85,
    },
    {
      status: "RUN" as EquipmentStatus,
      startPercent: 85,
      widthPercent: 15,
      startTime: timeRange.min + timeRangeDuration * 0.85,
      endTime: timeRange.max,
    },
  ]

  return {
    equipmentId,
    equipmentStates,
    processSegments: segments,
    timeRange,
  }
}

const generateLotProgressData = (stateChartData: StateChartData): LotProgressData[] => {
  return stateChartData.processSegments.map((segment) => ({
    lot: segment.lot,
    stepId: segment.stepId,
    ppid: segment.ppid,
    process: segment.process,
    startTime: segment.startTime,
    endTime: segment.endTime,
    reportUrl: `https://example.com/report/${segment.lot}/${segment.stepId}/${segment.process}`,
  }))
}

export function RisePM() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [equipmentData] = useState<EquipmentStatusData[]>(generateEquipmentData)
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(null)
  const [selectedSegment, setSelectedSegment] = useState<ProcessSegment | null>(null)

  const statusCounts = useMemo(() => {
    const counts: Record<EquipmentStatus, number> = {
      RUN: 0,
      PM: 0,
      IDLE: 0,
      ALARM: 0,
      LOCAL: 0,
    }
    equipmentData.forEach((item) => {
      counts[item.status]++
    })
    return counts
  }, [equipmentData])

  const selectedEquipment = equipmentData.find((eq) => eq.id === selectedEquipmentId)
  const stateChartData = selectedEquipment
    ? generateStateChartData(selectedEquipment.equipmentId)
    : null
  const lotProgressData = stateChartData ? generateLotProgressData(stateChartData) : []

  const handleSelectEquipment = (id: string) => {
    setSelectedEquipmentId(id)
    setSelectedSegment(null)
  }

  const handleSelectSegment = (segment: ProcessSegment | null) => {
    setSelectedSegment(segment)
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <RisePMSidebar
        isCollapsed={isSidebarCollapsed}
        onCollapsedChange={setIsSidebarCollapsed}
      />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* First Row: Summary and Status Table */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StatusSummary statusCounts={statusCounts} />
          <Card className="h-full">
            <CardContent className="p-0 h-full">
              <div className="p-4 border-b">
                <h3 className="font-semibold">Equipment Status</h3>
              </div>
              <div className="p-4 h-[calc(100%-3.5rem)] overflow-auto">
                <EquipmentStatusTable
                  data={equipmentData}
                  selectedEquipmentId={selectedEquipmentId}
                  onSelectEquipment={handleSelectEquipment}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Second Row: Detailed Information */}
        <div className="space-y-6">
          <StateChart
            data={stateChartData}
            selectedSegment={selectedSegment}
            onSelectSegment={handleSelectSegment}
          />
          <LotProgressTable
            data={lotProgressData}
            selectedSegment={selectedSegment}
            onSelectRow={handleSelectSegment}
          />
        </div>
      </div>
    </div>
  )
}
