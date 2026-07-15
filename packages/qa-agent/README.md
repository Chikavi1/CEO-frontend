# @creative-engine/qa-agent

Quality Assurance agent. Validates all generated assets against a set of rules before export.

## Validation Checks

- **title-overflow**: Ensures titles fit within platform character limits
- **image-existence**: Verifies all generated images exist on disk
- **missing-assets**: Checks for required HyperFrames project files
- **render-output**: Confirms the rendered video exists
- **slide-count**: Validates expected vs actual slide count
- **copy-presence**: Ensures copy was generated
- **image-prompts**: Verifies all slides have image prompts

## Severity

Checks can be `error` (blocks pipeline) or `warning` (advisory).
