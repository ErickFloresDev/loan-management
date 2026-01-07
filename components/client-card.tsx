"use client"

import { Badge } from "@/components/ui/badge"

interface ClientCardProps {
  id: string
  name: string
  document: string
  phone: string
  level: number
  status: "active" | "blocked"
  onClick?: () => void
}

export function ClientCard({ name, phone, document, level, status, onClick }: ClientCardProps) {
  const statusBg = status === "active" ? "bg-green-50 text-green-700" : "bg-destructive/10 text-destructive"

  return (
    <div
      onClick={onClick}
      className="bg-card border border-border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1">
          <p className="font-semibold text-sm">{name}</p>
          <p className="text-xs text-muted-foreground mt-1">Teléfono: {phone}</p>
          <p className="text-xs text-muted-foreground">Documento: {document}</p>
        </div>
        <Badge className={statusBg}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>
      </div>

      <div className="flex justify-between text-xs pt-2 border-t border-border">
        <span className="text-muted-foreground">Nivel</span>
        <span className="font-semibold text-primary">{level} </span>
      </div>
    </div>
  )
}
