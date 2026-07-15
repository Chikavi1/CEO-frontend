# @creative-engine/api

REST API server for the Creative Engine orchestration platform.

## Endpoints

### POST /v1/posts
Create a new post generation job.

```json
{
  "topic": "AI in Healthcare",
  "platform": "linkedin",
  "slides": 5,
  "style": "minimal",
  "brand": {
    "name": "Nuuk",
    "primaryColor": "#000000",
    "secondaryColor": "#ffffff"
  }
}
```

Returns `201` with `{ "jobId": "uuid", "status": "processing" }`.

### GET /v1/posts/:id
Get job status and results.

Returns `200` with status and optional assets when completed.

## Architecture

- **Fastify** server with CORS support
- **OpenAILlmProvider** / **OpenAIImageProvider** implementations
- **Orchestrator** chains agents sequentially
- **JobRepository** persists jobs to disk
