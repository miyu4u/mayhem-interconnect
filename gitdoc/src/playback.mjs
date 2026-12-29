export function mountDemo(root) {
  const select = root.querySelector("select");
  const list = root.querySelector("ol");
  const count = root.querySelector("output");
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let timer;
  function show(play = false) {
    clearTimeout(timer);
    const events = JSON.parse(select.value);
    let index = 0;
    list.replaceChildren();
    function step() {
      const line = document.createElement("li");
      line.textContent = events[index++];
      list.append(line);
      count.textContent = `${index} / ${events.length}`;
      if (play && index < events.length) timer = setTimeout(step, 650);
    }
    step();
  }
  select.addEventListener("change", () => show(), options);
  root
    .querySelector("[data-run]")
    .addEventListener("click", () => show(true), options);
  root
    .querySelector("[data-reset]")
    .addEventListener("click", () => show(), options);
  show();
  return () => {
    clearTimeout(timer);
    listeners.abort();
  };
}
