// A small fake shell for the home page. Everything it prints comes from
// #term-data (the resume data and the page list). Output is built with
// textContent and createElement only, never innerHTML.
{
  const out = document.getElementById("term-out");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-cmd");
  const dataEl = document.getElementById("term-data");
  const chips = document.querySelector(".chips");
  const title = document.querySelector(".term-bar span");
  const ps1El = document.querySelector(".term-in .ps1");
  if (out && form && input && dataEl && chips) {
    const d = JSON.parse(dataEl.textContent);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Touch screens get the button row; mouse-and-keyboard ones don't (CSS).
    const touch = !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const PS1 = "tyler@mcgeorge:~$";
    const TITLE = title ? title.textContent : "";
    const SHELL_CHIPS = ["help", "whoami", "neofetch", "open resume", "projects", "contact"];
    const RC_CHIPS = ["↑", "↓", "←", "→", "hint", "quit"];
    const GAME_CHIPS = ["look", "inventory", "north", "south", "east", "west", "up", "down", "open mailbox", "read leaflet", "take all", "save", "restore", "quit"];
    const history = [];
    let hpos = 0;
    let game = null; // the running game (Zork or rootcause), while there is one

    // --- storage (private browsing can refuse it) -------------------------
    const store = {
      get(k) { try { return localStorage.getItem(k); } catch { return null; } },
      set(k, v) { try { localStorage.setItem(k, v); } catch { /* fine */ } },
    };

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
    // A command name in the output that runs when tapped (help's list).
    const runLink = (name, label) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "run";
      b.dataset.cmd = name;
      b.textContent = label || name;
      return b;
    };
    const scroll = () => { out.scrollTop = out.scrollHeight; };
    // How many characters fit on one line of the terminal right now.
    const cols = () => {
      const probe = span("", "0".repeat(10));
      probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre";
      out.appendChild(probe);
      const ch = probe.getBoundingClientRect().width / 10 || 8;
      probe.remove();
      const cs = getComputedStyle(out);
      return Math.floor((out.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / ch);
    };
    const setChips = (list) => {
      chips.replaceChildren(...list.map((c) => {
        const b = document.createElement("button");
        b.type = "button";
        b.dataset.cmd = c;
        b.textContent = c;
        return b;
      }));
    };
    const setPrompt = (text) => { if (ps1El) ps1El.textContent = text; };

    // --- easter eggs ------------------------------------------------------
    // Each hidden command counts once; `eggs` keeps score in this browser.
    const EGGS = ["xyzzy", "sudo", "rm", "vim", "exit", "fortune", "traceroute", "ssh", "neon", "zork", "scramble", "rootcause"];
    const found = new Set((store.get("eggs") || "").split(",").filter((e) => EGGS.includes(e)));
    const egg = (name) => {
      if (found.has(name)) return;
      found.add(name);
      store.set("eggs", [...found].join(","));
      line(span("egg", "★ easter egg " + found.size + "/" + EGGS.length + " found"));
    };

    const neon = (on) => {
      document.documentElement.classList.toggle("neon", on);
      store.set("neon", on ? "1" : "");
    };
    if (store.get("neon")) neon(true);

    const FORTUNES = [
      "It's always DNS. Except when it's MTU.",
      "There is no cloud. It's just someone else's VLAN.",
      "A change window is a promise you make to your future self.",
      "The network is reliable, said nobody who tested failover.",
      "If it isn't in git, it didn't happen.",
      "BGP: the protocol that runs the internet on trust and good intentions.",
      "Spanning tree has never once been the problem. Probably.",
      "Every outage is a lesson. Some lessons are expensive.",
      "Rule one of the change window: have a rollback. Rule two: test it.",
      "Layer 8 issue detected. Please reboot the user.",
    ];

    // --- twisty-puzzle scrambles (random moves, WCA-style notation) ----------
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const cubeScramble = (size) => {
      const faces = ["U", "D", "L", "R", "F", "B"];
      const axis = { U: 0, D: 0, L: 1, R: 1, F: 2, B: 2 };
      const widths = size >= 7 ? ["", "w", "3w"] : size >= 4 ? ["", "w"] : [""];
      const length = { 2: 9, 3: 20, 4: 40, 5: 60, 6: 80, 7: 100 }[size] || 20;
      const moves = [];
      let last = null, prev = null;
      while (moves.length < length) {
        const f = pick(faces);
        // Not the same face twice, nor a third turn on one axis (U D U).
        if (f === last || (last && prev && axis[f] === axis[last] && axis[last] === axis[prev])) continue;
        const w = pick(widths);
        moves.push((w === "3w" ? "3" + f + "w" : f + w) + pick(["", "'", "2"]));
        prev = last;
        last = f;
      }
      return moves;
    };
    const megaminxScramble = () => {
      const lines = [];
      for (let i = 0; i < 7; i++) {
        const m = [];
        for (let j = 0; j < 10; j++) m.push((j % 2 ? "D" : "R") + pick(["++", "--"]));
        m.push(pick(["U", "U'"]));
        lines.push(m.join(" "));
      }
      return lines;
    };

    // --- commands ---------------------------------------------------------
    const targets = () => [...d.pages, ...d.projects];
    const find = (name) => {
      const n = (name || "").replace(/^~?\/?/, "").replace(/\/$/, "").replace(/^projects\//, "").toLowerCase();
      return targets().find((t) => t.name.toLowerCase() === n);
    };

    // The one file in ~: the plain-text resume, fetched and printed line by
    // line (textContent only). cat, less and more all print it, then scroll
    // back to its first line so it reads from the top.
    const TXT = "resume.txt";
    const isTxt = (name) => (name || "").replace(/^(~|\.)?\/?/, "").toLowerCase() === TXT;
    const show = (cmd, args) => {
      if (!isTxt(args[0])) {
        if (find(args[0])) cmds.open.run(args);
        else if (!args[0]) line(cmd + ": missing file name. Try ", span("k", cmd + " " + TXT), ".");
        else line(cmd + ": " + args[0] + ": No such file or directory");
        return;
      }
      fetch(d.resumeTxt)
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then((text) => {
          let first = null;
          for (const l of text.replace(/\s+$/, "").split("\n")) {
            const p = line(l || " ");
            first = first || p;
          }
          if (cmd === "less") line(span("dim", "(END)"));
          out.scrollTop += first.getBoundingClientRect().top - out.getBoundingClientRect().top - 8;
        })
        .catch(() => { line(cmd + ": " + TXT + ": could not read it just now. It's at ", link(d.resumeTxt, d.resumeTxt), "."); scroll(); });
    };

    const cmds = {
      help: {
        about: "list commands",
        run() {
          for (const [name, c] of Object.entries(cmds)) {
            if (!c.hidden) line(runLink(name), " ".repeat(Math.max(1, 10 - name.length)), c.about);
          }
          line(span("dim", "Tab completes, ↑ and ↓ walk the history."));
          line(span("dim", "Not every command is listed. "), span("k", "eggs"), span("dim", " keeps score."));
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
          p.appendChild(link(d.resumeTxt, TXT));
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
            ["role", "network team lead"],
            ["core", "Cisco 3850 · Juniper SRX"],
            ["compute", "Proxmox ×2 · k3s"],
            ["storage", "TrueNAS, ZFS"],
            ["dns", "BGP anycast, 4 tiers"],
            ["config", "git, every bit of it"],
            ["likes", "orange, monospace"],
          ];
          // Art and info side by side only when the terminal is wide enough
          // for both; otherwise (phones) the info alone. Lines never wrap.
          const width = Math.max(...art.map((a) => a.length)) + 1;
          const need = width + Math.max(...info.map(([k, v]) => 9 + v.length));
          const showArt = cols() >= need;
          for (let i = 0; i < Math.max(art.length, info.length); i++) {
            const [k, v] = info[i] || ["", ""];
            if (!showArt && !k && !v) continue;
            line(showArt ? span("art", (art[i] || "").padEnd(width)) : "", k ? span("k", (k + ":").padEnd(9)) : "", v).classList.add("nowrap");
          }
          const sw = line();
          for (const c of ["c1", "c2", "c3", "c4", "c5", "c6"]) sw.appendChild(span("sw " + c, "███"));
        },
      },
      hobbies: {
        about: "off the clock",
        run() {
          for (const h of d.hobbies) {
            line(span("k", h.name));
            const p = line(span("dim", "  " + h.text));
            if (h.url) p.append(" ", link(h.url, h.linkText || h.url));
          }
        },
      },
      zork: {
        about: "play Zork I (Infocom, 1980)",
        run() { startZork(); },
      },
      rootcause: {
        about: "an outage, an AI agent, and a lot of evidence",
        run() { startRootCause(); },
      },
      clear: { about: "clear the screen", run() { out.replaceChildren(); } },
      history: {
        about: "commands so far",
        run() { history.forEach((h, i) => line(span("dim", String(i + 1).padStart(3) + "  "), h)); },
      },

      // Unlisted.
      eggs: {
        hidden: true,
        run() {
          line("easter eggs found: ", span("k", found.size + "/" + EGGS.length));
          if (found.size === EGGS.length) line("All of them. You'd make a good network engineer: you poked at everything.");
          else line(span("dim", "Try the things you'd try on a real shell, an old cheat code, and something for cubers."));
        },
      },
      echo: { hidden: true, run(args) { line(args.join(" ")); } },
      date: { hidden: true, run() { line(new Date().toString()); } },
      pwd: { hidden: true, run() { line("/home/tyler"); } },
      cd: {
        hidden: true,
        run(args) {
          const a = args[0];
          // Home, up, root or back: there's only ~ here, so stay put, like a shell.
          if (!a || /^(~\/?|\.{1,2}\/?|\/|-|\/home\/tyler\/?)$/.test(a)) return;
          if (isTxt(a)) line("cd: " + a + ": Not a directory");
          else if (find(a)) cmds.open.run([a]);
          else line("cd: " + a + ": No such file or directory");
        },
      },
      cat: { hidden: true, run(args) { show("cat", args); } },
      less: { hidden: true, run(args) { show("less", args); } },
      more: { hidden: true, run(args) { show("more", args); } },
      xyzzy: { hidden: true, run() { line("A hollow voice says: \"Wrong cave. Try ", span("k", "zork"), ".\""); egg("xyzzy"); } },
      sudo: { hidden: true, run() { line("tyler is not in the sudoers file. This incident will be reported."); egg("sudo"); } },
      rm: { hidden: true, run() { line("rm: nice try. Every change here goes through a pull request."); egg("rm"); } },
      exit: { hidden: true, run() { line("There is no exit. Try ", span("k", "open resume"), "."); egg("exit"); } },
      vim: { hidden: true, run() { line("You are now in vim. Just kidding: no ", span("k", ":q!"), " needed here."); egg("vim"); } },
      robotfindskitten: {
        hidden: true,
        run() {
          line("robotfindskitten: the original zen simulation, by Leonard Richardson, 1997. GPL, and still going: ",
            link("https://codeberg.org/robotfindskitten/robotfindskitten", "codeberg.org/robotfindskitten"), ".");
          line(span("dim", "Here, an AI agent is looking for something else. Try "), span("k", "rootcause"), span("dim", "."));
        },
      },
      emacs: { hidden: true, run() { line("emacs: a fine operating system, lacking only a good editor. Try ", span("k", "vim"), "."); } },
      fortune: {
        hidden: true,
        run() { line(span("k", FORTUNES[Math.floor(Math.random() * FORTUNES.length)])); egg("fortune"); },
      },
      ssh: {
        hidden: true,
        run(args) {
          line("ssh: connect to host " + (args[0] || "tyler") + " port 22: Connection refused");
          line(span("dim", "(It only listens on the management VLAN. Good try, though.)"));
          egg("ssh");
        },
      },
      traceroute: {
        hidden: true,
        run(args) {
          const hops = ["your-router.lan", "isp-edge.example", "a-very-long-cable", "edge.mcgeorge.us", "traefik", "k3s", "nginx", "tyler.mcgeorge.us"];
          line("traceroute to " + (args[0] || "tyler.mcgeorge.us") + ", 30 hops max");
          hops.forEach((h, i) => line(String(i + 1).padStart(2) + "  " + h.padEnd(22) + (1.2 + i * 2.7).toFixed(1) + " ms"));
          egg("traceroute");
        },
      },
      scramble: {
        hidden: true,
        run(args) {
          const want = (args[0] || "3x3").toLowerCase();
          if (/^mega/.test(want)) {
            line(span("k", "Megaminx"), span("dim", " scramble:"));
            for (const l of megaminxScramble()) line(l);
          } else {
            const size = parseInt(want, 10);
            if (!(size >= 2 && size <= 7)) { line("scramble: try 3x3, 5x5, 7x7 or megaminx"); return; }
            line(span("k", size + "×" + size), span("dim", " scramble:"));
            line(cubeScramble(size).join(" "));
          }
          line(span("dim", "Good luck."));
          egg("scramble");
        },
      },
      ping: { hidden: true, run(args) { line("PING " + (args[0] || "tyler") + ": 64 bytes, time=0.042 ms. It's up."); } },
      neon: {
        hidden: true,
        run() {
          const on = !document.documentElement.classList.contains("neon");
          neon(on);
          line(on ? "NEON MODE: ON. Welcome to 1986. (Same again, or neon, to turn it off.)" : "Neon mode off. Back to the present.");
          egg("neon");
        },
      },
    };

    // --- games ---------------------------------------------------------------
    // Each game is its own script, loaded (with its integrity hash) only when
    // someone starts it.
    const loadScript = (src, integrity) => new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.integrity = integrity;
      s.onload = resolve;
      s.onerror = () => reject(new Error("could not load the game"));
      document.head.appendChild(s);
    });

    // --- Zork ---------------------------------------------------------------
    const gameText = (text) => {
      // The game ends its output with a ">" prompt; ours is on the input line.
      const lines = text.replace(/\n>$/, "").replace(/^\n/, "").split("\n");
      for (const l of lines) line(span("game", l || " "));
      scroll();
    };
    const endGame = (message) => {
      game = null;
      if (title) title.textContent = TITLE;
      setPrompt(PS1);
      setChips(SHELL_CHIPS);
      line(message);
      scroll();
    };
    const endZork = (err) => endGame(err ? "zork: the game stopped: " + err.message : "Back in the shell. Thanks for playing.");
    const startZork = async () => {
      line(span("dim", "Zork I by Infocom. Source released under the MIT License, 2025: "), link(d.zorkLicense, "license"));
      line(span("dim", "Type commands like "), span("k", "open mailbox"), span("dim", touch ? ", or tap them. " : ". "), span("k", "save"), span("dim", " keeps one slot in this browser. "), span("k", "quit"), span("dim", " to leave."));
      egg("zork");
      try {
        if (!window.TermZork) await loadScript(d.zork, d.zorkIntegrity);
        game = { input: () => {} };
        setPrompt(">");
        setChips(GAME_CHIPS);
        game = await window.TermZork.start({
          story: d.zorkStory,
          print: gameText,
          status: (room, score, moves) => { if (title) title.textContent = room + "  ·  score " + score + "  ·  moves " + moves; },
          done: endZork,
        });
      } catch (e) {
        endZork(e);
      }
    };

    // --- root cause (rootcause.js) -------------------------------------------
    // The board is one element kept at the bottom of the output; what the
    // agent finds is printed just above it.
    const startRootCause = async () => {
      try {
        if (!window.TermRootCause) await loadScript(d.rootcause, d.rootcauseIntegrity);
      } catch (e) {
        line("rootcause: " + e.message);
        return;
      }
      line(span("dim", "After "), link("https://codeberg.org/robotfindskitten/robotfindskitten", "robotfindskitten"),
        span("dim", " (Leonard Richardson, 1997), the original zen simulation."));
      const board = document.createElement("pre");
      board.className = "rc-board";
      board.setAttribute("aria-hidden", "true");
      out.appendChild(board);
      setPrompt(">");
      setChips(RC_CHIPS);
      game = window.TermRootCause.start({
        board,
        width: cols(),
        height: 9,
        say: (text) => { out.insertBefore(line(span("game", text)), board); scroll(); },
        status: (text) => { if (title) title.textContent = text; },
        done: (solved) => {
          if (solved) egg("rootcause");
          endGame("Back in the shell.");
        },
      });
      scroll();
    };

    // --- input --------------------------------------------------------------
    const run = (raw) => {
      const text = raw.trim();
      if (game) {
        const echo = line(span("ps1", ">"), " " + text);
        echo.classList.add("cmdline");
        const board = out.querySelector(".rc-board:last-of-type");
        if (game.key && board) out.insertBefore(echo, board);
        game.input(text);
        scroll();
        return;
      }
      line(span("ps1", PS1), " " + text).classList.add("cmdline");
      if (!text) { scroll(); return; }
      history.push(text);
      hpos = history.length;
      const [name, ...args] = text.split(/\s+/);
      const c = cmds[name.toLowerCase()];
      if (c) c.run(args);
      else line(name + ": command not found. Try ", span("k", "help"), ".");
      scroll();
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      run(input.value);
      input.value = "";
    });
    input.addEventListener("keydown", (e) => {
      // A game that takes keys (rootcause's arrows) gets them first.
      if (game && game.key && game.key(e)) { e.preventDefault(); scroll(); return; }
      if (e.key === "ArrowUp" && history.length && !game) {
        e.preventDefault();
        hpos = Math.max(0, hpos - 1);
        input.value = history[hpos];
      } else if (e.key === "ArrowDown" && history.length && !game) {
        e.preventDefault();
        hpos = Math.min(history.length, hpos + 1);
        input.value = history[hpos] || "";
      } else if (e.key === "Tab" && input.value && !game) {
        const words = input.value.split(/\s+/);
        const pool = words.length > 1 ? [...targets().map((t) => t.name), TXT] : Object.keys(cmds).filter((k) => !cmds[k].hidden);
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
    chips.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-cmd]");
      if (b) run(b.dataset.cmd);
    });
    // A click in the output focuses the prompt (not on load: that would open
    // the keyboard on phones).
    out.addEventListener("click", (e) => {
      const b = e.target.closest("button.run");
      if (b) { run(b.dataset.cmd); return; }
      if (!(e.target instanceof HTMLAnchorElement) && !window.getSelection().toString()) input.focus();
    });

    // The old cheat code, anywhere on the page: ↑ ↑ ↓ ↓ ← → ← → B A.
    const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let kpos = 0;
    document.addEventListener("keydown", (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      kpos = k === KONAMI[kpos] ? kpos + 1 : k === KONAMI[0] ? 1 : 0;
      if (kpos === KONAMI.length) {
        kpos = 0;
        // Toggles, like the command: enter it again to turn neon off.
        if (!game) { input.value = ""; cmds.neon.run(); scroll(); }
        else neon(!document.documentElement.classList.contains("neon"));
      }
    });

    // --- boot -------------------------------------------------------------
    setChips(SHELL_CHIPS);
    out.replaceChildren();
    line(span("dim", "TylerOS 1.0 (tty1) · type "), span("k", "help"), span("dim", touch ? ", or tap a command below" : ""));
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
