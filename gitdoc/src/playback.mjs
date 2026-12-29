/** @param {HTMLElement} root */
export function mountDemo(root) {
  const controls = root.querySelector(".controls");
  const select = root.querySelector("select");
  const run = root.querySelector("button[data-run]");
  const reset = root.querySelector("button[data-reset]");
  const output = root.querySelector("output");
  const traces = [...root.querySelectorAll("ol")];
  if (
    !(controls instanceof HTMLElement) ||
    !select ||
    !run ||
    !reset ||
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
        steps[index].setAttribute("aria-current", "step");
        index++;
        if (index === steps.length) {
          output.value = output.dataset.complete ?? "";
        } else {
          output.value = `${index} / ${steps.length}`;
          timer = window.setTimeout(advance, 1200);
        }
      };
      advance();
    },
    options,
  );
  reset.addEventListener("click", clear, options);
  select.addEventListener("change", clear, options);
  reducedMotion.addEventListener("change", clear, options);
  clear();
  controls.hidden = false;
  return () => {
    clear();
    listeners.abort();
  };
}
