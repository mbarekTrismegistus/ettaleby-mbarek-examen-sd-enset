import type { Beneficiary, NewBeneficiary, NewTransfer, Transfer, TransferStatus } from './types'

const messages: Record<string, string> = {
  'AI provider rejected the configured API key': "La clé de l'assistant a été refusée.",
  'AI provider request failed': "L'assistant ne répond pas pour le moment.",
  'Only pending transfers can change status': 'Seul un virement en attente peut changer de statut.',
  'Insufficient source account balance': 'Le solde du compte source est insuffisant.',
  'Amount must be greater than 100 DH': 'Le montant doit dépasser 100 DH.',
  'Invalid beneficiary RIB': 'Le RIB du bénéficiaire est invalide.',
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response

  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options?.headers },
    })
  } catch {
    throw new Error('Connexion aux services impossible. Vérifiez que la passerelle est démarrée.')
  }

  const body = await response.text()
  let data: { error?: string; message?: string } | null = null
  try { data = body ? JSON.parse(body) : null } catch { data = null }

  if (!response.ok) {
    const serverError = typeof data?.error === 'string' ? data.error : ''
    const message = typeof data?.message === 'string' ? data.message : ''
    throw new Error(messages[serverError] || messages[message] || (
      response.status === 503 ? 'Service indisponible. Réessayez dans un instant.' :
      response.status === 404 ? 'Élément introuvable.' :
      response.status >= 500 ? 'Le service ne répond pas pour le moment.' :
      serverError || message || `La requête a échoué (${response.status}).`
    ))
  }

  return data as T
}

export const api = {
  beneficiaries: () => request<Beneficiary[]>('/beneficiaries'),
  beneficiary: (id: string) => request<Beneficiary>(`/beneficiaries/${encodeURIComponent(id)}`),
  createBeneficiary: (value: NewBeneficiary) => request<{ id: string }>('/beneficiaries', {
    method: 'POST', body: JSON.stringify(value),
  }),
  transfers: () => request<Transfer[]>('/transfers'),
  transfer: (id: string) => request<Transfer>(`/transfers/${encodeURIComponent(id)}`),
  createTransfer: (value: NewTransfer) => request<{ id: string }>('/transfers', {
    method: 'POST', body: JSON.stringify(value),
  }),
  changeStatus: (id: string, status: TransferStatus) => request<void>(
    `/transfers/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: JSON.stringify({ status }) },
  ),
  chat: (message: string) => request<{ answer: string }>('/chat', {
    method: 'POST', body: JSON.stringify({ message }),
  }),
}
