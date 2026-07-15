export class CreativeError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly isRetryable: boolean;

  constructor(
    message: string,
    code: string,
    statusCode = 500,
    isRetryable = false,
  ) {
    super(message);
    this.name = 'CreativeError';
    this.code = code;
    this.statusCode = statusCode;
    this.isRetryable = isRetryable;
  }
}

export class ValidationError extends CreativeError {
  public readonly details: Record<string, string[]>;

  constructor(details: Record<string, string[]>) {
    super('Validation failed', 'VALIDATION_ERROR', 400, false);
    this.name = 'ValidationError';
    this.details = details;
  }
}

export class AgentError extends CreativeError {
  constructor(agentName: string, message: string) {
    super(`[${agentName}] ${message}`, 'AGENT_ERROR', 500, true);
    this.name = 'AgentError';
  }
}

export class ProviderError extends CreativeError {
  constructor(providerName: string, message: string) {
    super(`[${providerName}] ${message}`, 'PROVIDER_ERROR', 502, true);
    this.name = 'ProviderError';
  }
}
