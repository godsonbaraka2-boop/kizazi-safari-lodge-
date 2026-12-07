import { describe, it, expect } from "vitest";
import { tourPrice, tourTotal } from "./prices";

describe("tour group pricing", () => {
  it("charges the per-person price times the number of people", () => {
    const each = tourPrice("Hot Air Balloon Safari")!;
    expect(tourTotal("Hot Air Balloon Safari", 3)).toBeCloseTo(each * 3, 5);
    expect(tourTotal("Maasai Cultural Visit", 1)).toBe(tourPrice("Maasai Cultural Visit"));
  });
  it("rejects invalid group sizes and unknown tours", () => {
    expect(tourTotal("Sundowner Bush Walk", 0)).toBeNull();
    expect(tourTotal("Sundowner Bush Walk", 21)).toBeNull();
    expect(tourTotal("Sundowner Bush Walk", 1.5)).toBeNull();
    expect(tourTotal("Unknown", 2)).toBeNull();
  });
});
