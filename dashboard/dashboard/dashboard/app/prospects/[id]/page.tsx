import { supabase } from "@/lib/supabase";
import { ProspectDetail } from "@/components/prospect-detail";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProspectStatusBadge } from "@/components/shared";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const revalidate = 0;

export default async function ProspectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: prospect } = await supabase
    .from("prospects")
    .select("*")
    .eq("id", id)
    .single();

  if (!prospect) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/prospects" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-4">
          <ArrowLeft className="w-3 h-3" /> Back to Prospects
        </Link>
        <div className="flex items-center gap-3 mt-2">
          <h1 className="text-3xl font-bold tracking-tight">{prospect.company_name}</h1>
          <ProspectStatusBadge status={prospect.status} />
        </div>
        <p className="text-muted-foreground mt-1">{prospect.contact_email} · {prospect.industry}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Prospect Details</CardTitle>
          </CardHeader>
          <CardContent>
            <ProspectDetail prospect={prospect} />
          </CardContent>
        </Card>

        <Card className="flex flex-col h-[600px]">
          <CardHeader>
            <CardTitle>Newsletter Preview</CardTitle>
            {prospect.subject_line && (
              <p className="text-sm text-muted-foreground mt-1">
                Subject: <span className="text-foreground font-medium">{prospect.subject_line}</span>
              </p>
            )}
          </CardHeader>
          <CardContent className="flex-1 p-0 m-6 mt-0 border border-border rounded-lg overflow-hidden bg-white relative">
            {prospect.html_preview ? (
              <iframe
                srcDoc={prospect.html_preview}
                className="w-full h-full border-0 bg-white"
                title="Newsletter Preview"
                sandbox="allow-same-origin"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                No newsletter generated yet.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
