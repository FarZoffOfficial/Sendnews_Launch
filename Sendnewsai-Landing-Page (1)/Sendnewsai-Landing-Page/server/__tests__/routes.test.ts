import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Set required env vars before importing routes
process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_ANON_KEY = "test-anon-key";
process.env.RESEND_API_KEY = "test-resend-key";
process.env.SITE_URL = "https://sendnews.ai";
process.env.DASHBOARD_URL = "https://dashboard.sendnews.ai";

import express from "express";
import { createServer } from "http";
import { registerRoutes } from "../routes";

let app: express.Express;
let server: ReturnType<typeof createServer>;

beforeEach(async () => {
  vi.clearAllMocks();
  app = express();
  app.use(express.json());
  server = createServer(app);
  await registerRoutes(server, app);
});

function request(method: string, path: string, body?: object) {
  return new Promise<{ status: number; body: any }>((resolve) => {
    const req = new (require("http").IncomingMessage as any)();
    const chunks: Buffer[] = [];

    const res: any = {
      statusCode: 200,
      headers: {} as Record<string, string>,
      setHeader(name: string, value: string) { this.headers[name.toLowerCase()] = value; },
      getHeader(name: string) { return this.headers[name.toLowerCase()]; },
      writeHead(status: number) { this.statusCode = status; },
      end(data?: string) {
        resolve({
          status: this.statusCode,
          body: data ? JSON.parse(data) : undefined,
        });
      },
    };

    // Use supertest-like approach with direct HTTP
    import("http").then(({ request: httpRequest }) => {
      // We'll use a simpler approach
    });
  });
}

// Helper: make HTTP request to the express app
async function makeRequest(method: string, path: string, body?: object): Promise<{ statusCode: number; body: any }> {
  return new Promise((resolve, reject) => {
    const http = require("http");
    const port = 0; // random port

    const testServer = app.listen(0, () => {
      const addr = testServer.address() as any;
      const options = {
        hostname: "localhost",
        port: addr.port,
        path,
        method,
        headers: body ? { "Content-Type": "application/json" } : {},
      };

      const req = http.request(options, (res: any) => {
        let data = "";
        res.on("data", (chunk: string) => (data += chunk));
        res.on("end", () => {
          testServer.close();
          try {
            resolve({ statusCode: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ statusCode: res.statusCode, body: data });
          }
        });
      });

      req.on("error", (err: Error) => {
        testServer.close();
        reject(err);
      });

      if (body) req.write(JSON.stringify(body));
      req.end();
    });
  });
}

describe("POST /api/demo-requests", () => {
  const validPayload = {
    name: "John Doe",
    email: "john@example.com",
    industry: "Real Estate",
    businessName: "Doe Realty",
    location: "Irvine, CA",
    targetAudience: "Homebuyers",
  };

  it("should create a prospect in Supabase with correct payload", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{ id: "uuid-123", company_name: "Doe Realty", contact_name: "John Doe", contact_email: "john@example.com", industry: "Real Estate", status: "pending" }]),
    });
    // Resend email call
    mockFetch.mockResolvedValueOnce({ ok: true });

    const res = await makeRequest("POST", "/api/demo-requests", validPayload);

    expect(res.statusCode).toBe(201);
    expect(res.body.id).toBe("uuid-123");
    expect(res.body.status).toBe("pending");

    // Verify Supabase was called correctly
    const supabaseCall = mockFetch.mock.calls[0];
    expect(supabaseCall[0]).toBe("https://test.supabase.co/rest/v1/prospects");
    const supabaseBody = JSON.parse(supabaseCall[1].body);
    expect(supabaseBody.company_name).toBe("Doe Realty");
    expect(supabaseBody.contact_name).toBe("John Doe");
    expect(supabaseBody.contact_email).toBe("john@example.com");
    expect(supabaseBody.industry).toBe("Real Estate");
    expect(supabaseBody.status).toBe("pending");
  });

  it("should return 400 for missing required fields", async () => {
    const res = await makeRequest("POST", "/api/demo-requests", {
      name: "John",
      email: "john@example.com",
      // missing industry, businessName, location, targetAudience
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBeDefined();
  });

  it("should return 400 for invalid email", async () => {
    const res = await makeRequest("POST", "/api/demo-requests", {
      ...validPayload,
      email: "not-an-email",
    });

    expect(res.statusCode).toBe(400);
  });

  it("should return 500 when Supabase insert fails", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: () => Promise.resolve("Internal Server Error"),
    });

    const res = await makeRequest("POST", "/api/demo-requests", validPayload);

    expect(res.statusCode).toBe(500);
    expect(res.body.message).toBe("Failed to save demo request");
  });

  it("should include description with target audience and location", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{ id: "uuid-456", status: "pending" }]),
    });
    mockFetch.mockResolvedValueOnce({ ok: true });

    await makeRequest("POST", "/api/demo-requests", validPayload);

    const supabaseBody = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(supabaseBody.description).toContain("Target Audience: Homebuyers");
    expect(supabaseBody.description).toContain("Location: Irvine, CA");
  });

  it("should send verification email after successful insert", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{ id: "uuid-789" }]),
    });
    mockFetch.mockResolvedValueOnce({ ok: true });

    await makeRequest("POST", "/api/demo-requests", validPayload);

    // Wait for async email send
    await new Promise((r) => setTimeout(r, 100));

    // Second fetch call should be to Resend
    expect(mockFetch.mock.calls.length).toBeGreaterThanOrEqual(2);
    const resendCall = mockFetch.mock.calls[1];
    expect(resendCall[0]).toBe("https://api.resend.com/emails");
    const emailBody = JSON.parse(resendCall[1].body);
    expect(emailBody.to).toEqual(["john@example.com"]);
    expect(emailBody.subject).toBe("Verify your newsletter assets");
  });
});

describe("POST /api/intake/step-2", () => {
  it("should return 400 when prospect ID is missing", async () => {
    const res = await makeRequest("POST", "/api/intake/step-2", {
      websiteUrl: "https://example.com",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Missing prospect ID");
  });

  it("should update prospect with step-2 data and set status to queued", async () => {
    // Mock supabaseFetch (GET prospect)
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{ id: "uuid-123", description: "Target Audience: Homebuyers" }]),
    });
    // Mock supabaseUpdate (PATCH prospect)
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{ id: "uuid-123", status: "queued" }]),
    });

    const res = await makeRequest("POST", "/api/intake/step-2", {
      id: "uuid-123",
      websiteUrl: "https://example.com",
      bookingLink: "https://calendly.com/test",
      specialty: "Luxury Homes",
      location: "Orange County",
      topics: "Market trends, Home staging",
      audience: "High-net-worth individuals",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify update call
    const updateCall = mockFetch.mock.calls[1];
    expect(updateCall[0]).toContain("prospects?id=eq.uuid-123");
    const updateBody = JSON.parse(updateCall[1].body);
    expect(updateBody.status).toBe("queued");
    expect(updateBody.website_url).toBe("https://example.com");
    expect(updateBody.calendly_url).toBe("https://calendly.com/test");
    expect(updateBody.description).toContain("Specialty: Luxury Homes");
    expect(updateBody.description).toContain("Target Audience: Homebuyers");
  });
});

describe("GET /api/prospect/:id", () => {
  it("should return prospect data for valid ID", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{
        id: "uuid-123",
        company_name: "Test Co",
        status: "ready",
      }]),
    });

    const res = await makeRequest("GET", "/api/prospect/uuid-123");

    expect(res.statusCode).toBe(200);
    expect(res.body.company_name).toBe("Test Co");
  });

  it("should return 404 for non-existent prospect", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([]),
    });

    const res = await makeRequest("GET", "/api/prospect/nonexistent");

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("Not found");
  });
});

describe("POST /api/upload-logo", () => {
  it("should return 400 for missing fields", async () => {
    const res = await makeRequest("POST", "/api/upload-logo", {
      id: "uuid-123",
      // missing base64
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("Missing fields");
  });

  it("should upload logo and return public URL", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true });

    const res = await makeRequest("POST", "/api/upload-logo", {
      id: "uuid-123",
      base64: "iVBORw0KGgo=",
      mimeType: "image/png",
      ext: "png",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.url).toBe("https://test.supabase.co/storage/v1/object/public/assets/logos/uuid-123.png");
  });

  it("should return 500 when upload fails", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      text: () => Promise.resolve("Storage error"),
    });

    const res = await makeRequest("POST", "/api/upload-logo", {
      id: "uuid-123",
      base64: "iVBORw0KGgo=",
      mimeType: "image/png",
      ext: "png",
    });

    expect(res.statusCode).toBe(500);
    expect(res.body.message).toContain("Upload failed");
  });
});

describe("POST /api/send-newsletter/:id", () => {
  it("should return 404 when prospect not found", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([]),
    });

    const res = await makeRequest("POST", "/api/send-newsletter/nonexistent");

    expect(res.statusCode).toBe(404);
    expect(res.body.message).toBe("Prospect not found");
  });

  it("should return 400 when no newsletter generated", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{
        id: "uuid-123",
        contact_email: "test@example.com",
        html_preview: null,
      }]),
    });

    const res = await makeRequest("POST", "/api/send-newsletter/uuid-123");

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe("No newsletter generated yet");
  });

  it("should send newsletter and update status to sent", async () => {
    // supabaseFetch
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{
        id: "uuid-123",
        contact_email: "test@example.com",
        subject_line: "Your Weekly Update",
        html_preview: "<h1>Hello</h1>",
      }]),
    });
    // Resend email
    mockFetch.mockResolvedValueOnce({ ok: true });
    // supabaseUpdate status
    mockFetch.mockResolvedValueOnce({ ok: true, json: () => Promise.resolve([]) });

    const res = await makeRequest("POST", "/api/send-newsletter/uuid-123");

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify email sent via Resend
    const resendCall = mockFetch.mock.calls[1];
    expect(resendCall[0]).toBe("https://api.resend.com/emails");
    const emailBody = JSON.parse(resendCall[1].body);
    expect(emailBody.to).toEqual(["test@example.com"]);
    expect(emailBody.subject).toBe("Your Weekly Update");

    // Verify status updated to sent
    const updateCall = mockFetch.mock.calls[2];
    expect(updateCall[0]).toContain("prospects?id=eq.uuid-123");
    const updateBody = JSON.parse(updateCall[1].body);
    expect(updateBody.status).toBe("sent");
  });

  it("should handle Resend API failure", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve([{
        id: "uuid-123",
        contact_email: "test@example.com",
        subject_line: "Test",
        html_preview: "<h1>Hi</h1>",
      }]),
    });
    // Resend fails
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 422,
      text: () => Promise.resolve("Invalid email"),
    });

    const res = await makeRequest("POST", "/api/send-newsletter/uuid-123");

    expect(res.statusCode).toBe(500);
  });
});
