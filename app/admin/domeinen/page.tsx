import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { listTenants } from '@/lib/tenants';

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

export default async function DomainsPage() {
  const tenants = await listTenants();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="text-sm text-muted-foreground">Publish</div>
        <h1 className="text-3xl font-semibold tracking-tight">Domeinen</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>DNS instructie</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            Klant koppelt via www. Laat onderstaande CNAME record zetten:
          </div>
          <div className="mt-2 font-mono text-sm">CNAME www → cname.vercel-dns.com</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Overzicht</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Laatste publish</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants.map((t) => (
                <TableRow key={t.slug}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/admin/sites/${t.slug}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {t.slug}
                    </Link>
                  </TableCell>
                  <TableCell>{t.customDomain || '-'}</TableCell>
                  <TableCell>{statusBadge(t.domainStatus)}</TableCell>
                  <TableCell>
                    {t.lastPublishedAt
                      ? new Date(t.lastPublishedAt).toLocaleString()
                      : '-'}
                  </TableCell>
                </TableRow>
              ))}
              {!tenants.length && (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground">
                    Nog geen sites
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

