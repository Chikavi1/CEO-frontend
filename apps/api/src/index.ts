import { createContainer } from './di/container';
import { buildServer } from './server';

async function main(): Promise<void> {
  const container = createContainer();
  const { logger } = container;

  const app = await buildServer(container);

  const port = Number(process.env.PORT ?? 3003);
  const host = process.env.HOST ?? '0.0.0.0';

  try {
    await app.listen({ port, host });
    logger.info(`Creative Engine API listening on ${host}:${port}`);
  } catch (error) {
    logger.error(
      error instanceof Error ? error.message : 'Failed to start server',
    );
    process.exit(1);
  }
}

main();
