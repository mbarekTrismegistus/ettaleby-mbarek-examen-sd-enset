import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { money } from '@/format'

export function SectionCards({ beneficiaries, transfers, pending, executedAmount, loading }: {
  beneficiaries: number
  transfers: number
  pending: number
  executedAmount: number
  loading: boolean
}) {
  const cards = [
    { label: 'Montant exécuté', value: money(executedAmount), note: 'Total des virements exécutés' },
    { label: 'Bénéficiaires', value: String(beneficiaries), note: 'Enregistrés' },
    { label: 'Virements', value: String(transfers), note: 'Toutes les opérations' },
    { label: 'En attente', value: String(pending), note: 'À traiter' },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => <Card key={card.label}>
        <CardHeader className="pb-2"><CardDescription>{card.label}</CardDescription><CardTitle className="text-2xl tabular-nums">{loading ? <Skeleton className="h-8 w-24" /> : card.value}</CardTitle></CardHeader>
        <CardContent><p className="text-xs text-muted-foreground">{card.note}</p></CardContent>
      </Card>)}
    </div>
  )
}
