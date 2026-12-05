import {
  WEEKDAYS_SHORT_RO,
  addMonths,
  compareMonths,
  dateKey,
  formatLongDate,
  formatMonthLabel,
  monthGrid,
  monthOf,
  relativeDays,
  todayKey,
  type YearMonth,
} from "../lib/calendar";
import type { Occurrence } from "../lib/events";

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = "",
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function initCalendar(root: HTMLElement): void {
  const occurrences: Occurrence[] = JSON.parse(root.dataset.events ?? "[]");
  const today = todayKey();
  const future = occurrences.filter((o) => o.date >= today);
  const byDate = new Map<string, Occurrence[]>();
  for (const o of future)
    byDate.set(o.date, [...(byDate.get(o.date) ?? []), o]);

  const label = root.querySelector<HTMLElement>("[data-calendar-label]")!;
  const grid = root.querySelector<HTMLElement>("[data-calendar-grid]")!;
  const detail = root.querySelector<HTMLElement>("[data-calendar-detail]")!;
  const prev = root.querySelector<HTMLButtonElement>("[data-calendar-prev]")!;
  const next = root.querySelector<HTMLButtonElement>("[data-calendar-next]")!;

  const currentMonth = monthOf(today);
  const lastEvent = future.length
    ? monthOf(future[future.length - 1].date)
    : currentMonth;
  const minMonth = currentMonth;
  const maxMonth =
    compareMonths(lastEvent, addMonths(currentMonth, 3)) > 0
      ? lastEvent
      : addMonths(currentMonth, 3);

  let selected: string | null = future[0]?.date ?? null;
  let view: YearMonth = selected ? monthOf(selected) : currentMonth;

  function renderDetail(): void {
    detail.replaceChildren();
    const items = selected ? (byDate.get(selected) ?? []) : [];
    if (!selected || items.length === 0) {
      detail.append(
        el(
          "p",
          "text-muted",
          selected
            ? `${formatLongDate(selected)}: nu avem nimic planificat.`
            : "Alege o zi marcată din calendar ca să vezi detaliile.",
        ),
      );
      return;
    }
    detail.append(
      el("h4", "font-display text-lg font-bold", formatLongDate(selected)),
    );
    for (const o of items) {
      const link = el(
        "a",
        "mt-3 flex min-h-11 flex-col justify-center rounded-xl border border-line bg-primary px-4 py-2 transition-colors hover:border-accent",
      );
      link.href = `#event-${o.eventId}`;
      link.append(
        el(
          "span",
          "font-semibold",
          o.label ? `${o.title} · ${o.label}` : o.title,
        ),
        el("span", "text-sm text-muted", `Ora ${o.time} · ${o.location}`),
      );
      detail.append(link);
    }
  }

  function render(): void {
    label.textContent = formatMonthLabel(view);
    prev.disabled = compareMonths(view, minMonth) <= 0;
    next.disabled = compareMonths(view, maxMonth) >= 0;

    const table = el(
      "table",
      "w-full table-fixed border-separate border-spacing-1",
    );
    table.setAttribute("aria-labelledby", label.id);
    const head = el("tr");
    WEEKDAYS_SHORT_RO.forEach((d) => {
      const th = el("th", "pb-1 text-xs font-medium text-muted", d);
      th.scope = "col";
      head.append(th);
    });
    const thead = el("thead");
    thead.append(head);
    table.append(thead);

    const body = el("tbody");
    for (const week of monthGrid(view)) {
      const tr = el("tr");
      for (const day of week) {
        const td = el("td", "p-0 text-center");
        if (day !== null) {
          const key = dateKey(view.year, view.month, day);
          const has = byDate.has(key);
          const isToday = key === today;
          if (has) {
            const btn = el(
              "button",
              "relative mx-auto flex h-11 w-full max-w-11 cursor-pointer items-center justify-center rounded-xl border border-accent font-semibold transition-colors aria-pressed:bg-accent aria-pressed:text-accent-contrast",
              String(day),
            );
            btn.type = "button";
            btn.setAttribute("aria-pressed", String(key === selected));
            btn.setAttribute(
              "aria-label",
              `${formatLongDate(key)}, ${byDate.get(key)!.length} eveniment${byDate.get(key)!.length > 1 ? "e" : ""}`,
            );
            btn.addEventListener("click", () => {
              selected = key;
              render();
              grid
                .querySelector<HTMLButtonElement>(`[data-key="${key}"]`)
                ?.focus();
            });
            btn.dataset.key = key;
            td.append(btn);
          } else {
            td.append(
              el(
                "span",
                `flex h-11 items-center justify-center text-sm ${isToday ? "font-bold text-accent-2 underline" : "text-muted"}`,
                String(day),
              ),
            );
          }
        }
        tr.append(td);
      }
      body.append(tr);
    }
    table.append(body);
    grid.replaceChildren(table);
    renderDetail();
  }

  prev.addEventListener("click", () => {
    view = addMonths(view, -1);
    render();
  });
  next.addEventListener("click", () => {
    view = addMonths(view, 1);
    render();
  });
  render();
}

/** Hide occurrences (and whole cards) whose date has passed since the site was built. */
function pruneStale(): void {
  const today = todayKey();
  document
    .querySelectorAll<HTMLElement>("[data-occurrence]")
    .forEach((item) => {
      item.hidden = (item.dataset.occurrence ?? "") < today;
    });
  document
    .querySelectorAll<HTMLElement>("[data-event-card]")
    .forEach((card) => {
      const live = card.querySelectorAll(
        "[data-occurrence]:not([hidden])",
      ).length;
      card.hidden = live === 0;
    });
  document.querySelectorAll<HTMLElement>("[data-countdown]").forEach((node) => {
    const date = node.dataset.countdown!;
    if (date < today)
      node
        .closest<HTMLElement>("[data-next-event]")
        ?.setAttribute("hidden", "");
    else node.textContent = relativeDays(today, date);
  });
}

function boot(): void {
  document
    .querySelectorAll<HTMLElement>("[data-calendar]")
    .forEach(initCalendar);
  pruneStale();
}

document.addEventListener("astro:page-load", boot);
