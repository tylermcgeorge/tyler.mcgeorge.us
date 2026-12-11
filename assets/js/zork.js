// Runs Zork I in the home-page terminal. Loaded only when someone types
// `zork`. The game is Infocom's original story file (Microsoft released the
// Zork I source under the MIT License in 2025: static/games/zork1-LICENSE.txt);
// the interpreter is JSZM, in the public domain (vendor/jszm.js, from
// github.com/DLehenbauer/jszm at 1c953fd).
import JSZM from "./vendor/jszm.js";

const READ = Symbol("read");
const SAVE_KEY = "zork1-save";

const toB64 = (u8) => {
  let s = "";
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

window.TermZork = {
  // print(text): game output, newlines included.
  // status(room, score, moves): the status line, before each prompt.
  // done(error?): the game quit (or broke).
  async start({ story, print, status, done }) {
    const res = await fetch(story);
    if (!res.ok) throw new Error("could not load the story file (" + res.status + ")");
    const game = new JSZM(new Uint8Array(await res.arrayBuffer()));
    let buf = "";
    let finished = false;

    game.print = function* (text) { buf += text; };
    game.read = function* () { return yield READ; };
    game.updateStatusLine = function* (room, a, b) { status(room, a, b); };
    // SAVE and RESTORE keep one slot in this browser's local storage.
    game.save = function* (data) {
      try { localStorage.setItem(SAVE_KEY, toB64(data)); return true; } catch { return false; }
    };
    game.restore = function* () {
      try { const s = localStorage.getItem(SAVE_KEY); return s ? fromB64(s) : null; } catch { return null; }
    };

    const it = game.run();
    const flush = () => { if (buf) { print(buf); buf = ""; } };
    const step = (value) => {
      if (finished) return;
      let r;
      try {
        r = it.next(value);
      } catch (e) {
        finished = true;
        flush();
        done(e);
        return;
      }
      flush();
      if (r.done) { finished = true; done(); }
    };
    step();
    return { input: (text) => step(text) };
  },
};
