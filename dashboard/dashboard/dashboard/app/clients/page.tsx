import { supabase } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { ClientAvatar, RunStatusBadge } from "@/components/shared";
import { TriggerButton } from "@/components/trigger-button";
import { Badge } from "@/components/ui/badge";

export const revalidate = 0;

export default async function ClientsPage() {
  const { data: clients } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });

  // Get last run for each client
  const clientsWithRuns = await Promise.all(
    (clients || []).map(async (client: any) => {
      const { data: runs } = await supabase
        .from("runs")
        .select("*")
        .eq("client_id", client.id)
        .order("started_at", { ascending: false })
        .limit(1);
      return { ...client, last_run: runs?.[0] };
    })
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
          <p className="text-muted-foreground mt-1">Manage newsletter clients and their configurations.</p>
        </div>
        <Link
          href="/clients/new"
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + New Client
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          {clientsWithRuns.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Topics</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Run</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clientsWithRuns.map((client: any) => (
                  <TableRow key={client.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <ClientAvatar client={{ name: client.name, brand_color: client.brand_color }} className="w-8 h-8 text-xs" />
                        <Link href={`/clients/${client.id}`} className="font-medium hover:text-primary transition-colors">
                          {client.name}
                        </Link>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {client.topics?.length > 0
                        ? client.topics.slice(0, 3).join(", ") + (client.topics.length > 3 ? "..." : "")
                        : `${client.rss_feeds?.length || 0} RSS feeds`}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {client.schedule_time || "Not set"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={client.active ? "default" : "secondary"} className={client.active ? "bg-green-500/10 text-green-500 border-green-500/20" : ""}>
                        {client.active ? "Active" : "Paused"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {client.last_run ? (
                        <RunStatusBadge status={client.last_run.status} />
                      ) : (
                        <span className="text-xs text-muted-foreground">No runs</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <TriggerButton clientId={client.id} />
                        <Link href={`/clients/${client.id}`} className="text-xs text-primary hover:underline font-medium">
                          Edit →
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              No clients yet.{" "}
              <Link href="/clients/new" className="text-primary hover:underline">
                Add your first client.
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
