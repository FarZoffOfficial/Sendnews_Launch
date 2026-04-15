import { Router } from "express";
import { supabase } from "../lib/supabase";

const router = Router();

router.get("/runs", async (req, res) => {
  const limit = Number(req.query.limit) || 50;
  const clientId = req.query.clientId as string | undefined;

  let query = supabase
    .from("runs")
    .select("*, client:clients(id, name, brand_color, logo_text)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (clientId) {
    query = query.eq("client_id", clientId);
  }

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json(data ?? []);
});

router.get("/runs/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("runs")
    .select("*, client:clients(id, name, brand_color, logo_text)")
    .eq("id", req.params.id)
    .single();
  if (error || !data) return res.status(404).json({ error: "Not found" });
  res.json(data);
});

router.get("/stats", async (req, res) => {
  const [clients, prospects, runs, recentRuns] = await Promise.all([
    supabase.from("clients").select("id, active"),
    supabase.from("prospects").select("id, status"),
    supabase.from("runs").select("id, status"),
    supabase
      .from("runs")
      .select("*, client:clients(id, name, brand_color, logo_text)")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const clientRows = clients.data ?? [];
  const prospectRows = prospects.data ?? [];
  const runRows = runs.data ?? [];

  res.json({
    totalClients: clientRows.length,
    activeClients: clientRows.filter((c) => c.active).length,
    totalProspects: prospectRows.length,
    sentProspects: prospectRows.filter((p) => p.status === "sent").length,
    totalRuns: runRows.length,
    successfulRuns: runRows.filter((r) => r.status === "success").length,
    recentRuns: recentRuns.data ?? [],
  });
});

export default router;
