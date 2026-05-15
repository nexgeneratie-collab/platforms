'use client';

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import type { DeployLog, MaintenanceTask, Tenant } from '@/lib/schemas';
import {
  addTaskAction,
  deleteTaskAction,
  publishTenantDomainAction,
  refreshTenantDomainStatusAction,
  removeTenantDomainAction,
  updateTaskNotesAction,
  updateTaskStatusAction,
  updateTenantAction,
  type ActionState
} from '../../actions';
import { rootDomain, protocol } from '@/lib/utils';
import { Copy, ExternalLink, RefreshCcw, Trash2 } from 'lucide-react';

function domainStatusBadge(status: Tenant['domainStatus']) {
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

function listToLines(list: string[]) {
  return list.join('\n');
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1200);
      }}
    >
      <Copy data-icon="inline-start" />
      {copied ? 'Gekopieerd' : 'Copy'}
    </Button>
  );
}

function PublishCard({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const [state, action, pending] = useActionState<ActionState, FormData>(
    publishTenantDomainAction,
    { ok: true }
  );
  const [refreshPending, startRefresh] = useTransition();

  const dnsInstruction = useMemo(
    () => 'CNAME www → cname.vercel-dns.com',
    []
  );

  useEffect(() => {
    if (!tenant.customDomain) {
      return;
    }
    if (!['pending_dns', 'verifying'].includes(tenant.domainStatus)) {
      return;
    }

    const id = window.setInterval(() => {
      startRefresh(async () => {
        await refreshTenantDomainStatusAction(tenant.slug);
        router.refresh();
      });
    }, 5000);

    return () => window.clearInterval(id);
  }, [router, tenant.customDomain, tenant.domainStatus, tenant.slug]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>Publish / Domain</CardTitle>
          <div className="text-sm text-muted-foreground">
            Custom domain via www (CNAME) en Vercel domain provisioning.
          </div>
        </div>
        <div className="flex items-center gap-2">
          {domainStatusBadge(tenant.domainStatus)}
          {(tenant.domainStatus === 'pending_dns' ||
            tenant.domainStatus === 'verifying') && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={refreshPending}
              onClick={() =>
                startRefresh(async () => {
                  await refreshTenantDomainStatusAction(tenant.slug);
                  router.refresh();
                })
              }
            >
              <RefreshCcw data-icon="inline-start" />
              Refresh
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="slug" value={tenant.slug} />
          <div className="flex flex-col gap-2">
            <Label htmlFor="customDomain">www domein</Label>
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <Input
                id="customDomain"
                name="customDomain"
                placeholder="www.klant.nl"
                defaultValue={tenant.customDomain}
                required
              />
              <Button type="submit" disabled={pending}>
                Publish
              </Button>
            </div>
          </div>

          {state.ok === false && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.message}
            </div>
          )}
        </form>

        <div className="rounded-md border bg-muted/20 p-4">
          <div className="flex flex-col gap-1">
            <div className="text-sm font-medium">DNS instructie</div>
            <div className="text-sm text-muted-foreground">
              Laat de klant onderstaande CNAME record zetten:
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="font-mono text-sm">{dnsInstruction}</div>
            <CopyButton value={dnsInstruction} />
          </div>
        </div>

        {tenant.customDomain && (
          <div className="flex flex-col gap-2">
            <div className="text-sm text-muted-foreground">Links</div>
            <div className="flex flex-col gap-2 md:flex-row">
              <Button asChild variant="outline" size="sm">
                <a
                  href={`${protocol}://${tenant.slug}.${rootDomain}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink data-icon="inline-start" />
                  Subdomain
                </a>
              </Button>
              <Button asChild variant="outline" size="sm">
                <a
                  href={`${protocol}://${tenant.customDomain}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink data-icon="inline-start" />
                  Custom domain
                </a>
              </Button>
              <form action={removeTenantDomainAction}>
                <input type="hidden" name="slug" value={tenant.slug} />
                <Button type="submit" variant="outline" size="sm">
                  Verwijder domain
                </Button>
              </form>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TaskStatusSelect({
  slug,
  task
}: {
  slug: string;
  task: MaintenanceTask;
}) {
  const router = useRouter();
  const [value, setValue] = useState(task.status);
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await updateTaskStatusAction(formData);
        router.refresh();
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="taskId" value={task.id} />
      <input type="hidden" name="status" value={value} />
      <Select
        value={value}
        onValueChange={(next) => {
          setValue(next as MaintenanceTask['status']);
          formRef.current?.requestSubmit();
        }}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">Bezig</SelectItem>
            <SelectItem value="done">Gedaan</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </form>
  );
}

function TaskRow({ slug, task }: { slug: string; task: MaintenanceTask }) {
  const [notesState, notesAction, notesPending] = useActionState<ActionState, FormData>(
    updateTaskNotesAction,
    { ok: true }
  );

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 py-4">
        <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-1">
            <div className="text-sm font-medium">{task.title}</div>
            <div className="text-xs text-muted-foreground">
              {new Date(task.createdAt).toLocaleDateString()}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TaskStatusSelect slug={slug} task={task} />
            <form action={deleteTaskAction}>
              <input type="hidden" name="slug" value={slug} />
              <input type="hidden" name="taskId" value={task.id} />
              <Button variant="ghost" size="icon" type="submit">
                <Trash2 data-icon="inline-start" />
              </Button>
            </form>
          </div>
        </div>

        <form
          action={notesAction}
          className="flex flex-col gap-2"
        >
          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="taskId" value={task.id} />
          <Textarea name="notes" defaultValue={task.notes} rows={3} />
          {notesState.ok === false && (
            <div className="text-sm text-destructive">{notesState.message}</div>
          )}
          <div className="flex justify-end">
            <Button type="submit" size="sm" variant="outline" disabled={notesPending}>
              Notities opslaan
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function MaintenanceSection({ tenant, tasks }: { tenant: Tenant; tasks: MaintenanceTask[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    addTaskAction,
    { ok: true }
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Onderhoud checklist</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="slug" value={tenant.slug} />
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            <div className="flex-1">
              <Label htmlFor="title">Nieuwe taak</Label>
              <Input id="title" name="title" placeholder="SEO basics: titles, meta, canonical" required />
            </div>
            <div className="flex-1">
              <Label htmlFor="notes">Notities</Label>
              <Input id="notes" name="notes" placeholder="Optioneel" />
            </div>
            <div className="mt-6 md:mt-0">
              <Button type="submit" disabled={pending}>
                Toevoegen
              </Button>
            </div>
          </div>
          {state.ok === false && (
            <div className="text-sm text-destructive">{state.message}</div>
          )}
        </form>

        <div className="flex flex-col gap-3">
          {tasks.map((task) => (
            <TaskRow key={task.id} slug={tenant.slug} task={task} />
          ))}
          {!tasks.length && (
            <div className="text-sm text-muted-foreground">
              Nog geen taken. Start met: SEO basics, GEO basics, analytics, sitemap/robots, snelheid, contactform test.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function DeployHistory({ deploys }: { deploys: DeployLog[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Deploy history</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Domein</TableHead>
              <TableHead>Notities</TableHead>
              <TableHead>Tijd</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deploys.map((d) => (
              <TableRow key={d.timestamp}>
                <TableCell>{domainStatusBadge(d.status)}</TableCell>
                <TableCell>{d.domain || '-'}</TableCell>
                <TableCell className="max-w-[360px] truncate">
                  {d.errorMessage || d.notes || '-'}
                </TableCell>
                <TableCell>{new Date(d.timestamp).toLocaleString()}</TableCell>
              </TableRow>
            ))}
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
  );
}

export function SiteDetail({
  tenant,
  deploys,
  tasks
}: {
  tenant: Tenant;
  deploys: DeployLog[];
  tasks: MaintenanceTask[];
}) {
  const [status, setStatus] = useState<Tenant['status']>(tenant.status);

  const [state, action, pending] = useActionState<ActionState, FormData>(
    updateTenantAction,
    { ok: true }
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="text-sm text-muted-foreground">{tenant.slug}</div>
            <h1 className="text-3xl font-semibold tracking-tight">{tenant.name}</h1>
          </div>
          <Button asChild variant="outline">
            <Link href="/admin/sites">Terug</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Site details</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <form
                action={action}
                className="flex flex-col gap-6"
              >
                <input type="hidden" name="slug" value={tenant.slug} />
                <input type="hidden" name="status" value={status} />
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="name">Naam</Label>
                    <Input id="name" name="name" defaultValue={tenant.name} required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="clientName">Klant</Label>
                    <Input
                      id="clientName"
                      name="clientName"
                      defaultValue={tenant.clientName}
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label>Status</Label>
                  <Select value={status} onValueChange={(v) => setStatus(v as Tenant['status'])}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="active">Actief</SelectItem>
                        <SelectItem value="paused">Pauze</SelectItem>
                        <SelectItem value="archived">Archief</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="sector">Branche</Label>
                    <Input id="sector" name="sector" defaultValue={tenant.sector} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="seoGeoRegion">Regio</Label>
                    <Input id="seoGeoRegion" name="seoGeoRegion" defaultValue={tenant.seoGeoRegion} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="seoGeoGoal">Doel</Label>
                    <Input id="seoGeoGoal" name="seoGeoGoal" defaultValue={tenant.seoGeoGoal} />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="audience">Doelgroep</Label>
                  <Input id="audience" name="audience" defaultValue={tenant.audience} />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="services">Diensten (1 per regel)</Label>
                    <Textarea id="services" name="services" defaultValue={listToLines(tenant.services)} rows={5} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="regions">Regio’s (1 per regel)</Label>
                    <Textarea id="regions" name="regions" defaultValue={listToLines(tenant.regions)} rows={5} />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="usps">USP’s (1 per regel)</Label>
                    <Textarea id="usps" name="usps" defaultValue={listToLines(tenant.usps)} rows={5} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="faqBullets">FAQ bullets (1 per regel)</Label>
                    <Textarea id="faqBullets" name="faqBullets" defaultValue={listToLines(tenant.faqBullets)} rows={5} />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="process">Proces (1 per regel)</Label>
                    <Textarea id="process" name="process" defaultValue={listToLines(tenant.process)} rows={5} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="pricing">Prijzen</Label>
                    <Textarea id="pricing" name="pricing" defaultValue={tenant.pricing} rows={5} />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="notes">Notities</Label>
                  <Textarea id="notes" name="notes" defaultValue={tenant.notes} rows={5} />
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="customDomain">Custom domain</Label>
                  <Input id="customDomain" name="customDomain" defaultValue={tenant.customDomain} placeholder="www.klant.nl" />
                </div>

                {state.ok === false && (
                  <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {state.message}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <Button type="submit" disabled={pending}>
                    Opslaan
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <MaintenanceSection tenant={tenant} tasks={tasks} />
        </div>

        <div className="flex flex-col gap-6">
          <PublishCard tenant={tenant} />
          <DeployHistory deploys={deploys} />
        </div>
      </div>
    </div>
  );
}
