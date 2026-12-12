// Steps a highlight through the request-path list, one hop at a time.
for (const box of document.querySelectorAll(".trace")) {
  const hops = [...box.querySelectorAll(".hops li")];
  const btn = box.querySelector(".trace-ctl button");
  if (!hops.length || !btn) continue;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = null;
  btn.hidden = false;
  box.classList.add("live");
  const show = (n) => hops.forEach((h, i) => {
    h.classList.toggle("done", i < n);
    h.classList.toggle("here", i === n);
    if (i === n) h.setAttribute("aria-current", "step"); else h.removeAttribute("aria-current");
  });
  const reset = () => { clearInterval(timer); timer = null; hops.forEach((h) => h.classList.remove("done", "here")); };
  reset();
  btn.addEventListener("click", () => {
    if (timer) { reset(); btn.textContent = "Trace a request"; return; }
    if (reduce) { show(hops.length); return; }
    let n = 0;
    show(n);
    btn.textContent = "Stop";
    timer = setInterval(() => {
      n += 1;
      show(n);
      if (n >= hops.length) { clearInterval(timer); timer = null; btn.textContent = "Trace again"; }
    }, 1300);
  });
}
