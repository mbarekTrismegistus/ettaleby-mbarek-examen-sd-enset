import { useState, type FormEvent } from 'react'
import type { NewBeneficiary, PersonType } from '../types'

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
    <form className="form-stack" onSubmit={submit}>
      <div className="form-grid">
        <label className="field">Prénom
          <input autoFocus required value={firstName} onChange={(event) => setFirstName(event.target.value)} placeholder="Ex. Salma" />
        </label>
        <label className="field">Nom
          <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex. Bennani" />
        </label>
      </div>
      <label className="field">RIB du bénéficiaire
        <input required inputMode="numeric" maxLength={30} value={rib} onChange={(event) => setRib(event.target.value)} placeholder="24 chiffres" />
        <span className="field-hint">Saisissez les 24 chiffres, avec ou sans espaces.</span>
      </label>
      <label className="field">Type de personne
        <select value={personType} onChange={(event) => setPersonType(event.target.value as PersonType)}>
          <option value="PHYSICAL">Personne physique</option>
          <option value="LEGAL">Personne morale</option>
        </select>
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-ghost" type="button" onClick={onCancel}>Annuler</button>
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Enregistrement…' : 'Ajouter le bénéficiaire'}</button>
      </div>
    </form>
  )
}
