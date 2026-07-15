# @creative-engine/image-agent

Image generation agent. Uses an `ImageProvider` to generate images for each slide and optimizes them with Sharp for the target platform.

## Interface

Implements the `Agent` interface. Receives an `ImageProvider` via constructor injection.

## Processing

1. Extracts image prompts from plan or copy slides
2. Generates images via the provider
3. Optimizes/resizes images using Sharp for platform dimensions
4. Stores images in `workspace/{jobId}/assets/`
