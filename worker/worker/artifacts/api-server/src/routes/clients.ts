import { Router } from "express";
import { supabase } from "../lib/supabase";

const router = Router();

router.get("/clients", async (req, res) => {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data ?? []);
});

router.get("/clients/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("id", req.params.id)
    .single();
  if (error || !data) return res.status(404).json({ error: "Not found" });
  res.json(data);
});

router.post("/clients/:id/run", async (req, res) => {
  const { data: client } = await supabase
    .from("clients")
    .select("id")
    .eq("id", req.params.id)
    .single();
  if (!client) return res.status(404).json({ error: "Not found" });

  try {
    const response = await fetch(`http://localhost:8000/run/${req.params.id}`, {
      method: "POST",
    });
    const body = await response.json();
    res.json(body);
  } catch (e) {
    req.log.error(e, "Failed to trigger pipeline");
    res.status(502).json({ error: "Newsletter worker unavailable" });
  }
});

export default router;
