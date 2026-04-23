import type { Collector } from '../types/collector'
import { formatNumber, formatUptime, statusBg, queuePercent } from '../lib/utils'

interface Props {
  collectors: Collector[]
  selected: Collector | null
  onSelect: (c: Collector) => void
}

export function CollectorTable({ collectors, selected, onSelect }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-zinc-800 bg-zinc-900 text-xs text-zinc-400">
          <tr>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Account</th>
            <th className="px-4 py-3">Region</th>
            <th className="px-4 py-3">Version</th>
            <th className="px-4 py-3">Uptime</th>
            <th className="px-4 py-3 text-right">Spans In</th>
            <th className="px-4 py-3 text-right">Queue</th>
            <th className="px-4 py-3 text-right">CPU</th>
            <th className="px-4 py-3 text-right">Mem</th>
          </tr>
        </thead>
        <tbody>
          {collectors.map((c) => (
            <tr
              key={c.id}
              onClick={() => onSelect(c)}
              className={`cursor-pointer border-b border-zinc-800/50 transition-colors hover:bg-zinc-800/50 ${selected?.id === c.id ? 'bg-zinc-800/70' : ''}`}
            >
              <td className="px-4 py-3">
                <span className={`inline-block size-2.5 rounded-full ${statusBg(c.status)}`} />
              </td>
              <td className="px-4 py-3 font-medium text-zinc-100">{c.name}</td>
              <td className="px-4 py-3 font-mono text-xs text-zinc-400">{c.account}</td>
              <td className="px-4 py-3 text-zinc-300">{c.region}</td>
              <td className="px-4 py-3 font-mono text-xs text-zinc-400">{c.version}</td>
              <td className="px-4 py-3 text-zinc-300">{formatUptime(c.metrics.uptimeSeconds)}</td>
              <td className="px-4 py-3 text-right text-zinc-300">{formatNumber(c.metrics.receivedSpans)}</td>
              <td className="px-4 py-3 text-right">
                <QueueBar percent={queuePercent(c)} />
              </td>
              <td className="px-4 py-3 text-right text-zinc-300">{c.metrics.cpuPercent}%</td>
              <td className="px-4 py-3 text-right text-zinc-300">{c.metrics.memoryMB} MB</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function QueueBar({ percent }: { percent: number }) {
  const color = percent > 80 ? 'bg-red-400' : percent > 50 ? 'bg-amber-400' : 'bg-emerald-400'
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 rounded-full bg-zinc-700">
        <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
      <span className="text-xs text-zinc-400">{percent.toFixed(0)}%</span>
    </div>
  )
}
