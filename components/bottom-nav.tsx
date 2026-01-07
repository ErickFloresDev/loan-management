"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Users, FileText, ReceiptText  } from "lucide-react"

const NAV_ITEMS = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/clients", label: "Clientes", icon: Users },
  { href: "/simple-view", label: "Simple", icon: FileText },
  { href: "/micro-view", label: "Micro", icon: ReceiptText },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-border bg-card">
      <div className="mx-auto max-w-md flex justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 py-3 transition-colors ${
                isActive ? "text-primary border-t-2 border-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={20} />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
