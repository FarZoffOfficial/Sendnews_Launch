import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import type { AddressInfo } from "net";
import type { Server } from "http";

// Set env vars before any app imports
process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_KEY = "test-key";
process.env.LOG_LEVEL = "silent";

// ── Supabase mock ──────────────────────────────────────────────────
const chainMock = {
  select: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  order: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  single: vi.fn(),
  then: vi.fn(),
};
const mockSupabase = { from: vi.fn().mockReturnValue(chainMock) };

vi.mock("../lib/supabase", () => ({ supabase: mockSupabase }));

// ── Global fetch mock (for POST /clients/:id/run) ──────────────────
const originalFetch = globalThis.fetch;
const fetchMock = vi.fn();
globalThis.fetch = fetchMock as unknown as typeof fetch;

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
  globalThis.fetch = originalFetch;
  return new Promise<void>((resolve) => server.close(() => resolve()));
});

beforeEach(() => {
  vi.clearAllMocks();
  // Re-wire from() to return chainMock after clearAllMocks
  mockSupabase.from.mockReturnValue(chainMock);
  chainMock.select.mockReturnThis();
  chainMock.eq.mockReturnThis();
  chainMock.order.mockReturnThis();
  chainMock.limit.mockReturnThis();
});

// ── Helpers ─────────────────────────────────────────────────────────
function resolveChain(data: unknown, error: unknown = null) {
  const result = { data, error };
  chainMock.single.mockResolvedValue(result);
  chainMock.then.mockImplementation((cb: (v: typeof result) => void) => Promise.resolve(cb(result)));
}

// ── Tests ───────────────────────────────────────────────────────────
describe("GET /api/clients", () => {
  it("returns a list of clients", async () => {
    const clients = [
      { id: "1", name: "Acme", created_at: "2024-01-01" },
      { id: "2", name: "Globex", created_at: "2024-02-01" },
    ];
    resolveChain(clients);

    const res = await fetch(`${baseUrl}/api/clients`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual(clients);
    expect(mockSupabase.from).toHaveBeenCalledWith("clients");
    expect(chainMock.select).toHaveBeenCalledWith("*");
    expect(chainMock.order).toHaveBeenCalledWith("created_at", { ascending: false });
  });

  it("returns empty array when data is null", async () => {
    resolveChain(null);

    const res = await fetch(`${baseUrl}/api/clients`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual([]);
  });

  it("returns 500 on supabase error", async () => {
    resolveChain(null, { message: "db down" });

    const res = await fetch(`${baseUrl}/api/clients`);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toEqual({ error: "db down" });
  });
});

describe("GET /api/clients/:id", () => {
  it("returns a single client", async () => {
    const client = { id: "1", name: "Acme" };
    chainMock.single.mockResolvedValue({ data: client, error: null });

    const res = await fetch(`${baseUrl}/api/clients/1`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual(client);
    expect(chainMock.eq).toHaveBeenCalledWith("id", "1");
  });

  it("returns 404 when not found", async () => {
    chainMock.single.mockResolvedValue({ data: null, error: { message: "Not found" } });

    const res = await fetch(`${baseUrl}/api/clients/999`);
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body).toEqual({ error: "Not found" });
  });
});

describe("POST /api/clients/:id/run", () => {
  it("triggers pipeline and returns worker response", async () => {
    // First call: client lookup
    chainMock.single.mockResolvedValue({ data: { id: "1" }, error: null });
    // Mock the external fetch to the worker
    fetchMock.mockResolvedValue({
      json: () => Promise.resolve({ status: "ok", runId: "run-42" }),
    });

    const res = await fetch(`${baseUrl}/api/clients/1/run`, { method: "POST" });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ status: "ok", runId: "run-42" });
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8000/run/1", { method: "POST" });
  });

  it("returns 404 when client does not exist", async () => {
    chainMock.single.mockResolvedValue({ data: null, error: null });

    const res = await fetch(`${baseUrl}/api/clients/999/run`, { method: "POST" });
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body).toEqual({ error: "Not found" });
  });

  it("returns 502 when worker is unavailable", async () => {
    chainMock.single.mockResolvedValue({ data: { id: "1" }, error: null });
    fetchMock.mockRejectedValue(new Error("ECONNREFUSED"));

    const res = await fetch(`${baseUrl}/api/clients/1/run`, { method: "POST" });
    const body = await res.json();

    expect(res.status).toBe(502);
    expect(body).toEqual({ error: "Newsletter worker unavailable" });
  });
});
