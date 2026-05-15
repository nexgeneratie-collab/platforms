import { notFound } from 'next/navigation';
import { getTenant } from '@/lib/tenants';
import { listDeployLogs } from '@/lib/deploys';
import { getTasks } from '@/lib/tasks';
import { SiteDetail } from './site-detail';

export default async function SiteDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tenant = await getTenant(slug);
  if (!tenant) {
    notFound();
  }

  const [deploys, tasks] = await Promise.all([
    listDeployLogs(slug, 30),
    getTasks(slug)
  ]);

  return <SiteDetail tenant={tenant} deploys={deploys} tasks={tasks} />;
}

