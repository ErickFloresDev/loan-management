"use client"

import { useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft } from "lucide-react"
import { useClients, useSimpleLoans, useCollaterals } from "@/hooks/useApi"
import type { SimpleLoan, Client, Collateral } from "@/lib/data-loader"

export default function SimpleLoanDetailPage() {
  const params = useParams()
  const router = useRouter()
  const loanId = params.id as string

  const [paymentAmount, setPaymentAmount] = useState("")

  // 🔁 Datos cacheados con SWR
  const { data: loansRes, error: loansError, isLoading: loansLoading } = useSimpleLoans()
  const { data: clientsRes, error: clientsError, isLoading: clientsLoading } = useClients()
  const { data: collateralsRes, error: collateralsError, isLoading: collateralsLoading } = useCollaterals()

  const loading = loansLoading || clientsLoading || collateralsLoading
  const error = loansError || clientsError || collateralsError

  // 📦 Procesamos datos (memoizado)
  const { loan, client, collateral } = useMemo(() => {
    const loans: SimpleLoan[] = loansRes?.data ?? []
    const clients: Client[] = clientsRes?.data ?? []
    const collaterals: Collateral[] = collateralsRes?.data ?? []

    const foundLoan = loans.find((l) => l.id === loanId) || null

    let foundClient: Client | null = null
    let foundCollateral: Collateral | null = null

    if (foundLoan) {
      foundClient = clients.find((c) => c.id === foundLoan.clientId) || null

      if (foundLoan.hasCollateral) {
        foundCollateral =
          collaterals.find((c) => c.simpleLoanId === loanId) || null
      }
    }

    return {
      loan: foundLoan,
      client: foundClient,
      collateral: foundCollateral,
    }
  }, [loansRes, clientsRes, collateralsRes, loanId])

  const handleAddPayment = () => {
    if (!paymentAmount || isNaN(Number(paymentAmount))) {
      alert("Please enter a valid amount")
      return
    }

    const amount = Number(paymentAmount)
    if (amount <= 0) {
      alert("Amount must be greater than 0")
      return
    }

    if (loan) {
      alert(
        `Payment of ${amount} recorded for loan ${loanId}. (This is a simulation - data is not persisted)`
      )
      setPaymentAmount("")
    }
  }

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
        <p className="text-destructive">Error loading loan</p>
      </main>
    )
  }

  if (!loan || !client) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-md pb-24">
          <div className="p-6 text-center">
            <p className="text-muted-foreground">Loan not found</p>
            <Button onClick={() => router.back()} className="mt-4">
              Go Back
            </Button>
          </div>
        </div>
        <BottomNav />
      </main>
    )
  }

  const progress =
    ((loan.totalAmount - loan.remainingBalance) / loan.totalAmount) * 100

  const statusConfig: Record<string, { bg: string; label: string }> = {
    active: { bg: "bg-blue-50 text-blue-700", label: "Active" },
    paid: { bg: "bg-green-50 text-green-700", label: "Paid" },
    overdue: { bg: "bg-destructive/10 text-destructive", label: "Overdue" },
  }

  const config = statusConfig[loan.status]

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 sticky top-0 z-10">

          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold break-words">{loan.id}</h1>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary-foreground/20"
              onClick={() => router.back()}
            >
              <ArrowLeft size={20} />
            </Button>
          </div>
          
          
          <p className="text-sm opacity-90 mt-1">{client.name}</p>
        </div>

        {/* Loan Info */}
        <div className="p-4 space-y-4">
          {/* Status & Progress */}
          <div className="bg-card border border-border rounded-lg p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-muted-foreground">Estado</p>
                <Badge className={config.bg}>{config.label}</Badge>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Progreso</p>
                <p className="text-lg font-semibold text-primary">{Math.round(progress)}%</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Pagado vs Total</span>
                <span className="font-medium">
                  {loan.amountPaid.toLocaleString()} / {loan.totalAmount.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-border rounded-full h-2">
                <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>

          {/* Loan Details */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Detalles del Prestamo</h3>
            <div className="bg-card border border-border rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground">Monto Principal</span>
                <span className="text-sm font-medium">{loan.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground">Monto Total (con intereses)</span>
                <span className="text-sm font-medium">{loan.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground">Tasa de Interes Mensual</span>
                <span className="text-sm font-medium">{loan.monthlyInterest}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground">Duración</span>
                <span className="text-sm font-medium">{loan.months} months</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="text-xs text-muted-foreground">Saldo Restante</span>
                <span className="text-sm font-semibold">{loan.remainingBalance.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Cronología</h3>
            <div className="bg-card border border-border rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground">Fecha de Inicio</span>
                <span className="text-sm font-medium">{new Date(loan.startDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-xs text-muted-foreground">Fecha de Fin</span>
                <span className="text-sm font-medium">{new Date(loan.endDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Collateral */}
          {collateral && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Garantia</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-blue-700">Tipo</span>
                  <span className="text-sm font-medium text-blue-900">{collateral.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-blue-700">Descripción</span>
                  <span className="text-sm font-medium text-blue-900 text-right">{collateral.description}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-blue-700">Valor Estimado</span>
                  <span className="text-sm font-medium text-blue-900">
                    {collateral.estimatedValue.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-blue-700">Estado</span>
                  <Badge className="bg-blue-100 text-blue-700">{collateral.status}</Badge>
                </div>
              </div>
            </div>
          )}

          {/* Payment Section */}
          {loan.status === "active" && loan.remainingBalance > 0 && (
            <div className="space-y-3 border-t border-border pt-4">
              <h3 className="text-sm font-semibold">Agregar Pago</h3>
              <input
                type="number"
                placeholder="Monto de pago"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button onClick={handleAddPayment} className="w-full bg-primary">
                Guardar Pago
              </Button>
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
