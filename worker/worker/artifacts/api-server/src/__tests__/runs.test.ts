import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import type { AddressInfo } from "net";
import type { Server } from "http";

// Set env vars before any app imports
process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_KEY = "test-key";
process.env.LOG_LEVEL = "silent";

// ── Supabase mock ──────────────────────────────────────────────────
// For the runs routes we need from() to return fresh chain mocks on
// each call because GET /stats fires 4 parallel queries.  We track
// calls via fromCalls and let tests configure each one.
const makeChain = () => ({
  select: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  single: vi.fn(),
  then: vi.fn(),
});

type ChainMock = ReturnType<typeof makeChain>;

let fromCalls: ChainMock[] = [];
const mockSupabase = {
  from: vi.fn((_table: string) => {
    const chain = makeChain();
    fromCalls.push(chain);
    return chain;
  }),
};

vi.mock("../lib/supabase", () => ({ supabase: mockSupabase }));

import app from "../app.js";

let server: Server;
let baseUrl: string;

beforeAll(() => {
  return new Promise<void>((resolve) => {
    server = app.listen(0, () => {
      const port = (server.address() as AddressInfo).port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

afterAll(() => {
  return new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(() => {
  vi.clearAllMocks();
  fromCalls = [];
});

// ── Helpers ─────────────────────────────────────────────────────────
/** Make a chain resolve when awaited (via .then thenable protocol) */
function resolveChain(chain: ChainMock, data: unknown, error: unknown = null) {
  const result = { data, error };
  chain.single.mockResolvedValue(result);
  chain.then.mockImplementation((cb: (v: typeof result) => void) => Promise.resolve(cb(result)));
}

// ── GET /api/runs ───────────────────────────────────────────────────
describe("GET /api/runs", () => {
  it("returns runs with default limit", async () => {
    const runs = [{ id: "r1", status: "success" }];

    // Override from to return a single configurable chain
    const chain = makeChain();
    resolveChain(chain, runs);
    mockSupabase.from.mockReturnValue(chain);

    const res = await fetch(`${baseUrl}/api/runs`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual(runs);
    expect(mockSupabase.from).toHaveBeenCalledWith("runs");
    expect(chain.select).toHaveBeenCalledWith(
      "*, client:clients(id, name, brand_color, logo_text)",
    );
    expect(chain.order).toHaveBeenCalledWith("created_at", { ascending: false });
    expect(chain.limit).toHaveBeenCalledWith(50);
  });

  it("respects ?limit query param", async () => {
    const chain = makeChain();
    resolveChain(chain, []);
    mockSupabase.from.mockReturnValue(chain);

    await fetch(`${baseUrl}/api/runs?limit=10`);

    expect(chain.limit).toHaveBeenCalledWith(10);
  });

  it("filters by ?clientId", async () => {
    const chain = makeChain();
    resolveChain(chain, []);
    mockSupabase.from.mockReturnValue(chain);

    await fetch(`${baseUrl}/api/runs?clientId=c1`);

    expect(chain.eq).toHaveBeenCalledWith("client_id", "c1");
  });

  it("returns empty array when data is null", async () => {
    const chain = makeChain();
    resolveChain(chain, null);
    mockSupabase.from.mockReturnValue(chain);

    const res = await fetch(`${baseUrl}/api/runs`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual([]);
  });

  it("returns 500 on supabase error", async () => {
    const chain = makeChain();
    resolveChain(chain, null, { message: "timeout" });
    mockSupabase.from.mockReturnValue(chain);

    const res = await fetch(`${baseUrl}/api/runs`);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toEqual({ error: "timeout" });
  });
});

// ── GET /api/runs/:id ───────────────────────────────────────────────
describe("GET /api/runs/:id", () => {
  it("returns a single run with client join", async () => {
    const run = { id: "r1", status: "success", client: { id: "c1", name: "Acme" } };
    const chain = makeChain();
    chain.single.mockResolvedValue({ data: run, error: null });
    mockSupabase.from.mockReturnValue(chain);

    const res = await fetch(`${baseUrl}/api/runs/r1`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual(run);
    expect(chain.eq).toHaveBeenCalledWith("id", "r1");
  });

  it("returns 404 when not found", async () => {
    const chain = makeChain();
    chain.single.mockResolvedValue({ data: null, error: { message: "Not found" } });
    mockSupabase.from.mockReturnValue(chain);

    const res = await fetch(`${baseUrl}/api/runs/missing`);
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body).toEqual({ error: "Not found" });
  });
});

// ── GET /api/stats ──────────────────────────────────────────────────
describe("GET /api/stats", () => {
  it("returns aggregated stats from all tables", async () => {
    // The route calls Promise.all with 4 supabase queries in order:
    // 1) clients  2) prospects  3) runs  4) recentRuns
    const clientsChain = makeChain();
    const prospectsChain = makeChain();
    const runsChain = makeChain();
    const recentRunsChain = makeChain();

    let callIndex = 0;
    mockSupabase.from.mockImplementation((_table: string) => {
      const chains = [clientsChain, prospectsChain, runsChain, recentRunsChain];
      return chains[callIndex++] ?? makeChain();
    });

    // clients
    resolveChain(clientsChain, [
      { id: "c1", active: true },
      { id: "c2", active: false },
      { id: "c3", active: true },
    ]);
    // prospects
    resolveChain(prospectsChain, [
      { id: "p1", status: "sent" },
      { id: "p2", status: "draft" },
      { id: "p3", status: "sent" },
    ]);
    // runs
    resolveChain(runsChain, [
      { id: "r1", status: "success" },
      { id: "r2", status: "failed" },
      { id: "r3", status: "success" },
    ]);
    // recentRuns
    resolveChain(recentRunsChain, [
      { id: "r1", client: { id: "c1", name: "Acme" } },
    ]);

    const res = await fetch(`${baseUrl}/api/stats`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({
      totalClients: 3,
      activeClients: 2,
      totalProspects: 3,
      sentProspects: 2,
      totalRuns: 3,
      successfulRuns: 2,
      recentRuns: [{ id: "r1", client: { id: "c1", name: "Acme" } }],
    });
  });

  it("handles empty tables gracefully", async () => {
    let callIndex = 0;
    const chains = [makeChain(), makeChain(), makeChain(), makeChain()];
    mockSupabase.from.mockImplementation(() => chains[callIndex++] ?? makeChain());

    chains.forEach((chain) => resolveChain(chain, null));

    const res = await fetch(`${baseUrl}/api/stats`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({
      totalClients: 0,
      activeClients: 0,
      totalProspects: 0,
      sentProspects: 0,
      totalRuns: 0,
      successfulRuns: 0,
      recentRuns: [],
    });
  });
});
