import type { Collector } from '../types/collector'
import { formatNumber, dropRate, formatUptime, statusColor, queuePercent } from '../lib/utils'
import { X } from 'lucide-react'

interface Props {
  collector: Collector
  onClose: () => void
}

export function CollectorDetail({ collector: c, onClose }: Props) {
  const m = c.metrics
  const spanDrop = dropRate(m.receivedSpans, m.exportedSpans)
  const metricDrop = dropRate(m.receivedMetricPoints, m.exportedMetricPoints)
  const logDrop = dropRate(m.receivedLogRecords, m.exportedLogRecords)

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">{c.name}</h2>
          <p className="text-sm text-zinc-400">
            <span className={statusColor(c.status)}>{c.status}</span> · {c.account} · {c.region} · {c.environment}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            v{c.version} · Uptime {formatUptime(m.uptimeSeconds)} · Last seen {new Date(c.lastSeen).toLocaleTimeString()}
          </p>
        </div>
        <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
          <X className="size-5" />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SignalCard title="Traces" received={m.receivedSpans} exported={m.exportedSpans} dropped={m.droppedSpans} dropPct={spanDrop} />
        <SignalCard title="Metrics" received={m.receivedMetricPoints} exported={m.exportedMetricPoints} dropped={m.receivedMetricPoints - m.exportedMetricPoints} dropPct={metricDrop} />
        <SignalCard title="Logs" received={m.receivedLogRecords} exported={m.exportedLogRecords} dropped={m.receivedLogRecords - m.exportedLogRecords} dropPct={logDrop} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <ResourceCard label="Queue" value={`${m.queueSize} / ${m.queueCapacity}`} percent={queuePercent(c)} />
        <ResourceCard label="CPU" value={`${m.cpuPercent}%`} percent={m.cpuPercent} />
        <ResourceCard label="Memory" value={`${m.memoryMB} MB`} percent={Math.min((m.memoryMB / 1024) * 100, 100)} />
      </div>
    </div>
  )
}

function SignalCard({ title, received, exported, dropped, dropPct }: { title: string; received: number; exported: number; dropped: number; dropPct: number }) {
  const dropColor = dropPct > 5 ? 'text-red-400' : dropPct > 1 ? 'text-amber-400' : 'text-emerald-400'
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="text-xs font-medium text-zinc-400">{title}</h3>
      <div className="mt-2 space-y-1 text-sm">
        <Row label="Received" value={formatNumber(received)} />
        <Row label="Exported" value={formatNumber(exported)} />
        <Row label="Dropped" value={formatNumber(dropped)} className={dropColor} />
        <Row label="Drop rate" value={`${dropPct.toFixed(2)}%`} className={dropColor} />
      </div>
    </div>
  )
}

function ResourceCard({ label, value, percent }: { label: string; value: string; percent: number }) {
  const color = percent > 80 ? 'bg-red-400' : percent > 50 ? 'bg-amber-400' : 'bg-emerald-400'
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>{label}</span>
        <span className="text-zinc-200">{value}</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-zinc-700">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
    </div>
  )
}

function Row({ label, value, className = 'text-zinc-200' }: { label: string; value: string; className?: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-zinc-500">{label}</span>
      <span className={className}>{value}</span>
    </div>
  )
}
