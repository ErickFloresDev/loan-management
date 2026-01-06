"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

function NewLoanPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loanType, setLoanType] = useState<"simple" | "micro" | null>(null)
  const clientId = searchParams.get("client")

  if (loanType === null) {
    return (
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-md pb-24">
          {/* Header */}
          <div className="bg-primary text-primary-foreground p-6 sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold">Crear préstamo</h1>
              <Button
                variant="ghost"
                size="icon"
                className="text-primary-foreground hover:bg-primary-foreground/20"
                onClick={() => router.back()}
              >
                <ArrowLeft size={20} />
              </Button>
            </div>
            
            
            <p className="text-sm opacity-90 mt-1">Seleccione el tipo de préstamo</p>
          </div>

          {/* Loan Type Selection */}
          <div className="p-4 space-y-3">
            <div
              onClick={() => setLoanType("simple")}
              className="bg-card border-2 border-border rounded-lg p-6 cursor-pointer hover:border-primary hover:shadow-md transition-all"
            >
              <h2 className="font-semibold text-base">Préstamo Simple</h2>
              <p className="text-xs text-muted-foreground mt-1">Préstamo estándar con intereses</p>
              <ul className="text-xs text-muted-foreground mt-3 space-y-1">
                <li>• Tasa de interés fija</li>
                <li>• Duracion configurable</li>
                <li>• Garantia opcional</li>
              </ul>
            </div>

            <div
              onClick={() => setLoanType("micro")}
              className="bg-card border-2 border-border rounded-lg p-6 cursor-pointer hover:border-primary hover:shadow-md transition-all"
            >
              <h2 className="font-semibold text-base">Microcrédito</h2>
              <p className="text-xs text-muted-foreground mt-1">Prestamos ingremental pequeño</p>
              <ul className="text-xs text-muted-foreground mt-3 space-y-1">
                <li>• Cantidades basadas en niveles</li>
                <li>• Desembolso rápido</li>
                <li>• Tamaño del préstamo escalable</li>
              </ul>
            </div>
          </div>
        </div>

        <BottomNav />
      </main>
    )
  }

  if (loanType === "simple") {
    return <SimpleLoanForm clientId={clientId} onBack={() => setLoanType(null)} />
  }

  return <MicroLoanForm clientId={clientId} onBack={() => setLoanType(null)} />
}

export default function NewLoanPage() {
  return (
    <Suspense fallback={null}>
      <NewLoanPageContent />
    </Suspense>
  )
}

interface SimpleLoanFormProps {
  clientId: string | null
  onBack: () => void
}

function SimpleLoanForm({ clientId, onBack }: SimpleLoanFormProps) {
  const router = useRouter()
  const [clientIdInput, setClientIdInput] = useState(clientId || "")
  const [amount, setAmount] = useState("")
  const [interest, setInterest] = useState("")
  const [months, setMonths] = useState("")
  const [hasCollateral, setHasCollateral] = useState(false)
  const [collateralType, setCollateralType] = useState("")
  const [collateralDesc, setCollateralDesc] = useState("")
  const [collateralValue, setCollateralValue] = useState("")

  const handleSubmit = () => {
    if (!clientIdInput || !amount || !interest || !months) {
      alert("Please fill in all required fields")
      return
    }

    const totalAmount = Number(amount) * (1 + (Number(interest) * Number(months)) / 100)

    const loanData = {
      clientId: clientIdInput,
      amount: Number(amount),
      monthlyInterest: Number(interest),
      months: Number(months),
      totalAmount: Math.round(totalAmount),
      hasCollateral,
      collateral: hasCollateral
        ? {
            type: collateralType,
            description: collateralDesc,
            estimatedValue: Number(collateralValue),
          }
        : null,
    }

    console.log("[v0] Simple loan data:", loanData)
    alert(
      `Simple Loan Created!\n\nClient: ${clientIdInput}\nAmount: ${loanData.amount}\nTotal: ${loanData.totalAmount}\n\n(This is a simulation - data is not persisted)`,
    )
    router.push("/loans")
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 sticky top-0 z-10">

          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">Préstamo Simple</h1>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary-foreground/20"
              onClick={onBack}
            >
              <ArrowLeft size={20} />
            </Button>
          </div>
          
          <p className="text-sm opacity-90 mt-1">Crear un nuevo préstamo</p>
        </div>

        {/* Form */}
        <div className="p-4 space-y-4">
          {/* Client Selection */}
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Cliente ID</label>
            <input
              type="text"
              placeholder="Enter client ID"
              value={clientIdInput}
              onChange={(e) => setClientIdInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Amount */}
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Monto del Préstamo</label>
            <input
              type="number"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Interest */}
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Tasa de interes Mensual (%)</label>
            <input
              type="number"
              placeholder="0"
              value={interest}
              onChange={(e) => setInterest(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Duracion (meses)</label>
            <input
              type="number"
              placeholder="0"
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Collateral */}
          <div className="border-t border-border pt-4">
            <label className="flex items-center gap-2 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={hasCollateral}
                onChange={(e) => setHasCollateral(e.target.checked)}
                className="w-4 h-4 rounded border-border cursor-pointer"
              />
              <span className="text-xs font-medium">Tiene Garantía</span>
            </label>

            {hasCollateral && (
              <div className="space-y-3 bg-blue-50 p-3 rounded-lg border border-blue-200">
                <div>
                  <label className="text-xs font-medium text-blue-900 block mb-1">Tipo de Garantía</label>
                  <input
                    type="text"
                    placeholder="e.g., Equipment, Electronics"
                    value={collateralType}
                    onChange={(e) => setCollateralType(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-blue-900 block mb-1">Descripción</label>
                  <textarea
                    placeholder="Describe la Garantía"
                    value={collateralDesc}
                    onChange={(e) => setCollateralDesc(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-blue-900 block mb-1">Valor Estimado</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={collateralValue}
                    onChange={(e) => setCollateralValue(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          {amount && interest && months && (
            <div className="bg-accent/10 border border-accent rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-2">Resumen del Préstamo</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>Monto del Préstamo:</span>
                  <span className="font-medium">{Number(amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Interes:</span>
                  <span className="font-medium">
                    {Math.round((Number(amount) * (Number(interest) * Number(months))) / 100).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-t border-accent/50 pt-1">
                  <span className="font-semibold">Monto Total:</span>
                  <span className="font-semibold text-primary">
                    {Math.round(Number(amount) * (1 + (Number(interest) * Number(months)) / 100)).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Submit */}
          <Button onClick={handleSubmit} className="w-full bg-primary mt-6">
            Crear Préstamo
          </Button>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}

interface MicroLoanFormProps {
  clientId: string | null
  onBack: () => void
}

function MicroLoanForm({ clientId, onBack }: MicroLoanFormProps) {
  const router = useRouter()
  const [clientIdInput, setClientIdInput] = useState(clientId || "")
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)
  const [allowedAmounts, setAllowedAmounts] = useState<number[]>([])
  const [clientLevel, setClientLevel] = useState<number | null>(null)

  const handleClientIdChange = async (id: string) => {
    setClientIdInput(id)

    if (!id) {
      setAllowedAmounts([])
      setClientLevel(null)
      return
    }

    try {
      const clientsResponse = await fetch("/data/clients.json")
      const clientsData = await clientsResponse.json()
      const client = clientsData.clients.find((c: any) => c.id === id)

      if (client) {
        setClientLevel(client.level)

        const rulesResponse = await fetch("/data/micro-loan-rules.json")
        const rulesData = await rulesResponse.json()
        const rule = rulesData.rules.find((r: any) => r.level === client.level)

        if (rule) {
          setAllowedAmounts(rule.allowedAmounts)
          setSelectedAmount(null)
        }
      }
    } catch (error) {
      console.error("Error loading client data:", error)
    }
  }

  const handleSubmit = () => {
    if (!clientIdInput || selectedAmount === null) {
      alert("Please select a client and amount")
      return
    }

    const totalAmount = Math.round(selectedAmount * 1.05)

    const loanData = {
      clientId: clientIdInput,
      clientLevel: clientLevel,
      amount: selectedAmount,
      totalAmount: totalAmount,
    }

    console.log("[v0] Micro loan data:", loanData)
    alert(
      `Micro Loan Created!\n\nClient: ${clientIdInput}\nAmount: ${selectedAmount}\nTotal: ${totalAmount}\n\n(This is a simulation - data is not persisted)`,
    )
    router.push("/loans")
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 sticky top-0 z-10">

          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">Microcrédito</h1>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary-foreground hover:bg-primary-foreground/20"
              onClick={onBack}
            >
              <ArrowLeft size={20} />
            </Button>
          </div>
          
          <p className="text-sm opacity-90 mt-1">Crear un nuevo préstamo</p>
        </div>

        {/* Form */}
        <div className="p-4 space-y-4">
          {/* Client Selection */}
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Cliente ID</label>
            <input
              type="text"
              placeholder="Enter client ID"
              value={clientIdInput}
              onChange={(e) => handleClientIdChange(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {clientLevel && (
            <div className="bg-primary/10 border border-primary/30 rounded-lg p-3">
              <p className="text-xs text-muted-foreground">Nivel del Cliente</p>
              <p className="text-lg font-semibold text-primary">{clientLevel}</p>
            </div>
          )}

          {/* Amount Selection */}
          {allowedAmounts.length > 0 ? (
            <div>
              <label className="text-xs font-medium text-foreground block mb-2">Seleccionar Monto</label>
              <div className="grid grid-cols-3 gap-2">
                {allowedAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setSelectedAmount(amount)}
                    className={`py-2 px-3 rounded-lg border-2 text-xs font-medium transition-all ${
                      selectedAmount === amount
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card hover:border-primary"
                    }`}
                  >
                    {amount}
                  </button>
                ))}
              </div>
            </div>
          ) : clientIdInput ? (
            <p className="text-xs text-destructive">Client not found. Please check the ID.</p>
          ) : null}

          {/* Summary */}
          {selectedAmount && (
            <div className="bg-accent/10 border border-accent rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-2">Resumen del Préstamo</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>Monto del Préstamo:</span>
                  <span className="font-medium">{selectedAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Interes (15%):</span>
                  <span className="font-medium">{Math.round(selectedAmount * 0.15).toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-accent/50 pt-1">
                  <span className="font-semibold">Monto Total:</span>
                  <span className="font-semibold text-primary">
                    {Math.round(selectedAmount * 1.15).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Submit */}
          <Button
            onClick={handleSubmit}
            disabled={!clientIdInput || selectedAmount === null}
            className="w-full bg-primary mt-6 disabled:opacity-50"
          >
            Crear Préstamo
          </Button>
        </div>
      </div>

      <BottomNav />
    </main>
  )
}
