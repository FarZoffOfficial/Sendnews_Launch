import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { ProspectDetail } from "@/components/prospect-detail";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

// Mock supabase
vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: () => ({
      update: () => ({
        eq: () => Promise.resolve({ error: null }),
      }),
    }),
  },
}));

function makeProspect(overrides: Record<string, unknown> = {}) {
  return {
    id: "prospect-1",
    company_name: "Acme Corp",
    industry: "SaaS",
    contact_name: "Jane Doe",
    contact_email: "jane@acme.com",
    website_url: "https://acme.com",
    logo_url: null,
    brand_color: "#1d4ed8",
    description: "A SaaS company",
    status: "pending",
    html_preview: null,
    subject_line: null,
    created_at: "2025-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("ProspectDetail", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the prospect status", () => {
    render(<ProspectDetail prospect={makeProspect({ status: "pending" })} />);
    expect(screen.getByText("pending")).toBeInTheDocument();
  });

  it("renders form fields populated with prospect data", () => {
    render(<ProspectDetail prospect={makeProspect()} />);

    // Company name input
    const companyInput = screen.getByDisplayValue("Acme Corp");
    expect(companyInput).toBeInTheDocument();

    // Contact email input
    const emailInput = screen.getByDisplayValue("jane@acme.com");
    expect(emailInput).toBeInTheDocument();

    // Website URL input
    const websiteInput = screen.getByDisplayValue("https://acme.com");
    expect(websiteInput).toBeInTheDocument();

    // Description textarea
    const descInput = screen.getByDisplayValue("A SaaS company");
    expect(descInput).toBeInTheDocument();
  });

  it("renders the 'Save Changes' button", () => {
    render(<ProspectDetail prospect={makeProspect()} />);
    expect(
      screen.getByRole("button", { name: "Save Changes" })
    ).toBeInTheDocument();
  });

  it("renders the 'Generate Sample' button when status is pending", () => {
    render(<ProspectDetail prospect={makeProspect({ status: "pending" })} />);
    expect(
      screen.getByRole("button", { name: "Generate Sample" })
    ).toBeInTheDocument();
  });

  it("renders 'Regenerate' button when status is ready", () => {
    render(
      <ProspectDetail
        prospect={makeProspect({ status: "ready", html_preview: "<p>hi</p>" })}
      />
    );
    expect(
      screen.getByRole("button", { name: "Regenerate" })
    ).toBeInTheDocument();
  });

  it("renders 'Convert to Client' button", () => {
    render(<ProspectDetail prospect={makeProspect()} />);
    expect(
      screen.getByRole("button", { name: /Convert to Client/ })
    ).toBeInTheDocument();
  });

  it("shows Preview button when html_preview exists", () => {
    render(
      <ProspectDetail
        prospect={makeProspect({
          status: "ready",
          html_preview: "<p>Newsletter</p>",
        })}
      />
    );
    expect(
      screen.getByRole("button", { name: "Preview" })
    ).toBeInTheDocument();
  });

  it("does not show Preview button when html_preview is null", () => {
    render(
      <ProspectDetail prospect={makeProspect({ html_preview: null })} />
    );
    expect(screen.queryByRole("button", { name: "Preview" })).not.toBeInTheDocument();
  });

  it("shows subject_line when present", () => {
    render(
      <ProspectDetail
        prospect={makeProspect({ subject_line: "Weekly Digest" })}
      />
    );
    // Subject line is rendered in quotes inside a span
    expect(screen.getByText(/Weekly Digest/)).toBeInTheDocument();
  });

  it("renders the industry select with correct value", () => {
    render(<ProspectDetail prospect={makeProspect({ industry: "SaaS" })} />);
    const select = screen.getByDisplayValue("SaaS");
    expect(select).toBeInTheDocument();
  });

  it("shows 'Send Newsletter Email' and 'Mark Sent' when status is ready", () => {
    render(
      <ProspectDetail
        prospect={makeProspect({
          status: "ready",
          html_preview: "<p>content</p>",
        })}
      />
    );
    expect(
      screen.getByRole("button", { name: "Send Newsletter Email" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Mark Sent" })
    ).toBeInTheDocument();
  });
});
