import { useState, type FormEvent } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { fullName } from '@/format'
import type { Beneficiary, NewTransfer, TransferType } from '@/types'

type Props = {
  beneficiaries: Beneficiary[]
  onSubmit: (value: NewTransfer) => Promise<void>
  onCancel: () => void
  onAddBeneficiary: () => void
  defaultBeneficiaryId?: string | null
}

export function TransferForm({ beneficiaries, onSubmit, onCancel, onAddBeneficiary, defaultBeneficiaryId }: Props) {
  const [beneficiaryId, setBeneficiaryId] = useState(defaultBeneficiaryId ?? beneficiaries[0]?.id ?? '')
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
    <form onSubmit={submit} className="space-y-5">
      {beneficiaries.length ? (
        <div className="space-y-2">
          <Label htmlFor="transfer-beneficiary">Bénéficiaire</Label>
          <Select value={beneficiaryId} onValueChange={(value) => value && setBeneficiaryId(value)}>
            <SelectTrigger id="transfer-beneficiary" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>{beneficiaries.map((beneficiary) => <SelectItem key={beneficiary.id} value={beneficiary.id}>{fullName(beneficiary)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      ) : <Alert><AlertDescription>Aucun bénéficiaire enregistré. <Button type="button" variant="link" onClick={onAddBeneficiary}>En ajouter un</Button></AlertDescription></Alert>}
      <div className="space-y-2"><Label htmlFor="source-rib">RIB du compte à débiter</Label><Input id="source-rib" required value={sourceRib} onChange={(event) => setSourceRib(event.target.value)} /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="transfer-amount">Montant en DH</Label><Input id="transfer-amount" required type="number" min="100.01" step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} /></div>
        <div className="space-y-2">
          <Label htmlFor="transfer-type">Type de virement</Label>
          <Select value={type} onValueChange={(value) => value && setType(value as TransferType)}>
            <SelectTrigger id="transfer-type" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="NORMAL">Normal</SelectItem><SelectItem value="INSTANT">Instantané</SelectItem></SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2"><Label htmlFor="transfer-description">Description</Label><Input id="transfer-description" required value={description} onChange={(event) => setDescription(event.target.value)} /></div>
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Annuler</Button>
        <Button type="submit" disabled={busy || !beneficiaries.length}>{busy ? 'Enregistrement…' : 'Créer le virement'}</Button>
      </div>
    </form>
  )
}
