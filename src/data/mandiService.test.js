import { describe, expect, it } from "vitest";
import { normalizeRecords } from "./mandiService.js";

describe("normalizeRecords", () => {
  it("normalizes dates and prices and counts invalid records", () => {
    const result = normalizeRecords([
      {
        state: "Maharashtra",
        commodity: "Onion",
        arrival_date: "15/01/2025",
        min_price: "0",
        max_price: "2200",
        modal_price: "",
      },
      { commodity: "Tomato", arrival_date: "31/02/2025" },
    ]);

    expect(result.excluded).toBe(1);
    expect(result.records[0]).toMatchObject({
      arrivalDate: "2025-01-15",
      minPrice: 0,
      maxPrice: 2200,
      modalPrice: null,
    });
  });

  it("assigns distinct IDs to duplicate records", () => {
    const row = { commodity: "Onion", arrival_date: "15/01/2025" };
    const { records } = normalizeRecords([row, row]);

    expect(records[0].id).not.toBe(records[1].id);
  });
});