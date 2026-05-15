'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  DomainStatusSchema,
  SiteStatusSchema,
  TenantSlugSchema
} from '@/lib/schemas';
import { addDeployLog } from '@/lib/deploys';
import { getTenant, createTenant, updateTenant, deleteTenant } from '@/lib/tenants';
import {
  vercelAddDomain,
  vercelGetDomain,
  vercelRemoveDomain,
  vercelVerifyDomain
} from '@/lib/vercel';
import { addTask, deleteTask, updateTaskNotes, updateTaskStatus } from '@/lib/tasks';

function linesToList(value: string) {
  return value
    .split('\n')
    .map((v) => v.trim())
    .filter(Boolean);
}

const DomainInputSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9.-]+$/)
  .min(3)
  .max(253);

export type ActionState =
  | { ok: true; message?: string }
  | { ok: false; message: string };

export async function createTenantAction(
  _prevState: any,
  formData: FormData
): Promise<ActionState> {
  try {
    const slug = TenantSlugSchema.parse(formData.get('slug'));
    const name = z.string().trim().min(1).max(120).parse(formData.get('name'));
    const clientName = z
      .string()
      .trim()
      .min(1)
      .max(120)
      .parse(formData.get('clientName'));

    await createTenant({ slug, name, clientName, status: 'active' });
    revalidatePath('/admin');
    revalidatePath('/admin/sites');
    redirect(`/admin/sites/${slug}`);
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Onbekende fout' };
  }
}

export async function updateTenantAction(
  _prevState: any,
  formData: FormData
): Promise<ActionState> {
  try {
    const slug = TenantSlugSchema.parse(formData.get('slug'));

    const patch = {
      name: z.string().trim().min(1).max(120).parse(formData.get('name')),
      clientName: z
        .string()
        .trim()
        .min(1)
        .max(120)
        .parse(formData.get('clientName')),
      status: SiteStatusSchema.parse(formData.get('status')),
      notes: z.string().trim().max(5000).parse(formData.get('notes') ?? ''),
      sector: z.string().trim().max(120).parse(formData.get('sector') ?? ''),
      seoGeoGoal: z.string().trim().max(200).parse(formData.get('seoGeoGoal') ?? ''),
      seoGeoRegion: z
        .string()
        .trim()
        .max(200)
        .parse(formData.get('seoGeoRegion') ?? ''),
      audience: z.string().trim().max(200).parse(formData.get('audience') ?? ''),
      services: linesToList(String(formData.get('services') ?? '')),
      regions: linesToList(String(formData.get('regions') ?? '')),
      usps: linesToList(String(formData.get('usps') ?? '')),
      faqBullets: linesToList(String(formData.get('faqBullets') ?? '')),
      process: linesToList(String(formData.get('process') ?? '')),
      pricing: z.string().trim().max(2000).parse(formData.get('pricing') ?? ''),
      customDomain: z
        .string()
        .trim()
        .toLowerCase()
        .max(253)
        .parse(formData.get('customDomain') ?? '')
    };

    await updateTenant(slug, patch);
    revalidatePath('/admin');
    revalidatePath('/admin/sites');
    revalidatePath(`/admin/sites/${slug}`);
    return { ok: true, message: 'Opgeslagen' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Onbekende fout' };
  }
}

export async function deleteTenantAction(formData: FormData) {
  const slug = TenantSlugSchema.parse(formData.get('slug'));
  await deleteTenant(slug);
  revalidatePath('/admin');
  revalidatePath('/admin/sites');
  redirect('/admin/sites');
}

export async function publishTenantDomainAction(
  _prevState: any,
  formData: FormData
): Promise<ActionState> {
  const slug = TenantSlugSchema.parse(formData.get('slug'));
  const domain = DomainInputSchema.parse(formData.get('customDomain'));

  const now = Date.now();
  await updateTenant(slug, {
    customDomain: domain,
    domainStatus: 'verifying',
    lastPublishedAt: now,
    errorMessage: ''
  });

  try {
    const added = await vercelAddDomain(domain);
    const status = added.verified ? 'live' : 'pending_dns';
    const verifiedAt = added.verified ? Date.now() : undefined;

    await updateTenant(slug, {
      domainStatus: status,
      lastVerifiedAt: verifiedAt,
      errorMessage: ''
    });

    await addDeployLog({
      tenantSlug: slug,
      status,
      domain,
      notes: added.verified ? 'Domain verified' : 'Waiting for DNS'
    });

    revalidatePath('/admin');
    revalidatePath('/admin/domeinen');
    revalidatePath(`/admin/sites/${slug}`);
    return { ok: true, message: added.verified ? 'Live' : 'DNS nodig' };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Onbekende fout';
    await updateTenant(slug, { domainStatus: 'error', errorMessage: message });
    await addDeployLog({
      tenantSlug: slug,
      status: 'error',
      domain,
      errorMessage: message
    });
    revalidatePath('/admin');
    revalidatePath('/admin/domeinen');
    revalidatePath(`/admin/sites/${slug}`);
    return { ok: false, message };
  }
}

export async function refreshTenantDomainStatusAction(slug: string) {
  const tenant = await getTenant(slug);
  if (!tenant?.customDomain) {
    return null;
  }

  await updateTenant(slug, { domainStatus: 'verifying', errorMessage: '' });

  try {
    const [current] = await Promise.all([
      vercelGetDomain(tenant.customDomain),
      vercelVerifyDomain(tenant.customDomain)
    ]);

    const status = current.verified ? 'live' : 'pending_dns';
    const verifiedAt = current.verified ? Date.now() : undefined;

    await updateTenant(slug, {
      domainStatus: DomainStatusSchema.parse(status),
      lastVerifiedAt: verifiedAt,
      errorMessage: ''
    });

    revalidatePath('/admin');
    revalidatePath('/admin/domeinen');
    revalidatePath(`/admin/sites/${slug}`);

    return {
      verified: current.verified,
      verification: current.verification ?? []
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Onbekende fout';
    await updateTenant(slug, { domainStatus: 'error', errorMessage: message });
    revalidatePath('/admin');
    revalidatePath('/admin/domeinen');
    revalidatePath(`/admin/sites/${slug}`);
    return { verified: false, verification: [], error: message };
  }
}

export async function removeTenantDomainAction(formData: FormData) {
  const slug = TenantSlugSchema.parse(formData.get('slug'));
  const tenant = await getTenant(slug);
  if (!tenant?.customDomain) {
    return;
  }

  try {
    await vercelRemoveDomain(tenant.customDomain);
  } finally {
    await updateTenant(slug, {
      customDomain: '',
      domainStatus: 'draft',
      errorMessage: ''
    });
    revalidatePath('/admin');
    revalidatePath('/admin/domeinen');
    revalidatePath(`/admin/sites/${slug}`);
  }
}

export async function addTaskAction(
  _prevState: any,
  formData: FormData
): Promise<ActionState> {
  try {
    const slug = TenantSlugSchema.parse(formData.get('slug'));
    const title = z.string().trim().min(1).max(200).parse(formData.get('title'));
    const notes = z.string().trim().max(2000).parse(formData.get('notes') ?? '');
    await addTask(slug, { title, notes });
    revalidatePath(`/admin/sites/${slug}`);
    revalidatePath('/admin/onderhoud');
    return { ok: true, message: 'Taak toegevoegd' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Onbekende fout' };
  }
}

export async function updateTaskStatusAction(formData: FormData) {
  const slug = TenantSlugSchema.parse(formData.get('slug'));
  const taskId = z.string().min(1).parse(formData.get('taskId'));
  const status = z.enum(['open', 'in_progress', 'done']).parse(formData.get('status'));
  await updateTaskStatus(slug, taskId, status);
  revalidatePath(`/admin/sites/${slug}`);
  revalidatePath('/admin/onderhoud');
}

export async function updateTaskNotesAction(
  _prevState: any,
  formData: FormData
): Promise<ActionState> {
  try {
    const slug = TenantSlugSchema.parse(formData.get('slug'));
    const taskId = z.string().min(1).parse(formData.get('taskId'));
    const notes = z.string().trim().max(2000).parse(formData.get('notes') ?? '');
    await updateTaskNotes(slug, taskId, notes);
    revalidatePath(`/admin/sites/${slug}`);
    revalidatePath('/admin/onderhoud');
    return { ok: true, message: 'Notities opgeslagen' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Onbekende fout' };
  }
}

export async function deleteTaskAction(formData: FormData) {
  const slug = TenantSlugSchema.parse(formData.get('slug'));
  const taskId = z.string().min(1).parse(formData.get('taskId'));
  await deleteTask(slug, taskId);
  revalidatePath(`/admin/sites/${slug}`);
  revalidatePath('/admin/onderhoud');
}

