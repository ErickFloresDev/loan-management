"use client"

import { useMemo } from "react"
import { BottomNav } from "@/components/bottom-nav"
import { StatCard } from "@/components/stat-card"
import { LoanCard } from "@/components/loan-card"
import { useClients, useSimpleLoans, useMicroLoans } from "@/hooks/useApi"
import type { SimpleLoan, MicroLoan, Client } from "@/lib/data-loader"

export default function DashboardPage() {
  // Datos cacheados con SWR
  const { data: clientsRes, error: clientsError, isLoading: clientsLoading } = useClients()
  const { data: simpleRes, error: simpleError, isLoading: simpleLoading } = useSimpleLoans()
  const { data: microRes, error: microError, isLoading: microLoading } = useMicroLoans()

  const loading = clientsLoading || simpleLoading || microLoading
  const error = clientsError || simpleError || microError

  // Procesamos datos (memoizado)
  const { clients, simpleLoans, microLoans, activeLoans, totalMoneyLent, totalOutstanding } =
    useMemo(() => {
      const clients: Client[] = clientsRes?.data ?? []
      const simpleLoans: SimpleLoan[] = simpleRes?.data ?? []
      const microLoans: MicroLoan[] = microRes?.data ?? []

      const allLoans = [...simpleLoans, ...microLoans]
      const activeLoans = allLoans.filter((loan) => loan.status === "active")

      const totalMoneyLent =
        simpleLoans.reduce((sum, loan) => sum + loan.totalAmount, 0) +
        microLoans.reduce((sum, loan) => sum + loan.totalAmount, 0)

      const totalOutstanding = allLoans.reduce(
        (sum, loan) => sum + loan.remainingBalance,
        0
      )

      return {
        clients,
        simpleLoans,
        microLoans,
        activeLoans,
        totalMoneyLent,
        totalOutstanding,
      }
    }, [clientsRes, simpleRes, microRes])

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
        <p className="text-destructive">Error al cargar el dashboard</p>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 sticky top-0 z-10">
          <h1 className="text-2xl font-bold">Préstamos</h1>
          <p className="text-sm opacity-90 mt-1">Sistema de gestión de préstamos</p>
        </div>

        {/* Stats */}
        <div className="p-4 space-y-3">
          <StatCard
            label="Préstamos Activos"
            value={activeLoans.length}
            variant="accent"
          />
          <StatCard
            label="Dinero Total Préstado"
            value={totalMoneyLent.toLocaleString()}
            subtext="Todos los préstamos desembolsados"
          />
          <StatCard
            label="Saldo Pendiente"
            value={totalOutstanding.toLocaleString()}
            subtext="Total pendiente de pagos"
          />
        </div>

        {/* Recent Loans */}
        <div className="p-4">
          <h2 className="font-semibold text-sm mb-3">
            Préstamos activos recientes
          </h2>
          <div className="space-y-3">
            {activeLoans.slice(0, 3).map((loan) => {
              const client = clients.find((c) => c.id === loan.clientId)
              return (
                <LoanCard
                  key={loan.id}
                  id={loan.id}
                  clientName={client?.name || "Unknown"}
                  amount={loan.totalAmount}
                  remainingBalance={loan.remainingBalance}
                  status={loan.status}
                  type={"months" in loan ? "simple" : "micro"}
                />
              )
            })}
          </div>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
