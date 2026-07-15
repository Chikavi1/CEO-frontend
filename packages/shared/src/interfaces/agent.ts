import type { ExecutionContext } from '../context/execution-context';

export interface Agent {
  readonly name: string;
  execute(context: ExecutionContext): Promise<ExecutionContext>;
}
