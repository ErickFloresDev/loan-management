"use client"

import { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus } from "lucide-react"
import { useClients, useSimpleLoans, useMicroLoans } from "@/hooks/useApi"
import type { Client, SimpleLoan, MicroLoan } from "@/lib/data-loader"

type AllLoans = (SimpleLoan & { type: "simple" }) | (MicroLoan & { type: "micro" })

export default function ClientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const clientId = params.id as string

  // Datos cacheados con SWR
  const { data: clientsRes, error: clientsError, isLoading: clientsLoading } = useClients()
  const { data: simpleRes, error: simpleError, isLoading: simpleLoading } = useSimpleLoans()
  const { data: microRes, error: microError, isLoading: microLoading } = useMicroLoans()

  const loading = clientsLoading || simpleLoading || microLoading
  const error = clientsError || simpleError || microError

  // Procesamos datos (memoizado)
  const { client, loans, activeLoans, totalLent, totalOutstanding } = useMemo(() => {
    const clients: Client[] = clientsRes?.data ?? []
    const simpleLoans: SimpleLoan[] = simpleRes?.data ?? []
    const microLoans: MicroLoan[] = microRes?.data ?? []

    const foundClient = clients.find((c) => c.id === clientId) || null

    const allLoans: AllLoans[] = [
      ...simpleLoans.map((loan) => ({ ...loan, type: "simple" as const })),
      ...microLoans.map((loan) => ({ ...loan, type: "micro" as const })),
    ].filter((loan) => loan.clientId === clientId)

    const activeLoans = allLoans.filter((l) => l.status === "active")
    const totalLent = allLoans.reduce((sum, loan) => sum + loan.totalAmount, 0)
    const totalOutstanding = allLoans.reduce(
      (sum, loan) => sum + loan.remainingBalance,
      0
    )

    return {
      client: foundClient,
      loans: allLoans,
      activeLoans,
      totalLent,
      totalOutstanding,
    }
  }, [clientsRes, simpleRes, microRes, clientId])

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
        <p className="text-destructive">Error al cargar cliente</p>
      </main>
    )
  }

  if (!client) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-md pb-24">
          <div className="p-6 text-center">
            <p className="text-muted-foreground">Client not found</p>
            <Button onClick={() => router.back()} className="mt-4">
              Go Back
            </Button>
          </div>
        </div>
        <BottomNav />
      </main>
    )
  }

  const statusBg =
    client.status === "active"
      ? "bg-green-50 text-green-700"
      : "bg-destructive/10 text-destructive"
      
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 sticky top-0 z-10">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">{client.name}</h1>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary-foreground/20"
              onClick={() => router.back()}
            >
              <ArrowLeft size={20} />
            </Button>
          </div>
          
          
          <div className="flex items-center gap-2 mt-2">
            <Badge className={statusBg}>{client.status.charAt(0).toUpperCase() + client.status.slice(1)}</Badge>
            <span className="text-sm opacity-90">Nivel {client.level}</span>
          </div>
        </div>

        {/* Client Info */}
        <div className="p-4 space-y-4">
          <h3 className="text-sm font-semibold">Datos del Cliente</h3>
          <div className="bg-card border border-border rounded-lg p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Celular</p>
                <p className="text-sm font-medium">{client.phone}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Documento</p>
                <p className="text-sm font-medium">{client.document}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Registrado</p>
                <p className="text-sm font-medium">{new Date(client.registerDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Prestamos Atrasados</p>
                <p className="text-sm font-medium text-destructive">{client.loansLate}</p>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Estadística de prestamos</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card border border-border rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Dinero Total</p>
                <p className="text-lg font-semibold text-primary mt-1">{totalLent.toLocaleString()}</p>
              </div>
              <div className="bg-card border border-border rounded-lg p-3">
                <p className="text-xs text-muted-foreground">Pendiente</p>
                <p className="text-lg font-semibold mt-1">{totalOutstanding.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Loans */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold">Prestamos ({loans.length})</h3>
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push(`/loans/new?client=${clientId}`)}
                className="gap-1"
              >
                <Plus size={16} />
                Nuevo
              </Button>
            </div>

            {loans.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No loans yet</p>
            ) : (
              <div className="space-y-2">
                {loans.map((loan) => {
                  const progress = ((loan.totalAmount - loan.remainingBalance) / loan.totalAmount) * 100
                  const statusConfig: Record<string, { bg: string; label: string }> = {
                    active: { bg: "bg-blue-50 text-blue-700", label: "Active" },
                    paid: { bg: "bg-green-50 text-green-700", label: "Paid" },
                    overdue: { bg: "bg-destructive/10 text-destructive", label: "Overdue" },
                  }
                  const config = statusConfig[loan.status]

                  return (
                    <div
                      key={loan.id}
                      onClick={() => router.push(`/loans/${loan.type}/${loan.id}`)}
                      className="bg-card border border-border rounded-lg p-3 cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <p className="text-xs font-semibold">{loan.id}</p>
                          <p className="text-xs text-muted-foreground capitalize">{loan.type} Loan</p>
                        </div>
                        <Badge className={config.bg}>{config.label}</Badge>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Balance</span>
                          <span className="font-medium">{loan.remainingBalance.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-border rounded-full h-1.5">
                          <div
                            className="bg-primary h-1.5 rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
