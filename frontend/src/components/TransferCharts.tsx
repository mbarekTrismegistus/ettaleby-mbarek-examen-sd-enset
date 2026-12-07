import { statusText } from '../format'
import type { Transfer, TransferStatus } from '../types'

const statusOrder: TransferStatus[] = ['EXECUTED', 'PENDING', 'REJECTED', 'CANCELED']

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function TransferCharts({ transfers, onStatusClick }: {
  transfers: Transfer[]
  onStatusClick: (status: TransferStatus) => void
}) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - 6 + index)
    return {
      key: dayKey(date),
      label: new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(date).replace('.', ''),
      date: new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(date),
    }
  })
  const countsByDay = new Map(days.map((day) => [day.key, 0]))
  for (const transfer of transfers) {
    const date = new Date(transfer.date)
    const key = dayKey(date)
    if (countsByDay.has(key)) countsByDay.set(key, countsByDay.get(key)! + 1)
  }
  const dailyCounts = days.map((day) => countsByDay.get(day.key) ?? 0)
  const dailyMax = Math.max(1, ...dailyCounts)
  const totalThisWeek = dailyCounts.reduce((sum, count) => sum + count, 0)
  const statusCounts = statusOrder.map((status) => ({
    status,
    count: transfers.filter((transfer) => transfer.status === status).length,
  }))

  return (
    <div className="charts-grid">
      <section className="surface chart-panel">
        <div className="section-heading">
          <div><h2>Virements créés</h2><p>Sur les 7 derniers jours</p></div>
          <strong className="chart-total">{totalThisWeek}</strong>
        </div>
        <div className="bar-chart" role="img" aria-label={days.map((day, index) => `${day.date} : ${dailyCounts[index]} virement${dailyCounts[index] > 1 ? 's' : ''}`).join(', ')}>
          {days.map((day, index) => {
            const count = dailyCounts[index]
            return <div className="bar-column" key={day.key} title={`${day.date} : ${count} virement${count > 1 ? 's' : ''}`}>
              <div className="bar-track">
                {count > 0 && <span className="bar-value">{count}</span>}
                <span className={`bar-fill ${index === 6 ? 'bar-current' : ''}`} style={{ height: `${count ? Math.max(8, count / dailyMax * 100) : 0}%` }} />
              </div>
              <span className="bar-label">{day.label}</span>
            </div>
          })}
        </div>
        <p className="chart-note">{totalThisWeek ? 'Chaque barre représente les virements créés ce jour-là.' : 'Aucun virement créé pendant cette période.'}</p>
      </section>

      <section className="surface chart-panel status-chart-panel">
        <div className="section-heading"><div><h2>États des virements</h2><p>Répartition de tous les virements</p></div></div>
        <div className="status-chart-body">
          <div className="donut-wrap">
            <svg className="donut-chart" viewBox="0 0 120 120" role="img" aria-label={`${transfers.length} virements au total`}>
              <circle className="donut-track" cx="60" cy="60" r="45" fill="none" strokeWidth="12" />
              {statusCounts.map(({ status, count }, index) => {
                const percent = transfers.length ? count / transfers.length * 100 : 0
                const offset = transfers.length ? statusCounts.slice(0, index).reduce((sum, item) => sum + item.count, 0) / transfers.length * 100 : 0
                return <circle key={status} className={`donut-segment donut-${status.toLowerCase()}`} cx="60" cy="60" r="45" fill="none" strokeWidth="12" pathLength="100" strokeDasharray={`${percent} ${100 - percent}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" />
              })}
            </svg>
            <div className="donut-center"><strong>{transfers.length}</strong><span>au total</span></div>
          </div>
          <div className="status-legend">
            {statusCounts.map(({ status, count }) => <button type="button" key={status} onClick={() => onStatusClick(status)}>
              <span className={`legend-dot legend-${status.toLowerCase()}`} /><span>{statusText[status]}</span><strong>{count}</strong>
            </button>)}
          </div>
        </div>
      </section>
    </div>
  )
}
