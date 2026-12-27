import { useLayoutEffect, type DependencyList, type RefObject } from "react";

/**
 * Sizes the media wells inside `rootRef` so the whole page fits the viewport without scrolling.
 *
 * It measures, in the browser, how much height everything EXCEPT the media wells takes (header, word row,
 * card chrome, buttons, attribution and paddings), then sets `--video-max-h` on the root to the height that
 * is left. Cards derive their width from it (see theme.ts --card-max-w), so videos shrink without cropping.
 * Only on md+ screens; phones stack the cards and scroll as usual.
 */
export function useFitToViewport(rootRef: RefObject<HTMLElement>, deps: DependencyList, { minPx = 200, slackPx = 4 } = {}) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const wide = window.matchMedia("(min-width: 768px)");
    let raf = 0;

    const fit = () => {
      if (!wide.matches) {
        root.style.removeProperty("--video-max-h");
        root.closest("main")?.style.removeProperty("--cards-w");
        return;
      }
      const main = root.closest("main") ?? root.parentElement;
      const first = main?.firstElementChild;
      const last = main?.lastElementChild;
      if (!main || !first || !last) return;
      const wells = Array.from(root.querySelectorAll<HTMLElement>("[data-media-well]")).filter((w) => w.offsetParent !== null);
      if (wells.length === 0) return;
      const wellH = Math.max(...wells.map((w) => w.getBoundingClientRect().height));
      // Height of the content itself plus main's paddings. Measured from the first child, not the top of the
      // page, so the free space left by vertically centring the content is not counted.
      const style = getComputedStyle(main);
      let contentH = last.getBoundingClientRect().bottom - first.getBoundingClientRect().top;
      // An element marked data-flex-space stretches into the free height; count only its content and padding.
      if (first instanceof HTMLElement && first.hasAttribute("data-flex-space") && first.firstElementChild) {
        const s = getComputedStyle(first);
        const natural = first.firstElementChild.getBoundingClientRect().height + parseFloat(s.paddingTop || "0") + parseFloat(s.paddingBottom || "0");
        contentH -= first.getBoundingClientRect().height - natural;
      }
      const mainTop = main.getBoundingClientRect().top + window.scrollY;
      const chrome = mainTop + parseFloat(style.paddingTop || "0") + contentH + parseFloat(style.paddingBottom || "0") - wellH;
      const cap = Math.max(minPx, Math.floor(window.innerHeight - chrome - slackPx));
      const next = `${cap}px`;
      if (root.style.getPropertyValue("--video-max-h") !== next) root.style.setProperty("--video-max-h", next);
      // Publish the card row's outer width (measured after the cap is applied) so siblings can line up with it.
      const left = wells[0].closest("section")?.getBoundingClientRect().left;
      const right = wells[wells.length - 1].closest("section")?.getBoundingClientRect().right;
      if (left !== undefined && right !== undefined) main.style.setProperty("--cards-w", `${right - left}px`);
    };

    // Two passes: setting the cap can change wrapping (e.g. the controls grid), so re-measure once more.
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        fit();
        raf = requestAnimationFrame(fit);
      });
    };

    schedule();
    window.addEventListener("resize", schedule);
    wide.addEventListener("change", schedule);
    void document.fonts?.ready.then(schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", schedule);
      wide.removeEventListener("change", schedule);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
