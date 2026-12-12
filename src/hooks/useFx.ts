import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "../lib/gsap";

/**
 * Counts every number inside the element's text up from 0 when it scrolls into view
 * ("10 anos" → 0…10 anos, "2a 5m" → both numbers). Without motion it just shows the text.
 */
export function useCountUp<T extends HTMLElement>(text: string) {
  const ref = useRef<T | null>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !/\d/.test(text)) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const state = { p: 0 };
        const render = () => {
          el.textContent = text.replace(/\d+/g, (n) => String(Math.round(Number(n) * state.p)));
        };
        gsap.fromTo(
          state,
          { p: 0 },
          {
            p: 1,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: render,
            onStart: render,
            immediateRender: true,
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          },
        );
        render();
        return () => {
          el.textContent = text;
        };
      });
      return () => mm.revert();
    },
    { dependencies: [text], revertOnUpdate: true },
  );
  return ref;
}

/** Thin reading-progress bar at the top of the page. */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useGSAP(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current,
      { scaleX: 0 },
      { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } },
    );
  });
  return ref;
}
