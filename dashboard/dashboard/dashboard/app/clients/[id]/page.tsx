import { supabase } from "@/lib/supabase";
import { ClientForm } from "@/components/client-form";
import { RunHistory } from "@/components/run-history";
import { InstantlyPanel } from "@/components/instantly-panel";
import { notFound } from "next/navigation";

export const revalidate = 0;

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: client } = await supabase
    .from("clients")
    .select("*")
    .eq("id", id)
    .single();

  if (!client) notFound();

  const { data: runs } = await supabase
    .from("runs")
    .select("*")
    .eq("client_id", id)
    .order("started_at", { ascending: false })
    .limit(20);

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <a href="/" className="text-sm text-gray-500 hover:text-gray-300">← Back</a>
        <h1 className="text-2xl font-bold mt-2">{client.name}</h1>
      </div>

      <ClientForm client={client} />

      {client.instantly_campaign_id && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">Instantly Campaign</h2>
          <InstantlyPanel campaignId={client.instantly_campaign_id} />
        </div>
      )}

      <div className="mt-10">
        <h2 className="text-lg font-semibold mb-4">Run History</h2>
        <RunHistory runs={runs || []} />
      </div>
    </div>
  );
}
