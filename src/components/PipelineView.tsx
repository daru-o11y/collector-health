import { useState, useRef, useEffect, useCallback } from 'react'
import type { CollectorPipeline, SignalType, PipelineSource } from '../types/pipeline'
import { X } from 'lucide-react'

const SIGNAL_COLORS: Record<SignalType, string> = { traces: '#60a5fa', metrics: '#34d399', logs: '#fbbf24' }
const SIGNAL_BG: Record<SignalType, string> = { traces: 'bg-blue-400', metrics: 'bg-emerald-400', logs: 'bg-amber-400' }

interface Props {
  pipeline: CollectorPipeline
  onClose: () => void
}

export function PipelineView({ pipeline, onClose }: Props) {
  const [filter, setFilter] = useState<SignalType | 'all'>('all')
  const [paused, setPaused] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<{ x1: number; y1: number; x2: number; y2: number; color: string }[]>([])

  const sourceRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const backendRefs = useRef<Map<string, HTMLDivElement>>(new Map())
  const collectorRef = useRef<HTMLDivElement>(null)

  const allSources = [...pipeline.sources.applications, ...pipeline.sources.infrastructure]
  const filteredSources = allSources.filter((s) => filter === 'all' || s.signals.includes(filter))
  const filteredBackends = pipeline.backends.filter((b) => filter === 'all' || b.signals.some((sig) => sig === filter))

  const calcLines = useCallback(() => {
    if (!containerRef.current || !collectorRef.current) return
    const container = containerRef.current.getBoundingClientRect()
    const collector = collectorRef.current.getBoundingClientRect()
    const cx = collector.left - container.left
    const cy = collector.top - container.top + collector.height / 2

    const newLines: typeof lines = []

    sourceRefs.current.forEach((el) => {
      const r = el.getBoundingClientRect()
      const sx = r.right - container.left
      const sy = r.top - container.top + r.height / 2
      const key = el.dataset.signals || ''
      const signals = key.split(',') as SignalType[]
      signals.forEach((sig) => {
        if (filter === 'all' || sig === filter) {
          newLines.push({ x1: sx, y1: sy, x2: cx, y2: cy, color: SIGNAL_COLORS[sig] })
        }
      })
    })

    const crx = collector.right - container.left
    backendRefs.current.forEach((el) => {
      const r = el.getBoundingClientRect()
      const bx = r.left - container.left
      const by = r.top - container.top + r.height / 2
      const key = el.dataset.signals || ''
      const signals = key.split(',') as SignalType[]
      signals.forEach((sig) => {
        if (filter === 'all' || sig === filter) {
          newLines.push({ x1: crx, y1: cy, x2: bx, y2: by, color: SIGNAL_COLORS[sig] })
        }
      })
    })

    setLines(newLines)
  }, [filter])

  useEffect(() => {
    calcLines()
    window.addEventListener('resize', calcLines)
    return () => window.removeEventListener('resize', calcLines)
  }, [calcLines, filteredSources.length, filteredBackends.length])

  const setSourceRef = (key: string, signals: string) => (el: HTMLDivElement | null) => {
    if (el) {
      el.dataset.signals = signals
      sourceRefs.current.set(key, el)
    } else {
      sourceRefs.current.delete(key)
    }
  }

  const setBackendRef = (key: string, signals: string) => (el: HTMLDivElement | null) => {
    if (el) {
      el.dataset.signals = signals
      backendRefs.current.set(key, el)
    } else {
      backendRefs.current.delete(key)
    }
  }

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-100">Pipeline View</h2>
        <div className="flex items-center gap-3">
          {/* Signal filter tabs */}
          <div className="flex gap-1 rounded-lg bg-zinc-900 p-1">
            {(['all', 'traces', 'metrics', 'logs'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${filter === s ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                {s === 'all' ? '⊙ All Signals' : s === 'traces' ? '⌁ Traces' : s === 'metrics' ? '⊞ Metrics' : '☰ Logs'}
              </button>
            ))}
          </div>
          <button onClick={() => setPaused(!paused)} className={`rounded-md px-3 py-1 text-xs font-medium ${paused ? 'bg-emerald-900 text-emerald-300' : 'bg-red-900 text-red-300'}`}>
            {paused ? '▶ Play' : '⏸ Pause'}
          </button>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300"><X className="size-5" /></button>
        </div>
      </div>

      {/* Column headers */}
      <div className="mb-2 grid grid-cols-[1fr_2fr_1fr] text-xs font-medium uppercase tracking-wider text-zinc-500">
        <span>Sources</span>
        <span className="text-center">Collector</span>
        <span className="text-right">Backend</span>
      </div>

      {/* Pipeline diagram */}
      <div ref={containerRef} className="relative grid min-h-[350px] grid-cols-[1fr_2fr_1fr] gap-6">
        {/* SVG lines overlay */}
        <svg ref={svgRef} className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 1 }}>
          <defs>
            {lines.map((_, i) => (
              <linearGradient key={i} id={`grad-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={lines[i].color} stopOpacity="0.6" />
                <stop offset="100%" stopColor={lines[i].color} stopOpacity="0.2" />
              </linearGradient>
            ))}
          </defs>
          {lines.map((l, i) => {
            const dx = l.x2 - l.x1
            return (
              <g key={i}>
                <path
                  d={`M ${l.x1} ${l.y1} C ${l.x1 + dx * 0.4} ${l.y1}, ${l.x2 - dx * 0.4} ${l.y2}, ${l.x2} ${l.y2}`}
                  fill="none"
                  stroke={`url(#grad-${i})`}
                  strokeWidth="1.5"
                />
                {!paused && (
                  <circle r="3" fill={l.color}>
                    <animateMotion
                      dur={`${1.5 + Math.random() * 1.5}s`}
                      repeatCount="indefinite"
                      path={`M ${l.x1} ${l.y1} C ${l.x1 + dx * 0.4} ${l.y1}, ${l.x2 - dx * 0.4} ${l.y2}, ${l.x2} ${l.y2}`}
                    />
                  </circle>
                )}
              </g>
            )
          })}
        </svg>

        {/* Sources column */}
        <div className="relative z-10 space-y-2">
          {pipeline.sources.applications.length > 0 && (
            <>
              <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">Application Services</p>
              {pipeline.sources.applications.filter((s) => filter === 'all' || s.signals.includes(filter)).map((s, i) => (
                <SourceCard key={i} source={s} refCb={setSourceRef(`app-${i}`, s.signals.join(','))} filter={filter} />
              ))}
            </>
          )}
          {pipeline.sources.infrastructure.length > 0 && (
            <>
              <p className="mt-4 text-[10px] font-medium uppercase tracking-wider text-zinc-600">Infrastructure</p>
              {pipeline.sources.infrastructure.filter((s) => filter === 'all' || s.signals.includes(filter)).map((s, i) => (
                <SourceCard key={i} source={s} refCb={setSourceRef(`infra-${i}`, s.signals.join(','))} filter={filter} />
              ))}
            </>
          )}
        </div>

        {/* Collector column */}
        <div className="relative z-10 flex items-start justify-center">
          <div ref={collectorRef} className="w-full rounded-xl border border-indigo-500/30 bg-zinc-900/80 p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-base">⚙</span>
              <span className="font-semibold text-zinc-100">OpenTelemetry Collector</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <PipelineStage title="Receivers" items={pipeline.config.receivers} color="text-amber-400" />
              <PipelineStage title="Processors" items={pipeline.config.processors} color="text-indigo-400" />
              <PipelineStage title="Exporters" items={pipeline.config.exporters} color="text-emerald-400" />
            </div>
            {/* Signal legend */}
            <div className="mt-3 flex justify-center gap-4">
              {(['traces', 'metrics', 'logs'] as const).map((s) => (
                <div key={s} className="flex items-center gap-1.5 text-[10px] text-zinc-400">
                  <span className={`inline-block size-2 rounded-full ${SIGNAL_BG[s]}`} />
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Backends column */}
        <div className="relative z-10 flex flex-col items-end justify-start gap-2">
          {filteredBackends.map((b, i) => (
            <div key={i} ref={setBackendRef(`be-${i}`, b.signals.join(','))} className="w-full max-w-[180px] rounded-lg border border-zinc-800 bg-zinc-900 p-3">
              <div className="font-medium text-zinc-100">{b.name}</div>
              <div className="text-xs text-zinc-500">{b.type}</div>
              <div className="mt-1.5 flex gap-1">
                {b.signals.map((s) => (
                  <span key={s} className={`inline-block size-2 rounded-full ${SIGNAL_BG[s]}`} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SourceCard({ source, refCb, filter }: { source: PipelineSource; refCb: (el: HTMLDivElement | null) => void; filter: SignalType | 'all' }) {
  return (
    <div ref={refCb} className="rounded-lg border border-zinc-800 bg-zinc-900 p-3">
      <div className="font-medium text-zinc-100">{source.name}</div>
      <div className="text-xs text-zinc-500">{source.tech}</div>
      {source.sdk && <div className="mt-1 inline-block rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300">{source.sdk}</div>}
      <div className="mt-1.5 flex gap-1">
        {source.signals.filter((s) => filter === 'all' || s === filter).map((s) => (
          <span key={s} className={`inline-block size-2 rounded-full ${SIGNAL_BG[s]}`} />
        ))}
      </div>
    </div>
  )
}

function PipelineStage({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div className="rounded-lg border border-zinc-700/50 bg-zinc-950 p-2.5">
      <div className={`mb-1.5 text-[10px] font-semibold uppercase tracking-wider ${color}`}>{title}</div>
      <div className="space-y-1">
        {items.map((item) => (
          <div key={item} className="rounded bg-zinc-800 px-2 py-1 text-xs text-zinc-300">{item}</div>
        ))}
      </div>
    </div>
  )
}
