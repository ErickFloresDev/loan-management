"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { BottomNav } from "@/components/bottom-nav"
import { ClientCard } from "@/components/client-card"
import { Button } from "@/components/ui/button"
import { useClients } from "@/hooks/useApi"
import { Plus } from "lucide-react"

export default function ClientsPage() {

  const [filter, setFilter] = useState<"active" | "blocked">("active")
  const [search, setSearch] = useState("")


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

  const filteredClients = clients.filter((client) => {
    const matchesStatus = client.status === filter

    const text = search.toLowerCase()
    const matchesSearch =
      client.name.toLowerCase().includes(text) ||
      client.phone.toString().includes(text) ||
      client.document.toString().includes(text)

    return matchesStatus && matchesSearch
  })

  const filteredClient = clients.filter((clients) => clients.status === filter)

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold">Clientes</h1>
            <p className="text-sm opacity-90 mt-1">{filteredClient.length} registrados</p>
          </div>
          <Button
            size="icon"
            className="bg-primary-foreground text-primary hover:bg-muted"
            onClick={() => router.push("/clients/new")}
          >
            <Plus size={20} />
          </Button>
        </div>

         {/* Filters */}
        <div className="p-4 space-y-3">

          {/* Search Input */}
          <input
            type="text"
            placeholder="Buscar por nombre, teléfono o documento..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />

          {/* Status Filter */}
          <div className="flex gap-2 overflow-x-auto">
            {(["active", "blocked"] as const).map((status) => (
              <Button
                key={status}
                variant={filter === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(status)}
                className="whitespace-nowrap"
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Clients List */}
        <div className="p-4 space-y-3">
          {filteredClients.map((client) => (
            <ClientCard
              key={client.id}
              id={client.id}
              name={client.name}
              phone={client.phone}
              document={client.document}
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
