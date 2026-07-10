import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BookingResponse, ResourceResponse } from "@/types/api";
import { AvailabilityView } from "./AvailabilityView";

const { refreshMock } = vi.hoisted(() => ({ refreshMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: refreshMock }),
}));

const resource: ResourceResponse = {
  id: "resource-1",
  name: "Boardroom",
  description: null,
  type: "MeetingRoom",
  capacity: 8,
  isActive: true,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: null,
};

function jsonResponse(body: unknown, ok: boolean) {
  return { ok, json: async () => body } as Response;
}

beforeEach(() => {
  refreshMock.mockClear();
  vi.stubGlobal("fetch", vi.fn());
  // Pin "now" to a fixed early morning so every slot in the 08:00–20:00 window
  // is in the future — the timeline's Available/Past labels are wall-clock
  // dependent, and without this the test's outcome would depend on what time
  // of day the suite happens to run.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 5, 15, 6, 0, 0));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("AvailabilityView", () => {
  it("shows every slot as Available when there are no existing bookings", async () => {
    render(<AvailabilityView resource={resource} bookings={[]} horizonDays={14} />);

    const available = await screen.findAllByText("Available");
    expect(available).toHaveLength(12); // 08:00–20:00, one-hour slots
  });

  it("marks a slot Booked when it overlaps an existing booking, and clicking it does nothing", async () => {
    const today = new Date(2026, 5, 15);
    const booking: BookingResponse = {
      id: "b1",
      resourceId: resource.id,
      userId: "someone-else",
      startsAt: new Date(2026, 5, 15, 10, 0).toISOString(),
      endsAt: new Date(2026, 5, 15, 11, 0).toISOString(),
      status: "Confirmed",
      notes: null,
      createdAt: today.toISOString(),
      updatedAt: null,
    };

    render(<AvailabilityView resource={resource} bookings={[booking]} horizonDays={14} />);

    expect(await screen.findByText("Booked")).toBeInTheDocument();
    expect(await screen.findAllByText("Available")).toHaveLength(11);
  });

  it("clicking an available slot fills in the start/end time inputs", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<AvailabilityView resource={resource} bookings={[]} horizonDays={14} />);

    await screen.findAllByText("Available");
    const startInput = screen.getByLabelText("Start") as HTMLInputElement;

    // Slots render "8:00 AM", "9:00 AM", etc. — click the 8:00 AM row.
    const row = screen.getByText(/8:00 AM/i).closest("button")!;
    await user.click(row);

    expect(startInput.value).toContain("T08:00");
  });

  it("submits a booking and shows a success message on 201", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    vi.mocked(fetch).mockResolvedValueOnce(jsonResponse({ booking: { id: "new-booking" } }, true));

    render(<AvailabilityView resource={resource} bookings={[]} horizonDays={14} />);
    await screen.findAllByText("Available");

    await user.click(screen.getByRole("button", { name: "Book slot" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Booked. The schedule below has been updated.");
    expect(refreshMock).toHaveBeenCalled();
  });

  it("shows a distinct conflict message (not a generic error) on 409, and refreshes the schedule", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ kind: "conflict", message: "The resource is already booked for an overlapping time range." }, false),
    );

    render(<AvailabilityView resource={resource} bookings={[]} horizonDays={14} />);
    await screen.findAllByText("Available");

    await user.click(screen.getByRole("button", { name: "Book slot" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("That time slot was just taken");
    expect(alert.className).toContain("amber"); // distinct styling from the generic red error state
    expect(refreshMock).toHaveBeenCalled();
  });

  it("shows the validation message on 400 without claiming a conflict, and does not refresh", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse({ kind: "validation", message: "A booking cannot start in the past." }, false),
    );

    render(<AvailabilityView resource={resource} bookings={[]} horizonDays={14} />);
    await screen.findAllByText("Available");

    await user.click(screen.getByRole("button", { name: "Book slot" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("A booking cannot start in the past.");
    expect(alert.className).not.toContain("amber");
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it("disables booking entirely for an inactive resource", async () => {
    render(<AvailabilityView resource={{ ...resource, isActive: false }} bookings={[]} horizonDays={14} />);

    await screen.findByText("Inactive — not bookable");
    expect(screen.getByRole("button", { name: "Book slot" })).toBeDisabled();
  });
});
