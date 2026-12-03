import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { THEMES, isTheme } from "./theme";

const css = readFileSync(
  new URL("../styles/themes.css", import.meta.url),
  "utf8",
);
const tokens = [
  "--bg-primary",
  "--bg-surface",
  "--text-primary",
  "--text-muted",
  "--accent-primary",
  "--accent-secondary",
  "--border-subtle",
];

describe("themes", () => {
  it("recognises only the three themes", () => {
    expect(THEMES).toEqual(["citadel-dark", "lumina-light", "camp-neon"]);
    expect(isTheme("camp-neon")).toBe(true);
    expect(isTheme("pink")).toBe(false);
  });

  it.each(THEMES)("%s defines every semantic token", (theme) => {
    const start = css.search(new RegExp(`data-theme=["']${theme}["']\\]`));
    expect(start).toBeGreaterThan(-1);
    const block = css.slice(start, css.indexOf("}", start));
    for (const token of tokens) expect(block).toContain(`${token}:`);
  });
});
