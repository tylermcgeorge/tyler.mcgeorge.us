// root cause: a small, quiet game for the home-page terminal, loaded only
// when someone types `rootcause`. You are an AI agent investigating an
// outage. The screen is scattered with evidence; bump into each piece to
// read it. One of them is the root cause. Everything is drawn with
// textContent and createElement, never innerHTML.

const AGENT = "@"; // in the site font, and the classic roguelike hero
const GLYPHS = "!$%&*+=?~^:;<>[]{}()/|0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";

// What the agent finds. It is good at this: the jokes are about the
// environment, not the agent.
const EVIDENCE = [
  "A dashboard, all green. You check when it last refreshed: 41 minutes ago.",
  "A change ticket marked \"routine\". You read the diff anyway.",
  "A note from the on-call engineer: \"probably DNS\". You check. It isn't DNS. This time.",
  "A runbook last edited in 2019. Step 4 says \"ask Dave\". You add a comment asking who Dave is.",
  "A 9 GB log file. You search all of it in under a second and move on.",
  "A cron job that runs at 03:00 every night and emails nobody.",
  "A firewall rule with the comment \"temporary\". It is four years old.",
  "An alert that fires every five minutes. Everyone has muted it. You read it: unrelated.",
  "A spreadsheet titled \"source of truth (old)\". You prefer the one in Git.",
  "A chat thread with 140 replies. You summarise it in three lines and attach it to the incident.",
  "A packet capture. The handshake completes cleanly. Not the network, then.",
  "A BGP session: established, with every prefix it should have. You note it and keep looking.",
  "One unlabelled cable in a tidy rack. Suspicious, but innocent.",
  "A YAML file indented with a tab. Not today's problem, but you open a ticket.",
  "The status page says \"All systems operational\". You draft an honest update for a human to approve.",
  "A disk at 97 percent. Not the cause, but it will be next week. You note it.",
  "A pull request titled \"small fix\", 2,300 lines changed. Merged after the outage began, so not this.",
  "A coffee mug labelled \"production\". You leave it exactly where it is.",
  "An expired API token in a test environment. Harmless there. You flag it anyway.",
  "A Terraform plan showing no changes. Reassuring.",
  "A latency graph like a mountain range. The peaks line up with the backups, not the outage.",
  "A sticky note on a monitor: \"don't reboot\". You don't.",
  "A load balancer health check, passing. You confirm it checks something real.",
  "A time server, in sync. The timestamps can be trusted. Good.",
  "Last night's drift report: clean.",
  "A vendor support case from 2023, still \"awaiting customer response\".",
  "Three monitoring tools that disagree. You trust the one that measures from outside.",
  "An old switch in the corner, forwarding packets faithfully since 2011.",
  "A README that says \"see wiki\". The wiki says \"see README\".",
  "Yesterday's configuration backup. You diff it against today's: one changed description.",
  "The rollback plan. It exists, and it was tested. You feel a quiet respect.",
  "A certificate, valid for another 200 days. Not this one.",
  "A message asking for an ETA. You give an honest one.",
  "A queue of 4,000 messages, draining steadily. A symptom, not a cause.",
  "Kernel warnings that have been there since the last upgrade. Old news.",
  "A memory graph with a slow upward slope. A leak, but a slow one. Not today's.",
  "One client retrying very enthusiastically. A symptom.",
  "A feature flag switched on last Tuesday. You check: off in production.",
  "A network diagram, accurate as of the day it was drawn.",
  "A human engineer, also investigating. You share everything you've ruled out so far.",
];

const CAUSES = [
  "an expired certificate on an internal load balancer that nobody remembered owning",
  "an MTU mismatch on a new storage VLAN: small packets pass, large ones vanish",
  "a route-map typo, pushed at 02:14 by a job that had no review step",
  "a full disk on the logging server, so the service stopped while waiting to write its own logs",
  "a connection pool sized for last year's traffic",
];

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const MOVES = {
  up: [0, -1], w: [0, -1], k: [0, -1], "↑": [0, -1],
  down: [0, 1], s: [0, 1], j: [0, 1], "↓": [0, 1],
  left: [-1, 0], a: [-1, 0], h: [-1, 0], "←": [-1, 0],
  right: [1, 0], d: [1, 0], l: [1, 0], "→": [1, 0],
};
const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

window.TermRootCause = {
  // board: an element the game draws in. say(text): a line under it.
  // status(text): the title bar. done(solved): the game ended.
  start({ board, say, status, done, width, height }) {
    const W = Math.max(20, Math.min(width, 60));
    const H = height;
    const items = new Map(); // "x,y" -> { glyph, text, cause, seen }
    const free = () => {
      for (;;) {
        const x = Math.floor(Math.random() * W);
        const y = Math.floor(Math.random() * H);
        if (!items.has(x + "," + y)) return [x, y];
      }
    };
    const n = Math.min(EVIDENCE.length, Math.floor((W * H) / 14));
    const texts = shuffle(EVIDENCE.slice()).slice(0, n - 1);
    const cause = pick(CAUSES);
    const glyphs = shuffle(GLYPHS.split(""));
    texts.forEach((text, i) => { const [x, y] = free(); items.set(x + "," + y, { glyph: glyphs[i % glyphs.length], text }); });
    { const [x, y] = free(); items.set(x + "," + y, { glyph: glyphs[n % glyphs.length], cause: true }); }
    let [ax, ay] = free();
    let moves = 0;
    let examined = 0;
    let tokens = 0; // an estimate: each piece of evidence read is one tool call
    const started = Date.now();
    let over = false;

    const draw = () => {
      const rows = [];
      for (let y = 0; y < H; y++) {
        let row = "";
        for (let x = 0; x < W; x++) {
          const it = items.get(x + "," + y);
          row += x === ax && y === ay ? AGENT : it ? it.glyph : " ";
        }
        rows.push(row);
      }
      // The agent in its own span, so it can be coloured; all text, no HTML.
      board.replaceChildren();
      rows.forEach((row, y) => {
        if (y === ay) {
          board.append(row.slice(0, ax));
          const s = document.createElement("span");
          s.className = "rc-agent";
          s.textContent = AGENT;
          board.append(s, row.slice(ax + 1));
        } else board.append(row);
        if (y < H - 1) board.append("\n");
      });
      status("incident open  ·  evidence examined " + examined + "  ·  moves " + moves);
    };

    // Real time spent playing, in words.
    const elapsed = () => {
      const t = Math.max(1, Math.round((Date.now() - started) / 1000));
      const m = Math.floor(t / 60);
      const sec = t % 60;
      const part = (n, w) => n + " " + w + (n === 1 ? "" : "s");
      return m ? part(m, "minute") + (sec ? " " + part(sec, "second") : "") : part(sec, "second");
    };

    const nearest = () => {
      let best = null;
      for (const [k, it] of items) {
        if (it.seen) continue;
        const [x, y] = k.split(",").map(Number);
        const dist = Math.abs(x - ax) + Math.abs(y - ay);
        if (!best || dist < best.dist) best = { x, y, dist };
      }
      if (!best) return "Nothing left unexamined.";
      const parts = [];
      if (best.y < ay) parts.push(ay - best.y + " up");
      if (best.y > ay) parts.push(best.y - ay + " down");
      if (best.x < ax) parts.push(ax - best.x + " left");
      if (best.x > ax) parts.push(best.x - ax + " right");
      return "Nearest unexamined evidence: " + parts.join(", ") + ".";
    };

    const move = (dx, dy) => {
      const nx = ax + dx;
      const ny = ay + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) { say("The edge of the incident. Nothing out there."); return; }
      moves++;
      const it = items.get(nx + "," + ny);
      // Empty space, or evidence already examined: walk on (so nothing can box
      // the agent or the root cause in).
      if (!it || (it.seen && !it.cause)) { ax = nx; ay = ny; draw(); return; }
      it.seen = true;
      examined++;
      tokens += 1200 + Math.floor(Math.random() * 600);
      if (it.cause) {
        over = true;
        draw();
        say("Root cause: " + cause + ".");
        say("You write up the evidence, open a pull request with the fix, and wait for a human to review it.");
        tokens += 2500; // the write-up and the pull request
        say("Incident resolved in " + elapsed() + ": " + examined + " tool call" + (examined === 1 ? "" : "s") +
          ", about " + (Math.round(tokens / 1000) * 1000).toLocaleString("en-US") + " tokens, " + moves + " moves.");
        done(true);
        return;
      }
      draw();
      say(it.text);
    };

    const input = (raw) => {
      if (over) return;
      const t = raw.trim().toLowerCase();
      if (t === "quit" || t === "q" || t === "exit") { over = true; say("You hand the incident to a human, with your notes."); done(false); return; }
      if (t === "hint") { say(nearest()); return; }
      if (t === "help" || t === "?") {
        say("Move with the arrow keys, w a s d, or h j k l. Bump into things to examine them. n points at the nearest unexamined evidence, ? shows this help, q or Escape leaves.");
        return;
      }
      const m = MOVES[t];
      if (m) move(m[0], m[1]);
      else say("The agent waits for a direction. ? for help.");
    };

    // While the game runs it takes the keyboard, so nothing types into the
    // prompt: arrows, w a s d or h j k l move, n hints, ? helps, q or Escape
    // quits. Other typing is swallowed. Keys with Ctrl, Alt or Cmd, and Tab,
    // go to the browser. Returns true when it used the key.
    const key = (e) => {
      if (over || e.ctrlKey || e.metaKey || e.altKey) return false;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === "Escape" || k === "q") { input("quit"); return true; }
      if (k === "?") { input("help"); return true; }
      if (k === "n") { input("hint"); return true; }
      const dir = KEYS[k] || ("wasdhjkl".includes(k) && k.length === 1 ? k : null);
      if (dir) { input(dir); return true; }
      return k.length === 1 || k === "Enter" || k === "Backspace";
    };

    draw();
    say("An outage. You are the AI agent " + AGENT + ", and everything else on screen is evidence. Bump into things to examine them; one of them is the root cause.");
    say("Move with the arrow keys, w a s d, or h j k l. n for a hint, ? for help, q to leave.");
    return { input, key };
  },
};
