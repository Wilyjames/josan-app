// ============================================================
//  R3.5.5 · EXT-27 · H2 (28.10.2026) — DER APP-CHUNK LÄDT, WÄHREND DIE MASKE RUHT.
//  Gemessen (scripts/r355/boot-zeit.mjs, 390 CPU ×4) : `App-*.js` (390 KB gz,
//  1,3 MB roh) startete erst mit dem Token (3378–4079 ms, Auswertung bis
//  ≈ 4412 ms) ; erst danach die erste Datenlesung. Die Maske steht ab ≈ 1,2 s,
//  wer sich anmeldet, braucht den Chunk ohnehin.
//   ① `imLeerlauf` ruft im Leerlauf auf (requestIdleCallback, Frist), sonst
//     per setTimeout ; das Abbrechen verhindert den Aufruf ;
//   ② AuthGate : ohne Sitzung (`session === null`, die Maske) wird
//     `appVorladen` über `imLeerlauf` angestoßen — dasselbe import() wie beim
//     Token, nur früher ;
//   ③ der Chunk-Vorlauf bleibt einmalig (`appVorgeladen`).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("R3.5.5 · H2 : App-Chunk im Leerlauf der Maske", () => {
  it("① imLeerlauf : requestIdleCallback mit Frist, sonst setTimeout, abbrechbar", async () => {
    const { imLeerlauf } = await import("../lib/imLeerlauf.js");
    const ric = vi.fn((f) => { ric.f = f; return 7; }); const cic = vi.fn();
    vi.stubGlobal("window", { requestIdleCallback: ric, cancelIdleCallback: cic });
    const fn = vi.fn();
    const stop = imLeerlauf(fn, 1500);
    expect(ric).toHaveBeenCalledWith(expect.any(Function), { timeout: 1500 });
    ric.f(); expect(fn).toHaveBeenCalledTimes(1);
    stop(); expect(cic).toHaveBeenCalledWith(7);

    vi.unstubAllGlobals(); vi.stubGlobal("window", {}); vi.useFakeTimers();
    const fn2 = vi.fn(); imLeerlauf(fn2, 1500);
    vi.advanceTimersByTime(400); expect(fn2).toHaveBeenCalledTimes(1);
    const fn3 = vi.fn(); const s3 = imLeerlauf(fn3, 1500); s3();
    vi.advanceTimersByTime(2000); expect(fn3).not.toHaveBeenCalled();
  });

  it("② AuthGate stößt appVorladen auf der Maske an", () => {
    const AUTH = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");
    expect(AUTH).toMatch(/import \{ imLeerlauf \} from "\.\/lib\/imLeerlauf\.js"/);
    expect(AUTH).toMatch(/useEffect\(\(\) => \{ if \(session !== null\) return undefined; return imLeerlauf\(appVorladen, \d+\); \}, \[session\]\);/);
  });

  it("③ einmalig : appVorgeladen bleibt die Sperre", () => {
    const AUTH = fs.readFileSync(path.join(process.cwd(), "src/AuthGate.jsx"), "utf8");
    expect(AUTH).toMatch(/const appVorladen = \(\) => \{ if \(appVorgeladen\) return; appVorgeladen = true;/);
  });
});
