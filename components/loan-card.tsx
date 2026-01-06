"use client"

import { Badge } from "@/components/ui/badge"

interface LoanCardProps {
  id: string
  clientName: string
  amount: number
  remainingBalance: number
  status: "active" | "paid" | "overdue"
  type: "simple" | "micro"
  onClick?: () => void
}

export function LoanCard({ clientName, amount, remainingBalance, status, type, onClick }: LoanCardProps) {
  const statusConfig = {
    active: { bg: "bg-blue-50 text-blue-700", label: "Active" },
    paid: { bg: "bg-green-50 text-green-700", label: "Paid" },
    overdue: { bg: "bg-destructive/10 text-destructive", label: "Overdue" },
  }

  const config = statusConfig[status]
  const progress = ((amount - remainingBalance) / amount) * 100

  return (
    <div
      onClick={onClick}
      className="bg-card border border-border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <p className="font-semibold text-sm">{clientName}</p>
          <p className="text-xs text-muted-foreground capitalize">{type} Prestamo</p>
        </div>
        <Badge className={config.bg}>{config.label}</Badge>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Progreso</span>
          <span className="font-medium">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-border rounded-full h-2">
          <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>

        <div className="flex justify-between pt-2 text-xs">
          <span className="text-muted-foreground">Balance</span>
          <span className="font-semibold">{remainingBalance.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}
