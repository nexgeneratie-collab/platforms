import { redis } from '@/lib/redis';
import { deployKey, deployPrefix } from '@/lib/redis-keys';
import { DeployLogSchema, type DeployLog } from '@/lib/schemas';

export async function addDeployLog(input: {
  tenantSlug: DeployLog['tenantSlug'];
  status: DeployLog['status'];
  domain?: string;
  notes?: string;
  errorMessage?: string;
  timestamp?: number;
}) {
  const timestamp = input.timestamp ?? Date.now();
  const log = DeployLogSchema.parse({
    tenantSlug: input.tenantSlug,
    timestamp,
    status: input.status,
    domain: input.domain ?? '',
    notes: input.notes ?? '',
    errorMessage: input.errorMessage ?? ''
  });
  await redis.set(deployKey(log.tenantSlug, log.timestamp), log);
  return log;
}

export async function listDeployLogs(tenantSlug: string, limit = 20) {
  const keys = await redis.keys(`${deployPrefix(tenantSlug)}*`);
  if (!keys.length) {
    return [];
  }

  keys.sort((a, b) => Number(b.split(':').pop()) - Number(a.split(':').pop()));
  const slice = keys.slice(0, limit);
  const values = await redis.mget(...slice);
  const logs: DeployLog[] = [];

  for (const value of values) {
    const parsed = DeployLogSchema.safeParse(value);
    if (parsed.success) {
      logs.push(parsed.data);
    }
  }

  logs.sort((a, b) => b.timestamp - a.timestamp);
  return logs;
}

export async function listRecentDeployLogs(limit = 20) {
  const keys = await redis.keys('deploy:*');
  if (!keys.length) {
    return [];
  }

  keys.sort((a, b) => Number(b.split(':').pop()) - Number(a.split(':').pop()));
  const slice = keys.slice(0, limit);
  const values = await redis.mget(...slice);
  const logs: DeployLog[] = [];

  for (const value of values) {
    const parsed = DeployLogSchema.safeParse(value);
    if (parsed.success) {
      logs.push(parsed.data);
    }
  }

  logs.sort((a, b) => b.timestamp - a.timestamp);
  return logs;
}
