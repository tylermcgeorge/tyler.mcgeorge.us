// Anycast failover, simulated. Each tick is one 2-second health-check round:
// a node withdraws its route after FALL failed checks and announces again
// after RISE good ones. The switch sends each query to one announced
// next hop of the best tier (equal-cost between the two nodes). A query sent
// to a broken node that still announces times out: that's the gap between a
// failure and its withdrawal.
const FALL = 3, RISE = 3, TICK_MS = 1000, LOG_MAX = 8;

for (const fig of document.querySelectorAll("[data-anycast]")) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nodesEl = fig.querySelector(".ac-nodes");
  const ribEl = fig.querySelector(".ac-rib");
  const logEl = fig.querySelector(".ac-log");
  const runBtn = fig.querySelector('[data-act="run"]');
  let nodes, t, timer = null, userPaused = false;

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  const init = () => {
    nodes = [
      { name: "dns-a", tier: 1, note: "DNS node, host 1" },
      { name: "dns-b", tier: 1, note: "DNS node, host 2" },
      { name: "core", tier: 2, note: "core host recursor, backup" },
    ].map((n) => ({ ...n, healthy: true, announced: true, fails: 0, oks: RISE }));
    t = 0;
    logEl.replaceChildren();
    nodesEl.replaceChildren(...nodes.map((n, i) => {
      const card = el("div", "ac-node");
      card.append(el("strong", "", n.name), el("span", "ac-note", n.note), el("span", "ac-state"));
      const b = el("button", "ac-toggle");
      b.type = "button";
      b.addEventListener("click", () => { nodes[i].healthy = !nodes[i].healthy; render(); });
      card.append(b);
      n.card = card;
      return card;
    }));
    render();
  };

  const best = () => {
    const up = nodes.filter((n) => n.announced);
    if (!up.length) return [];
    const tier = Math.min(...up.map((n) => n.tier));
    return up.filter((n) => n.tier === tier);
  };

  const render = () => {
    for (const n of nodes) {
      n.card.classList.toggle("down", !n.healthy);
      n.card.classList.toggle("withdrawn", !n.announced);
      const s = n.card.querySelector(".ac-state");
      s.textContent = (n.healthy ? "healthy" : "broken")
        + (n.announced ? " · announcing" : " · withdrawn")
        + (!n.healthy && n.announced ? " · check " + n.fails + "/" + FALL + " failed" : "")
        + (n.healthy && !n.announced ? " · check " + n.oks + "/" + RISE + " ok" : "");
      n.card.querySelector(".ac-toggle").textContent = n.healthy ? "Break it" : "Fix it";
    }
    const b = best();
    ribEl.textContent = b.length
      ? "192.0.2.53/32 via " + b.map((n) => n.name).join(" + ") + (b[0].tier > 1 ? " (backup tier)" : b.length > 1 ? " (equal cost)" : "")
      : "no route: the firewall's last resort answers";
  };

  const log = (text, cls) => {
    const li = el("li", cls, "t+" + String(t * 2).padStart(3) + "s  " + text);
    logEl.prepend(li);
    while (logEl.children.length > LOG_MAX) logEl.lastChild.remove();
  };

  const tick = () => {
    t += 1;
    // Health checks.
    for (const n of nodes) {
      if (n.healthy) { n.fails = 0; n.oks = Math.min(RISE, n.oks + 1); } else { n.oks = 0; n.fails = Math.min(FALL, n.fails + 1); }
      if (n.announced && n.fails >= FALL) { n.announced = false; log(n.name + ": " + FALL + " checks failed, route withdrawn", "ac-ev"); }
      if (!n.announced && n.oks >= RISE) { n.announced = true; log(n.name + ": " + RISE + " checks ok, route announced", "ac-ev"); }
    }
    // One query.
    const b = best();
    if (!b.length) log("query answered by the firewall's last resort", "ac-warn");
    else {
      const to = b[Math.floor(Math.random() * b.length)];
      if (to.healthy) log("query → " + to.name + ": answered", "");
      else log("query → " + to.name + ": timeout, client retries", "ac-bad");
    }
    render();
  };

  const play = (on) => {
    clearInterval(timer);
    timer = on ? setInterval(tick, TICK_MS) : null;
    runBtn.textContent = on ? "Pause" : "Run";
  };

  fig.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "run") { userPaused = !!timer; play(!timer); }
    else if (act === "step") { userPaused = true; play(false); tick(); }
    else if (act === "reset") { init(); }
  });

  fig.hidden = false;
  init();
  // Runs by itself only while on screen, and never with reduced motion.
  if (!reduce && "IntersectionObserver" in window) {
    new IntersectionObserver((es) => { for (const e of es) play(e.isIntersecting && !userPaused); }).observe(fig);
  } else {
    play(false);
  }
}
