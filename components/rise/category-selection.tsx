"use client"

import React from "react"

import { Card, CardContent } from "@/components/ui/card"
import { 
  Bot, 
  Gauge, 
  Beaker, 
  FileText, 
  Cpu, 
  Code2 
} from "lucide-react"

export type CategoryType = "Agent Manager" | "RISE-PM" | "RISE-CREAM" | "RISE-LOG" | "RISE-IOT" | "RISE-PYTHON"

interface CategorySelectionProps {
  onSelectCategory: (category: CategoryType) => void
}

const categories: { id: CategoryType; label: string; icon: React.ElementType; description: string }[] = [
  { 
    id: "Agent Manager", 
    label: "Agent Manager", 
    icon: Bot,
    description: "Manage and configure agents"
  },
  { 
    id: "RISE-PM", 
    label: "RISE-PM", 
    icon: Gauge,
    description: "Process monitoring dashboard"
  },
  { 
    id: "RISE-CREAM", 
    label: "RISE-CREAM", 
    icon: Beaker,
    description: "Chemical analysis & monitoring"
  },
  { 
    id: "RISE-LOG", 
    label: "RISE-LOG", 
    icon: FileText,
    description: "Log management system"
  },
  { 
    id: "RISE-IOT", 
    label: "RISE-IOT", 
    icon: Cpu,
    description: "IoT device management"
  },
  { 
    id: "RISE-PYTHON", 
    label: "RISE-PYTHON", 
    icon: Code2,
    description: "Python script execution"
  },
]

export function CategorySelection({ onSelectCategory }: CategorySelectionProps) {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center p-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold mb-2 text-balance">RISE/EARS Platform</h1>
        <p className="text-muted-foreground text-pretty">Select a category to get started</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl w-full">
        {categories.map((category) => {
          const Icon = category.icon
          return (
            <Card
              key={category.id}
              className="cursor-pointer transition-all hover:border-accent hover:shadow-lg hover:shadow-accent/10 group"
              onClick={() => onSelectCategory(category.id)}
            >
              <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-secondary group-hover:bg-accent/10 transition-colors">
                  <Icon className="h-8 w-8 text-muted-foreground group-hover:text-accent transition-colors" />
                </div>
                <h2 className="text-lg font-semibold mb-1">{category.label}</h2>
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
