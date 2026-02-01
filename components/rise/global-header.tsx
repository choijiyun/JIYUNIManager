"use client"

import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { LayoutGrid, LogOut } from "lucide-react"

interface GlobalHeaderProps {
  selectedCategory: string | null
  onBackToCategories: () => void
}

export function GlobalHeader({ selectedCategory, onBackToCategories }: GlobalHeaderProps) {
  const { logout, user } = useAuth()

  return (
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
      <div className="flex items-center gap-3">
        {selectedCategory && (
          <span className="text-lg font-semibold text-foreground">
            {selectedCategory}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2">
        {user && (
          <span className="text-sm text-muted-foreground mr-2">
            {user.username}
          </span>
        )}
        {selectedCategory && (
          <Button variant="outline" size="sm" onClick={onBackToCategories}>
            <LayoutGrid className="h-4 w-4 mr-2" />
            Categories
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={logout}>
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </header>
  )
}
