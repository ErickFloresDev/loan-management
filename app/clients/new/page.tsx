"use client"

import type React from "react"

import { mutate } from "swr"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft } from "lucide-react"

export default function NewClientPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    document: "",
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)

    // Validation
    if (!formData.name.trim()) {
      setError("Name is required")
      return
    }

    if (!formData.phone.trim()) {
      setError("Phone number is required")
      return
    }

    if (!formData.document.trim()) {
      setError("Document number is required")
      return
    }

    setLoading(true)

    try {
      const body = {
        name: formData.name.trim(),
        phone: Number(formData.phone),
        document: Number(formData.document),
        registerDate: new Date().toLocaleDateString("es-PE"), // formato similar a tu API
        loansPaid: 0,
        loansLate: 0,
        level: 1,
        status: "active",
      }

      const response = await fetch("/api/proxy?ruta=api/v1/client/create", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      )

      if (!response.ok) {
        throw new Error("Error al registrar cliente")
      }

      
      await response.json()

      // Refrescar cache de clientes
      mutate("/api/proxy?ruta=api/v1/client")

      setSuccess(true)

      setTimeout(() => {
        router.push("/clients")
      }, 1500)
    } catch (err) {
      console.error("Error registering client:", err)
      setError("Failed to register client. Please try again.")
    } finally {
      setLoading(false)
    }
  }


  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-md pb-24">
        {/* Header */}
        <div className="bg-primary text-primary-foreground p-6 sticky top-0 z-10">

          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Registrar Cliente</h1>
            <button
              onClick={() => router.back()}
              className="p-1 hover:bg-primary-foreground/20 rounded transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
            
            <p className="text-sm opacity-90 mt-1">Incorporación de Nuevos Clientes</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg">{error}</div>}

          {success && (
            <div className="bg-green-50 text-green-700 text-sm p-3 rounded-lg">
              Cliente registrado correctamente! Redireccionando...
            </div>
          )}

          {/* Name Field */}
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Nombres Completo
            </label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="Nobres Apellidos"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          {/* Phone Field */}
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">
              Número de Celular
            </label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="999999999"
              value={formData.phone}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          {/* document Field */}
          <div className="space-y-2">
            <label htmlFor="document" className="text-sm font-medium">
              Número de Documento
            </label>
            <Input
              id="document"
              name="document"
              type="tel"
              placeholder="0000000"
              value={formData.document}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Nivel Inicial</span>
              <span className="font-semibold">1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estado</span>
              <span className="font-semibold">Active</span>
            </div>
          </div>

          {/* Submit Button */}
          <Button type="submit" disabled={loading || success} className="w-full" size="lg">
            {loading ? "Registrando..." : "Registrar Cliente"}
          </Button>

          <p className="text-xs text-muted-foreground text-center pt-2">
            Los clientes comienzan en el Nivel 1 y pueden ascender según su historial crediticio.
          </p>
        </form>
      </div>
    </main>
  )
}
