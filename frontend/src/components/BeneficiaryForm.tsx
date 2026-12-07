import { useState, type FormEvent } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { NewBeneficiary, PersonType } from '@/types'

type Props = {
  onSubmit: (value: NewBeneficiary) => Promise<void>
  onCancel: () => void
}

export function BeneficiaryForm({ onSubmit, onCancel }: Props) {
  const [firstName, setFirstName] = useState('')
  const [name, setName] = useState('')
  const [rib, setRib] = useState('')
  const [personType, setPersonType] = useState<PersonType>('PHYSICAL')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanRib = rib.replace(/\s/g, '')
    if (!/^\d{24}$/.test(cleanRib)) {
      setError('Le RIB doit contenir exactement 24 chiffres.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmit({ firstName: firstName.trim(), name: name.trim(), rib: cleanRib, personType })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Création impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="first-name">Prénom</Label><Input id="first-name" autoFocus required value={firstName} onChange={(event) => setFirstName(event.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="last-name">Nom</Label><Input id="last-name" required value={name} onChange={(event) => setName(event.target.value)} /></div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="beneficiary-rib">RIB du bénéficiaire</Label>
        <Input id="beneficiary-rib" required inputMode="numeric" maxLength={30} value={rib} onChange={(event) => setRib(event.target.value)} placeholder="24 chiffres" />
        <p className="text-xs text-muted-foreground">Avec ou sans espaces.</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="person-type">Type de personne</Label>
        <Select value={personType} onValueChange={(value) => value && setPersonType(value as PersonType)}>
          <SelectTrigger id="person-type" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="PHYSICAL">Personne physique</SelectItem><SelectItem value="LEGAL">Personne morale</SelectItem></SelectContent>
        </Select>
      </div>
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Annuler</Button>
        <Button type="submit" disabled={busy}>{busy ? 'Enregistrement…' : 'Ajouter'}</Button>
      </div>
    </form>
  )
}
