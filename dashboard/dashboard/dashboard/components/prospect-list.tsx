"use client";

import { useState } from "react";

interface Prospect {
  id: string;
  company_name: string;
  industry: string;
  contact_email: string;
  website_url: string;
  brand_color: string;
  description: string;
  status: "pending" | "generating" | "ready" | "sent";
  html_preview: string | null;
  subject_line: string | null;
  created_at: string;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-gray-800 text-gray-400",
  generating: "bg-yellow-900 text-yellow-300",
  ready: "bg-blue-900 text-blue-300",
  sent: "bg-green-900 text-green-300",
};

export function ProspectList({ prospects }: { prospects: Prospect[] }) {
  const [preview, setPreview] = useState<Prospect | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);
  const [marking, setMarking] = useState<string | null>(null);

  async function handleGenerate(prospect: Prospect) {
    setGenerating(prospect.id);
    await fetch("/api/prospect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prospectId: prospect.id }),
    });
    setGenerating(null);
    window.location.reload();
  }

  async function handleMarkSent(prospect: Prospect) {
    setMarking(prospect.id);
    await fetch("/api/prospect/mark-sent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prospectId: prospect.id }),
    });
    setMarking(null);
    window.location.reload();
  }

  if (prospects.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500">
        No prospects yet. Share your{" "}
        <a href="/intake" target="_blank" className="text-blue-400 hover:underline">
          intake form
        </a>{" "}
        to get started.
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {prospects.map((p) => (
          <div key={p.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <a href={`/prospects/${p.id}`} className="flex items-center gap-3 min-w-0 flex-1 hover:opacity-80 transition-opacity">
                <div
                  className="w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: p.brand_color }}
                >
                  {p.company_name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold truncate">{p.company_name}</div>
                  <div className="text-sm text-gray-400">{p.contact_email} · {p.industry}</div>
                  {p.subject_line && (
                    <div className="text-xs text-gray-500 mt-0.5 truncate">"{p.subject_line}"</div>
                  )}
                </div>
              </a>

              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[p.status]}`}>
                  {p.status}
                </span>

                {p.status === "pending" && (
                  <button
                    onClick={() => handleGenerate(p)}
                    disabled={generating === p.id}
                    className="text-xs bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
                  >
                    {generating === p.id ? "Generating..." : "Generate Sample"}
                  </button>
                )}

                {p.status === "ready" && (
                  <>
                    <button
                      onClick={() => setPreview(p)}
                      className="text-xs text-blue-400 hover:text-blue-300 font-medium"
                    >
                      Preview
                    </button>
                    <button
                      onClick={() => handleMarkSent(p)}
                      disabled={marking === p.id}
                      className="text-xs bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
                    >
                      {marking === p.id ? "..." : "Mark Sent"}
                    </button>
                  </>
                )}

                {p.status === "sent" && p.html_preview && (
                  <button
                    onClick={() => setPreview(p)}
                    className="text-xs text-gray-500 hover:text-gray-300"
                  >
                    Preview
                  </button>
                )}

                {p.status === "generating" && (
                  <span className="text-xs text-yellow-400 animate-pulse">Working...</span>
                )}
                <a href={`/prospects/${p.id}`} className="text-xs text-gray-500 hover:text-gray-300 shrink-0">Edit →</a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Modal */}
      {preview && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b flex justify-between items-center bg-gray-50">
              <div>
                <span className="text-sm font-medium text-gray-700">{preview.company_name}</span>
                {preview.subject_line && (
                  <span className="text-xs text-gray-500 ml-2">· {preview.subject_line}</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigator.clipboard.writeText(preview.html_preview || "")}
                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                >
                  Copy HTML
                </button>
                <button onClick={() => setPreview(null)} className="text-gray-500 hover:text-gray-700 text-xl leading-none">&times;</button>
              </div>
            </div>
            <iframe
              srcDoc={preview.html_preview || ""}
              className="w-full h-[80vh] border-0"
              title="Email preview"
            />
          </div>
        </div>
      )}
    </>
  );
}
