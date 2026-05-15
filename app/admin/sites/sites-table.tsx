'use client';

import Link from 'next/link';
import { useActionState, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { createTenantAction, deleteTenantAction, type ActionState } from '../actions';
import type { Tenant } from '@/lib/schemas';
import { Trash2 } from 'lucide-react';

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

function CreateSiteDialog() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createTenantAction,
    { ok: true }
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          Nieuwe site
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nieuwe site</DialogTitle>
          <DialogDescription>
            Slug wordt gebruikt voor subdomain routing en Redis keys.
          </DialogDescription>
        </DialogHeader>

        <form action={action} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" placeholder="klant-naam" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Site naam</Label>
            <Input id="name" name="name" placeholder="Klantnaam – Landing" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="clientName">Klant</Label>
            <Input id="clientName" name="clientName" placeholder="Bedrijfsnaam" required />
          </div>

          {state.ok === false && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {state.message}
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuleren
            </Button>
            <Button type="submit" disabled={pending}>
              Aanmaken
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function SitesTable({ tenants }: { tenants: Tenant[] }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return tenants;
    }
    return tenants.filter((t) => {
      const haystack = [
        t.slug,
        t.name,
        t.clientName,
        t.customDomain,
        t.notes
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, tenants]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="text-sm text-muted-foreground">Beheer</div>
        <h1 className="text-3xl font-semibold tracking-tight">Sites</h1>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex-1">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Zoek op slug, klant, domein…"
          />
        </div>
        <CreateSiteDialog />
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Alle sites</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Slug</TableHead>
                <TableHead>Site</TableHead>
                <TableHead>Klant</TableHead>
                <TableHead>Domein</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.slug}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/admin/sites/${t.slug}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {t.slug}
                    </Link>
                  </TableCell>
                  <TableCell>{t.name}</TableCell>
                  <TableCell>{t.clientName}</TableCell>
                  <TableCell className="max-w-[240px] truncate">
                    {t.customDomain || '-'}
                  </TableCell>
                  <TableCell>{domainStatusBadge(t.domainStatus)}</TableCell>
                  <TableCell className="text-right">
                    <form action={deleteTenantAction}>
                      <input type="hidden" name="slug" value={t.slug} />
                      <Button variant="ghost" size="icon" type="submit">
                        <Trash2 data-icon="inline-start" />
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
              {!filtered.length && (
                <TableRow>
                  <TableCell colSpan={6} className="text-muted-foreground">
                    Geen resultaten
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

