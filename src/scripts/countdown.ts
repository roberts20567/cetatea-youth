import { daysUntil, formatDaysLeft } from '../lib/conferences';

/** Progressive enhancement: the static date is already in the HTML, JS adds "days left". */
function initCountdown(): void {
  document.querySelectorAll<HTMLElement>('[data-countdown]').forEach((el) => {
    const target = new Date(el.dataset.countdown ?? '');
    if (Number.isNaN(target.getTime())) return;
    const text = formatDaysLeft(daysUntil(target));
    if (text) {
      el.textContent = text;
      el.hidden = false;
    }
  });
}

document.addEventListener('astro:page-load', initCountdown);
