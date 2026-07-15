# @creative-engine/exporter

Export agent. Collects all generated files and organizes them into the output directory.

## Output Structure

```
workspace/{jobId}/output/
├── assets/          # Generated slide images
├── hyperframes/     # HyperFrames project files
├── video/           # Rendered video (if available)
```

## Interface

Implements the `Agent` interface. Aggregates data from all prior agents.
