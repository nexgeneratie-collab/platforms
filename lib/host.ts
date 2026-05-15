export function normalizeHost(host: string | null | undefined) {
  const value = (host || '').trim().toLowerCase();
  if (!value) {
    return '';
  }

  const withoutPort = value.split(':')[0] || '';
  return withoutPort.endsWith('.') ? withoutPort.slice(0, -1) : withoutPort;
}
