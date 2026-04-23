export type CollectorStatus = 'healthy' | 'degraded' | 'down'

export interface CollectorMetrics {
  uptimeSeconds: number
  receivedSpans: number
  exportedSpans: number
  droppedSpans: number
  receivedMetricPoints: number
  exportedMetricPoints: number
  receivedLogRecords: number
  exportedLogRecords: number
  queueSize: number
  queueCapacity: number
  cpuPercent: number
  memoryMB: number
}

export interface Collector {
  id: string
  name: string
  account: string
  region: string
  environment: string
  version: string
  status: CollectorStatus
  endpoint: string
  metrics: CollectorMetrics
  lastSeen: string
}
