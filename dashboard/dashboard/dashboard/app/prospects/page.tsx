import { supabase } from "@/lib/supabase";
import { ProspectList } from "@/components/prospect-list";

export const revalidate = 0;

export default async function ProspectsPage() {
  const { data: prospects } = await supabase
    .from("prospects")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prospects</h1>
          <p className="text-muted-foreground mt-1">Intake form submissions and lead pipeline.</p>
        </div>
        <a
          href="/intake"
          target="_blank"
          className="text-sm text-primary hover:underline"
        >
          View intake form ↗
        </a>
      </div>

      <ProspectList prospects={prospects || []} />
    </div>
  );
}
