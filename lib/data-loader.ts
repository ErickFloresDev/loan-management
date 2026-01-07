export type Client = {
  id: string
  name: string
  document: string
  phone: string
  registerDate: string
  loansPaid: number
  loansLate: number
  level: number
  status: "active" | "blocked"
}

export type SimpleLoan = {
  id: string
  clientId: string
  amount: number
  monthlyInterest: number
  months: number
  totalAmount: number
  amountPaid: number
  remainingBalance: number
  hasCollateral: boolean
  status: "active" | "paid" | "overdue"
  startDate: string
  endDate: string
}

export type MicroLoan = {
  id: string
  clientId: string
  clientLevel: number
  amount: number
  totalAmount: number
  amountPaid: number
  remainingBalance: number
  status: "active" | "paid" | "overdue"
  startDate: string
  endDate: string
}

export type Collateral = {
  id: string
  simpleLoanId: string
  clientId: string
  type: string
  description: string
  estimatedValue: number
  status: "active" | "released" | "executed"
}

export type MicroLoanRule = {
  id: string
  level: number
  allowedAmounts:  number[] | string | number | null
}
