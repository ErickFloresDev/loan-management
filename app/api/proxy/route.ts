import { NextResponse } from "next/server"

const APPSCRIPT_URL = process.env.NEXT_PUBLIC_API_APPSCRIPT!

export async function GET(request: Request) {
  return handleRequest(request, "GET")
}

export async function POST(request: Request) {
  return handleRequest(request, "POST")
}

export async function PUT(request: Request) {
  return handleRequest(request, "PUT")
}

export async function DELETE(request: Request) {
  return handleRequest(request, "DELETE")
}

async function handleRequest(request: Request, method: string) {
  try {
    const { searchParams } = new URL(request.url)
    const ruta = searchParams.get("ruta")

    if (!ruta) {
      return NextResponse.json(
        { error: "Missing 'ruta' query parameter" },
        { status: 400 }
      )
    }

    // Construir URL final hacia Google Apps Script
    const targetUrl = `${APPSCRIPT_URL}?ruta=${encodeURIComponent(ruta)}`

    // Leer body solo si no es GET
    let body: string | undefined = undefined
    if (method !== "GET") {
      const contentType = request.headers.get("content-type")
      if (contentType?.includes("application/json")) {
        const json = await request.json()
        body = JSON.stringify(json)
      }
    }

    const res = await fetch(targetUrl, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body,
    })

    const text = await res.text()

    // ⚠️ Apps Script a veces devuelve texto, no JSON válido
    try {
      const data = JSON.parse(text)
      return NextResponse.json(data, { status: res.status })
    } catch {
      return new NextResponse(text, { status: res.status })
    }
  } catch (error) {
    console.error("Proxy error:", error)
    return NextResponse.json(
      { error: "Error connecting to external API" },
      { status: 500 }
    )
  }
}
