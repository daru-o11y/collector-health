import { useState } from 'react'
import { collectors } from '../data/collectors'
import { pipelines } from '../data/pipelines'
import type { Collector } from '../types/collector'
import { SummaryCards } from './SummaryCards'
import { CollectorTable } from './CollectorTable'
import { CollectorDetail } from './CollectorDetail'
import { PipelineView } from './PipelineView'
import { Radio } from 'lucide-react'

export function Dashboard() {
  const [selected, setSelected] = useState<Collector | null>(null)
  const [showPipeline, setShowPipeline] = useState(false)
  const [filter, setFilter] = useState('')

  const filtered = collectors.filter(
    (c) =>
      c.name.includes(filter) ||
      c.account.includes(filter) ||
      c.region.includes(filter) ||
      c.status.includes(filter),
  )

  const selectedPipeline = selected ? pipelines.find((p) => p.collectorId === selected.id) : null

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <Radio className="size-6 text-indigo-400" />
          <h1 className="text-xl font-bold">o11y-collector</h1>
          <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-400">MVP</span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <SummaryCards />

        <input
          type="text"
          placeholder="Filter by name, account, region, status…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-indigo-500"
        />

        <CollectorTable collectors={filtered} selected={selected} onSelect={(c) => { setSelected(c); setShowPipeline(false) }} />

        {selected && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                onClick={() => setShowPipeline(false)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${!showPipeline ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'}`}
              >
                Metrics Detail
              </button>
              <button
                onClick={() => setShowPipeline(true)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${showPipeline ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'}`}
              >
                Pipeline View
              </button>
            </div>

            {showPipeline && selectedPipeline ? (
              <PipelineView pipeline={selectedPipeline} onClose={() => setSelected(null)} />
            ) : (
              <CollectorDetail collector={selected} onClose={() => setSelected(null)} />
            )}
          </div>
        )}
      </main>
    </div>
  )
}
