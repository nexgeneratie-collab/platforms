import { type NextRequest, NextResponse } from 'next/server';
import { rootDomain } from '@/lib/utils';
import { normalizeHost } from '@/lib/host';
import { getTenantSlugForDomain } from '@/lib/domain-mapping';

async function extractTenantSlug(request: NextRequest): Promise<string | null> {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = normalizeHost(forwardedHost || request.headers.get('host'));
  if (!host) {
    return null;
  }

  if (host.includes('---') && host.endsWith('.vercel.app')) {
    const parts = host.split('---');
    return parts.length > 0 ? parts[0] : null;
  }

  if (host.endsWith('.localhost')) {
    const parts = host.split('.');
    if (parts[0] === 'www') {
      return parts[1] || null;
    }
    return parts[0] || null;
  }

  const rootHost = normalizeHost(rootDomain);
  if (host === rootHost || host === `www.${rootHost}`) {
    return null;
  }

  if (host.endsWith(`.${rootHost}`)) {
    const slug = host.replace(`.${rootHost}`, '');
    return slug && slug !== 'www' ? slug : null;
  }

  return await getTenantSlugForDomain(host);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const tenantSlug = await extractTenantSlug(request);

  if (tenantSlug) {
    // Block access to admin page from subdomains
    if (pathname.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    if (pathname.startsWith('/s/')) {
      return NextResponse.next();
    }

    return NextResponse.rewrite(new URL(`/s/${tenantSlug}${pathname}`, request.url));
  }

  // On the root domain, allow normal access
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except for:
     * 1. /api routes
     * 2. /_next (Next.js internals)
     * 3. all root files inside /public (e.g. /favicon.ico)
     */
    '/((?!api|_next|[\\w-]+\\.\\w+).*)'
  ]
};
