import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { listTenants } from '@/lib/tenants';
import { getTasks } from '@/lib/tasks';

function taskStatusBadge(status: string) {
  switch (status) {
    case 'done':
      return <Badge>Gedaan</Badge>;
    case 'in_progress':
      return <Badge variant="secondary">Bezig</Badge>;
    default:
      return <Badge variant="outline">Open</Badge>;
  }
}

export default async function MaintenancePage() {
  const tenants = await listTenants();
  const tasksByTenant = await Promise.all(
    tenants.map(async (t) => ({ tenant: t, tasks: await getTasks(t.slug) }))
  );

  const rows = tasksByTenant.flatMap(({ tenant, tasks }) =>
    tasks.map((task) => ({ tenant, task }))
  );

  rows.sort((a, b) => b.task.updatedAt - a.task.updatedAt);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="text-sm text-muted-foreground">Checklist</div>
        <h1 className="text-3xl font-semibold tracking-tight">Onderhoud</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Open punten</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {rows.slice(0, 40).map(({ tenant, task }) => (
            <div
              key={task.id}
              className="flex flex-col gap-2 rounded-md border p-4 md:flex-row md:items-start md:justify-between"
            >
              <div className="flex flex-col gap-1">
                <div className="text-sm font-medium">{task.title}</div>
                <div className="text-xs text-muted-foreground">
                  <Link
                    href={`/admin/sites/${tenant.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {tenant.slug}
                  </Link>{' '}
                  · {new Date(task.updatedAt).toLocaleString()}
                </div>
                {task.notes && (
                  <div className="text-sm text-muted-foreground">{task.notes}</div>
                )}
              </div>
              <div>{taskStatusBadge(task.status)}</div>
            </div>
          ))}
          {!rows.length && (
            <div className="text-sm text-muted-foreground">
              Nog geen taken. Voeg ze toe op een site detailpagina.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

