import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll animations, driven by data attributes so pages stay declarative:
 *   data-reveal         fade/slide the element in once when it scrolls into view
 *   data-reveal-group   same, staggered over the element's direct children
 *   data-parallax       slow vertical drift of an image inside an overflow-hidden parent
 * Content is never hidden in CSS; with reduced motion nothing runs and everything is visible.
 */
let motion: gsap.MatchMedia | undefined;

function teardown(): void {
  motion?.revert();
  motion = undefined;
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
}

function init(): void {
  teardown();
  motion = gsap.matchMedia();

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 28,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
      gsap.from(group.children, {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 88%', once: true },
      });
    });

    gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
      gsap.fromTo(
        el,
        { yPercent: 0 },
        {
          yPercent: -13,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    });
  });
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', teardown);
