import type { Plan, PlanNode, LLMProvider } from '@creative-engine/shared';

const PLANNER_PROMPT = `You are a content strategy planner. Given a goal, produce a structured execution plan.

Return ONLY valid JSON with this structure:
{
  "objective": "string - one-line goal",
  "platform": "linkedin | instagram | twitter",
  "deliverables": ["string - what will be produced"],
  "nodes": [
    { "id": "research", "type": "research.web", "dependsOn": [] },
    { "id": "copy", "type": "copy.generate", "dependsOn": ["research"] },
    { "id": "images", "type": "image.generate", "dependsOn": ["copy"] },
    { "id": "layout", "type": "layout.hyperframes", "dependsOn": ["copy", "images"] },
    { "id": "qa", "type": "qa.layout", "dependsOn": ["layout"] },
    { "id": "export", "type": "export.collect", "dependsOn": ["qa"] }
  ],
  "estimatedOutputs": ["string - what files will be generated"]
}

Rules:
- Minimum nodes: copy, images, layout, qa, export
- Add research when the topic needs context
- Add video tasks only for video-capable platforms
- Every node must have a unique id
- dependsOn must reference existing node ids
- No circular dependencies`;

export class Planner {
  public readonly name = 'planner';
  private readonly llm: LLMProvider;

  constructor(llm: LLMProvider) {
    this.llm = llm;
  }

  async plan(goal: string): Promise<Plan> {
    const prompt = `${PLANNER_PROMPT}\n\nGoal: "${goal}"`;
    const raw = await this.llm.generate(prompt, { temperature: 0.5, maxTokens: 2000 });
    const cleaned = this.extractJson(raw);
    const plan = JSON.parse(cleaned) as Plan;

    this.validatePlan(plan);
    return plan;
  }

  private validatePlan(plan: Plan): void {
    if (!plan.nodes || plan.nodes.length === 0) {
      throw new Error('Planner returned an empty plan');
    }

    const ids = new Set(plan.nodes.map((n) => n.id));
    for (const node of plan.nodes) {
      for (const dep of node.dependsOn) {
        if (!ids.has(dep)) {
          throw new Error(`Node "${node.id}" depends on unknown node "${dep}"`);
        }
      }
    }
  }

  private extractJson(raw: string): string {
    const m = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (m?.[1]) return m[1].trim();
    const b = raw.match(/\{[\s\S]*\}/);
    if (b) return b[0];
    return raw.trim();
  }
}

export type { Plan, PlanNode };
