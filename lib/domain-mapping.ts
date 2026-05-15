import { redis } from '@/lib/redis';
import { domainKey } from '@/lib/redis-keys';

export async function getTenantSlugForDomain(domain: string) {
  const value = await redis.get(domainKey(domain));
  return typeof value === 'string' && value ? value : null;
}
