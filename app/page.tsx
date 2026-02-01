"use client"

import { useState } from "react"
import { AuthProvider, useAuth } from "@/contexts/auth-context"
import { LoginForm } from "@/components/rise/login-form"
import { GlobalHeader } from "@/components/rise/global-header"
import { CategorySelection, type CategoryType } from "@/components/rise/category-selection"
import { AgentManager } from "@/components/rise/agent-manager"
import { RisePM } from "@/components/rise/rise-pm"

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">{title}</h2>
        <p className="text-muted-foreground">This module is under development</p>
      </div>
    </div>
  )
}

function AppContent() {
  const { isAuthenticated } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | null>(null)

  if (!isAuthenticated) {
    return <LoginForm />
  }

  const handleBackToCategories = () => {
    setSelectedCategory(null)
  }

  const renderContent = () => {
    if (!selectedCategory) {
      return <CategorySelection onSelectCategory={setSelectedCategory} />
    }

    switch (selectedCategory) {
      case "Agent Manager":
        return <AgentManager />
      case "RISE-PM":
        return <RisePM />
      case "RISE-CREAM":
        return <PlaceholderPage title="RISE-CREAM" />
      case "RISE-LOG":
        return <PlaceholderPage title="RISE-LOG" />
      case "RISE-IOT":
        return <PlaceholderPage title="RISE-IOT" />
      case "RISE-PYTHON":
        return <PlaceholderPage title="RISE-PYTHON" />
      default:
        return <CategorySelection onSelectCategory={setSelectedCategory} />
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <GlobalHeader
        selectedCategory={selectedCategory}
        onBackToCategories={handleBackToCategories}
      />
      {renderContent()}
    </div>
  )
}

export default function RisePlatform() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
