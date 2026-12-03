/** Accessible photo lightbox built on the native <dialog> (Esc, focus trap and focus return built in). */
function initLightbox(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox-dialog]');
  if (!dialog) return;

  const image = dialog.querySelector<HTMLImageElement>('[data-lightbox-image]');
  const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]');
  const counter = dialog.querySelector<HTMLElement>('[data-lightbox-counter]');
  const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-lightbox-trigger]'));
  if (!image || !caption || !counter || triggers.length === 0) return;

  let index = 0;

  const show = (next: number): void => {
    index = (next + triggers.length) % triggers.length;
    const trigger = triggers[index];
    // Photos behind the "see all" toggle: open it so focus returns somewhere visible.
    trigger.closest('details')?.setAttribute('open', '');
    image.src = trigger.dataset.full ?? '';
    image.alt = trigger.dataset.alt ?? '';
    caption.textContent = trigger.dataset.alt ?? '';
    counter.textContent = `${index + 1} / ${triggers.length}`;
  };

  triggers.forEach((trigger, i) => {
    trigger.addEventListener('click', () => {
      show(i);
      dialog.showModal();
    });
  });

  dialog.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => show(index - 1));
  dialog.querySelector('[data-lightbox-next]')?.addEventListener('click', () => show(index + 1));
  dialog.querySelector('[data-lightbox-close]')?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });

  // Tap on the dimmed area (outside the photo and controls) closes the lightbox.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  // Swipe left/right on touch screens.
  let startX = 0;
  dialog.addEventListener(
    'touchstart',
    (event) => {
      startX = event.touches[0].clientX;
    },
    { passive: true },
  );
  dialog.addEventListener(
    'touchend',
    (event) => {
      const delta = event.changedTouches[0].clientX - startX;
      if (Math.abs(delta) > 50) show(delta > 0 ? index - 1 : index + 1);
    },
    { passive: true },
  );
}

document.addEventListener('astro:page-load', initLightbox);
