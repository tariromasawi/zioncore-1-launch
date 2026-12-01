import { healthCheck } from '@workspace/api-client-react';

export async function checkSharedApiHealth(): Promise<void> {
  const result = await healthCheck({
    credentials: 'omit',
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!result || result.status !== 'ok') {
    throw new Error('The shared API returned an unexpected health response.');
  }
}
