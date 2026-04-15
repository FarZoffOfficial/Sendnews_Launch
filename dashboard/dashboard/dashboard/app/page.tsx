import { supabase } from "@/lib/supabase";
import type { Client, Prospect, Run } from "@/lib/types";
import Link from "next/link";
import { TriggerButton } from "@/components/trigger-button";
import { ProspectList } from "@/components/prospect-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, FileText, Send, ArrowRight } from "lucide-react";
import { RunStatusBadge, ClientAvatar } from "@/components/shared";
import { formatDistanceToNow } from "date-fns";

export const revalidate = 0;

interface Stats {
  activeClients: number;
  totalClients: number;
  totalProspects: number;
  sentProspects: number;
  successfulRuns: number;
  totalRuns: number;
  recentRuns: (Run & { client?: Pick<Client, "name" | "brand_color"> })[];
}

async function getStats(): Promise<Stats> {
  const [clientsRes, prospectsRes, runsRes, recentRunsRes] = await Promise.all([
    supabase.from("clients").select("id, active"),
    supabase.from("prospects").select("id, status"),
    supabase.from("runs").select("id, status"),
    supabase
      .from("runs")
      .select("*, client:clients(name, brand_color)")
      .order("started_at", { ascending: false })
      .limit(10),
  ]);

  const clients = clientsRes.data || [];
  const prospects = prospectsRes.data || [];
  const runs = runsRes.data || [];
  const recentRuns = (recentRunsRes.data || []).map((r: any) => ({
    ...r,
    client: r.client || undefined,
  }));

  return {
    activeClients: clients.filter((c: any) => c.active).length,
    totalClients: clients.length,
    totalProspects: prospects.length,
    sentProspects: prospects.filter((p: any) => p.status === "sent").length,
    successfulRuns: runs.filter((r: any) => r.status === "success").length,
    totalRuns: runs.length,
    recentRuns,
  };
}

async function getClientsWithLastRun(): Promise<(Client & { last_run?: Run })[]> {
  const { data: clients } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  if (!clients) return [];

  const withRuns = await Promise.all(
    clients.map(async (client: any) => {
      const { data: runs } = await supabase
        .from("runs")
        .select("*")
        .eq("client_id", client.id)
        .order("started_at", { ascending: false })
        .limit(1);

      return { ...client, last_run: runs?.[0] };
    })
  );

  return withRuns;
}

export default async function HomePage() {
  const [stats, clients, prospectsResult] = await Promise.all([
    getStats(),
    getClientsWithLastRun(),
    supabase.from("prospects").select("*").order("created_at", { ascending: false }),
  ]);

  const prospects = prospectsResult.data || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Command Center</h1>
          <p className="text-muted-foreground mt-1">Platform overview and recent activity.</p>
        </div>
        <Link
          href="/clients/new"
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + New Client
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.activeClients}</div>
            <p className="text-xs text-muted-foreground mt-1">
              out of {stats.totalClients} total clients
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Prospects</CardTitle>
            <FileText className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalProspects}</div>
            <p className="text-xs text-muted-foreground mt-1">in pipeline</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Prospects Sent</CardTitle>
            <Send className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.sentProspects}</div>
            <p className="text-xs text-muted-foreground mt-1">delivered successfully</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Successful Runs</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.successfulRuns}</div>
            <p className="text-xs text-muted-foreground mt-1">
              out of {stats.totalRuns} total runs
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Runs */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Runs</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Latest pipeline executions across all clients.</p>
          </div>
          <Link href="/runs" className="text-sm text-primary hover:underline flex items-center">
            View all <ArrowRight className="ml-1 w-4 h-4" />
          </Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.recentRuns.map((run) => (
              <div key={run.id} className="flex items-center justify-between p-4 rounded-lg border border-border bg-background/50 hover:bg-accent/5 transition-colors">
                <div className="flex items-center gap-4">
                  {run.client && (
                    <ClientAvatar client={{ name: run.client.name, brand_color: run.client.brand_color }} />
                  )}
                  <div>
                    <Link href={`/runs/${run.id}`} className="font-medium hover:text-primary transition-colors text-sm">
                      {run.client?.name} &mdash; {run.subject_line || "Untitled"}
                    </Link>
                    <div className="text-xs text-muted-foreground mt-1">
                      {run.started_at ? formatDistanceToNow(new Date(run.started_at), { addSuffix: true }) : "Unknown time"}
                    </div>
                  </div>
                </div>
                <RunStatusBadge status={run.status} />
              </div>
            ))}
            {stats.recentRuns.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No recent runs found.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Clients & Prospects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Clients */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              Clients
              <span className="ml-2 text-sm text-muted-foreground font-normal">{clients.length}</span>
            </h2>
          </div>

          {clients.length === 0 ? (
            <Card className="text-center py-16">
              <CardContent>
                <p className="text-muted-foreground">
                  No clients yet.{" "}
                  <Link href="/clients/new" className="text-primary hover:underline">
                    Add your first client.
                  </Link>
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {clients.map((client) => (
                <Card key={client.id} className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ClientAvatar client={{ name: client.name, brand_color: client.brand_color }} />
                      <div className="min-w-0">
                        <div className="font-semibold truncate text-sm">{client.name}</div>
                        <div className="text-xs text-muted-foreground truncate">
                          {client.topics?.length > 0
                            ? client.topics.join(", ")
                            : (client.rss_feeds?.length || 0) + " RSS feeds"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {client.last_run && <RunStatusBadge status={client.last_run.status} />}
                      <span className={`text-xs px-2 py-1 rounded-full ${client.active ? "bg-green-500/10 text-green-500" : "bg-muted text-muted-foreground"}`}>
                        {client.active ? "Active" : "Paused"}
                      </span>
                      <TriggerButton clientId={client.id} />
                      <Link href={`/clients/${client.id}`} className="text-xs text-primary hover:underline font-medium">
                        Edit →
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Prospects */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">
              Prospects
              <span className="ml-2 text-sm text-muted-foreground font-normal">{prospects.length}</span>
            </h2>
            <a href="/intake" target="_blank" className="text-xs text-primary hover:underline">
              Intake form ↗
            </a>
          </div>

          <ProspectList prospects={prospects} />
        </div>
      </div>
    </div>
  );
}
