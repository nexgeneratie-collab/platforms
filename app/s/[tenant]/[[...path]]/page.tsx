import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTenant } from '@/lib/tenants';
import { rootDomain } from '@/lib/utils';

export async function generateMetadata({
  params
}: {
  params: Promise<{ tenant: string }>;
}): Promise<Metadata> {
  const { tenant } = await params;
  const data = await getTenant(tenant);

  if (!data) {
    return { title: rootDomain };
  }

  return {
    title: data.name,
    description: `${data.clientName} – ${data.seoGeoGoal || 'Site'}`
  };
}

export default async function TenantPage({
  params
}: {
  params: Promise<{ tenant: string; path?: string[] }>;
}) {
  const { tenant, path } = await params;
  const data = await getTenant(tenant);

  if (!data) {
    notFound();
  }

  const pathname = `/${(path || []).join('/')}`;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <div className="flex flex-col gap-2">
          <div className="text-sm text-muted-foreground">{tenant}</div>
          <h1 className="text-4xl font-semibold tracking-tight">{data.name}</h1>
          <div className="text-sm text-muted-foreground">{pathname}</div>
        </div>
      </div>
    </div>
  );
}
