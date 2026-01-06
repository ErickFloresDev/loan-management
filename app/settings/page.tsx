"use client"

import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 sticky top-0 z-10">
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm opacity-90 mt-1">Manage your account</p>
        </div>

        {/* Settings Sections */}
        <div className="p-4 space-y-6">
          <div>
            <h2 className="font-semibold text-sm mb-3">App Info</h2>
            <div className="bg-card border border-border rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Version</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Last Updated</span>
                <span>January 2025</span>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-semibold text-sm mb-3">About</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              LoanHub is a lightweight loan management system designed to help you track and manage loans efficiently.
              Manage clients, monitor loan statuses, and process payments all in one place.
            </p>
          </div>

          <Button
            variant="outline"
            className="w-full text-destructive border-destructive hover:bg-destructive/10 bg-transparent"
          >
            Clear Data
          </Button>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
