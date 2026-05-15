export const TENANT_PREFIX = 'tenant:';
export const DOMAIN_PREFIX = 'domain:';
export const DEPLOY_PREFIX = 'deploy:';
export const TASKS_PREFIX = 'tasks:';

export function tenantKey(slug: string) {
  return `${TENANT_PREFIX}${slug}`;
}

export function domainKey(domain: string) {
  return `${DOMAIN_PREFIX}${domain}`;
}

export function deployKey(tenantSlug: string, timestamp: number) {
  return `${DEPLOY_PREFIX}${tenantSlug}:${timestamp}`;
}

export function deployPrefix(tenantSlug: string) {
  return `${DEPLOY_PREFIX}${tenantSlug}:`;
}

export function tasksKey(tenantSlug: string) {
  return `${TASKS_PREFIX}${tenantSlug}`;
}
