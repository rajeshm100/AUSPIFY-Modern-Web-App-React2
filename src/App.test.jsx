import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";
import { loadMandiData } from "./data/mandiService.js";

vi.mock("./data/mandiService.js", () => ({
  loadMandiData: vi.fn(),
}));

const records = [
  {
    id: "1",
    state: "Maharashtra",
    district: "Nashik",
    market: "Lasalgaon",
    commodity: "Onion",
    variety: "Red",
    grade: "FAQ",
    arrivalDate: "2025-01-15",
    minPrice: 100,
    maxPrice: 300,
    modalPrice: 200,
  },
  {
    id: "2",
    state: "Maharashtra",
    district: "Pune",
    market: "Pune",
    commodity: "Tomato",
    variety: "Local",
    grade: "FAQ",
    arrivalDate: "2025-01-15",
    minPrice: 200,
    maxPrice: 400,
    modalPrice: 300,
  },
];

const result = {
  records,
  meta: {
    source: "fallback",
    excluded: 0,
    complete: true,
    fallbackReason: "Test fixture.",
  },
};

beforeEach(() => {
  loadMandiData.mockReset();
  loadMandiData.mockResolvedValue(result);
});

describe("dashboard", () => {
  it("shares commodity filters across pages", async () => {
    render(<App />);
    await screen.findByText("Matching records");

    fireEvent.change(screen.getByLabelText("Commodity"), {
      target: { value: "Onion" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reports" }));

    const table = screen.getByRole("table", {
      name: "Matching mandi price reports",
    });
    expect(table).toHaveTextContent("Onion");
    expect(table).not.toHaveTextContent("Tomato");

    fireEvent.click(screen.getByRole("button", { name: "Analytics" }));
    expect(screen.getByLabelText("Commodity")).toHaveValue("Onion");
  });

  it("debounces search and resets an unavailable commodity", async () => {
    render(<App />);
    await screen.findByText("Matching records");

    fireEvent.change(screen.getByLabelText("Commodity"), {
      target: { value: "Onion" },
    });
    fireEvent.change(screen.getByLabelText("Search markets or commodities"), {
      target: { value: "Pune" },
    });

    expect(screen.getByLabelText("Commodity")).toHaveValue("Onion");

    await waitFor(() => {
      expect(screen.getByLabelText("Commodity")).toHaveValue("");
    });

    fireEvent.click(screen.getByRole("button", { name: "Reports" }));
    expect(screen.getByRole("table", {
      name: "Matching mandi price reports",
    })).toHaveTextContent("Tomato");
  });

  it("disables refresh while a refresh is loading", async () => {
    render(<App />);
    await screen.findByText("Matching records");

    let resolveRefresh;
    loadMandiData.mockImplementationOnce(
      () => new Promise((resolve) => { resolveRefresh = resolve; }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

    expect(screen.getByRole("button", { name: "Refreshing…" })).toBeDisabled();
    expect(screen.getByText("Loading mandi data…")).toBeInTheDocument();

    resolveRefresh(result);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Refresh" })).toBeEnabled();
    });
  });
});