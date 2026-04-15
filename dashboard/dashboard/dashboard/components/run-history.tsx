"use client";

import { useState } from "react";
import type { Run } from "@/lib/types";

const STATUS_STYLES: Record<string, string> = {
  success: "bg-green-900 text-green-300",
  failed: "bg-red-900 text-red-300",
  running: "bg-yellow-900 text-yellow-300",
  pending: "bg-gray-800 text-gray-400",
};

export function RunHistory({ runs }: { runs: Run[] }) {
  const [preview, setPreview] = useState<string | null>(null);

  if (runs.length === 0) {
    return <p className="text-gray-600 text-sm">No runs yet.</p>;
  }

  return (
    <>
      <div className="space-y-2">
        {runs.map((run) => (
          <div key={run.id} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[run.status]}`}>
                    {run.status}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(run.started_at).toLocaleString()}
                  </span>
                </div>
                {run.subject_line && (
                  <p className="text-sm text-gray-300 font-medium truncate">{run.subject_line}</p>
                )}
                {run.error_message && (
                  <p className="text-xs text-red-400 mt-1 truncate">{run.error_message}</p>
                )}
                {run.articles_used && (
                  <p className="text-xs text-gray-600 mt-1">
                    {run.articles_used.length} articles
                  </p>
                )}
              </div>
              {run.html_preview && (
                <button
                  onClick={() => setPreview(run.html_preview)}
                  className="text-xs text-blue-400 hover:text-blue-300 shrink-0"
                >
                  Preview
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* HTML Preview Modal */}
      {preview && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">Email Preview</span>
              <button onClick={() => setPreview(null)} className="text-gray-500 hover:text-gray-700 text-xl leading-none">&times;</button>
            </div>
            <iframe
              srcDoc={preview}
              className="w-full h-[80vh] border-0"
              title="Email preview"
            />
          </div>
        </div>
      )}
    </>
  );
}
