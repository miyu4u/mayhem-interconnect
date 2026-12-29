/** @param {HTMLElement} root */
export function mountDemo(root) {
  const controls = root.querySelector(".controls");
  const select = root.querySelector("select");
  const run = root.querySelector("button[data-run]");
  const reset = root.querySelector("button[data-reset]");
  const progress = root.querySelector(".progress");
  const output = root.querySelector("output");
  const traces = [...root.querySelectorAll("ol")];
  if (
    !(controls instanceof HTMLElement) ||
    !select ||
    !run ||
    !reset ||
    !progress ||
    !output ||
    traces.length !== select.length ||
    !traces.length
  ) {
    return () => {};
  }

  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  /** @type {number | undefined} */
  let timer;

  const clear = () => {
    window.clearTimeout(timer);
    progress.textContent = "";
    output.value = "";
    root.querySelector("[aria-current]")?.removeAttribute("aria-current");
    traces.forEach((trace, index) => {
      trace.hidden = index !== select.selectedIndex;
    });
  };

  run.addEventListener(
    "click",
    () => {
      clear();
      const steps = traces[select.selectedIndex]?.children;
      if (!steps?.length) return;
      let index = reducedMotion.matches ? steps.length - 1 : 0;
      const advance = () => {
        steps[index - 1]?.removeAttribute("aria-current");
        const step = steps[index];
        step.setAttribute("aria-current", "step");
        index++;
        const done = index === steps.length;
        const label = done
          ? (output.dataset.complete ?? "")
          : `${index} / ${steps.length}`;
        progress.textContent = label;
        const detail = Array.from(step.children, (part) => part.textContent);
        output.value = `${label}. ${detail.join(": ")}`;
        if (!done) timer = window.setTimeout(advance, 1200);
      };
      advance();
    },
    options,
  );
  reset.addEventListener(
    "click",
    () => {
      clear();
      output.value = output.dataset.cleared ?? "";
    },
    options,
  );
  select.addEventListener("change", clear, options);
  reducedMotion.addEventListener("change", clear, options);
  clear();
  controls.hidden = false;
  return () => {
    clear();
    listeners.abort();
  };
}
