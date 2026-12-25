// S1, 25.12.2026 — ALLE SÄTZE ALLER MODULE, ÜBER KREUZ : jede Datei hier gehört einem Fenster ; der Lauf liest jeden Satz durch den ganzen Weg von Wily (ohne KI, ohne Schirm).
// Ziel : « g:fz_wer » eine Karte des Büros, « g:… » mehrere mit | getrennt, « pers-f22 » eine Frage, « unterwegs » eine Rückfrage. Rot heißt : eine neue Regel nimmt einem anderen Modul einen Satz weg.
import { beforeAll, describe, expect, it, vi, afterAll } from "vitest"; import fs from "node:fs";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { KARTE, laden, lauf, welt } from "../ma2-sprache-1224/_lauf.js";
schalterLeserSetzen(() => KARTE); afterAll(() => schalterLeserSetzen(null));
const DATEIEN = fs.readdirSync(new URL(".", import.meta.url)).filter((f) => f.endsWith(".js") && !f.endsWith(".test.js"));
let W; beforeAll(async () => { await laden(); W = welt(); });
describe.each(DATEIEN)("%s", (datei) => {
  it("jeder Satz kommt an seinem Ziel an", async () => {
    const saetze = (await import(`./${datei.replace(/\.js$/u, "")}.js`)).default, falsch = [];
    for (const [drole, satz, soll] of saetze) { const r = lauf(satz, drole, W, 0, { app: true }), ziel = r.ziel || []; if (!soll.split("|").some((z) => ziel.includes(z))) falsch.push(`${drole} | ${satz} : ${soll}, kam ${ziel.join(",")} (${String(r.text).slice(0, 60)})`); }
    expect(falsch).toEqual([]);
  }, 600000);   // über tausend Sätze je Datei
});
it("kein Satz steht zweimal mit zwei Zielen", async () => { const da = new Map(), doppelt = []; for (const f of DATEIEN) for (const [d, s, z] of (await import(`./${f.replace(/\.js$/u, "")}.js`)).default) { const k = `${d}|${s.toLowerCase()}`; if (da.has(k) && da.get(k)[0] !== z) doppelt.push(`${k} : ${da.get(k).join(" ")} / ${z} ${f}`); da.set(k, [z, f]); } expect(doppelt).toEqual([]); });
