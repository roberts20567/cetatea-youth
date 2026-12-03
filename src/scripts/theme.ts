export const THEMES = ["citadel-dark", "lumina-light", "camp-neon"] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_KEY = "cetatea-theme";
export const DEFAULT_THEME: Theme = "citadel-dark";

export function isTheme(value: unknown): value is Theme {
  return (
    typeof value === "string" && (THEMES as readonly string[]).includes(value)
  );
}

export function getTheme(): Theme {
  const current = document.documentElement.dataset.theme;
  return isTheme(current) ? current : DEFAULT_THEME;
}

export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this page.
  }
}

function syncSwitchers(): void {
  const active = getTheme();
  document
    .querySelectorAll<HTMLButtonElement>("[data-theme-option]")
    .forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.themeOption === active),
      );
    });
}

export function initThemeSwitcher(): void {
  document
    .querySelectorAll<HTMLButtonElement>("[data-theme-option]")
    .forEach((button) => {
      button.addEventListener("click", () => {
        const next = button.dataset.themeOption;
        if (isTheme(next)) {
          setTheme(next);
          syncSwitchers();
        }
      });
    });
  syncSwitchers();
}

// Keep the chosen theme across View Transitions (the new document starts with the default).
if (typeof document !== "undefined") {
  document.addEventListener("astro:before-swap", (event) => {
    event.newDocument.documentElement.dataset.theme = getTheme();
  });
  document.addEventListener("astro:page-load", initThemeSwitcher);
}
