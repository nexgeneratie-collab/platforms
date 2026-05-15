type VercelDeployment = {
  id: string;
  url: string;
  name: string;
  state?: string;
  createdAt?: number;
};

type VercelDeploymentFile = {
  file: string;
  data: string;
  encoding?: 'base64';
};

type CreateDeploymentRequest = {
  name: string;
  project: string;
  target?: 'production' | 'preview';
  files: VercelDeploymentFile[];
  projectSettings?: {
    framework?: null | string;
    buildCommand?: null | string;
    installCommand?: null | string;
    outputDirectory?: null | string;
  };
};

function getVercelConfig() {
  const token = process.env.VERCEL_TOKEN;
  const teamId = process.env.VERCEL_TEAM_ID;
  if (!token) {
    throw new Error('VERCEL_TOKEN ontbreekt');
  }
  return { token, teamId };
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

export async function vercelCreateDeployment(requestBody: CreateDeploymentRequest) {
  return vercelFetch<VercelDeployment>('/v13/deployments', {
    method: 'POST',
    body: JSON.stringify(requestBody)
  });
}

export async function vercelGetDeployment(idOrUrl: string) {
  return vercelFetch<VercelDeployment>(`/v13/deployments/${encodeURIComponent(idOrUrl)}`, {
    method: 'GET'
  });
}

