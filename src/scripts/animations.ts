import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let mm: gsap.MatchMedia | undefined;

function cleanup(): void {
  mm?.revert();
  mm = undefined;
  ScrollTrigger.getAll().forEach((t) => t.kill());
}

function init(): void {
  cleanup();
  mm = gsap.matchMedia();
  // Without this media query nothing is touched, so content stays visible (opacity: 1).
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const hero = gsap.timeline({ defaults: { ease: "power3.out" } });
    hero
      .from("[data-hero-line]", {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
      })
      .from(
        "[data-hero-fade]",
        { y: 16, opacity: 0, duration: 0.7, stagger: 0.1 },
        "-=0.4",
      );

    gsap.utils.toArray<HTMLElement>("[data-float]").forEach((node, i) => {
      gsap.to(node, {
        yPercent: i % 2 ? -25 : 25,
        ease: "none",
        scrollTrigger: {
          trigger: "[data-hero]",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((node) => {
      gsap.from(node, {
        y: 32,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: { trigger: node, start: "top 88%", once: true },
      });
    });
  });
}

document.addEventListener("astro:page-load", init);
document.addEventListener("astro:before-swap", cleanup);
