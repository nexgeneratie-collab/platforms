import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-16">
      <div className="flex max-w-lg flex-col gap-4">
        <div className="text-sm text-muted-foreground">404</div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Pagina niet gevonden
        </h1>
        <div className="text-sm text-muted-foreground">
          Ga terug naar het dashboard of controleer het adres.
        </div>
        <div>
          <Button asChild>
            <Link href="/admin">Naar dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
