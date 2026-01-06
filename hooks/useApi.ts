"use client"

import useSWR from "swr"
import { fetcher } from "@/lib/fetcher"
import type {
  Client,
  SimpleLoan,
  MicroLoan,
  Collateral,
  MicroLoanRule,
} from "@/lib/data-loader"

const API = process.env.NEXT_PUBLIC_API_APPSCRIPT!

const swrOptions = {
  dedupingInterval: 300000,   // 5 minutos sin volver a llamar
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
}

/* -------------------- CLIENTS -------------------- */
export function useClients() {
  return useSWR<{ data: Client[] }>(
    `${API}?ruta=api/v1/client`,
    fetcher,
    swrOptions
  )
}

/* -------------------- SIMPLE LOANS -------------------- */
export function useSimpleLoans() {
  return useSWR<{ data: SimpleLoan[] }>(
    `${API}?ruta=api/v1/simple`,
    fetcher,
    swrOptions
  )
}

/* -------------------- MICRO LOANS -------------------- */
export function useMicroLoans() {
  return useSWR<{ data: MicroLoan[] }>(
    `${API}?ruta=api/v1/micro`,
    fetcher,
    swrOptions
  )
}

/* -------------------- COLLATERALS -------------------- */
export function useCollaterals() {
  return useSWR<{ data: Collateral[] }>(
    `${API}?ruta=api/v1/collateral`,
    fetcher,
    swrOptions
  )
}

/* -------------------- MICRO LOAN RULES -------------------- */
export function useMicroLoanRules() {
  return useSWR<{ data: MicroLoanRule[] }>(
    `${API}?ruta=api/v1/micro-rule`,
    fetcher,
    swrOptions
  )
}
