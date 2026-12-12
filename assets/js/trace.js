// Steps through the request-path list one hop at a time. The reader moves
// with Next and Back; each hop's check appears when they reach it, and the
// status line says where they are. Nothing moves on its own, so it reads the
// same with reduced motion. Without JavaScript the list shows everything.
for (const box of document.querySelectorAll(".trace")) {
  const hops = [...box.querySelectorAll(".hops li")];
  const ctl = box.querySelector(".trace-ctl");
  const start = box.querySelector(".trace-start");
  const back = box.querySelector(".trace-back");
  const next = box.querySelector(".trace-next");
  const status = box.querySelector(".trace-status");
  if (!hops.length || !ctl || !start || !back || !next || !status) continue;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const last = hops.length - 1;
  let n = -1; // -1: not started; hops.length: finished

  const show = () => {
    hops.forEach((h, i) => {
      h.classList.toggle("done", i < n);
      h.classList.toggle("here", i === n);
      h.classList.toggle("ahead", i > n);
      if (i === n) h.setAttribute("aria-current", "step"); else h.removeAttribute("aria-current");
    });
    const going = n >= 0 && n <= last;
    start.hidden = going;
    back.hidden = !going;
    next.hidden = !going;
    back.disabled = n <= 0;
    next.textContent = n === last ? "Serve the page ✓" : "Next hop →";
    if (n < 0) status.textContent = "";
    else if (going) status.textContent = "Hop " + (n + 1) + " of " + hops.length + ": " + hops[n].querySelector("strong").textContent;
    else status.textContent = "Page served. " + hops.length + " hops, each checking one thing.";
    if (going) hops[n].scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  };

  start.addEventListener("click", () => { n = 0; show(); next.focus(); });
  next.addEventListener("click", () => {
    n += 1;
    show();
    if (n > last) { start.textContent = "Trace again"; start.focus(); }
  });
  back.addEventListener("click", () => { if (n > 0) { n -= 1; show(); } });

  ctl.hidden = false;
  box.classList.add("live");
  show();
}
