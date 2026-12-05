import { describe, expect, it } from "vitest";
import {
  addMonths,
  daysBetween,
  formatLongDate,
  monthGrid,
  relativeDays,
  weekdayIndex,
} from "./calendar";

describe("calendar helpers", () => {
  it("computes Monday-first weekdays", () => {
    expect(weekdayIndex("2026-12-07")).toBe(0); // Monday
    expect(weekdayIndex("2026-12-13")).toBe(6); // Sunday
  });

  it("formats dates in Romanian", () => {
    expect(formatLongDate("2026-12-08")).toBe("Marți, 8 decembrie");
    expect(formatLongDate("2026-12-19")).toBe("Sâmbătă, 19 decembrie");
  });

  it("builds a padded month grid", () => {
    const weeks = monthGrid({ year: 2026, month: 11 });
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0].slice(0, 2)).toEqual([null, 1]); // Dec 1 2026 is a Tuesday
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  });

  it("rolls months across years", () => {
    expect(addMonths({ year: 2026, month: 11 }, 1)).toEqual({
      year: 2027,
      month: 0,
    });
    expect(addMonths({ year: 2026, month: 0 }, -1)).toEqual({
      year: 2025,
      month: 11,
    });
  });

  it("counts days and words them", () => {
    expect(daysBetween("2026-12-05", "2026-12-08")).toBe(3);
    expect(relativeDays("2026-12-08", "2026-12-08")).toBe("azi");
    expect(relativeDays("2026-12-07", "2026-12-08")).toBe("mâine");
    expect(relativeDays("2026-12-05", "2026-12-08")).toBe("peste 3 zile");
  });
});
