# @creative-engine/layout-agent

HyperFrames layout agent. Builds a complete HyperFrames project from generated slides and renders video output.

## Interface

Implements the `Agent` interface. Requires no constructor dependencies.

## Processing

1. Creates HyperFrames project directory in `workspace/{jobId}/hyperframes/`
2. Generates `index.html` with slide composition
3. Generates `styles.css` with brand-aware styling
4. Copies generated images to the HyperFrames assets directory
5. Runs `hyperframes lint` with auto-fix retry loop
6. Runs `hyperframes render` via execa
7. Returns paths to rendered output and slide images

## Output

Produces `LayoutResult` with hyperframes project path, rendered video path, and slide image paths.
