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
import { listRecentDeployLogs } from '@/lib/deploys';

function statusBadge(status: string) {
  switch (status) {
    case 'live':
      return <Badge>Live</Badge>;
    case 'pending_dns':
      return <Badge variant="secondary">Pending DNS</Badge>;
    case 'verifying':
      return <Badge variant="secondary">Verifying</Badge>;
    case 'error':
      return <Badge variant="destructive">Error</Badge>;
    default:
      return <Badge variant="outline">Draft</Badge>;
  }
}

export default async function DeploysPage() {
  const deploys = await listRecentDeployLogs(50);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="text-sm text-muted-foreground">Geschiedenis</div>
        <h1 className="text-3xl font-semibold tracking-tight">Deploys</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Publish logs</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Domein</TableHead>
                <TableHead>Notities</TableHead>
                <TableHead>Tijd</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deploys.map((d) => (
                <TableRow key={`${d.tenantSlug}:${d.timestamp}`}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/admin/sites/${d.tenantSlug}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {d.tenantSlug}
                    </Link>
                  </TableCell>
                  <TableCell>{statusBadge(d.status)}</TableCell>
                  <TableCell>{d.domain || '-'}</TableCell>
                  <TableCell className="max-w-[360px] truncate">
                    {d.errorMessage || d.notes || '-'}
                  </TableCell>
                  <TableCell>{new Date(d.timestamp).toLocaleString()}</TableCell>
                </TableRow>
              ))}
              {!deploys.length && (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground">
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

