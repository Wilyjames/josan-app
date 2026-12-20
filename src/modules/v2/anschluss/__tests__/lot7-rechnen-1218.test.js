// V2-RACCORD LOT 7 (plan 1217) — 16.4 : progression, interruption, réponse partielle qualifiée, résultat tardif ignoré, mesure.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { grosseWelt } from "../mess/grosseWelt.js";
import { rechnenSchrittweise, neueAnfrage, fortschrittText, _rechnenPauseSetzen } from "../rechnen.js";
import { lauf, _laufLeeren, _laufZaehler, echteDoppelbelegungen, echterVergleich, echteKrise, abgeleitetDa } from "../echt.js";
import { SYNC_SCHWELLE } from "../Fortschritt.jsx";

const HEUTE = "2026-12-15";
const sofort = () => Promise.resolve();
const MITTEL = () => grosseWelt({ kaesten: 12, personen: 36, seed: 7, doppelt: 0.1 });
beforeEach(() => _laufLeeren());
afterEach(() => _rechnenPauseSetzen(null));

describe("① l'état réaliste inventé", () => {
  it("déterministe, aucun nom réel, la forme de l'app", () => {
    const a = grosseWelt({ seed: 3 }), b = grosseWelt({ seed: 3 });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(grosseWelt({ seed: 4 }))).not.toBe(JSON.stringify(a));
    expect(a.masse).toMatchObject({ kaesten: 30, personen: 90 });
    expect(a.masse.schichten).toBeGreaterThan(SYNC_SCHWELLE);
    const namen = a.sd.mitarbeiter.map((m) => m.kuerzel);
    expect(namen.every((k) => /^MA-\d{3}$/.test(k))).toBe(true);
    expect(a.weeks[0].blocks).toHaveLength(30);
  });
});

describe("② le calcul par étapes", () => {
  it("fertig : progression monotone jusqu'à 1, textes « n von m · … », mêmes résultats que le calcul direct", async () => {
    const s = MITTEL();
    const p = [];
    const e = await rechnenSchrittweise(s, { heute: HEUTE, pause: sofort, fortschritt: (x) => p.push(x) });
    expect(e).toMatchObject({ status: "fertig", teilweise: false, fehlt: [], hinweis: null });
    expect(p.map((x) => x.schritt)).toEqual(p.map((_, i) => i + 1));
    expect(p.at(-1).anteil).toBe(1);
    expect(p[0].von).toBe(3 + e.doppelt.gesamt);
    expect(fortschrittText(p[0])).toBe(`1 von ${p[0].von} · Plan gelesen und geprüft`);
    expect(p.every((x) => x.rechnungsId === e.rechnungsId)).toBe(true);
    expect(Object.values(e.dauer).every((d) => d >= 0)).toBe(true);
    const direkt = MITTEL();   // même contenu, nouvel objet : calcul direct indépendant
    expect(echteDoppelbelegungen(direkt, { heute: HEUTE }).faelle).toEqual(e.doppelt.faelle);
    expect(echterVergleich(direkt, { heute: HEUTE }).varianten).toEqual(e.vergleich.varianten);
    expect(echteKrise(direkt, { heute: HEUTE }).titel).toBe(e.krise.titel);
  });
  it("ce qui est calculé reste dans le cache partagé : les écrans relisent sans recalcul", async () => {
    const s = MITTEL();
    const e = await rechnenSchrittweise(s, { heute: HEUTE, pause: sofort });
    const l = lauf(s, { heute: HEUTE });
    expect(abgeleitetDa(l, "doppelt") && abgeleitetDa(l, "vergleich")).toBe(true);
    expect(echterVergleich(s, { heute: HEUTE })).toBe(e.vergleich);
    expect(echteDoppelbelegungen(s, { heute: HEUTE }).faelle).toBe(e.doppelt.faelle);
    expect(_laufZaehler()).toBe(1);
  });
  it("interruption après le premier résultat : réponse PARTIELLE qualifiée, la Lage est là", async () => {
    let stopp = false;
    const e = await rechnenSchrittweise(MITTEL(), { heute: HEUTE, pause: sofort, abbruch: () => stopp, fortschritt: () => { stopp = true; } });
    expect(e.status).toBe("abgebrochen");
    expect(e.teilweise).toBe(true);
    expect(e.lage.summe.schichten).toBeGreaterThan(0);
    expect(e.doppelt).toMatchObject({ geprueft: 0, teilweise: true });
    expect(e.doppelt.gesamt).toBeGreaterThan(0);
    expect(e.vergleich).toBeNull();
    expect(e.krise).toBeNull();
    expect(e.hinweis).toBe("Teilergebnis: Doppelbelegungen, Vergleich P1, Krise nicht gerechnet.");
    expect(JSON.stringify(e.hinweis)).not.toMatch(/\b0\b/);
  });
  it("une demande plus récente : l'ancienne est « veraltet », son résultat ignoré", async () => {
    const a1 = neueAnfrage();
    const p = rechnenSchrittweise(MITTEL(), { heute: HEUTE, pause: sofort, anfrage: a1 });
    const a2 = neueAnfrage();
    const e = await p;
    expect(a1.aktuell()).toBe(false);
    expect(a2.aktuell()).toBe(true);
    expect(e.status).toBe("veraltet");
    expect(e.hinweis).toMatch(/^Veraltet: eine neuere Anfrage gilt/);
  });
  it("la pause des bancs est réglable et revient au tour de boucle", async () => {
    let n = 0;
    _rechnenPauseSetzen(() => { n += 1; return Promise.resolve(); });
    const e = await rechnenSchrittweise(MITTEL(), { heute: HEUTE });
    expect(n).toBe(2 + e.doppelt.gesamt);
    _rechnenPauseSetzen(null);
  });
});

describe("③ la mesure 16.4 (générée par script)", () => {
  const R = join(process.cwd());
  it("MESSUNG-16-4.md existe, généré, p50/p95 des trois tailles, cibles jugées", () => {
    const f = join(R, "docs/v2-1217/perf/MESSUNG-16-4.md");
    expect(existsSync(f)).toBe(true);
    const t = readFileSync(f, "utf8");
    expect(t).toMatch(/GÉNÉRÉ par `node scripts\/v2-mess\/messen.mjs`/);
    for (const g of ["klein", "realistisch", "groß"]) expect(t).toContain(g);
    expect(t).toMatch(/erstes Ergebnis p50 \/ p95/);
    expect(t).toMatch(/(erreicht|nicht erreicht) \(\d+ ms\)/);
    expect(t).not.toMatch(/\d+ h\b/);
  });
  it("modules du lot : ni réseau ni écriture", () => {
    for (const f of ["rechnen.js", "Fortschritt.jsx", "mess/grosseWelt.js"]) expect(readFileSync(join(R, "src/modules/v2/anschluss", f), "utf8")).not.toMatch(/fetch\(|supabase|\.insert\(|\.rpc\(/);
  });
});
