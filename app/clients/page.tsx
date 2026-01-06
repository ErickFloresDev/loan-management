"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { BottomNav } from "@/components/bottom-nav"
import { ClientCard } from "@/components/client-card"
import { Button } from "@/components/ui/button"
import { useClients } from "@/hooks/useApi"
import { Plus } from "lucide-react"

export default function ClientsPage() {

  const router = useRouter()
  const { data, error, isLoading } = useClients()

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-destructive">Error al cargar clientes</p>
      </main>
    )
  }

  const clients = data?.data ?? []

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold">Clientes</h1>
            <p className="text-sm opacity-90 mt-1">{clients.length} registrados</p>
          </div>
          <Button
            size="icon"
            className="bg-primary-foreground text-primary hover:bg-muted"
            onClick={() => router.push("/clients/new")}
          >
            <Plus size={20} />
          </Button>
        </div>

        {/* Clients List */}
        <div className="p-4 space-y-3">
          {clients.map((client) => (
            <ClientCard
              key={client.id}
              id={client.id}
              name={client.name}
              phone={client.phone}
              level={client.level}
              status={client.status}
              onClick={() => router.push(`/clients/${client.id}`)}
            />
          ))}
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
