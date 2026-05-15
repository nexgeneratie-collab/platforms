'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Globe,
  Rocket,
  Link2,
  Wrench,
  Settings,
  Plus,
  UploadCloud,
  Search
} from 'lucide-react';

const navItems = [
  { href: '/admin', label: 'Overzicht', icon: LayoutDashboard },
  { href: '/admin/sites', label: 'Sites', icon: Globe },
  { href: '/admin/deploys', label: 'Deploys', icon: Rocket },
  { href: '/admin/domeinen', label: 'Domeinen', icon: Link2 },
  { href: '/admin/onderhoud', label: 'Onderhoud', icon: Wrench },
  { href: '/admin/instellingen', label: 'Instellingen', icon: Settings }
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-[1400px]">
        <aside className="hidden w-64 shrink-0 border-r bg-sidebar md:flex md:flex-col">
          <div className="flex h-16 items-center px-5">
            <div className="flex items-baseline gap-2">
              <div className="text-lg font-semibold tracking-tight text-sidebar-foreground">
                NexGeneratie
              </div>
              <div className="text-xs font-medium text-muted-foreground">
                Platform
              </div>
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-1 px-3 py-4">
            {navItems.map((item) => {
              const active =
                item.href === '/admin'
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                    active &&
                      'bg-sidebar-accent text-sidebar-accent-foreground'
                  )}
                >
                  <Icon data-icon="inline-start" />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="border-t p-3">
            <div className="flex items-center gap-3 rounded-md bg-sidebar-accent/40 px-3 py-2">
              <div className="flex size-9 items-center justify-center rounded-md bg-sidebar-accent text-sidebar-accent-foreground">
                <UploadCloud />
              </div>
              <div className="flex flex-col">
                <div className="text-sm font-medium text-sidebar-foreground">
                  ZIP Deploys
                </div>
                <div className="text-xs text-muted-foreground">na MVP</div>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center gap-3 border-b bg-background px-4 md:px-6">
            <div className="flex flex-1 items-center gap-3">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Zoek sites, domeinen, notities…"
                  className="pl-9"
                />
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/admin/sites">
                    <Plus data-icon="inline-start" />
                    Nieuwe site
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/admin/domeinen">Publish</Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Profiel">
                      <Avatar className="size-9">
                        <AvatarFallback>NG</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem disabled>Profiel</DropdownMenuItem>
                    <DropdownMenuItem disabled>Uitloggen</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 md:px-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

