import { Router } from "express";
import { supabase } from "../lib/supabase";

const router = Router();

router.get("/prospects", async (req, res) => {
  const { data, error } = await supabase
    .from("prospects")
    .select("id, company_name, contact_name, contact_email, industry, status, subject_line, brand_color, logo_url, website_url, created_at")
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data ?? []);
});

router.get("/prospects/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("prospects")
    .select("*")
    .eq("id", req.params.id)
    .single();
  if (error || !data) return res.status(404).json({ error: "Not found" });
  res.json(data);
});

router.post("/prospects/:id/generate", async (req, res) => {
  const { data: prospect } = await supabase
    .from("prospects")
    .select("id")
    .eq("id", req.params.id)
    .single();
  if (!prospect) return res.status(404).json({ error: "Not found" });

  try {
    const response = await fetch(`http://localhost:8000/prospect/${req.params.id}`, {
      method: "POST",
    });
    const body = await response.json();
    res.json(body);
  } catch (e) {
    req.log.error(e, "Failed to trigger prospect generation");
    res.status(502).json({ error: "Newsletter worker unavailable" });
  }
});

export default router;
