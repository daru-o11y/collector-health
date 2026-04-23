import type { CollectorPipeline } from '../types/pipeline'

export const pipelines: CollectorPipeline[] = [
  {
    collectorId: 'col-1',
    sources: {
      applications: [
        { name: 'Web Frontend', tech: 'React', sdk: 'OTel SDK', signals: ['traces', 'metrics'] },
        { name: 'API Gateway', tech: 'Node.js', sdk: 'OTel SDK', signals: ['traces', 'metrics', 'logs'] },
        { name: 'Order Service', tech: 'Python', sdk: 'OTel SDK', signals: ['traces', 'metrics', 'logs'] },
      ],
      infrastructure: [
        { name: 'Linux VMs', tech: 'CPU, Memory, Disk', sdk: '', signals: ['metrics'] },
        { name: 'System Logs', tech: 'syslog, journald', sdk: '', signals: ['logs'] },
      ],
    },
    config: {
      receivers: ['otlp', 'hostmetrics', 'filelog'],
      processors: ['batch', 'memory_limiter', 'resourcedetection', 'attributes'],
      exporters: ['otlp', 'awsxray', 'awsemf'],
    },
    backends: [
      { name: 'Jaeger', type: 'APM / Traces', signals: ['traces'] },
      { name: 'Prometheus', type: 'Metrics', signals: ['metrics'] },
      { name: 'CloudWatch', type: 'Logs & Metrics', signals: ['logs', 'metrics'] },
    ],
  },
  {
    collectorId: 'col-2',
    sources: {
      applications: [
        { name: 'Payment Service', tech: 'Java', sdk: 'OTel Agent', signals: ['traces', 'metrics', 'logs'] },
        { name: 'Auth Service', tech: 'Go', sdk: 'OTel SDK', signals: ['traces', 'metrics'] },
      ],
      infrastructure: [
        { name: 'Kubernetes', tech: 'Pods, Nodes, Events', sdk: '', signals: ['metrics', 'logs'] },
      ],
    },
    config: {
      receivers: ['otlp', 'k8s_cluster', 'filelog'],
      processors: ['batch', 'memory_limiter', 'k8sattributes', 'tail_sampling'],
      exporters: ['otlp', 'prometheusremotewrite'],
    },
    backends: [
      { name: 'Tempo', type: 'Traces', signals: ['traces'] },
      { name: 'Mimir', type: 'Metrics', signals: ['metrics'] },
      { name: 'Loki', type: 'Logs', signals: ['logs'] },
    ],
  },
  {
    collectorId: 'col-3',
    sources: {
      applications: [
        { name: 'Catalog Service', tech: 'Node.js', sdk: 'OTel SDK', signals: ['traces', 'metrics', 'logs'] },
      ],
      infrastructure: [
        { name: 'Linux VMs', tech: 'CPU, Memory, Disk', sdk: '', signals: ['metrics'] },
      ],
    },
    config: {
      receivers: ['otlp', 'hostmetrics'],
      processors: ['batch', 'memory_limiter'],
      exporters: ['otlp'],
    },
    backends: [
      { name: 'Elastic', type: 'Observability', signals: ['traces', 'metrics', 'logs'] },
    ],
  },
  {
    collectorId: 'col-4',
    sources: {
      applications: [
        { name: 'Staging App', tech: 'Python', sdk: 'OTel SDK', signals: ['traces', 'logs'] },
      ],
      infrastructure: [],
    },
    config: {
      receivers: ['otlp'],
      processors: ['batch'],
      exporters: ['otlp', 'debug'],
    },
    backends: [
      { name: 'Jaeger', type: 'Traces', signals: ['traces'] },
      { name: 'Stdout', type: 'Debug', signals: ['traces', 'logs'] },
    ],
  },
  {
    collectorId: 'col-5',
    sources: { applications: [], infrastructure: [] },
    config: { receivers: ['otlp', 'hostmetrics'], processors: ['batch'], exporters: ['otlp'] },
    backends: [{ name: 'Prometheus', type: 'Metrics', signals: ['metrics'] }],
  },
  {
    collectorId: 'col-6',
    sources: {
      applications: [
        { name: 'Search Service', tech: 'Java', sdk: 'OTel Agent', signals: ['traces', 'metrics', 'logs'] },
        { name: 'Recommendation', tech: 'Python', sdk: 'OTel SDK', signals: ['traces', 'metrics'] },
        { name: 'Notification', tech: 'Go', sdk: 'OTel SDK', signals: ['traces', 'logs'] },
      ],
      infrastructure: [
        { name: 'ECS Tasks', tech: 'Containers', sdk: '', signals: ['metrics', 'logs'] },
        { name: 'System Logs', tech: 'journald', sdk: '', signals: ['logs'] },
      ],
    },
    config: {
      receivers: ['otlp', 'awsecscontainermetrics', 'filelog'],
      processors: ['batch', 'memory_limiter', 'resourcedetection', 'attributes'],
      exporters: ['otlp', 'awsxray', 'awsemf', 'prometheusremotewrite'],
    },
    backends: [
      { name: 'X-Ray', type: 'Traces', signals: ['traces'] },
      { name: 'AMP', type: 'Metrics', signals: ['metrics'] },
      { name: 'CloudWatch', type: 'Logs', signals: ['logs'] },
    ],
  },
]
