import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TriggerButton } from "@/components/trigger-button";

describe("TriggerButton", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders with 'Run Now' label in idle state", () => {
    render(<TriggerButton clientId="client-123" />);
    expect(screen.getByRole("button", { name: "Run Now" })).toBeInTheDocument();
  });

  it("is not disabled in idle state", () => {
    render(<TriggerButton clientId="client-123" />);
    expect(screen.getByRole("button", { name: "Run Now" })).not.toBeDisabled();
  });

  it("shows 'Starting...' and disables button while loading", async () => {
    // Create a fetch that never resolves during this check
    let resolveFetch!: (value: Response) => void;
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () => new Promise((resolve) => { resolveFetch = resolve; })
    );

    const user = userEvent.setup();
    render(<TriggerButton clientId="client-123" />);

    await user.click(screen.getByRole("button", { name: "Run Now" }));

    expect(screen.getByRole("button", { name: "Starting..." })).toBeDisabled();

    // Clean up: resolve the pending fetch
    resolveFetch(new Response(null, { status: 200 }));
  });

  it("calls fetch with correct URL and payload on click", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 200 })
    );

    const user = userEvent.setup();
    render(<TriggerButton clientId="my-client-id" />);

    await user.click(screen.getByRole("button", { name: "Run Now" }));

    expect(fetchSpy).toHaveBeenCalledWith("/api/trigger", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId: "my-client-id" }),
    });
  });

  it("shows 'Started!' on successful response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 200 })
    );

    const user = userEvent.setup();
    render(<TriggerButton clientId="client-123" />);

    await user.click(screen.getByRole("button", { name: "Run Now" }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Started!" })).toBeInTheDocument();
    });
  });

  it("shows 'Failed' on non-ok response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 500 })
    );

    const user = userEvent.setup();
    render(<TriggerButton clientId="client-123" />);

    await user.click(screen.getByRole("button", { name: "Run Now" }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Failed" })).toBeInTheDocument();
    });
  });

  it("shows 'Failed' on network error", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Network error"));

    const user = userEvent.setup();
    render(<TriggerButton clientId="client-123" />);

    await user.click(screen.getByRole("button", { name: "Run Now" }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Failed" })).toBeInTheDocument();
    });
  });
});
