"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"

// Sample config data
const sampleConfigs: Record<string, { current: string; new: string }> = {
  "logback.xml": {
    current: `<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%d{HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n</pattern>
    </encoder>
  </appender>
  
  <root level="INFO">
    <appender-ref ref="STDOUT" />
  </root>
</configuration>`,
    new: `<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%d{HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n</pattern>
    </encoder>
  </appender>
  
  <root level="INFO">
    <appender-ref ref="STDOUT" />
  </root>
</configuration>`,
  },
  "trigger.json": {
    current: `{
  "triggers": [
    {
      "id": "trigger-001",
      "name": "Process Start Trigger",
      "enabled": true,
      "conditions": {
        "event": "PROCESS_START",
        "threshold": 100
      },
      "actions": ["LOG", "NOTIFY"]
    }
  ],
  "settings": {
    "maxRetries": 3,
    "timeout": 30000
  }
}`,
    new: `{
  "triggers": [
    {
      "id": "trigger-001",
      "name": "Process Start Trigger",
      "enabled": true,
      "conditions": {
        "event": "PROCESS_START",
        "threshold": 100
      },
      "actions": ["LOG", "NOTIFY"]
    }
  ],
  "settings": {
    "maxRetries": 3,
    "timeout": 30000
  }
}`,
  },
  "agent.yml": {
    current: `agent:
  name: EARS-Agent
  version: 1.0.0
  
server:
  host: localhost
  port: 8080
  
database:
  url: jdbc:postgresql://localhost:5432/rise
  username: admin
  pool:
    size: 10
    
logging:
  level: INFO
  path: /var/log/agent`,
    new: `agent:
  name: EARS-Agent
  version: 1.0.0
  
server:
  host: localhost
  port: 8080
  
database:
  url: jdbc:postgresql://localhost:5432/rise
  username: admin
  pool:
    size: 10
    
logging:
  level: INFO
  path: /var/log/agent`,
  },
}

interface ConfigEditorProps {
  currentConfig: Record<string, string>
  onConfigChange: (configType: string, value: string) => void
}

export function ConfigEditor({ currentConfig, onConfigChange }: ConfigEditorProps) {
  const [selectedConfig, setSelectedConfig] = useState<string>("logback.xml")

  const configs = Object.keys(sampleConfigs)

  const getLanguageClass = (configType: string): string => {
    if (configType.endsWith(".xml")) return "font-mono text-xs"
    if (configType.endsWith(".json")) return "font-mono text-xs"
    if (configType.endsWith(".yml")) return "font-mono text-xs"
    return "font-mono text-xs"
  }

  const currentValue = currentConfig[selectedConfig] || sampleConfigs[selectedConfig]?.current || ""
  const newValue = sampleConfigs[selectedConfig]?.new || ""

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Equipment Config</CardTitle>
          <Tabs value={selectedConfig} onValueChange={setSelectedConfig}>
            <TabsList>
              {configs.map((config) => (
                <TabsTrigger key={config} value={config} className="text-xs">
                  {config}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {/* Current Config (Read-only) */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Current Config</span>
              <Badge variant="secondary">Read-only</Badge>
            </div>
            <Textarea
              value={currentValue}
              readOnly
              className={cn(
                getLanguageClass(selectedConfig),
                "h-64 resize-none bg-muted/50"
              )}
            />
          </div>
          {/* New Config (Editable) */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">New Config</span>
              <Badge variant="outline" className="text-accent border-accent">Editable</Badge>
            </div>
            <Textarea
              value={newValue}
              onChange={(e) => onConfigChange(selectedConfig, e.target.value)}
              className={cn(
                getLanguageClass(selectedConfig),
                "h-64 resize-none"
              )}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ")
}
