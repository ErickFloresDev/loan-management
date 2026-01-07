"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { BottomNav } from "@/components/bottom-nav"
import { LoanCard } from "@/components/loan-card"
import { Button } from "@/components/ui/button"
// import { Plus } from "lucide-react"
import { type SimpleLoan, type MicroLoan, type Client} from "@/lib/data-loader"
import { useClients, useSimpleLoans, useMicroLoans } from "@/hooks/useApi"


type AllLoans = (SimpleLoan & { type: "simple" })

export default function LoansPageSimple() {
  const [filter, setFilter] = useState<"active" | "paid" | "overdue">("active")
  const [search, setSearch] = useState("")
  const router = useRouter()

  const { data: clientsRes, error: clientsError, isLoading: clientsLoading } = useClients()
  const { data: simpleRes, error: simpleError, isLoading: simpleLoading } = useSimpleLoans()

  const loading = clientsLoading || simpleLoading
  const error = clientsError || simpleError

  // Unificamos y ordenamos préstamos (memoizado)
  const { loans, clients } = useMemo(() => {
    const clients: Client[] = clientsRes?.data ?? []
    const simpleLoans: SimpleLoan[] = simpleRes?.data ?? []

    const allLoans: AllLoans[] = [
      ...simpleLoans.map((loan) => ({ ...loan, type: "simple" as const })),
    ].sort(
      (a, b) =>
        new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )

    return { loans: allLoans, clients }
  }, [clientsRes, simpleRes])

  // Filtrar clientes según el nombre y el estado
  const filteredClients = clients.filter((client) => {
    const matchesStatus = client.status === filter
    const text = search.toLowerCase()
    const matchesSearch = client.name.toLowerCase().includes(text)
    return matchesStatus && matchesSearch
  })

  // Filtrar préstamos basados en los clientes filtrados
  const filteredLoans = loans.filter((loan) => {
    const client = clients.find((c) => c.id === loan.clientId)
    return client && filteredClients.includes(client) && loan.status === filter
  })

  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-destructive">Error al cargar préstamos</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 flex justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-2xl font-bold">Credito Simples</h1>
            <p className="text-sm opacity-90 mt-1">{filteredLoans.length} préstamos</p>
          </div>
          {/* <Button
            size="icon"
            className="bg-primary-foreground text-primary hover:bg-muted"
            onClick={() => router.push("/loans/new")}
          >
            <Plus size={20} />
          </Button> */}
        </div>

         {/* Filters */}
        <div className="p-4 space-y-3">
          <input
            type="text"
            placeholder="Buscar por nombres..."
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* Filters */}
          <div className="flex gap-2 overflow-x-auto">
            {(["active", "paid", "overdue"] as const).map((status) => (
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
        

        

        {/* Loans List */}
        <div className="p-4 space-y-3">
          {filteredLoans.map((loan) => {
            const client = clients.find((c) => c.id === loan.clientId)
            const loanType = "months" in loan ? "simple" : "micro"
            return (
              <LoanCard
                key={loan.id}
                id={loan.id}
                clientName={client?.name || "Unknown"}
                amount={loan.totalAmount}
                remainingBalance={loan.remainingBalance}
                status={loan.status}
                type={loanType}
                onClick={() => router.push(`/loans/${loanType}/${loan.id}`)}
              />
            )
          })}
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
