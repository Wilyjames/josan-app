// ============================================================
//  PERF 05.11.2026 · DISPO (démarrage à froid) — le menu ne recalcule plus
//  sa Zentrale des dizaines de fois par rendu.
//
//  Mesuré (scripts/r355/boot-zeit.mjs, einsatzleiter, 390 px, CPU ×4, build
//  non minifié) : `menueZentrale` ≈ 45 ms par rendu de Dispo. Les réponses
//  de `menueZentrale` / `zentraleVon` sont désormais gardées par CONTENU du
//  NAV. Ce banc tient :
//   ① mêmes réponses que la règle d'avant (copie mot pour mot ci-dessous),
//     sur des NAV tirés des Zentralen réelles ;
//   ② un NAV de même contenu (autre objet) rend la même réponse ; un NAV
//     différent (une entrée en moins, un autre libellé) une réponse neuve ;
//   ③ chaque appel de menueZentrale rend une copie ;
//   ④ le mémo, SANS chronomètre : un NAV dont chaque entrée compte ses
//     lectures — même objet NAV → 0 lecture ; même contenu, autre objet →
//     une seule passe (la clé). La règle d'avant relisait le NAV à chaque appel.
//  Le gain chronométré vit dans dispo-menue-zentrale-zeit.test.js (projet
//  « zeitbaenke », vite.config.js ZEITBAENKE) — revue du train 16.
// ============================================================
import { describe, it, expect } from "vitest";
import { ZENTRALEN, zentraleVon, menueZentrale, menueWorte } from "../../modules/gemeinsam/zentralen.js";

// ---- la règle d'avant, mot pour mot (zentralen.js avant le 05.11.2026) ----
function zentraleVonVorher(view, nav) {
  const kandidaten = ZENTRALEN.filter((z) => z.glieder.some((g) => g.view === view));
  if (kandidaten.length < 2 || !nav) return kandidaten.find((z) => !z.glieder.find((g) => g.view === view).ersatz) || kandidaten[0] || null;
  const worte = menueWorte(nav);
  const sichtbar = (z) => z.glieder.filter((g) => worte[g.view]).length >= (z.einzeln ? 1 : 2);
  const haupt = kandidaten.filter((z) => !z.glieder.find((g) => g.view === view).ersatz);
  const ersatz = kandidaten.filter((z) => z.glieder.find((g) => g.view === view).ersatz);
  return haupt.find(sichtbar) || ersatz.find(sichtbar) || haupt[0] || ersatz[0] || null;
}
function menueZentraleVorher(id, nav) {
  const z = zentraleVonVorher(id, nav);
  if (!z) return null;
  const worte = menueWorte(nav);
  const glieder = z.glieder.filter((g) => worte[g.view] && (g.view === id || (zentraleVonVorher(g.view, nav) || {}).id === z.id)).map((g) => g.view);
  if (!glieder.length) return null;
  return { id: z.id, titel: z.titel, ic: z.ic, linie: z.linie, glieder, kopf: glieder[0] === id };
}

const ALLE = [...new Set(ZENTRALEN.flatMap((z) => z.glieder.map((g) => g.view)))];
let saat = 7; const zufall = () => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat / 2147483648; };
const navAus = (views) => [["Gruppe A", views.slice(0, Math.ceil(views.length / 2)).map((v) => [v, "L-" + v, "•"])],
  ["Gruppe B", views.slice(Math.ceil(views.length / 2)).map((v) => [v, "L-" + v, "•"])]];

describe("PERF 05.11 · Dispo : menueZentrale / zentraleVon gemerkt", () => {
  it("① mêmes réponses que la règle d'avant, sur 200 NAV tirés au sort", () => {
    for (let n = 0; n < 200; n++) {
      const views = ALLE.filter(() => zufall() < 0.6);
      const nav = navAus(views);
      for (const v of [...ALLE, "unbekannt"]) {
        expect(menueZentrale(v, nav), v).toEqual(menueZentraleVorher(v, nav));
        expect(zentraleVon(v, nav), v).toBe(zentraleVonVorher(v, nav));
      }
      expect(zentraleVon(ALLE[n % ALLE.length], null)).toBe(zentraleVonVorher(ALLE[n % ALLE.length], null));
    }
  });
  it("② même contenu → même réponse ; contenu différent → réponse neuve", () => {
    const a = navAus(ALLE), b = navAus(ALLE);
    for (const v of ALLE) expect(menueZentrale(v, b)).toEqual(menueZentrale(v, a));
    const ohne = navAus(ALLE.slice(1));
    for (const v of ALLE) expect(menueZentrale(v, ohne)).toEqual(menueZentraleVorher(v, ohne));
    const umbenannt = navAus(ALLE); umbenannt[0][1][0] = [umbenannt[0][1][0][0], "", "•"];   // libellé vide = hors menu
    for (const v of ALLE) expect(menueZentrale(v, umbenannt)).toEqual(menueZentraleVorher(v, umbenannt));
  });
  it("③ chaque appel rend une copie", () => {
    const nav = navAus(ALLE); const v = ALLE.find((x) => menueZentrale(x, nav));
    const r = menueZentrale(v, nav); r.glieder.push("verändert"); r.kopf = "x";
    expect(menueZentrale(v, nav)).toEqual(menueZentraleVorher(v, nav));
  });
  it("④ le mémo sans chronomètre : même NAV → aucune relecture ; même contenu → une seule passe", () => {
    let lesungen = 0;
    const gezaehlt = (it) => new Proxy(it, { get(t, k, r) { if (k === "0" || k === "1") lesungen += 1; return Reflect.get(t, k, r); } });
    const navGezaehlt = () => navAus(ALLE).map(([titel, items]) => [titel, items.map(gezaehlt)]);
    const eintraege = ALLE.length;
    const a = navGezaehlt();
    for (const v of ALLE) menueZentrale(v, a);
    expect(lesungen, "témoin : le premier passage lit le NAV").toBeGreaterThan(0);
    lesungen = 0;
    for (const v of ALLE) { menueZentrale(v, a); zentraleVon(v, a); }
    expect(lesungen, "même objet NAV").toBe(0);
    const b = navGezaehlt(); lesungen = 0;
    for (const v of ALLE) { menueZentrale(v, b); zentraleVon(v, b); }
    expect(lesungen, "même contenu, autre objet : la clé, une fois").toBeLessThanOrEqual(2 * eintraege);
  });
});
