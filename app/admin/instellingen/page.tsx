import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { rootDomain } from '@/lib/utils';

function envBadge(value: string | undefined) {
  return value ? <Badge>OK</Badge> : <Badge variant="destructive">Missing</Badge>;
}

export default async function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <div className="text-sm text-muted-foreground">Config</div>
        <h1 className="text-3xl font-semibold tracking-tight">Instellingen</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">Root domain</div>
            <div className="font-mono text-sm">{rootDomain}</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vercel integratie</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">VERCEL_TOKEN</div>
            {envBadge(process.env.VERCEL_TOKEN)}
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">VERCEL_PROJECT_ID</div>
            {envBadge(process.env.VERCEL_PROJECT_ID)}
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">VERCEL_TEAM_ID</div>
            {envBadge(process.env.VERCEL_TEAM_ID)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upstash Redis</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">KV_REST_API_URL</div>
            {envBadge(process.env.KV_REST_API_URL)}
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">KV_REST_API_TOKEN</div>
            {envBadge(process.env.KV_REST_API_TOKEN)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

