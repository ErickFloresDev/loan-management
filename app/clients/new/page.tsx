"use client"

import type React from "react"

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

    // Validation
    if (!formData.name.trim()) {
      setError("Name is required")
      return
    }

    if (!formData.phone.trim()) {
      setError("Phone number is required")
      return
    }

    setLoading(true)

    try {
      // Load current clients
      const response = await fetch("/data/clients.json")
      const data = await response.json()
      const clients = data.clients

      // Generate new ID
      const maxId = Math.max(...clients.map((c: any) => Number.parseInt(c.id.replace("C", ""))))
      const newId = `C${String(maxId + 1).padStart(3, "0")}`

      // Create new client
      const newClient = {
        id: newId,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        registerDate: new Date().toISOString().split("T")[0],
        loansPaid: 0,
        loansLate: 0,
        level: 1,
        status: "active" as const,
      }

      // Add to clients array
      clients.push(newClient)

      // Save updated data (in a real app, this would be a server action)
      console.log("[v0] New client registered:", newClient)

      setSuccess(true)
      setTimeout(() => {
        router.push("/clients")
      }, 1500)
    } catch (err) {
      setError("Failed to register client. Please try again.")
      console.error("Error registering client:", err)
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
            <h1 className="text-2xl font-bold">Register Client</h1>
            <button
              onClick={() => router.back()}
              className="p-1 hover:bg-primary-foreground/20 rounded transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
            
            <p className="text-sm opacity-90 mt-1">New client onboarding</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg">{error}</div>}

          {success && (
            <div className="bg-green-50 text-green-700 text-sm p-3 rounded-lg">
              Client registered successfully! Redirecting...
            </div>
          )}

          {/* Name Field */}
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Full Name
            </label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="e.g., John Okafor"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          {/* Phone Field */}
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">
              Phone Number
            </label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="e.g., +234 803 456 7890"
              value={formData.phone}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Initial Level</span>
              <span className="font-semibold">1</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="font-semibold">Active</span>
            </div>
          </div>

          {/* Submit Button */}
          <Button type="submit" disabled={loading || success} className="w-full" size="lg">
            {loading ? "Registering..." : "Register Client"}
          </Button>

          <p className="text-xs text-muted-foreground text-center pt-2">
            Clients start at Level 1 and can be promoted based on loan history
          </p>
        </form>
      </div>
    </main>
  )
}
