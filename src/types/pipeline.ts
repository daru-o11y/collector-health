export type SignalType = 'traces' | 'metrics' | 'logs'

export interface PipelineSource {
  name: string
  tech: string
  sdk: string
  signals: SignalType[]
}

export interface PipelineConfig {
  receivers: string[]
  processors: string[]
  exporters: string[]
}

export interface PipelineBackend {
  name: string
  type: string
  signals: SignalType[]
}

export interface CollectorPipeline {
  collectorId: string
  sources: { applications: PipelineSource[]; infrastructure: PipelineSource[] }
  config: PipelineConfig
  backends: PipelineBackend[]
}
