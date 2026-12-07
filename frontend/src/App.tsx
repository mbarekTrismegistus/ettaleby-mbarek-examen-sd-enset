import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  ArrowLeftRight, ArrowRight, ArrowUpRight, Check,
  CheckCircle2, ChevronRight, CircleAlert, Clock3, Copy, Landmark,
  LayoutDashboard, MessageCircle, Plus, RefreshCw, Search, Send,
  Sparkles, UsersRound, X,
} from 'lucide-react'
import { api } from './api'
import { BeneficiaryForm } from './components/BeneficiaryForm'
import { Modal } from './components/Modal'
import { TransferCharts } from './components/TransferCharts'
import { TransferForm } from './components/TransferForm'
import { fullName, maskedRib, money, shortDate, statusText } from './format'
import type { Beneficiary, NewBeneficiary, NewTransfer, Transfer, TransferStatus } from './types'
import './App.css'

type Page = 'overview' | 'beneficiaries' | 'transfers' | 'assistant'
type Form = 'beneficiary' | 'transfer' | null
type ChatMessage = { role: 'user' | 'assistant'; text: string }

const navigation = [
  { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: 'beneficiaries', label: 'Bénéficiaires', icon: UsersRound },
  { id: 'transfers', label: 'Virements', icon: ArrowLeftRight },
  { id: 'assistant', label: 'Assistant', icon: MessageCircle },
] as const

const pageCopy: Record<Page, { eyebrow: string; title: string; description: string }> = {
  overview: { eyebrow: 'SYNTHÈSE', title: "Vue d'ensemble", description: 'Bénéficiaires enregistrés et virements récents.' },
  beneficiaries: { eyebrow: 'BÉNÉFICIAIRES', title: 'Bénéficiaires', description: 'Consultez et ajoutez des bénéficiaires.' },
  transfers: { eyebrow: 'VIREMENTS', title: 'Virements', description: 'Créez des virements et suivez leur état.' },
  assistant: { eyebrow: 'ASSISTANT', title: 'Assistant', description: 'Questions sur vos bénéficiaires et vos virements.' },
}

const actionText: Record<Exclude<TransferStatus, 'PENDING'>, string> = {
  EXECUTED: 'exécuter',
  REJECTED: 'rejeter',
  CANCELED: 'annuler',
}

function StatusBadge({ status }: { status: TransferStatus }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}><span className="status-dot" />{statusText[status]}</span>
}

function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h3>{title}</h3><p>{text}</p>{action}</div>
}

function App() {
  const [page, setPage] = useState<Page>('overview')
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([])
  const [transfers, setTransfers] = useState<Transfer[]>([])
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState<string[]>([])
  const [form, setForm] = useState<Form>(null)
  const [selectedBeneficiaryId, setSelectedBeneficiaryId] = useState<string | null>(null)
  const [selectedTransferId, setSelectedTransferId] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<{ id: string; status: Exclude<TransferStatus, 'PENDING'> } | null>(null)
  const [actionBusy, setActionBusy] = useState(false)
  const [toast, setToast] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<TransferStatus | 'ALL'>('ALL')
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatBusy, setChatBusy] = useState(false)
  const [chatError, setChatError] = useState('')

  function applyData([beneficiaryResult, transferResult]: [PromiseSettledResult<Beneficiary[]>, PromiseSettledResult<Transfer[]>]) {
    const nextErrors: string[] = []
    if (beneficiaryResult.status === 'fulfilled') setBeneficiaries(beneficiaryResult.value)
    else nextErrors.push('Bénéficiaires : ' + beneficiaryResult.reason.message)
    if (transferResult.status === 'fulfilled') setTransfers(transferResult.value)
    else nextErrors.push('Virements : ' + transferResult.reason.message)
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
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 4500)
    return () => window.clearTimeout(timer)
  }, [toast])

  const beneficiaryById = useMemo(() => new Map(beneficiaries.map((value) => [value.id, value])), [beneficiaries])
  const selectedBeneficiary = beneficiaries.find((value) => value.id === selectedBeneficiaryId)
  const selectedTransfer = transfers.find((value) => value.id === selectedTransferId)
  const recentTransfers = [...transfers].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 4)
  const pendingCount = transfers.filter((value) => value.status === 'PENDING').length
  const executedAmount = transfers.filter((value) => value.status === 'EXECUTED').reduce((sum, value) => sum + Number(value.amount), 0)
  const filteredBeneficiaries = beneficiaries.filter((value) =>
    `${fullName(value)} ${value.rib}`.toLocaleLowerCase('fr').includes(search.toLocaleLowerCase('fr')),
  )
  const filteredTransfers = transfers.filter((value) => {
    const name = beneficiaryById.get(value.beneficiaryId)
    const matchesSearch = `${value.description} ${name ? fullName(name) : value.beneficiaryId}`.toLocaleLowerCase('fr').includes(search.toLocaleLowerCase('fr'))
    return matchesSearch && (statusFilter === 'ALL' || value.status === statusFilter)
  }).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))

  function navigate(next: Page) {
    setPage(next)
    setSearch('')
    setStatusFilter('ALL')
    setSelectedBeneficiaryId(null)
    setSelectedTransferId(null)
  }

  function refreshData() {
    setLoading(true)
    void loadData()
  }

  async function createBeneficiary(value: NewBeneficiary) {
    const { id } = await api.createBeneficiary(value)
    setBeneficiaries((current) => [{ id, ...value }, ...current])
    setForm(null)
    setToast('Bénéficiaire ajouté. Sa fiche sera disponible dans un instant.')
    window.setTimeout(() => { void loadData() }, 1200)
  }

  async function createTransfer(value: NewTransfer) {
    const { id } = await api.createTransfer(value)
    setTransfers((current) => [{ id, ...value, date: new Date().toISOString(), status: 'PENDING' }, ...current])
    setForm(null)
    setToast('Virement créé. Son état initial est « En attente ».')
    window.setTimeout(() => { void loadData() }, 1200)
  }

  async function confirmStatusChange() {
    if (!pendingAction) return
    setActionBusy(true)
    try {
      await api.changeStatus(pendingAction.id, pendingAction.status)
      setTransfers((current) => current.map((value) => value.id === pendingAction.id ? { ...value, status: pendingAction.status } : value))
      setToast(`Virement ${statusText[pendingAction.status].toLowerCase()}.`)
      setPendingAction(null)
      window.setTimeout(() => { void loadData() }, 1200)
    } catch (reason) {
      setToast(reason instanceof Error ? reason.message : 'Modification impossible.')
    } finally {
      setActionBusy(false)
    }
  }

  async function sendMessage(message: string) {
    const text = message.trim()
    if (!text || chatBusy) return
    setChatInput('')
    setChatError('')
    setChatMessages((current) => [...current, { role: 'user', text }])
    setChatBusy(true)
    try {
      const reply = await api.chat(text)
      setChatMessages((current) => [...current, { role: 'assistant', text: reply.answer }])
    } catch (reason) {
      setChatError(reason instanceof Error ? reason.message : "L'assistant ne répond pas pour le moment.")
    } finally {
      setChatBusy(false)
    }
  }

  const pageInfo = pageCopy[page]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" type="button" onClick={() => navigate('overview')} aria-label="Retour à l'accueil">
          <span className="brand-mark"><Landmark size={23} strokeWidth={2.1} /></span>
          <span><strong>Espace bancaire</strong><small>Gestion des opérations</small></span>
        </button>
        <nav className="side-nav" aria-label="Navigation principale">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => navigate(id)}>
              <Icon size={19} strokeWidth={1.9} /><span>{label}</span>{page === id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom"><span className="sidebar-footnote">Gestion bancaire</span></div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Espace client <ChevronRight size={14} /> <strong>{pageInfo.title}</strong></div>
          <div className="top-actions">
            <span className={`connection-label ${errors.length ? 'connection-error' : ''}`}><span />{loading ? 'Chargement…' : errors.length ? 'Données partielles' : 'Données chargées'}</span>
            <button className="icon-button refresh-button" type="button" onClick={refreshData} disabled={loading} aria-label="Actualiser les données" title="Actualiser"><RefreshCw size={18} className={loading ? 'spin' : ''} /></button>
          </div>
        </header>

        <div className="content-wrap">
          <section className="page-heading">
            <div><span className="eyebrow">{pageInfo.eyebrow}</span><h1>{pageInfo.title}</h1><p>{pageInfo.description}</p></div>
            {page !== 'assistant' && <button className="button button-primary heading-action" type="button" onClick={() => setForm(page === 'beneficiaries' ? 'beneficiary' : 'transfer')}><Plus size={18} />{page === 'beneficiaries' ? 'Ajouter un bénéficiaire' : 'Nouveau virement'}</button>}
          </section>

          {errors.length > 0 && <div className="service-alert" role="alert"><CircleAlert size={19} /><div><strong>Certaines données ne sont pas disponibles.</strong><span>{errors.join(' ')}</span></div><button type="button" onClick={refreshData}>Réessayer</button></div>}

          {page === 'overview' && <>
            <section className="stat-grid" aria-label="Résumé des opérations">
              <button className="stat-card" type="button" onClick={() => navigate('beneficiaries')}><span className="stat-icon stat-icon-blue"><UsersRound size={20} /></span><span className="stat-label">Bénéficiaires</span><strong>{beneficiaries.length}</strong><span className="stat-link">Voir les bénéficiaires <ArrowRight size={15} /></span></button>
              <button className="stat-card" type="button" onClick={() => { navigate('transfers'); setStatusFilter('PENDING') }}><span className="stat-icon stat-icon-amber"><Clock3 size={20} /></span><span className="stat-label">Virements en attente</span><strong>{pendingCount}</strong><span className="stat-link">Voir les virements <ArrowRight size={15} /></span></button>
              <div className="stat-card"><span className="stat-icon stat-icon-green"><CheckCircle2 size={20} /></span><span className="stat-label">Montant exécuté</span><strong className="money-stat">{money(executedAmount)}</strong><span className="stat-footnote">Somme des virements exécutés</span></div>
            </section>

            <TransferCharts transfers={transfers} onStatusClick={(status) => { navigate('transfers'); setStatusFilter(status) }} />

            <section className="surface recent-panel"><div className="section-heading"><div><h2>Virements récents</h2><p>Les quatre dernières opérations</p></div><button className="text-button" type="button" onClick={() => navigate('transfers')}>Tous les virements <ArrowRight size={16} /></button></div>
              {recentTransfers.length ? <div className="recent-list">{recentTransfers.map((transfer) => <button className="recent-row" key={transfer.id} type="button" onClick={() => { navigate('transfers'); setSelectedTransferId(transfer.id) }}><span className="row-icon"><ArrowUpRight size={19} /></span><span className="recent-main"><strong>{beneficiaryById.get(transfer.beneficiaryId) ? fullName(beneficiaryById.get(transfer.beneficiaryId)!) : 'Bénéficiaire'}</strong><small>{transfer.description} · {shortDate(transfer.date)}</small></span><span className="recent-end"><strong>{money(Number(transfer.amount))}</strong><StatusBadge status={transfer.status} /></span></button>)}</div> : <EmptyState icon={<ArrowLeftRight size={25} />} title="Aucun virement" text="Créez un virement pour le retrouver ici." action={<button className="button button-secondary" type="button" onClick={() => setForm('transfer')}>Créer un virement</button>} />}
            </section>
          </>}

          {page === 'beneficiaries' && <section className="surface list-panel"><div className="list-toolbar"><div><h2>Vos bénéficiaires <span className="count-pill">{beneficiaries.length}</span></h2><p>Les personnes et organismes enregistrés.</p></div><label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un nom ou un RIB" aria-label="Rechercher un bénéficiaire" /></label></div>
            {filteredBeneficiaries.length ? <div className="beneficiary-list">{filteredBeneficiaries.map((beneficiary) => <button className="beneficiary-row" key={beneficiary.id} type="button" onClick={() => setSelectedBeneficiaryId(beneficiary.id)}><span className="avatar">{beneficiary.firstName.slice(0, 1)}{beneficiary.name.slice(0, 1)}</span><span className="beneficiary-main"><strong>{fullName(beneficiary)}</strong><small>{beneficiary.personType === 'LEGAL' ? 'Personne morale' : 'Personne physique'}</small></span><span className="rib-preview">{maskedRib(beneficiary.rib)}</span><ChevronRight size={18} /></button>)}</div> : <EmptyState icon={<UsersRound size={25} />} title={search ? 'Aucun résultat' : 'Aucun bénéficiaire'} text={search ? 'Essayez un autre nom ou RIB.' : 'Ajoutez votre premier bénéficiaire pour créer un virement.'} action={!search && <button className="button button-secondary" type="button" onClick={() => setForm('beneficiary')}>Ajouter un bénéficiaire</button>} />}
          </section>}

          {page === 'transfers' && <section className="surface list-panel"><div className="list-toolbar"><div><h2>Vos virements <span className="count-pill">{transfers.length}</span></h2><p>Consultez le détail et l'état de chaque opération.</p></div><div className="toolbar-controls"><label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher un virement" aria-label="Rechercher un virement" /></label><select className="filter-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as TransferStatus | 'ALL')} aria-label="Filtrer par état"><option value="ALL">Tous les états</option><option value="PENDING">En attente</option><option value="EXECUTED">Exécutés</option><option value="REJECTED">Rejetés</option><option value="CANCELED">Annulés</option></select></div></div>
            {filteredTransfers.length ? <div className="transfer-list"><div className="table-head"><span>BÉNÉFICIAIRE</span><span>DATE</span><span>MONTANT</span><span>ÉTAT</span><span /></div>{filteredTransfers.map((transfer) => <button className="transfer-row" key={transfer.id} type="button" onClick={() => setSelectedTransferId(transfer.id)}><span className="transfer-person"><span className="row-icon"><ArrowUpRight size={18} /></span><span><strong>{beneficiaryById.get(transfer.beneficiaryId) ? fullName(beneficiaryById.get(transfer.beneficiaryId)!) : 'Bénéficiaire'}</strong><small>{transfer.description}</small></span></span><span className="transfer-date">{shortDate(transfer.date)}</span><strong className="transfer-amount">{money(Number(transfer.amount))}</strong><StatusBadge status={transfer.status} /><ChevronRight className="row-chevron" size={18} /></button>)}</div> : <EmptyState icon={<ArrowLeftRight size={25} />} title={search || statusFilter !== 'ALL' ? 'Aucun résultat' : 'Aucun virement'} text={search || statusFilter !== 'ALL' ? 'Modifiez la recherche ou le filtre.' : 'Créez votre premier virement pour le retrouver ici.'} action={!search && statusFilter === 'ALL' && <button className="button button-secondary" type="button" onClick={() => setForm('transfer')}>Créer un virement</button>} />}
          </section>}

          {page === 'assistant' && <div className="chat-layout"><section className="surface chat-panel"><div className="chat-header"><span className="assistant-avatar"><Sparkles size={21} /></span><div><h2>Assistant bancaire</h2><p>Lecture des bénéficiaires et des virements</p></div></div><div className="chat-thread" aria-live="polite">{chatMessages.length === 0 && <div className="chat-welcome"><span><MessageCircle size={27} /></span><h3>Une question sur vos opérations ?</h3><p>L'assistant peut consulter les bénéficiaires et les virements enregistrés.</p><div className="prompt-list"><button type="button" onClick={() => void sendMessage('Liste mes bénéficiaires.')}>Liste mes bénéficiaires <ArrowUpRight size={15} /></button><button type="button" onClick={() => void sendMessage('Quels virements sont en attente ?')}>Virements en attente <ArrowUpRight size={15} /></button></div></div>}{chatMessages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}><span className="message-avatar">{message.role === 'assistant' ? <Sparkles size={16} /> : <UsersRound size={16} />}</span><p>{message.text}</p></div>)}{chatBusy && <div className="chat-message assistant"><span className="message-avatar"><Sparkles size={16} /></span><p className="typing"><span /><span /><span /></p></div>}{chatError && <p className="chat-error" role="alert"><CircleAlert size={17} />{chatError}</p>}</div><form className="chat-composer" onSubmit={(event) => { event.preventDefault(); void sendMessage(chatInput) }}><input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Écrivez votre question…" aria-label="Votre question" disabled={chatBusy} /><button className="send-button" type="submit" disabled={chatBusy || !chatInput.trim()} aria-label="Envoyer la question"><Send size={18} /></button></form></section></div>}
        </div>
      </main>

      <nav className="mobile-nav" aria-label="Navigation mobile">{navigation.map(({ id, label, icon: Icon }) => <button key={id} className={page === id ? 'active' : ''} type="button" onClick={() => navigate(id)}><Icon size={21} /><span>{label}</span></button>)}</nav>

      {form === 'beneficiary' && <Modal title="Ajouter un bénéficiaire" description="Les informations nécessaires pour recevoir un virement." onClose={() => setForm(null)}><BeneficiaryForm onSubmit={createBeneficiary} onCancel={() => setForm(null)} /></Modal>}
      {form === 'transfer' && <Modal title="Nouveau virement" description="Le virement sera créé avec l'état « En attente »." onClose={() => setForm(null)}><TransferForm beneficiaries={beneficiaries} onSubmit={createTransfer} onCancel={() => setForm(null)} onAddBeneficiary={() => setForm('beneficiary')} /></Modal>}

      {selectedBeneficiary && <div className="drawer-backdrop" onMouseDown={() => setSelectedBeneficiaryId(null)}><aside className="detail-drawer" onMouseDown={(event) => event.stopPropagation()} aria-label="Détail du bénéficiaire"><button className="icon-button drawer-close" type="button" onClick={() => setSelectedBeneficiaryId(null)} aria-label="Fermer"><X size={20} /></button><span className="drawer-icon"><UsersRound size={23} /></span><span className="eyebrow">BÉNÉFICIAIRE</span><h2>{fullName(selectedBeneficiary)}</h2><p className="drawer-intro">{selectedBeneficiary.personType === 'LEGAL' ? 'Personne morale' : 'Personne physique'}</p><div className="detail-block"><span>RIB</span><div className="copy-line"><strong>{selectedBeneficiary.rib}</strong><button className="icon-button" type="button" title="Copier le RIB" aria-label="Copier le RIB" onClick={() => { void navigator.clipboard.writeText(selectedBeneficiary.rib).then(() => setToast('RIB copié.')) }}><Copy size={17} /></button></div></div><div className="detail-block"><span>Identifiant</span><strong className="detail-id">{selectedBeneficiary.id}</strong></div><button className="button button-primary drawer-main-action" type="button" onClick={() => { setSelectedBeneficiaryId(null); setForm('transfer') }}>Créer un virement <ArrowRight size={17} /></button></aside></div>}

      {selectedTransfer && <div className="drawer-backdrop" onMouseDown={() => setSelectedTransferId(null)}><aside className="detail-drawer" onMouseDown={(event) => event.stopPropagation()} aria-label="Détail du virement"><button className="icon-button drawer-close" type="button" onClick={() => setSelectedTransferId(null)} aria-label="Fermer"><X size={20} /></button><span className="drawer-icon"><ArrowUpRight size={23} /></span><span className="eyebrow">VIREMENT</span><h2>{money(Number(selectedTransfer.amount))}</h2><StatusBadge status={selectedTransfer.status} /><div className="detail-block"><span>Bénéficiaire</span><strong>{beneficiaryById.get(selectedTransfer.beneficiaryId) ? fullName(beneficiaryById.get(selectedTransfer.beneficiaryId)!) : selectedTransfer.beneficiaryId}</strong></div><div className="detail-block"><span>Description</span><strong>{selectedTransfer.description}</strong></div><div className="detail-block"><span>Type</span><strong>{selectedTransfer.type === 'INSTANT' ? 'Instantané' : 'Normal'}</strong></div><div className="detail-block"><span>Date</span><strong>{shortDate(selectedTransfer.date)}</strong></div><div className="detail-block"><span>RIB du compte débité</span><strong className="detail-id">{selectedTransfer.sourceRib}</strong></div><div className="detail-block"><span>Identifiant</span><strong className="detail-id">{selectedTransfer.id}</strong></div>{selectedTransfer.status === 'PENDING' && <div className="status-actions"><p>Changer l'état du virement</p><button className="button button-primary" type="button" onClick={() => setPendingAction({ id: selectedTransfer.id, status: 'EXECUTED' })}><Check size={17} /> Exécuter</button><div><button className="button button-secondary" type="button" onClick={() => setPendingAction({ id: selectedTransfer.id, status: 'REJECTED' })}>Rejeter</button><button className="button button-ghost" type="button" onClick={() => setPendingAction({ id: selectedTransfer.id, status: 'CANCELED' })}>Annuler</button></div></div>}</aside></div>}

      {pendingAction && <Modal title="Confirmer le changement d'état" description={`Voulez-vous ${actionText[pendingAction.status]} ce virement ? Cette action ne pourra pas être annulée.`} onClose={() => !actionBusy && setPendingAction(null)}><div className="form-actions confirm-actions"><button className="button button-ghost" type="button" onClick={() => setPendingAction(null)} disabled={actionBusy}>Retour</button><button className="button button-primary" type="button" onClick={() => void confirmStatusChange()} disabled={actionBusy}>{actionBusy ? 'Enregistrement…' : 'Confirmer'}</button></div></Modal>}
      {toast && <div className="toast" role="status"><CheckCircle2 size={18} />{toast}<button type="button" aria-label="Fermer la notification" onClick={() => setToast('')}><X size={16} /></button></div>}
    </div>
  )
}

export default App
