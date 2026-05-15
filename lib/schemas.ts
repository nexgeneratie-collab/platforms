import { z } from 'zod';

export const TenantSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]+$/)
  .min(2)
  .max(63);

export const SiteStatusSchema = z.enum(['active', 'paused', 'archived']);
export type SiteStatus = z.infer<typeof SiteStatusSchema>;

export const DomainStatusSchema = z.enum([
  'draft',
  'pending_dns',
  'verifying',
  'live',
  'error'
]);
export type DomainStatus = z.infer<typeof DomainStatusSchema>;

export const TenantSchema = z.object({
  slug: TenantSlugSchema,
  name: z.string().trim().min(1).max(120),
  clientName: z.string().trim().min(1).max(120),
  status: SiteStatusSchema,
  notes: z.string().trim().max(5000).optional().default(''),
  sector: z.string().trim().max(120).optional().default(''),
  seoGeoGoal: z.string().trim().max(200).optional().default(''),
  seoGeoRegion: z.string().trim().max(200).optional().default(''),
  audience: z.string().trim().max(200).optional().default(''),
  services: z.array(z.string().trim().min(1).max(120)).optional().default([]),
  regions: z.array(z.string().trim().min(1).max(120)).optional().default([]),
  usps: z.array(z.string().trim().min(1).max(200)).optional().default([]),
  faqBullets: z.array(z.string().trim().min(1).max(240)).optional().default([]),
  process: z.array(z.string().trim().min(1).max(240)).optional().default([]),
  pricing: z.string().trim().max(2000).optional().default(''),
  customDomain: z.string().trim().toLowerCase().optional().default(''),
  domainStatus: DomainStatusSchema,
  lastPublishedAt: z.number().int().optional(),
  lastVerifiedAt: z.number().int().optional(),
  errorMessage: z.string().trim().max(2000).optional().default(''),
  createdAt: z.number().int(),
  updatedAt: z.number().int()
});
export type Tenant = z.infer<typeof TenantSchema>;

export const DeployLogSchema = z.object({
  tenantSlug: TenantSlugSchema,
  timestamp: z.number().int(),
  status: DomainStatusSchema,
  domain: z.string().trim().toLowerCase().optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
  errorMessage: z.string().trim().max(2000).optional().default('')
});
export type DeployLog = z.infer<typeof DeployLogSchema>;

export const MaintenanceTaskStatusSchema = z.enum([
  'open',
  'in_progress',
  'done'
]);
export type MaintenanceTaskStatus = z.infer<typeof MaintenanceTaskStatusSchema>;

export const MaintenanceTaskSchema = z.object({
  id: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(200),
  status: MaintenanceTaskStatusSchema,
  dueAt: z.number().int().optional(),
  notes: z.string().trim().max(2000).optional().default(''),
  createdAt: z.number().int(),
  updatedAt: z.number().int()
});
export type MaintenanceTask = z.infer<typeof MaintenanceTaskSchema>;

export const MaintenanceTaskListSchema = z.array(MaintenanceTaskSchema);
