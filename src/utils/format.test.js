import { describe, expect, it } from "vitest";
import { dailyTrend, topCommodities } from "./format.js";

const record = (arrivalDate, commodity, modalPrice) => ({
  arrivalDate,
  commodity,
  modalPrice,
});

describe("dailyTrend", () => {
  it("sorts dates and averages non-null modal prices", () => {
    const result = dailyTrend([
      record("2025-01-15", "Onion", 200),
      record("2025-01-14", "Onion", 100),
      record("2025-01-15", "Tomato", null),
      record("2025-01-15", "Wheat", 400),
    ]);

    expect(result).toEqual([
      { label: "2025-01-14", value: 100 },
      { label: "2025-01-15", value: 300 },
    ]);
  });

  it("omits dates without valid prices", () => {
    expect(dailyTrend([record("2025-01-15", "Onion", null)])).toEqual([]);
  });
});

describe("topCommodities", () => {
  it("ranks by record count, breaks ties alphabetically and limits results", () => {
    const result = topCommodities([
      record("2025-01-15", "Wheat", 100),
      record("2025-01-15", "Onion", 200),
      record("2025-01-15", "Onion", null),
      record("2025-01-15", "Tomato", 300),
      record("2025-01-15", "Tomato", 500),
    ], 2);

    expect(result).toEqual([
      { label: "Onion", count: 2, value: 200 },
      { label: "Tomato", count: 2, value: 400 },
    ]);
  });
});