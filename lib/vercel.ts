type VercelDomain = {
  name: string;
  apexName: string;
  projectId: string;
  verified: boolean;
  verification?: Array<{
    type: string;
    domain: string;
    value: string;
    reason?: string;
  }>;
};

function getVercelConfig() {
  const token = process.env.VERCEL_TOKEN;
  const projectIdOrName = process.env.VERCEL_PROJECT_ID;
  const teamId = process.env.VERCEL_TEAM_ID;

  if (!token) {
    throw new Error('VERCEL_TOKEN ontbreekt');
  }
  if (!projectIdOrName) {
    throw new Error('VERCEL_PROJECT_ID ontbreekt');
  }

  return { token, projectIdOrName, teamId };
}

function vercelUrl(pathname: string, teamId?: string) {
  const url = new URL(`https://api.vercel.com${pathname}`);
  if (teamId) {
    url.searchParams.set('teamId', teamId);
  }
  return url.toString();
}

async function vercelFetch<T>(pathname: string, init?: RequestInit) {
  const { token, teamId } = getVercelConfig();

  const res = await fetch(vercelUrl(pathname, teamId), {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      ...(init?.headers || {})
    },
    cache: 'no-store'
  });

  const text = await res.text();
  let json: unknown = undefined;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = undefined;
    }
  }

  if (!res.ok) {
    const message =
      (json && typeof json === 'object' && 'error' in json && (json as any).error?.message) ||
      (json && typeof json === 'object' && 'message' in json && (json as any).message) ||
      `Vercel API error (${res.status})`;
    throw new Error(String(message));
  }

  return json as T;
}

export async function vercelAddDomain(domain: string) {
  const { projectIdOrName } = getVercelConfig();
  return vercelFetch<VercelDomain>(`/v10/projects/${projectIdOrName}/domains`, {
    method: 'POST',
    body: JSON.stringify({ name: domain })
  });
}

export async function vercelGetDomain(domain: string) {
  const { projectIdOrName } = getVercelConfig();
  return vercelFetch<VercelDomain>(
    `/v10/projects/${projectIdOrName}/domains/${encodeURIComponent(domain)}`,
    { method: 'GET' }
  );
}

export async function vercelVerifyDomain(domain: string) {
  const { projectIdOrName } = getVercelConfig();
  return vercelFetch<VercelDomain>(
    `/v10/projects/${projectIdOrName}/domains/${encodeURIComponent(domain)}/verify`,
    { method: 'POST' }
  );
}

export async function vercelRemoveDomain(domain: string) {
  const { projectIdOrName } = getVercelConfig();
  return vercelFetch<{ name: string }>(
    `/v10/projects/${projectIdOrName}/domains/${encodeURIComponent(domain)}`,
    { method: 'DELETE' }
  );
}
