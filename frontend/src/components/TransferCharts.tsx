import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { statusText } from '@/format'
import type { Transfer, TransferStatus } from '@/types'

const statusOrder: TransferStatus[] = ['EXECUTED', 'PENDING', 'REJECTED', 'CANCELED']
const activityConfig = { count: { label: 'Virements', color: 'var(--chart-1)' } } satisfies ChartConfig
const statusConfig = { count: { label: 'Nombre', color: 'var(--chart-2)' } } satisfies ChartConfig

function dayKey(date: Date) {
  return date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate()
}

export function TransferCharts({ transfers, onStatusClick }: {
  transfers: Transfer[]
  onStatusClick: (status: TransferStatus) => void
}) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - 6 + index)
    return { key: dayKey(date), label: new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(date) }
  })
  const daily = days.map((day) => ({
    day: day.label,
    count: transfers.filter((transfer) => dayKey(new Date(transfer.date)) === day.key).length,
  }))
  const statuses = statusOrder.map((status) => ({
    status: statusText[status],
    code: status,
    count: transfers.filter((transfer) => transfer.status === status).length,
  }))

  return (
    <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
      <Card>
        <CardHeader><CardTitle>Activité des virements</CardTitle><CardDescription>Créations sur les sept derniers jours</CardDescription></CardHeader>
        <CardContent>
          <ChartContainer config={activityConfig} className="h-64 w-full">
            <BarChart data={daily} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>États des virements</CardTitle><CardDescription>Répartition des opérations</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <ChartContainer config={statusConfig} className="h-44 w-full">
            <BarChart data={statuses} layout="vertical" accessibilityLayer margin={{ left: 8 }}>
              <CartesianGrid horizontal={false} />
              <YAxis dataKey="status" type="category" tickLine={false} axisLine={false} width={90} tick={{ fontSize: 11 }} />
              <XAxis type="number" hide allowDecimals={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ChartContainer>
          <div className="flex flex-wrap gap-2">
            {statuses.map((item) => <Button key={item.code} size="sm" variant="outline" onClick={() => onStatusClick(item.code)}>
              {item.status} <Badge variant="secondary">{item.count}</Badge>
            </Button>)}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
