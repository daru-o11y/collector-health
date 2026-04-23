import type { Collector, CollectorStatus } from '../types/collector'

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export function formatUptime(seconds: number): string {
  if (seconds === 0) return '—'
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  if (d > 0) return `${d}d ${h}h`
  return `${h}h`
}

export function dropRate(received: number, exported: number): number {
  if (received === 0) return 0
  return ((received - exported) / received) * 100
}

export function queuePercent(c: Collector): number {
  if (c.metrics.queueCapacity === 0) return 0
  return (c.metrics.queueSize / c.metrics.queueCapacity) * 100
}

export function statusColor(s: CollectorStatus): string {
  return { healthy: 'text-emerald-400', degraded: 'text-amber-400', down: 'text-red-400' }[s]
}

export function statusBg(s: CollectorStatus): string {
  return { healthy: 'bg-emerald-400', degraded: 'bg-amber-400', down: 'bg-red-400' }[s]
}
