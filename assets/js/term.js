// A small fake shell for the home page. Everything it prints comes from
// #term-data (the resume data and the page list). Output is built with
// textContent and createElement only, never innerHTML.
{
  const out = document.getElementById("term-out");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-cmd");
  const dataEl = document.getElementById("term-data");
  if (out && form && input && dataEl) {
    const d = JSON.parse(dataEl.textContent);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const PS1 = "tyler@mcgeorge:~$";
    const history = [];
    let hpos = 0;

    // --- output helpers ---------------------------------------------------
    const line = (...parts) => {
      const p = document.createElement("p");
      for (const part of parts) {
        if (part instanceof Node) p.appendChild(part);
        else p.appendChild(document.createTextNode(String(part)));
      }
      out.appendChild(p);
      return p;
    };
    const span = (cls, text) => {
      const s = document.createElement("span");
      s.className = cls;
      s.textContent = text;
      return s;
    };
    const link = (href, text) => {
      const a = document.createElement("a");
      a.href = href;
      a.textContent = text;
      return a;
    };
    const pre = (text) => {
      const p = document.createElement("pre");
      p.textContent = text;
      out.appendChild(p);
    };
    const scroll = () => { out.scrollTop = out.scrollHeight; };

    // --- commands ---------------------------------------------------------
    const targets = () => [...d.pages, ...d.projects];
    const find = (name) => {
      const n = (name || "").replace(/^~?\/?/, "").replace(/\/$/, "").replace(/^projects\//, "").toLowerCase();
      return targets().find((t) => t.name.toLowerCase() === n);
    };

    const cmds = {
      help: {
        about: "list commands",
        run() {
          for (const [name, c] of Object.entries(cmds)) {
            if (!c.hidden) line(span("k", name.padEnd(10)), c.about);
          }
          line(span("dim", "Tab completes, ↑ and ↓ walk the history."));
        },
      },
      whoami: {
        about: "who I am",
        run() {
          line(span("k", d.name), ", " + d.headline.toLowerCase() + ". " + d.location + ".");
          line(d.summary);
        },
      },
      about: {
        about: "the short version, in plain words",
        run() { for (const para of d.about.split(/\n\s*\n/)) line(para.trim()); },
      },
      ls: {
        about: "list what's here",
        run() {
          const p = line();
          for (const t of d.pages) { p.appendChild(link(t.url, t.name + "/")); p.appendChild(document.createTextNode("  ")); }
        },
      },
      open: {
        about: "open a page: open resume, open homelab, …",
        run(args) {
          const t = find(args[0]);
          if (!t) { line("open: no such page: " + (args[0] || "") + ". Try ", span("k", "ls"), "."); return; }
          line("opening ", span("k", t.title), " …");
          setTimeout(() => { window.location.href = t.url; }, reduce ? 0 : 350);
        },
      },
      resume: {
        about: "the resume, in brief",
        run() {
          line(span("k", d.name), " · " + d.headline);
          for (const j of d.jobs) line(span("dim", j.dates.padEnd(20)), j.role + " · " + j.company);
          line(link(d.pages[0].url, "full resume"), "   ", link(d.pdf, "PDF"));
        },
      },
      projects: {
        about: "write-ups",
        run() {
          for (const p of d.projects) { line(link(p.url, p.name)); line(span("dim", "  " + p.desc)); }
        },
      },
      contact: {
        about: "how to reach me",
        run() {
          line(span("dim", "email     "), link("mailto:" + d.email, d.email));
          for (const l of d.links) if (!/mcgeorge\.us/.test(l.url)) line(span("dim", l.label.toLowerCase().padEnd(10)), link(l.url, l.url.replace(/^https?:\/\/(www\.)?/, "")));
        },
      },
      neofetch: {
        about: "system information",
        run() {
          // An 80s sunset over a grid.
          const art = [
            "     .-''''-.     ",
            "   .'        '.   ",
            "  /____________\\  ",
            " |______________| ",
            "  \\____________/  ",
            "==================",
            " / / / | \\ \\ \\   ",
            "/ / /  |  \\ \\ \\  ",
          ];
          const info = [
            ["", "tyler@mcgeorge"],
            ["", "--------------"],
            ["role", "network engineer, team lead"],
            ["core", "Cisco 3850 · Juniper SRX"],
            ["compute", "Proxmox ×2 · k3s"],
            ["storage", "TrueNAS, ZFS"],
            ["dns", "BGP anycast, 4 tiers"],
            ["config", "git, every bit of it"],
            ["likes", "orange, fixed-width fonts"],
          ];
          for (let i = 0; i < Math.max(art.length, info.length); i++) {
            const [k, v] = info[i] || ["", ""];
            line(span("art", (art[i] || "").padEnd(20)), k ? span("k", k + ": ") : "", v);
          }
          const sw = line();
          for (const c of ["c1", "c2", "c3", "c4", "c5", "c6"]) sw.appendChild(span("sw " + c, "███"));
        },
      },
      clear: { about: "clear the screen", run() { out.replaceChildren(); } },
      history: {
        about: "commands so far",
        run() { history.forEach((h, i) => line(span("dim", String(i + 1).padStart(3) + "  "), h)); },
      },
      echo: { hidden: true, run(args) { line(args.join(" ")); } },
      date: { hidden: true, run() { line(new Date().toString()); } },
      pwd: { hidden: true, run() { line("/home/tyler"); } },
      cd: { hidden: true, run(args) { if (args[0]) cmds.open.run(args); } },
      cat: { hidden: true, run(args) { if (find(args[0])) cmds.open.run(args); else line("cat: " + (args[0] || "") + ": No such file"); } },
      sudo: { hidden: true, run() { line("tyler is not in the sudoers file. This incident will be reported."); } },
      rm: { hidden: true, run() { line("rm: nice try. Every change here goes through a pull request."); } },
      exit: { hidden: true, run() { line("There is no exit. Try ", span("k", "open resume"), "."); } },
      vim: { hidden: true, run() { line("You are now in vim. Just kidding: ", span("k", ":q"), " is not needed here."); } },
      ping: { hidden: true, run(args) { line("PING " + (args[0] || "tyler") + ": 64 bytes, time=0.042 ms. It's up."); } },
    };

    const run = (raw) => {
      const text = raw.trim();
      const p = line(span("ps1", PS1), " " + text);
      p.classList.add("cmdline");
      if (!text) { scroll(); return; }
      history.push(text);
      hpos = history.length;
      const [name, ...args] = text.split(/\s+/);
      const c = cmds[name.toLowerCase()];
      if (c) c.run(args);
      else line(name + ": command not found. Try ", span("k", "help"), ".");
      scroll();
    };

    // --- input ------------------------------------------------------------
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      run(input.value);
      input.value = "";
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" && history.length) {
        e.preventDefault();
        hpos = Math.max(0, hpos - 1);
        input.value = history[hpos];
      } else if (e.key === "ArrowDown" && history.length) {
        e.preventDefault();
        hpos = Math.min(history.length, hpos + 1);
        input.value = history[hpos] || "";
      } else if (e.key === "Tab" && input.value) {
        const words = input.value.split(/\s+/);
        const pool = words.length > 1 ? targets().map((t) => t.name) : Object.keys(cmds).filter((k) => !cmds[k].hidden);
        const hits = pool.filter((w) => w.startsWith(words[words.length - 1].toLowerCase()));
        if (hits.length === 1) {
          e.preventDefault();
          words[words.length - 1] = hits[0];
          input.value = words.join(" ") + (words.length === 1 ? " " : "");
        } else if (hits.length > 1) {
          e.preventDefault();
          line(span("dim", hits.join("  ")));
          scroll();
        }
      }
    });
    for (const b of document.querySelectorAll(".chips button")) {
      b.addEventListener("click", () => run(b.dataset.cmd));
    }
    // A click in the output focuses the prompt (not on load: that would open
    // the keyboard on phones).
    out.addEventListener("click", (e) => {
      if (!(e.target instanceof HTMLAnchorElement) && !window.getSelection().toString()) input.focus();
    });

    // --- boot -------------------------------------------------------------
    out.replaceChildren();
    line(span("dim", "TylerOS 1.0 (tty1) · type "), span("k", "help"), span("dim", ", or tap a command below"));
    const first = "whoami";
    if (reduce) {
      run(first);
    } else {
      let i = 0;
      const tick = () => {
        input.value = first.slice(0, ++i);
        if (i < first.length) setTimeout(tick, 90);
        else setTimeout(() => { input.value = ""; run(first); }, 250);
      };
      setTimeout(tick, 500);
    }
  }
}
