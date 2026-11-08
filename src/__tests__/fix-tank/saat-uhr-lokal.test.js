// FIX-TANK 08.11 · source du bug « same key » (FIX-HEUTE 5b12) : le semis B3 (modules/demo/maB3Palette.js, mitUhr) remplaçait
// globalThis.Date pendant ses écritures ; un écran qui rendait à ce moment-là lisait une fausse date (Heute « Ab morgen », 13 cases).
// Le semis écrit maintenant avec l'horloge du monde et ré-horodate ensuite state:material (umstempeln).
// ① Pendant CHAQUE écriture du semis, Date est le Date d'origine et Date.now() celui de l'horloge du monde.
// ② Le magasin porte les heures des images (comme avant), et ce qui existait avant l'écriture garde son heure, même sous horloge figée.
// Mutants : une substitution globale de Date pendant les écritures (l'ancien mitUhr) → ROUGE ; l'ancien mitUhr remis dans la source → ROUGE.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { setDemo, aufSchreiben, sGet, sSet } from "../../lib/storage.js";
import { seedMaterial, umstempeln } from "../../modules/demo/maB3Palette.js";
import { MATERIAL_KEY } from "../../modules/material/repository.js";

const SRC = readFileSync(fileURLToPath(new URL("../../modules/demo/maB3Palette.js", import.meta.url)), "utf8");
const ohneKommentar = (q) => q.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const ersetztDate = (q) => /\b(globalThis|window|self|global)\s*\.\s*Date\s*=(?!=)/.test(ohneKommentar(q)) || /(^|[^.\w])Date\s*=(?!=)/m.test(ohneKommentar(q));

// L'ancien mécanisme, tel qu'il était (pour le mutant dynamique).
async function altesMitUhr(iso, fn) {
  const Echt = globalThis.Date; const fest = new Echt(iso).getTime();
  class Fest extends Echt { constructor(...a) { if (a.length) super(...a); else super(fest); } static now() { return fest; } }
  globalThis.Date = Fest;
  try { return await fn(); } finally { globalThis.Date = Echt; }
}

/** Lance `lauf` et relève, à chaque écriture du magasin, si Date est l'original et si Date.now() suit l'horloge du monde. */
async function uhrBleibt(lauf) {
  const Echt = globalThis.Date; const echtNow = Echt.now.bind(Echt);
  const fehler = []; let n = 0;
  const weg = aufSchreiben(() => {
    n += 1;
    const d = Math.abs(Date.now() - echtNow());
    if (globalThis.Date !== Echt) fehler.push("Date remplacé");
    else if (d > 5000) fehler.push("Date.now() décalé de " + d + " ms");
  });
  try { await lauf(); } finally { weg(); }
  return { ok: n > 0 && fehler.length === 0, n, fehler };
}

const ERWARTET = [
  ["ausgabe", "mat-palette-handlampe", "2026-11-02T05:20:00.000Z"], ["ausgabe", "mat-palette-signalhorn", "2026-11-02T05:20:00.000Z"],
  ["ausgabe", "mat-palette-funkgeraet", "2026-11-06T05:40:00.000Z"], ["ausgabe", "mat-palette-absperrgitter", "2026-10-28T08:00:00.000Z"],
  ["rueckgabe", "mat-palette-kabeltrommel", "2026-11-05T08:10:00.000Z"], ["rueckgabe", "mat-palette-absperrgitter", "2026-11-03T14:10:00.000Z"],
];
const RG = [["akzeptiert", "2026-11-05T08:10:00.000Z"], ["abgelehnt", "2026-11-04T14:40:00.000Z"], ["akzeptiert", "2026-11-03T14:10:00.000Z"]];

afterEach(() => { vi.useRealTimers(); });
// Un magasin vide avant chaque semis, comme seedAlles (le magasin de démo survit d'un test à l'autre).
const leer = async () => { setDemo(true); await sSet(MATERIAL_KEY, { inventar: [], bewegungen: [], rueckgaben: [] }); };

describe("Semis B3 · aucune substitution globale de Date", () => {
  it("① pendant chaque écriture du semis Material, Date est l'original et Date.now() suit l'horloge du monde", async () => {
    await leer();
    const r = await uhrBleibt(() => seedMaterial());
    expect(r.fehler).toEqual([]); expect(r.n).toBeGreaterThan(10); expect(r.ok).toBe(true);
  });
  it("② le magasin porte les heures des images ; ce qui existait avant garde son heure", async () => {
    await leer();
    const t0 = Date.now(); await seedMaterial();
    const M = await sGet(MATERIAL_KEY, null);
    expect(M.bewegungen.slice(0, 6).map((b) => [b.typ, b.artikelId, b.ts])).toEqual(ERWARTET);
    expect(M.rueckgaben.map((x) => [x.status, x.createdAt])).toEqual(RG);
    expect(M.inventar.every((a) => Date.parse(a.createdAt) >= t0 - 1000)).toBe(true);   // les fiches d'article ne sont pas antidatées
  });
  it("② bis — sous une horloge FIGÉE (comme Playwright), même résultat, et les fiches gardent l'heure du monde", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:00:00Z"));
    await leer();
    const r = await uhrBleibt(() => seedMaterial());
    expect(r.ok).toBe(true);
    const M = await sGet(MATERIAL_KEY, null);
    expect(M.bewegungen.slice(0, 6).map((b) => [b.typ, b.artikelId, b.ts])).toEqual(ERWARTET);
    expect(M.rueckgaben.map((x) => [x.status, x.createdAt])).toEqual(RG);
    expect(M.inventar.map((a) => a.createdAt)).toEqual(M.inventar.map(() => "2026-11-09T09:00:00.000Z"));
  });
  it("umstempeln : seul ce qui est né dans la fenêtre change (chaîne ou nombre), le reste est intact", () => {
    const vor = { l: [{ id: "a", ts: "2026-11-08T10:00:00.000Z" }] };
    const nach = { l: [{ id: "a", ts: "2026-11-08T10:00:00.000Z" }, { id: "b", ts: "2026-11-08T10:00:00.000Z", n: Date.parse("2026-11-08T10:00:00Z"), m: 30 }] };
    const t = Date.parse("2026-11-08T10:00:00Z"), z = Date.parse("2026-11-02T05:20:00Z");
    expect(umstempeln(nach, vor, t, t, z)).toEqual({ l: [{ id: "a", ts: "2026-11-08T10:00:00.000Z" }, { id: "b", ts: "2026-11-02T05:20:00.000Z", n: z, m: 30 }] });
  });
  it("la source n'assigne Date nulle part", () => { expect(ersetztDate(SRC)).toBe(false); });
  it("mutant : une substitution globale de Date pendant les écritures (l'ancien mitUhr), ROUGE", async () => {
    await leer();
    const r = await uhrBleibt(() => altesMitUhr("2026-11-02T05:20:00Z", () => seedMaterial()));
    expect(globalThis.Date.now()).toBeGreaterThan(Date.parse("2026-11-08T00:00:00Z"));   // l'horloge est rendue
    expect(r.ok).toBe(false);
  });
  it("mutant : l'ancien mitUhr remis dans la source, ROUGE", () => {
    expect(ersetztDate(SRC + "\n" + altesMitUhr.toString())).toBe(true);
  });
});
