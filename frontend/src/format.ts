import type { Beneficiary, TransferStatus } from './types'

export const money = (amount: number) =>
  `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(amount)} DH`

export const shortDate = (date: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))

export const fullName = (beneficiary: Beneficiary) => `${beneficiary.firstName} ${beneficiary.name}`.trim()

export const maskedRib = (rib: string) => `•••• •••• ${rib.slice(-4)}`

export const statusText: Record<TransferStatus, string> = {
  PENDING: 'En attente',
  EXECUTED: 'Exécuté',
  REJECTED: 'Rejeté',
  CANCELED: 'Annulé',
}
