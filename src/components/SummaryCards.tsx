import { collectors } from '../data/collectors'
import { Activity, AlertTriangle, XCircle } from 'lucide-react'

export function SummaryCards() {
  const healthy = collectors.filter((c) => c.status === 'healthy').length
  const degraded = collectors.filter((c) => c.status === 'degraded').length
  const down = collectors.filter((c) => c.status === 'down').length
  const accounts = new Set(collectors.map((c) => c.account)).size
  const regions = new Set(collectors.map((c) => c.region)).size

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      <Card label="Total Collectors" value={collectors.length} />
      <Card label="Healthy" value={healthy} icon={<Activity className="size-4 text-emerald-400" />} />
      <Card label="Degraded" value={degraded} icon={<AlertTriangle className="size-4 text-amber-400" />} />
      <Card label="Down" value={down} icon={<XCircle className="size-4 text-red-400" />} />
      <Card label="Accounts / Regions" value={`${accounts} / ${regions}`} />
    </div>
  )
}

function Card({ label, value, icon }: { label: string; value: string | number; icon?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="flex items-center gap-2 text-xs text-zinc-400">
        {icon}
        {label}
      </div>
      <div className="mt-1 text-2xl font-semibold text-zinc-100">{value}</div>
    </div>
  )
}
