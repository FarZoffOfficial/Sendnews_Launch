"use client";

import { useState } from "react";

export function TriggerButton({ clientId }: { clientId: string }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleTrigger() {
    setState("loading");
    try {
      const res = await fetch(`/api/trigger`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 3000);
  }

  const labels = { idle: "Run Now", loading: "Starting...", done: "Started!", error: "Failed" };
  const styles = {
    idle: "bg-gray-800 hover:bg-gray-700 text-gray-300",
    loading: "bg-gray-800 text-gray-500 cursor-not-allowed",
    done: "bg-green-900 text-green-300 cursor-default",
    error: "bg-red-900 text-red-300 cursor-default",
  };

  return (
    <button
      onClick={handleTrigger}
      disabled={state === "loading"}
      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${styles[state]}`}
    >
      {labels[state]}
    </button>
  );
}
