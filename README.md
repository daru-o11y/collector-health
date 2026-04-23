# o11y-collector

Dashboard de monitoreo para OpenTelemetry Collectors (contrib) desplegados en múltiples cuentas AWS y regiones. Consume las métricas internas que el collector expone vía su configuración de telemetría.

## Stack

| Capa | Tecnología | Uso |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite + Tailwind 4 | UI / Dashboard |
| Backend | Python 3 + Lambda + API Gateway | API — queries PromQL y inventario |
| Datos | AMP (Prometheus) + DynamoDB | Métricas de collectors + inventario |
| Hosting | ECS Fargate (nginx) + ALB | Servir frontend |

## Estructura del proyecto

```
o11y-collector/
├── src/                              # Frontend (React + TypeScript)
│   ├── types/
│   │   ├── collector.ts
│   │   └── pipeline.ts
│   ├── data/
│   │   ├── collectors.ts             # Datos mock → será reemplazado por API client
│   │   └── pipelines.ts
│   ├── lib/
│   │   └── utils.ts
│   ├── components/
│   │   ├── Dashboard.tsx
│   │   ├── SummaryCards.tsx
│   │   ├── CollectorTable.tsx
│   │   ├── CollectorDetail.tsx
│   │   └── PipelineView.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── backend/                          # Backend (Python 3)
│   ├── handlers/
│   │   ├── metrics.py                # Lambda — queries PromQL contra AMP
│   │   └── collectors.py             # Lambda — scan DynamoDB inventario
│   ├── lib/
│   │   └── utils.py                  # Shared utilities
│   ├── requirements.txt
│   └── template.yaml                 # SAM template — Lambdas + API Gateway
│
├── infra/                            # Infraestructura AWS
│   ├── frontend/
│   │   ├── Dockerfile                # nginx + dist/ del build de Vite
│   │   ├── nginx.conf                # SPA routing + healthcheck
│   │   ├── task-definition.json      # ECS Fargate task definition
│   │   └── ecs-service.yaml          # ECS Cluster, Service, ALB
│   ├── dynamodb/
│   │   └── table.yaml                # Tabla de inventario de collectors
│   └── amp/
│       └── workspace.yaml            # AMP workspace
│
├── index.html
├── vite.config.ts
├── package.json
└── README.md
```

## Arquitectura

```
┌──────────────────────────────────────────────────────────────┐
│                         Usuario                              │
│                            │                                 │
│                           ALB                                │
│                        ┌───┴───┐                             │
│                        │       │                             │
│                  /     │  /api/*│                             │
│                  ▼     │       ▼                              │
│          ┌─────────┐   │  ┌──────────┐                       │
│          │   ECS   │   │  │   API    │                       │
│          │ Fargate │   │  │ Gateway  │                       │
│          │ (nginx) │   │  │          │                       │
│          └─────────┘   │  └────┬─────┘                       │
│           Frontend     │       │                             │
│                        │  ┌────┴─────┐                       │
│                        │  │  Lambda  │  Python 3             │
│                        │  │ handlers │                       │
│                        │  └────┬─────┘                       │
│                        │  ┌────┴──────────┐                  │
│                        │  │               │                  │
│                        │  ▼               ▼                  │
│                     ┌──────┐       ┌──────────┐              │
│                     │ AMP  │       │ DynamoDB │              │
│                     │PromQL│       │Inventario│              │
│                     └──────┘       └──────────┘              │
│                        ▲                                     │
│              remote_write                                    │
│                        │                                     │
│               ┌────────┴────────┐                            │
│               │ Gateway Collector│  ECS Fargate              │
│               └────────┬────────┘                            │
│                        ▲                                     │
│                   OTLP │                                     │
│          ┌─────────────┼─────────────┐                       │
│          │             │             │                        │
│    ┌─────┴─────┐ ┌─────┴─────┐ ┌─────┴─────┐               │
│    │  Edge Col │ │  Edge Col │ │  Edge Col │               │
│    │ Account A │ │ Account B │ │ Account C │               │
│    └───────────┘ └───────────┘ └───────────┘               │
└──────────────────────────────────────────────────────────────┘
```

## Ejecución local (frontend)

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # output en dist/
```

## Estado actual

- ✅ Frontend con datos mock (6 collectors, 3 cuentas, 3 regiones)
- ✅ Dashboard: summary cards, tabla filtrable, detalle de métricas, pipeline view
- ⬜ Backend Python — estructura creada, sin implementar
- ⬜ Infra ECS — Dockerfile y configs creados, sin implementar
- ⬜ Infra DynamoDB/AMP — templates creados, sin implementar
