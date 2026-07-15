# Creative Engine

Multi-agent orchestration engine that generates social media content using AI agents and HyperFrames.

## Architecture

```
POST /v1/posts → Orchestrator → Planner → Research → Copy → Image → Layout → QA → Exporter
```

Each agent implements the `Agent` interface and receives an `ExecutionContext` that passes through the pipeline.

## Quick Start

```bash
# Copy env and set your API key
cp .env.example .env
# Edit .env with your OPENAI_API_KEY

# Install & build
npm install
npm run build

# Start dev server
npm run dev
```

## Docker

```bash
docker compose up
```

## Project Structure

```
apps/api/           Fastify server, routes, DI container
packages/shared/    Types, interfaces, schemas
packages/planner/   Content planning agent
packages/research/  Research agent
packages/copy-agent/ Copywriting agent
packages/image-agent/ Image generation agent
packages/layout-agent/ HyperFrames layout agent
packages/qa-agent/  Quality assurance agent
packages/exporter/  Export agent
templates/          Platform-specific slide templates
workspace/          Job output storage
```
