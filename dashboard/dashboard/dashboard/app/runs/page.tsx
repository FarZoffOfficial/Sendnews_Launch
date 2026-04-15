import { supabase } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { RunStatusBadge, ClientAvatar } from "@/components/shared";
import { format } from "date-fns";
import { FileText } from "lucide-react";

export const revalidate = 0;

export default async function RunsPage() {
  const { data: runs } = await supabase
    .from("runs")
    .select("*, client:clients(id, name, brand_color)")
    .order("started_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Run History</h1>
        <p className="text-muted-foreground mt-1">Global pipeline execution log.</p>
      </div>

      <Card>
        <CardContent className="p-0">
          {runs && runs.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Subject / Status</TableHead>
                  <TableHead>Articles</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.map((run: any) => (
                  <TableRow key={run.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell>
                      {run.client ? (
                        <div className="flex items-center gap-3">
                          <ClientAvatar client={{ name: run.client.name, brand_color: run.client.brand_color }} className="w-8 h-8 text-xs" />
                          <Link href={`/clients/${run.client.id}`} className="font-medium hover:text-primary transition-colors">
                            {run.client.name}
                          </Link>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Unknown Client</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1.5">
                        <div className="font-medium text-sm">
                          {run.subject_line || (run.status === "failed" ? "Failed Execution" : "Untitled")}
                        </div>
                        <RunStatusBadge status={run.status} />
                      </div>
                    </TableCell>
                    <TableCell>
                      {run.articles_used?.length || 0}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {run.started_at ? (
                        <div className="space-y-1">
                          <div>{format(new Date(run.started_at), "MMM d, yyyy")}</div>
                          <div className="text-xs">{format(new Date(run.started_at), "h:mm a")}</div>
                        </div>
                      ) : "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/runs/${run.id}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors px-3 py-1.5 rounded-md hover:bg-muted">
                        <FileText className="w-4 h-4" />
                        Details
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              No runs executed yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
