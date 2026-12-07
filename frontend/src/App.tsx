import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowLeftRight, ArrowRight, CircleAlert, Copy, Plus, RefreshCw, Search, UsersRound } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/api'
import { AppSidebar, type Page } from '@/components/app-sidebar'
import { BeneficiaryForm } from '@/components/BeneficiaryForm'
import { SectionCards } from '@/components/section-cards'
import { TransferForm } from '@/components/TransferForm'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Toaster } from '@/components/ui/sonner'
import { fullName, maskedRib, money, shortDate, statusText } from '@/format'
import type { Beneficiary, NewBeneficiary, NewTransfer, Transfer, TransferStatus } from '@/types'

type Form = 'beneficiary' | 'transfer' | null
type Action = { id: string; status: Exclude<TransferStatus, 'PENDING'> }

const TransferCharts = lazy(() => import('@/components/TransferCharts').then((module) => ({ default: module.TransferCharts })))
const ChatPanel = lazy(() => import('@/components/ChatPanel').then((module) => ({ default: module.ChatPanel })))

const pageTitles: Record<Page, string> = {
  overview: "Vue d'ensemble",
  beneficiaries: 'Bénéficiaires',
  transfers: 'Virements',
  assistant: 'Assistant',
}

function pageFromHash(): Page {
  const value = window.location.hash.slice(1)
  return value in pageTitles ? value as Page : 'overview'
}

function StatusBadge({ status }: { status: TransferStatus }) {
  const variant = status === 'EXECUTED' ? 'default' : status === 'REJECTED' ? 'destructive' : status === 'CANCELED' ? 'secondary' : 'outline'
  return <Badge variant={variant}>{statusText[status]}</Badge>
}

function EmptyState({ icon, title, description, action }: { icon: ReactNode; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-4 text-center">
      <span className="flex size-10 items-center justify-center rounded-md bg-muted">{icon}</span>
      <div><h3 className="font-medium">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>
      {action}
    </div>
  )
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return <div className="grid gap-1 py-3 text-sm"><span className="text-muted-foreground">{label}</span><div className="break-all font-medium">{children}</div></div>
}

function App() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([])
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState<string[]>([])
  const [form, setForm] = useState<Form>(null)
  const [transferBeneficiaryId, setTransferBeneficiaryId] = useState<string | null>(null)
  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState<string | null>(null)
  const [selectedTransferId, setSelectedTransferId] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<Action | null>(null)
  const [actionBusy, setActionBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<TransferStatus | 'ALL'>('ALL')

  function applyData(results: [PromiseSettledResult<Beneficiary[]>, PromiseSettledResult<Transfer[]>]) {
    const nextErrors: string[] = []
    if (results[0].status === 'fulfilled') setBeneficiaries(results[0].value)
    else nextErrors.push('Bénéficiaires : ' + results[0].reason.message)
    if (results[1].status === 'fulfilled') setTransfers(results[1].value)
    else nextErrors.push('Virements : ' + results[1].reason.message)
    setErrors(nextErrors)
    setLoading(false)
  }

  async function loadData() {
    applyData(await Promise.allSettled([api.beneficiaries(), api.transfers()]))
  }

  useEffect(() => {
    let active = true
    void Promise.allSettled([api.beneficiaries(), api.transfers()]).then((results) => {
      if (active) applyData(results)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const onHashChange = () => setPage(pageFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const beneficiaryById = useMemo(() => new Map(beneficiaries.map((item) => [item.id, item])), [beneficiaries])
  const selectedBeneficiary = beneficiaries.find((item) => item.id === selectedBeneficiaryId)
  const selectedTransfer = transfers.find((item) => item.id === selectedTransferId)
  const recentTransfers = [...transfers].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 5)
  const pendingCount = transfers.filter((item) => item.status === 'PENDING').length
  const executedAmount = transfers.filter((item) => item.status === 'EXECUTED').reduce((sum, item) => sum + Number(item.amount), 0)
  const filteredBeneficiaries = beneficiaries.filter((item) =>
    (fullName(item) + ' ' + item.rib).toLocaleLowerCase('fr').includes(search.toLocaleLowerCase('fr')),
  )
  const filteredTransfers = transfers.filter((item) => {
    const beneficiary = beneficiaryById.get(item.beneficiaryId)
    const text = item.description + ' ' + (beneficiary ? fullName(beneficiary) : item.beneficiaryId)
    return text.toLocaleLowerCase('fr').includes(search.toLocaleLowerCase('fr')) && (statusFilter === 'ALL' || item.status === statusFilter)
  }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))

  function navigate(next: Page) {
    window.location.hash = next
    setPage(next)
    setSearch('')
    setStatusFilter('ALL')
    setSelectedBeneficiaryId(null)
    setSelectedTransferId(null)
    setTransferBeneficiaryId(null)
  }

  async function createBeneficiary(value: NewBeneficiary) {
    const { id } = await api.createBeneficiary(value)
    setBeneficiaries((current) => [{ id, ...value }, ...current])
    setForm(null)
    toast.success('Bénéficiaire ajouté')
    window.setTimeout(() => { void loadData() }, 1200)
  }

  async function createTransfer(value: NewTransfer) {
    const { id } = await api.createTransfer(value)
    setTransfers((current) => [{ id, ...value, date: new Date().toISOString(), status: 'PENDING' }, ...current])
    setForm(null)
    toast.success('Virement créé')
    window.setTimeout(() => { void loadData() }, 1200)
  }

  async function confirmStatusChange() {
    if (!pendingAction) return
    setActionBusy(true)
    try {
      await api.changeStatus(pendingAction.id, pendingAction.status)
      setTransfers((current) => current.map((item) => item.id === pendingAction.id ? { ...item, status: pendingAction.status } : item))
      toast.success('État du virement modifié')
      setPendingAction(null)
      window.setTimeout(() => { void loadData() }, 1200)
    } catch (reason) {
      toast.error(reason instanceof Error ? reason.message : 'Modification impossible.')
    } finally {
      setActionBusy(false)
    }
  }

  function transferName(transfer: Transfer) {
    const beneficiary = beneficiaryById.get(transfer.beneficiaryId)
    return beneficiary ? fullName(beneficiary) : transfer.beneficiaryId
  }

  const actionLabel = page === 'beneficiaries' ? 'Ajouter un bénéficiaire' : 'Nouveau virement'

  return (
    <SidebarProvider>
      <AppSidebar page={page} onNavigate={navigate} />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-5" />
            <span className="truncate text-sm text-muted-foreground">Espace bancaire</span>
            <span className="text-muted-foreground">/</span>
            <span className="truncate text-sm font-medium">{pageTitles[page]}</span>
          </div>
          <Button size="icon" variant="ghost" onClick={() => { setLoading(true); void loadData() }} disabled={loading} aria-label="Actualiser les données" title="Actualiser">
            <RefreshCw className={loading ? 'animate-spin' : ''} />
          </Button>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><h1 className="text-2xl font-semibold tracking-tight">{pageTitles[page]}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {page === 'overview' ? 'Suivi des bénéficiaires et des virements.' : page === 'beneficiaries' ? 'Personnes et organismes enregistrés.' : page === 'transfers' ? 'Création et suivi des virements.' : 'Questions sur vos opérations.'}
              </p>
            </div>
            {page !== 'assistant' && <Button onClick={() => setForm(page === 'beneficiaries' ? 'beneficiary' : 'transfer')}><Plus />{actionLabel}</Button>}
          </div>

          {errors.length > 0 && <Alert variant="destructive"><CircleAlert /><AlertTitle>Données indisponibles</AlertTitle><AlertDescription>{errors.join(' ')}</AlertDescription></Alert>}

          {page === 'overview' && <>
            <SectionCards beneficiaries={beneficiaries.length} transfers={transfers.length} pending={pendingCount} executedAmount={executedAmount} loading={loading} />
            <Suspense fallback={<Skeleton className="h-80 w-full" />}><TransferCharts transfers={transfers} onStatusClick={(status) => { navigate('transfers'); setStatusFilter(status) }} /></Suspense>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div><CardTitle>Virements récents</CardTitle><CardDescription>Les dernières opérations enregistrées</CardDescription></div>
                <Button variant="outline" size="sm" onClick={() => navigate('transfers')}>Voir tout <ArrowRight /></Button>
              </CardHeader>
              <CardContent className="p-0">
                {loading ? <div className="space-y-3 p-6"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> : recentTransfers.length ? (
                  <Table><TableHeader><TableRow><TableHead>Bénéficiaire</TableHead><TableHead className="hidden sm:table-cell">Date</TableHead><TableHead>Montant</TableHead><TableHead>État</TableHead></TableRow></TableHeader>
                    <TableBody>{recentTransfers.map((transfer) => <TableRow key={transfer.id} className="cursor-pointer" onClick={() => { navigate('transfers'); setSelectedTransferId(transfer.id) }}>
                      <TableCell><span className="font-medium">{transferName(transfer)}</span><span className="block text-xs text-muted-foreground">{transfer.description}</span></TableCell>
                      <TableCell className="hidden sm:table-cell">{shortDate(transfer.date)}</TableCell><TableCell className="tabular-nums">{money(Number(transfer.amount))}</TableCell><TableCell><StatusBadge status={transfer.status} /></TableCell>
                    </TableRow>)}</TableBody></Table>
                ) : <EmptyState icon={<ArrowLeftRight className="size-5" />} title="Aucun virement" description="Créez un virement pour le retrouver ici." action={<Button size="sm" onClick={() => setForm('transfer')}>Créer un virement</Button>} />}
              </CardContent>
            </Card>
          </>}

          {page === 'beneficiaries' && <Card>
            <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div><CardTitle>Vos bénéficiaires <Badge variant="secondary" className="ml-2">{beneficiaries.length}</Badge></CardTitle><CardDescription>Consultez les fiches et les RIB.</CardDescription></div>
              <div className="relative w-full sm:w-72"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher" aria-label="Rechercher un bénéficiaire" /></div>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? <div className="space-y-3 p-6"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> : filteredBeneficiaries.length ? (
                <Table><TableHeader><TableRow><TableHead>Nom</TableHead><TableHead className="hidden sm:table-cell">Type</TableHead><TableHead>RIB</TableHead><TableHead className="w-12" /></TableRow></TableHeader>
                  <TableBody>{filteredBeneficiaries.map((item) => <TableRow key={item.id} className="cursor-pointer" onClick={() => setSelectedBeneficiaryId(item.id)}>
                    <TableCell className="font-medium">{fullName(item)}</TableCell><TableCell className="hidden sm:table-cell">{item.personType === 'LEGAL' ? 'Personne morale' : 'Personne physique'}</TableCell><TableCell className="font-mono text-xs">{maskedRib(item.rib)}</TableCell><TableCell><ArrowRight className="size-4 text-muted-foreground" /></TableCell>
                  </TableRow>)}</TableBody></Table>
              ) : <EmptyState icon={<UsersRound className="size-5" />} title={search ? 'Aucun résultat' : 'Aucun bénéficiaire'} description={search ? 'Essayez une autre recherche.' : 'Ajoutez un bénéficiaire pour créer un virement.'} action={!search && <Button size="sm" onClick={() => setForm('beneficiary')}>Ajouter</Button>} />}
            </CardContent>
          </Card>}

          {page === 'transfers' && <Card>
            <CardHeader className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
              <div><CardTitle>Vos virements <Badge variant="secondary" className="ml-2">{transfers.length}</Badge></CardTitle><CardDescription>Consultez et gérez les opérations.</CardDescription></div>
              <div className="flex w-full flex-col gap-2 sm:flex-row xl:w-auto">
                <div className="relative flex-1 xl:w-64"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher" aria-label="Rechercher un virement" /></div>
                <Select value={statusFilter} onValueChange={(value) => value && setStatusFilter(value as TransferStatus | 'ALL')}>
                  <SelectTrigger className="w-full sm:w-44" aria-label="Filtrer par état"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="ALL">Tous les états</SelectItem><SelectItem value="PENDING">En attente</SelectItem><SelectItem value="EXECUTED">Exécutés</SelectItem><SelectItem value="REJECTED">Rejetés</SelectItem><SelectItem value="CANCELED">Annulés</SelectItem></SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? <div className="space-y-3 p-6"><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /></div> : filteredTransfers.length ? (
                <Table><TableHeader><TableRow><TableHead>Bénéficiaire</TableHead><TableHead className="hidden sm:table-cell">Date</TableHead><TableHead>Montant</TableHead><TableHead>État</TableHead><TableHead className="w-12" /></TableRow></TableHeader>
                  <TableBody>{filteredTransfers.map((transfer) => <TableRow key={transfer.id} className="cursor-pointer" onClick={() => setSelectedTransferId(transfer.id)}>
                    <TableCell><span className="font-medium">{transferName(transfer)}</span><span className="block text-xs text-muted-foreground">{transfer.description}</span></TableCell>
                    <TableCell className="hidden sm:table-cell">{shortDate(transfer.date)}</TableCell><TableCell className="tabular-nums">{money(Number(transfer.amount))}</TableCell><TableCell><StatusBadge status={transfer.status} /></TableCell><TableCell><ArrowRight className="size-4 text-muted-foreground" /></TableCell>
                  </TableRow>)}</TableBody></Table>
              ) : <EmptyState icon={<ArrowLeftRight className="size-5" />} title={search || statusFilter !== 'ALL' ? 'Aucun résultat' : 'Aucun virement'} description={search || statusFilter !== 'ALL' ? 'Modifiez la recherche ou le filtre.' : 'Créez votre premier virement.'} action={!search && statusFilter === 'ALL' && <Button size="sm" onClick={() => setForm('transfer')}>Créer un virement</Button>} />}
            </CardContent>
          </Card>}

          {page === 'assistant' && <Suspense fallback={<Skeleton className="h-96 w-full" />}><ChatPanel /></Suspense>}
        </div>
      </SidebarInset>

      <Dialog open={form === 'beneficiary'} onOpenChange={(open) => { if (!open) setForm(null) }}>
        <DialogContent><DialogHeader><DialogTitle>Ajouter un bénéficiaire</DialogTitle><DialogDescription>Informations du bénéficiaire.</DialogDescription></DialogHeader>
          <BeneficiaryForm onSubmit={createBeneficiary} onCancel={() => setForm(null)} />
        </DialogContent>
      </Dialog>
      <Dialog open={form === 'transfer'} onOpenChange={(open) => { if (!open) setForm(null) }}>
        <DialogContent><DialogHeader><DialogTitle>Nouveau virement</DialogTitle><DialogDescription>Le virement sera créé en attente.</DialogDescription></DialogHeader>
          <TransferForm key={transferBeneficiaryId ?? 'new'} beneficiaries={beneficiaries} defaultBeneficiaryId={transferBeneficiaryId} onSubmit={createTransfer} onCancel={() => setForm(null)} onAddBeneficiary={() => setForm('beneficiary')} />
        </DialogContent>
      </Dialog>

      <Sheet open={!!selectedBeneficiary} onOpenChange={(open) => { if (!open) setSelectedBeneficiaryId(null) }}>
        <SheetContent><SheetHeader><SheetTitle>{selectedBeneficiary ? fullName(selectedBeneficiary) : 'Bénéficiaire'}</SheetTitle><SheetDescription>Fiche du bénéficiaire</SheetDescription></SheetHeader>
          {selectedBeneficiary && <div className="space-y-1 px-4">
            <DetailRow label="Type">{selectedBeneficiary.personType === 'LEGAL' ? 'Personne morale' : 'Personne physique'}</DetailRow><Separator />
            <DetailRow label="RIB"><span className="font-mono text-xs">{selectedBeneficiary.rib}</span><Button size="icon-sm" variant="ghost" className="ml-2" aria-label="Copier le RIB" onClick={() => { void navigator.clipboard.writeText(selectedBeneficiary.rib).then(() => toast.success('RIB copié')) }}><Copy /></Button></DetailRow><Separator />
            <DetailRow label="Identifiant">{selectedBeneficiary.id}</DetailRow>
            <Button className="mt-4 w-full" onClick={() => { setTransferBeneficiaryId(selectedBeneficiary.id); setSelectedBeneficiaryId(null); setForm('transfer') }}>Créer un virement <ArrowRight /></Button>
          </div>}
        </SheetContent>
      </Sheet>
      <Sheet open={!!selectedTransfer} onOpenChange={(open) => { if (!open) setSelectedTransferId(null) }}>
        <SheetContent><SheetHeader><SheetTitle>{selectedTransfer ? money(Number(selectedTransfer.amount)) : 'Virement'}</SheetTitle><SheetDescription>Détail du virement</SheetDescription></SheetHeader>
          {selectedTransfer && <div className="space-y-1 overflow-y-auto px-4">
            <StatusBadge status={selectedTransfer.status} />
            <DetailRow label="Bénéficiaire">{transferName(selectedTransfer)}</DetailRow><Separator />
            <DetailRow label="Description">{selectedTransfer.description}</DetailRow><Separator />
            <DetailRow label="Type">{selectedTransfer.type === 'INSTANT' ? 'Instantané' : 'Normal'}</DetailRow><Separator />
            <DetailRow label="Date">{shortDate(selectedTransfer.date)}</DetailRow><Separator />
            <DetailRow label="RIB du compte débité"><span className="font-mono text-xs">{selectedTransfer.sourceRib}</span></DetailRow><Separator />
            <DetailRow label="Identifiant">{selectedTransfer.id}</DetailRow>
            {selectedTransfer.status === 'PENDING' && <div className="space-y-3 pt-4"><p className="text-sm font-medium">Changer l'état</p><Button className="w-full" onClick={() => setPendingAction({ id: selectedTransfer.id, status: 'EXECUTED' })}>Exécuter</Button>
              <div className="grid grid-cols-2 gap-2"><Button variant="outline" onClick={() => setPendingAction({ id: selectedTransfer.id, status: 'REJECTED' })}>Rejeter</Button><Button variant="outline" onClick={() => setPendingAction({ id: selectedTransfer.id, status: 'CANCELED' })}>Annuler</Button></div>
            </div>}
          </div>}
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!pendingAction} onOpenChange={(open) => { if (!open && !actionBusy) setPendingAction(null) }}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirmer le changement d'état</AlertDialogTitle><AlertDialogDescription>Cette action ne peut pas être annulée.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><Button variant="outline" onClick={() => setPendingAction(null)} disabled={actionBusy}>Retour</Button><Button onClick={() => void confirmStatusChange()} disabled={actionBusy}>{actionBusy ? 'Enregistrement…' : 'Confirmer'}</Button></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Toaster richColors position="bottom-right" />
    </SidebarProvider>
  )
}

export default App
