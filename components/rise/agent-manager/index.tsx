"use client"

import { useState, useCallback } from "react"
import { AgentManagerSidebar } from "./sidebar"
import { ConfigEditor } from "./config-editor"
import { EquipmentTable, type EquipmentData, type CommandStatus } from "./equipment-table"
import { ProgressDialog, type ProgressItem } from "./progress-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Play, Square, Download, Settings } from "lucide-react"

// Initial equipment data
const initialEquipmentData: EquipmentData[] = Array.from({ length: 18 }, (_, i) => {
  const statuses: EquipmentData["agentStatus"][] = ["unknown", "running", "stopped"]
  const versions = ["1.0.0", "2.0.1", "3.1.2"]
  return {
    id: `eq-${i + 1}`,
    pc: `PC${i + 1}`,
    agentStatus: statuses[Math.floor(Math.random() * statuses.length)],
    commandStatus: "unknown" as CommandStatus,
    version: versions[Math.floor(Math.random() * versions.length)],
  }
})

export function AgentManager() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [equipmentData, setEquipmentData] = useState<EquipmentData[]>(initialEquipmentData)
  const [selectedPCs, setSelectedPCs] = useState<string[]>([])
  const [selectedVersion, setSelectedVersion] = useState<string>("1.0.0")
  const [currentConfig, setCurrentConfig] = useState<Record<string, string>>({})
  const [progressDialogOpen, setProgressDialogOpen] = useState(false)
  const [progressTitle, setProgressTitle] = useState("")
  const [progressItems, setProgressItems] = useState<ProgressItem[]>([])

  const handleGetConfig = (pc: string) => {
    // Simulate fetching config for the selected PC
    setCurrentConfig({
      "logback.xml": `<!-- Config for ${pc} -->
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%d{HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n</pattern>
    </encoder>
  </appender>
  <root level="DEBUG">
    <appender-ref ref="STDOUT" />
  </root>
</configuration>`,
      "trigger.json": `{
  "pc": "${pc}",
  "triggers": [
    {
      "id": "trigger-001",
      "name": "Process Trigger",
      "enabled": true
    }
  ]
}`,
      "agent.yml": `# Config for ${pc}
agent:
  name: EARS-Agent-${pc}
  version: 1.0.0

server:
  host: ${pc.toLowerCase()}.local
  port: 8080`,
    })
  }

  const handleConfigChange = (configType: string, value: string) => {
    setCurrentConfig((prev) => ({
      ...prev,
      [configType]: value,
    }))
  }

  const resetCommandStatuses = useCallback(() => {
    setEquipmentData((prev) =>
      prev.map((item) => ({ ...item, commandStatus: "unknown" as CommandStatus }))
    )
  }, [])

  const handleAction = (action: string) => {
    if (selectedPCs.length === 0) return

    // Reset all command statuses to unknown
    resetCommandStatuses()

    // Set progress dialog
    setProgressTitle(`${action} Progress`)
    setProgressItems(
      selectedPCs.map((pc) => ({ pc, status: "pending" as const }))
    )
    setProgressDialogOpen(true)
  }

  const handleProgressComplete = useCallback((results: Record<string, CommandStatus>) => {
    setEquipmentData((prev) =>
      prev.map((item) => ({
        ...item,
        commandStatus: results[item.pc] || item.commandStatus,
      }))
    )
  }, [])

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <AgentManagerSidebar
        isCollapsed={isSidebarCollapsed}
        onCollapsedChange={setIsSidebarCollapsed}
      />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Action Buttons */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Agent Controls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={() => handleAction("Agent Start")}
                disabled={selectedPCs.length === 0}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Play className="h-4 w-4 mr-2" />
                Agent Start
              </Button>
              <Button
                onClick={() => handleAction("Agent Stop")}
                disabled={selectedPCs.length === 0}
                variant="destructive"
              >
                <Square className="h-4 w-4 mr-2" />
                Agent Stop
              </Button>
              <div className="flex items-center gap-2">
                <Select value={selectedVersion} onValueChange={setSelectedVersion}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1.0.0">1.0.0</SelectItem>
                    <SelectItem value="2.0.1">2.0.1</SelectItem>
                    <SelectItem value="3.1.2">3.1.2</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={() => handleAction("Agent Patch")}
                  disabled={selectedPCs.length === 0}
                  variant="outline"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Agent Patch
                </Button>
              </div>
              <Button
                onClick={() => handleAction("Agent Config")}
                disabled={selectedPCs.length === 0}
                variant="outline"
              >
                <Settings className="h-4 w-4 mr-2" />
                Agent Config
              </Button>
              {selectedPCs.length > 0 && (
                <span className="text-sm text-muted-foreground ml-auto">
                  {selectedPCs.length} equipment(s) selected
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Config Editor */}
        <ConfigEditor
          currentConfig={currentConfig}
          onConfigChange={handleConfigChange}
        />

        {/* Equipment Status Table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Equipment Status</CardTitle>
          </CardHeader>
          <CardContent>
            <EquipmentTable
              data={equipmentData}
              selectedPCs={selectedPCs}
              onSelectionChange={setSelectedPCs}
              onGetConfig={handleGetConfig}
            />
          </CardContent>
        </Card>

        {/* Progress Dialog */}
        <ProgressDialog
          open={progressDialogOpen}
          onOpenChange={setProgressDialogOpen}
          title={progressTitle}
          items={progressItems}
          onComplete={handleProgressComplete}
        />
      </div>
    </div>
  )
}
