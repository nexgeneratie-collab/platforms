import { listTenants } from '@/lib/tenants';
import { SitesTable } from './sites-table';

export default async function SitesPage() {
  const tenants = await listTenants();
  return <SitesTable tenants={tenants} />;
}

