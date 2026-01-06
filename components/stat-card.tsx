interface StatCardProps {
  label: string
  value: string | number
  subtext?: string
  variant?: "default" | "accent"
}

export function StatCard({ label, value, subtext, variant = "default" }: StatCardProps) {
  return (
    <div
      className={`rounded-lg p-4 ${
        variant === "accent" ? "bg-primary text-primary-foreground" : "bg-card border border-border"
      }`}
    >
      <p className="text-xs font-medium opacity-75">{label}</p>
      <p className="text-xl font-semibold mt-1">{value}</p>
      {subtext && <p className="text-xs mt-1 opacity-75">{subtext}</p>}
    </div>
  )
}
