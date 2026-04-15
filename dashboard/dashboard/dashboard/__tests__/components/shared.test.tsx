import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  ProspectStatusBadge,
  RunStatusBadge,
  ClientAvatar,
  ProspectAvatar,
} from "@/components/shared";

describe("ProspectStatusBadge", () => {
  const statuses = [
    { status: "pending" as const, label: "Pending" },
    { status: "queued" as const, label: "Queued" },
    { status: "generating" as const, label: "Generating" },
    { status: "ready" as const, label: "Ready" },
    { status: "sent" as const, label: "Sent" },
    { status: "failed" as const, label: "Failed" },
  ];

  statuses.forEach(({ status, label }) => {
    it(`renders "${label}" text for status "${status}"`, () => {
      render(<ProspectStatusBadge status={status} />);
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  it("renders the raw status string for an unknown status", () => {
    // Cast to any to test the default branch
    render(<ProspectStatusBadge status={"archived" as any} />);
    expect(screen.getByText("archived")).toBeInTheDocument();
  });
});

describe("RunStatusBadge", () => {
  const statuses = [
    { status: "pending" as const, label: "Pending" },
    { status: "running" as const, label: "Running" },
    { status: "success" as const, label: "Success" },
    { status: "failed" as const, label: "Failed" },
  ];

  statuses.forEach(({ status, label }) => {
    it(`renders "${label}" text for status "${status}"`, () => {
      render(<RunStatusBadge status={status} />);
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  it("renders the raw status string for an unknown status", () => {
    render(<RunStatusBadge status={"cancelled" as any} />);
    expect(screen.getByText("cancelled")).toBeInTheDocument();
  });
});

describe("ClientAvatar", () => {
  it("renders the first two characters of the client name as uppercase initials", () => {
    render(
      <ClientAvatar client={{ name: "Acme Corp", brand_color: "#ff0000" }} />
    );
    expect(screen.getByText("AC")).toBeInTheDocument();
  });

  it("renders initials for a short name", () => {
    render(
      <ClientAvatar client={{ name: "Go", brand_color: "#00ff00" }} />
    );
    expect(screen.getByText("GO")).toBeInTheDocument();
  });

  it("applies brand_color as background style", () => {
    render(
      <ClientAvatar client={{ name: "Test Co", brand_color: "#123abc" }} />
    );
    const fallback = screen.getByText("TE");
    expect(fallback).toHaveStyle({ backgroundColor: "#123abc" });
  });

  it("falls back to var(--primary) when brand_color is empty", () => {
    render(
      <ClientAvatar client={{ name: "No Color", brand_color: "" }} />
    );
    const fallback = screen.getByText("NO");
    expect(fallback).toHaveStyle({ backgroundColor: "var(--primary)" });
  });

  it("passes through className prop", () => {
    const { container } = render(
      <ClientAvatar
        client={{ name: "Test", brand_color: "#000" }}
        className="h-8 w-8"
      />
    );
    // The root Avatar element should contain the custom class
    const avatar = container.firstElementChild;
    expect(avatar?.className).toContain("h-8");
    expect(avatar?.className).toContain("w-8");
  });
});

describe("ProspectAvatar", () => {
  it("renders initials from company_name", () => {
    render(
      <ProspectAvatar
        prospect={{
          company_name: "Widget Inc",
          logo_url: null,
          brand_color: "#0000ff",
        }}
      />
    );
    expect(screen.getByText("WI")).toBeInTheDocument();
  });

  it("still renders fallback initials (Radix Avatar defers image load in jsdom)", () => {
    // Radix Avatar only shows the <img> once it successfully loads,
    // which doesn't happen in jsdom. We verify the fallback is present
    // and the component doesn't crash with a logo_url.
    render(
      <ProspectAvatar
        prospect={{
          company_name: "Logo Corp",
          logo_url: "https://example.com/logo.png",
          brand_color: "#abcdef",
        }}
      />
    );
    // Fallback initials should still be visible since image won't load in jsdom
    expect(screen.getByText("LO")).toBeInTheDocument();
  });

  it("falls back to var(--primary) when brand_color is null", () => {
    render(
      <ProspectAvatar
        prospect={{
          company_name: "No Brand",
          logo_url: null,
          brand_color: null,
        }}
      />
    );
    const fallback = screen.getByText("NO");
    expect(fallback).toHaveStyle({ backgroundColor: "var(--primary)" });
  });
});
