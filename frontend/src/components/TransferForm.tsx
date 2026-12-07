import { useState, type FormEvent } from 'react'
import { fullName } from '../format'
import type { Beneficiary, NewTransfer, TransferType } from '../types'

type Props = {
  beneficiaries: Beneficiary[]
  onSubmit: (value: NewTransfer) => Promise<void>
  onCancel: () => void
  onAddBeneficiary: () => void
}

export function TransferForm({ beneficiaries, onSubmit, onCancel, onAddBeneficiary }: Props) {
  const [beneficiaryId, setBeneficiaryId] = useState(beneficiaries[0]?.id ?? '')
  const [sourceRib, setSourceRib] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<TransferType>('NORMAL')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(amount)
    if (!beneficiaryId) {
      setError('Ajoutez un bénéficiaire avant de créer un virement.')
      return
    }
    if (!Number.isFinite(value) || value <= 100) {
      setError('Le montant doit être supérieur à 100 DH.')
      return
    }
    if (!sourceRib.trim()) {
      setError('Saisissez le RIB du compte à débiter.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmit({ beneficiaryId, sourceRib: sourceRib.trim(), amount: value, description: description.trim(), type })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Création impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      {beneficiaries.length === 0 ? (
        <div className="inline-note">Aucun bénéficiaire enregistré. <button type="button" onClick={onAddBeneficiary}>En ajouter un</button></div>
      ) : (
        <label className="field">Bénéficiaire
          <select required value={beneficiaryId} onChange={(event) => setBeneficiaryId(event.target.value)}>
            {beneficiaries.map((beneficiary) => <option key={beneficiary.id} value={beneficiary.id}>{fullName(beneficiary)}</option>)}
          </select>
        </label>
      )}
      <label className="field">RIB du compte à débiter
        <input required value={sourceRib} onChange={(event) => setSourceRib(event.target.value)} placeholder="RIB du compte source" />
      </label>
      <div className="form-grid">
        <label className="field">Montant en DH
          <input required type="number" min="100.01" step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="250" />
        </label>
        <label className="field">Type de virement
          <select value={type} onChange={(event) => setType(event.target.value as TransferType)}>
            <option value="NORMAL">Normal</option>
            <option value="INSTANT">Instantané</option>
          </select>
        </label>
      </div>
      <label className="field">Description
        <input required value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Ex. Remboursement" />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-ghost" type="button" onClick={onCancel}>Annuler</button>
        <button className="button button-primary" type="submit" disabled={busy || beneficiaries.length === 0}>{busy ? 'Enregistrement…' : 'Créer le virement'}</button>
      </div>
    </form>
  )
}
