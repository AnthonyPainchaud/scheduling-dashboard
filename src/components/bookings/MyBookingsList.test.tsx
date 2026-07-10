import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BookingResponse } from "@/types/api";
import { MyBookingsList } from "./MyBookingsList";

const { refreshMock } = vi.hoisted(() => ({ refreshMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: refreshMock }),
}));

function jsonResponse(body: unknown, ok: boolean) {
  return { ok, json: async () => body } as Response;
}

function booking(overrides: Partial<BookingResponse> = {}): BookingResponse {
  return {
    id: "b1",
    resourceId: "r1",
    userId: "u1",
    startsAt: "2026-08-01T10:00:00Z",
    endsAt: "2026-08-01T11:00:00Z",
    status: "Confirmed",
    notes: null,
    createdAt: "2026-07-01T00:00:00Z",
    updatedAt: null,
    ...overrides,
  };
}

beforeEach(() => {
  refreshMock.mockClear();
  vi.stubGlobal("fetch", vi.fn());
});

describe("MyBookingsList", () => {
  it("shows an empty state with no bookings", () => {
    render(<MyBookingsList bookings={[]} resourceNames={{}} />);

    expect(screen.getByText("No bookings to show.")).toBeInTheDocument();
  });

  it("resolves the resource name from the provided map", () => {
    render(<MyBookingsList bookings={[booking()]} resourceNames={{ r1: "Boardroom" }} />);

    expect(screen.getByText("Boardroom")).toBeInTheDocument();
  });

  it("falls back to a placeholder when the resource name is unknown", () => {
    render(<MyBookingsList bookings={[booking()]} resourceNames={{}} />);

    expect(screen.getByText("Unknown resource")).toBeInTheDocument();
  });

  it("cancels a booking and refreshes on success", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ booking: booking({ status: "Cancelled" }) }, true));

    render(<MyBookingsList bookings={[booking()]} resourceNames={{ r1: "Boardroom" }} />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(refreshMock).toHaveBeenCalled());
    expect(fetch).toHaveBeenCalledWith("/api/bookings/b1/cancel", { method: "POST" });
  });

  it("shows an inline error and re-enables the button when cancellation fails", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ message: "A booking that has already ended cannot be cancelled." }, false),
    );

    render(<MyBookingsList bookings={[booking()]} resourceNames={{ r1: "Boardroom" }} />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("A booking that has already ended cannot be cancelled.");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("does not render a Cancel button for an already-cancelled booking", () => {
    render(<MyBookingsList bookings={[booking({ status: "Cancelled" })]} resourceNames={{ r1: "Boardroom" }} />);

    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
  });
});
