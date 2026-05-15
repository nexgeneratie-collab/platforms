import { redis } from '@/lib/redis';
import { domainKey, tenantKey, TENANT_PREFIX } from '@/lib/redis-keys';
import { DomainStatusSchema, TenantSchema, type Tenant } from '@/lib/schemas';

export type TenantCreateInput = Pick<Tenant, 'slug' | 'name' | 'clientName'> &
  Partial<
    Omit<
      Tenant,
      'slug' | 'name' | 'clientName' | 'createdAt' | 'updatedAt'
    >
  >;

export async function getTenant(slug: string) {
  const data = await redis.get(tenantKey(slug));
  if (!data) {
    return null;
  }

  const parsed = TenantSchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}

export async function listTenants() {
  const keys = await redis.keys(`${TENANT_PREFIX}*`);
  if (!keys.length) {
    return [];
  }

  const values = await redis.mget(...keys);
  const tenants: Tenant[] = [];

  for (const value of values) {
    const parsed = TenantSchema.safeParse(value);
    if (parsed.success) {
      tenants.push(parsed.data);
    }
  }

  tenants.sort((a, b) => b.updatedAt - a.updatedAt);
  return tenants;
}

export async function createTenant(input: TenantCreateInput) {
  const now = Date.now();
  const tenant: Tenant = TenantSchema.parse({
    slug: input.slug,
    name: input.name,
    clientName: input.clientName,
    status: input.status ?? 'active',
    notes: input.notes ?? '',
    sector: input.sector ?? '',
    seoGeoGoal: input.seoGeoGoal ?? '',
    seoGeoRegion: input.seoGeoRegion ?? '',
    audience: input.audience ?? '',
    services: input.services ?? [],
    regions: input.regions ?? [],
    usps: input.usps ?? [],
    faqBullets: input.faqBullets ?? [],
    process: input.process ?? [],
    pricing: input.pricing ?? '',
    customDomain: input.customDomain ?? '',
    domainStatus: DomainStatusSchema.parse(input.domainStatus ?? 'draft'),
    lastPublishedAt: input.lastPublishedAt,
    lastVerifiedAt: input.lastVerifiedAt,
    errorMessage: input.errorMessage ?? '',
    createdAt: now,
    updatedAt: now
  });

  const exists = await redis.get(tenantKey(tenant.slug));
  if (exists) {
    throw new Error('Slug bestaat al');
  }

  await redis.set(tenantKey(tenant.slug), tenant);

  if (tenant.customDomain) {
    await redis.set(domainKey(tenant.customDomain), tenant.slug);
  }

  return tenant;
}

export async function updateTenant(slug: string, patch: Partial<Tenant>) {
  const existing = await getTenant(slug);
  if (!existing) {
    throw new Error('Site niet gevonden');
  }

  const next: Tenant = TenantSchema.parse({
    ...existing,
    ...patch,
    slug: existing.slug,
    createdAt: existing.createdAt,
    updatedAt: Date.now()
  });

  if (existing.customDomain && existing.customDomain !== next.customDomain) {
    await redis.del(domainKey(existing.customDomain));
  }

  await redis.set(tenantKey(slug), next);

  if (next.customDomain) {
    await redis.set(domainKey(next.customDomain), next.slug);
  }

  return next;
}

export async function deleteTenant(slug: string) {
  const existing = await getTenant(slug);
  if (existing?.customDomain) {
    await redis.del(domainKey(existing.customDomain));
  }

  await redis.del(tenantKey(slug));
}

export async function getTenantSlugByDomain(domain: string) {
  const value = await redis.get(domainKey(domain));
  return typeof value === 'string' && value ? value : null;
}
