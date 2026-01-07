"use client"
import { mutate } from "swr"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { BottomNav } from "@/components/bottom-nav"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { useClients, useMicroLoanRules } from "@/hooks/useApi"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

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

  const [isLoading, setIsLoading] = useState(false)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const [openDialog, setOpenDialog] = useState(false)
  const [dialogMessage, setDialogMessage] = useState("")


  useEffect(() => {
    if (!months) return

    const start = new Date()
    const end = new Date()
    end.setMonth(end.getMonth() + Number(months))

    const formatDate = (date: Date) => date.toISOString().split("T")[0]

    setStartDate(formatDate(start))
    setEndDate(formatDate(end))
  }, [months])



  const handleSubmit = async () => {
    if (!clientIdInput || !amount || !interest || !months) {
      setDialogMessage("Complete todos los campos obligatorios")
      setOpenDialog(true)
      return
    }

    if (hasCollateral && (!collateralType || !collateralDesc || !collateralValue)) {
      setDialogMessage("Complete todos los datos de la garantía")
      setOpenDialog(true)
      return
    }

    setIsLoading(true)

    const totalAmount =
      Number(amount) * (1 + (Number(interest) * Number(months)) / 100)

    const simpleLoanBody = {
      clientId: clientIdInput,
      amount: Number(amount),
      monthlyInterest: Number(interest),
      months: Number(months),
      totalAmount: Math.round(totalAmount),
      amountPaid: 0,
      remainingBalance: Math.round(totalAmount),
      hasCollateral: hasCollateral ? "true" : "false",
      status: "active",
      startDate,
      endDate,  
    }

    try {
      // 1 Crear préstamo simple
      const loanResponse = await fetch("/api/proxy?ruta=api/v1/simple/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(simpleLoanBody),
      })

      if (!loanResponse.ok) {
        throw new Error("Error al registrar el préstamo simple")
      }

      const loanResult = await loanResponse.json()

      // Tu API devuelve el ID directamente como: { id: "ZQRSTT43" }
      const simpleLoanId = loanResult?.id

      if (hasCollateral && !simpleLoanId) {
        throw new Error("No se recibió el ID del préstamo")
      }

      // 2 Si tiene garantía, crear collateral
      if (hasCollateral) {
        const collateralBody = {
          simpleLoanId,
          clientId: clientIdInput,
          type: collateralType,
          description: collateralDesc,
          estimatedValue: Number(collateralValue),
          status: "active",
        }

        const collateralResponse = await fetch(
          "/api/proxy?ruta=api/v1/collateral/create",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(collateralBody),
          }
        )

        if (!collateralResponse.ok) {
          throw new Error("El préstamo se creó, pero falló el registro de la garantía")
        }
      }

      await mutate("/api/proxy?ruta=api/v1/simple")
      
      router.push("/simple-view")

    } catch (error) {
      console.error("Error al crear préstamo:", error)
      alert("No se pudo registrar el préstamo")
    } finally {
      setIsLoading(false)
    }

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

          {/* Start Date */}
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Fecha de Inicio</label>
            <input
              type="date"
              value={startDate}
              readOnly
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-muted text-muted-foreground"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="text-xs font-medium text-foreground block mb-1">Fecha de Fin</label>
            <input
              type="date"
              value={endDate}
              readOnly
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-muted text-muted-foreground"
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
                  <Select value={collateralType} onValueChange={setCollateralType}>
                    <SelectTrigger className="w-full px-3 py-2 text-sm border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <SelectValue placeholder="Selecciona una categoría" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="Electrodomésticos">Electrodomésticos</SelectItem>
                      <SelectItem value="Muebles">Muebles</SelectItem>
                      <SelectItem value="Maquinas">Máquinas</SelectItem>
                      <SelectItem value="Tecnología">Tecnología</SelectItem>
                      <SelectItem value="Instrumentos">Instrumentos</SelectItem>
                      <SelectItem value="Joyas">Joyas</SelectItem>
                      <SelectItem value="Otros">Otros</SelectItem>
                    </SelectContent>
                  </Select>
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
          <Button
            onClick={handleSubmit}
            className="w-full bg-primary mt-6 flex items-center justify-center gap-2"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                Creando...
              </>
            ) : (
              "Crear Préstamo"
            )}
          </Button>

        </div>
      </div>

      <BottomNav />


      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-sm md:max-w-xs">
          <DialogHeader>
            <DialogTitle className="text-start">Campos incompletos</DialogTitle>
            <DialogDescription className="text-start">
              {dialogMessage}
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-start mt-2">
            <Button className="w-full" onClick={() => setOpenDialog(false)}>Aceptar</Button>
          </div>
        </DialogContent>
      </Dialog>

    </main>
  )
}

interface MicroLoanFormProps {
  clientId: string | null
  onBack: () => void
}

function MicroLoanForm({ clientId, onBack }: MicroLoanFormProps) {
  const router = useRouter()

  const { data: clientsData, isLoading: loadingClients } = useClients()
  const { data: rulesData, isLoading: loadingRules } = useMicroLoanRules()

  const [loading, setLoading] = useState(false)

  const [clientIdInput, setClientIdInput] = useState(clientId || "")
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)
  const [allowedAmounts, setAllowedAmounts] = useState<number[]>([])
  const [clientLevel, setClientLevel] = useState<number | null>(null)

  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const [openDialog, setOpenDialog] = useState(false)
  const [dialogMessage, setDialogMessage] = useState("")
  const [interestPercent, setInterestPercent] = useState<string>("")
  const interest = Number(interestPercent || 0)


  useEffect(() => {
    if (clientId) {
      setClientIdInput(clientId)
      handleClientIdChange(clientId)
    }
  }, [clientId]) // Dependencia en clientId


  const handleClientIdChange = (id: string) => {
    setClientIdInput(id)

    if (!id) {
      setAllowedAmounts([])
      setClientLevel(null)
      return
    }

    if (!clientsData || !rulesData) return

    try {
      const client = clientsData.data.find((c: any) => c.id === id)

      if (!client) {
        setAllowedAmounts([])
        setClientLevel(null)
        return
      }

      setClientLevel(client.level)

      const rule = rulesData.data.find((r: any) => r.level === client.level)

      if (rule && Array.isArray(rule.allowedAmounts)) {
        setAllowedAmounts(rule.allowedAmounts)
      } 
      else if (rule && typeof rule.allowedAmounts === "string") {
        const parsed = rule.allowedAmounts
          .split(",")
          .map((n: string) => Number(n.trim()))
          .filter((n: number) => !isNaN(n))

        setAllowedAmounts(parsed)
      } 
      else if (rule && typeof rule.allowedAmounts === "number") {
        setAllowedAmounts([rule.allowedAmounts])
      } 
      else {
        setAllowedAmounts([])
      }


      setSelectedAmount(null)
    } catch (error) {
      console.error("Error loading client data:", error)
      setAllowedAmounts([])
    }
  }


  const handleSubmit = async () => {
    if (!clientIdInput || selectedAmount === null) {
      setDialogMessage("Complete todos los campos obligatorios")
      setOpenDialog(true)
      return
    }

    if (!interestPercent || Number(interestPercent) <= 0) {
      setDialogMessage("Complete el campo de interés")
      setOpenDialog(true)
      return
    }


    if (!startDate || !endDate) {
      setDialogMessage("Complete todos los campos de Fecha")
      setOpenDialog(true)
      return
    }


    const totalAmount = Math.round(selectedAmount * 1.15)

    const body = {
      clientId: clientIdInput,
      clientLevel: clientLevel,
      amount: selectedAmount,
      totalAmount: totalAmount,
      amountPaid: 0,
      remainingBalance: totalAmount,
      status: "active",
      startDate,
      endDate,
    }

    try {
      setLoading(true)

      const response = await fetch(
        "/api/proxy?ruta=api/v1/micro/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      )

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || "Error al registrar microcrédito")
      }

      await response.json()

      // después del await response.json()
      mutate("/api/proxy?ruta=api/v1/micro")

      router.push("/micro-view")

    } catch (error) {
      console.error("Error creando microcrédito:", error)
      alert("No se pudo registrar el microcrédito")
    } finally {
      setLoading(false) // terminar carga
    }

  }

  if (loadingClients || loadingRules) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Cargando datos...</p>
      </main>
    )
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
          {Array.isArray(allowedAmounts) && allowedAmounts.length > 0 ? (
            <div>
              <label className="text-xs font-medium text-foreground block mb-2">
                Seleccionar Monto
              </label>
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
            <p className="text-xs text-destructive">
              Cliente sin reglas de microcrédito disponibles.
            </p>
          ) : null}

          {/* Interest Input */}
          {selectedAmount !== null && (
            <div>
              <label className="text-xs font-medium block mb-1">Interés (%)</label>
              <input
                type="number"
                min={0}
                placeholder="0"
                value={interestPercent}
                onChange={(e) => setInterestPercent(e.target.value)}
                className="w-full px-3 py-2 text-sm border rounded-lg"
              />
            </div>
          )}


          {/* Summary */}
          {selectedAmount !== null && (
            <div className="bg-accent/10 border border-accent rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-2">Resumen del Préstamo</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>Monto del Préstamo:</span>
                  <span className="font-medium">
                    {selectedAmount.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Interés ({interest}%):</span>
                  <span className="font-medium">
                    {Math.round(selectedAmount * (interest / 100)).toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-between border-t border-accent/50 pt-1">
                  <span>Monto Total</span>
                  <span className="font-semibold text-primary">
                    {Math.round(
                      selectedAmount + selectedAmount * (interest / 100)
                    ).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Start Date */}
          <div>
            <label className="text-xs font-medium block mb-1">Fecha de Inicio</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border rounded-lg"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="text-xs font-medium block mb-1">Fecha de Fin</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border rounded-lg"
            />
          </div>


          {/* Submit */}
          <Button
            onClick={handleSubmit}
            disabled={!clientIdInput || selectedAmount === null || loading}
            className="w-full bg-primary mt-6 disabled:opacity-50"
          >
            {loading ? "Registrando..." : "Crear Préstamo"}
          </Button>

        </div>
      </div>

      <BottomNav />

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-sm md:max-w-xs">
          <DialogHeader>
            <DialogTitle className="text-start">Campos incompletos</DialogTitle>
            <DialogDescription className="text-start">
              {dialogMessage}
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-start mt-2">
            <Button className="w-full" onClick={() => setOpenDialog(false)}>Aceptar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  )
}
