import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { RunStatusBadge, ClientAvatar } from "@/components/shared";
import { format, formatDistanceToNow } from "date-fns";
import { AlertCircle, Link as LinkIcon, BookOpen, AlertTriangle } from "lucide-react";
import Link from "next/link";

export const revalidate = 0;

export default async function RunDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const { data: run } = await supabase
    .from("runs")
    .select("*, client:clients(id, name, brand_color, industry)")
    .eq("id", id)
    .single();

  if (!run) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        Run not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Run Details</h1>
            <RunStatusBadge status={run.status} />
          </div>
          <div className="text-sm text-muted-foreground flex items-center gap-2">
            Executed {run.started_at ? formatDistanceToNow(new Date(run.started_at), { addSuffix: true }) : "Unknown time"}
            {run.completed_at && (
              <span>· Completed at {format(new Date(run.completed_at), "h:mm:ss a")}</span>
            )}
          </div>
        </div>
      </div>

      {run.error_message && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Execution Failed</AlertTitle>
          <AlertDescription className="mt-2 font-mono text-xs">
            {run.error_message}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {run.client && (
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-3">Target Client</div>
                  <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50 border border-border">
                    <ClientAvatar client={{ name: run.client.name, brand_color: run.client.brand_color }} />
                    <div>
                      <Link href={`/clients/${run.client.id}`} className="font-medium hover:text-primary transition-colors">
                        {run.client.name}
                      </Link>
                      <div className="text-xs text-muted-foreground">{run.client.industry || "No industry"}</div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <div className="text-sm font-medium text-muted-foreground mb-3">Sources Utilized</div>
                <div className="space-y-3">
                  {run.articles_used && run.articles_used.length > 0 ? (
                    run.articles_used.map((article: any, i: number) => (
                      <div key={i} className="text-sm p-3 rounded-md bg-muted/30 border border-border/50 flex flex-col gap-2">
                        <div className="font-medium line-clamp-2">{article.title}</div>
                        <div className="flex items-center justify-between text-xs">
                          {article.url && (
                            <a href={article.url} target="_blank" rel="noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">
                              <LinkIcon className="w-3 h-3" /> Source
                            </a>
                          )}
                          {article.score !== undefined && (
                            <span className="text-muted-foreground bg-background px-1.5 py-0.5 rounded border border-border">
                              Score: {article.score}
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-muted-foreground flex items-center gap-2 italic">
                      <BookOpen className="w-4 h-4 opacity-50" />
                      No articles recorded
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-2 flex flex-col h-[800px]">
          <CardHeader className="flex-none">
            <CardTitle>Newsletter Payload</CardTitle>
            {run.subject_line ? (
              <CardDescription className="text-foreground font-medium mt-2 p-3 bg-muted rounded-md border border-border">
                Subject: {run.subject_line}
              </CardDescription>
            ) : (
              <CardDescription>No subject line generated.</CardDescription>
            )}
          </CardHeader>
          <CardContent className="flex-1 p-0 m-6 mt-0 border border-border rounded-lg overflow-hidden bg-white relative">
            {run.html_preview ? (
              <iframe
                srcDoc={run.html_preview}
                className="w-full h-full border-0 bg-white"
                title="Newsletter Payload"
                sandbox="allow-same-origin"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground bg-muted/20 p-8 text-center">
                <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
                <p>No HTML payload available for this run.</p>
                {run.status === "failed" && (
                  <p className="text-sm mt-2">The run failed before generation could complete.</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
