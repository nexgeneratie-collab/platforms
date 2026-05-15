import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { listTenants } from '@/lib/tenants';
import { listRecentDeployLogs } from '@/lib/deploys';

function domainStatusLabel(status: string) {
  switch (status) {
    case 'live':
      return { label: 'Live', variant: 'default' as const };
    case 'pending_dns':
      return { label: 'Pending DNS', variant: 'secondary' as const };
    case 'verifying':
      return { label: 'Verifying', variant: 'secondary' as const };
    case 'error':
      return { label: 'Error', variant: 'destructive' as const };
    default:
      return { label: 'Draft', variant: 'outline' as const };
  }
}

export default async function AdminOverviewPage() {
  const [tenants, deploys] = await Promise.all([
    listTenants(),
    listRecentDeployLogs(12)
  ]);

  const liveCount = tenants.filter((t) => t.domainStatus === 'live').length;
  const needsActionCount = tenants.filter((t) =>
    ['pending_dns', 'error'].includes(t.domainStatus)
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="text-sm text-muted-foreground">Dashboard</div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Overzicht platform
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Sites
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              {tenants.length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Live
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              {liveCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Actie nodig
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-semibold tracking-tight">
              {needsActionCount}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle>Recente deploys</CardTitle>
            <div className="text-sm text-muted-foreground">
              Laatste publish events per site
            </div>
          </div>
          <Link href="/admin/deploys" className="text-sm underline-offset-4 hover:underline">
            Alle deploys
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Domein</TableHead>
                <TableHead>Tijd</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deploys.map((d) => {
                const status = domainStatusLabel(d.status);
                return (
                  <TableRow key={`${d.tenantSlug}:${d.timestamp}`}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/admin/sites/${d.tenantSlug}`}
                        className="underline-offset-4 hover:underline"
                      >
                        {d.tenantSlug}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>{d.domain || '-'}</TableCell>
                    <TableCell>
                      {new Date(d.timestamp).toLocaleString()}
                    </TableCell>
                  </TableRow>
                );
              })}
              {!deploys.length && (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground">
                    Nog geen deploys
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
