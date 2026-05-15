import type { Metadata } from 'next';
import { AdminShell } from '@/components/dashboard/admin-shell';

export const metadata: Metadata = {
  title: 'NexGeneratie Platform',
  description: 'Intern dashboard voor sites, deploys en domeinen.'
};

export default function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}

