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

// ── Global fetch mock (for POST /prospects/:id/generate) ───────────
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

const PROSPECT_SELECT_COLS =
  "id, company_name, contact_name, contact_email, industry, status, subject_line, brand_color, logo_url, website_url, created_at";

// ── Tests ───────────────────────────────────────────────────────────
describe("GET /api/prospects", () => {
  it("returns a list of prospects", async () => {
    const prospects = [
      { id: "p1", company_name: "Acme Corp", status: "draft" },
      { id: "p2", company_name: "Globex Inc", status: "sent" },
    ];
    resolveChain(prospects);

    const res = await fetch(`${baseUrl}/api/prospects`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual(prospects);
    expect(mockSupabase.from).toHaveBeenCalledWith("prospects");
    expect(chainMock.select).toHaveBeenCalledWith(PROSPECT_SELECT_COLS);
    expect(chainMock.order).toHaveBeenCalledWith("created_at", { ascending: false });
  });

  it("returns empty array when data is null", async () => {
    resolveChain(null);

    const res = await fetch(`${baseUrl}/api/prospects`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual([]);
  });

  it("returns 500 on supabase error", async () => {
    resolveChain(null, { message: "connection timeout" });

    const res = await fetch(`${baseUrl}/api/prospects`);
    const body = await res.json();

    expect(res.status).toBe(500);
    expect(body).toEqual({ error: "connection timeout" });
  });
});

describe("GET /api/prospects/:id", () => {
  it("returns a single prospect", async () => {
    const prospect = { id: "p1", company_name: "Acme Corp", status: "draft" };
    chainMock.single.mockResolvedValue({ data: prospect, error: null });

    const res = await fetch(`${baseUrl}/api/prospects/p1`);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual(prospect);
    expect(chainMock.eq).toHaveBeenCalledWith("id", "p1");
  });

  it("returns 404 when not found", async () => {
    chainMock.single.mockResolvedValue({ data: null, error: { message: "Not found" } });

    const res = await fetch(`${baseUrl}/api/prospects/missing`);
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body).toEqual({ error: "Not found" });
  });
});

describe("POST /api/prospects/:id/generate", () => {
  it("triggers prospect generation and returns worker response", async () => {
    chainMock.single.mockResolvedValue({ data: { id: "p1" }, error: null });
    fetchMock.mockResolvedValue({
      json: () => Promise.resolve({ status: "queued" }),
    });

    const res = await fetch(`${baseUrl}/api/prospects/p1/generate`, { method: "POST" });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ status: "queued" });
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:8000/prospect/p1", { method: "POST" });
  });

  it("returns 404 when prospect does not exist", async () => {
    chainMock.single.mockResolvedValue({ data: null, error: null });

    const res = await fetch(`${baseUrl}/api/prospects/missing/generate`, { method: "POST" });
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body).toEqual({ error: "Not found" });
  });

  it("returns 502 when worker is unavailable", async () => {
    chainMock.single.mockResolvedValue({ data: { id: "p1" }, error: null });
    fetchMock.mockRejectedValue(new Error("ECONNREFUSED"));

    const res = await fetch(`${baseUrl}/api/prospects/p1/generate`, { method: "POST" });
    const body = await res.json();

    expect(res.status).toBe(502);
    expect(body).toEqual({ error: "Newsletter worker unavailable" });
  });
});
