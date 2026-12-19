// V2 · C2-ZIEL-HAUS (I17) — concept 8.1 « les deux utilisent les mêmes règles et le même état de départ » : les appelants du
// jumeau inversé (choixWelt, strategieWelt, reelWelt ; moteurs strategie, gewinn, rahmen, probe ; versprechen) passent par
// `sucheFuer()` (ansicht/haus/hausSchalter.js), clé concept:v2_ziel_haus_1219.
//  ① clé AUS : `sucheFuer()` EST `zielSuche` (même fonction) et chaque appelant rend la même sortie, à l'octet, qu'avec
//     zielSuche passé à la main.
//  ② clé AN : `zielSucheHaus` ; sur les 400 mondes du banc kreuz-8-1-1219, 0 variante refusée par le calcul direct
//     (repos de la maison des deux côtés), et rien de ce que le direct juge possible n'est perdu.
//  ③ chaque appelant utilise vraiment la recherche reçue (plus aucun appel direct à zielSuche hors varianten/hausregeln).
// Données INVENTÉES (codes A–D, P0–P7, V0–V3). À lancer sous TZ=UTC ET TZ=Europe/Berlin.
import fsRoh from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { schichtSegment } from "../../../kern/index.js";
import { gesamtPruefen } from "../../../szenario/gesamt.js";
import { zielSuche } from "../../../ziel/varianten.js";
import { zielSucheHaus } from "../../../ziel/hausregeln.js";
import { strategieVergleich } from "../../../ziel/strategie.js";
import { gewinnRechnen } from "../../../ziel/gewinn.js";
import { erwerbWirkung } from "../../../ziel/rahmen.js";
import { belastungsprobe } from "../../../ziel/probe.js";
import { belegteEntlastung } from "../../../versprechen/versprechen.js";
import { abwaegungTafel, abwaegungsWelt } from "../../choix/choixWelt.js";
import { strategieTafel, uebungsWelt } from "../../inverse/strategieWelt.js";
import { V2_ZIEL_HAUS, zielHausAn, sucheFuer } from "../hausSchalter.js";
import { alsWelt, zufallsZustand } from "../../../ziel/__tests__/_kreuzWelt.js";
// I158i (C2-BANCS-C2-SANS-PAIE) : le parcours ne voit JAMAIS un fichier de paie, donc ne le lit pas. PAIE_REGEL = copie exacte de
// scripts/paie-garde.mjs:15 (reprise/c-paie-scripts-1219 @ 6389f71fe3), insensible à la casse ; même filtre que gardeFs (l.29).
const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const istPaie = (p) => PAIE_REGEL.test(String(p).split("\\").join("/"));
const fs = { ...fsRoh, readdirSync: (d, o) => fsRoh.readdirSync(d, o).filter((e) => !istPaie(`${d}/${typeof e === "string" ? e : e.name}`)) };

const SEG = schichtSegment("2026-12-14", "22:00", "06:00");
const SEG2 = schichtSegment("2026-12-15", "22:00", "06:00");
const SEG3 = schichtSegment("2026-12-15", "14:00", "21:00");
const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);
const mandat = (z, neue = null) => ({ id: "kreuz", ziel: { neue: neue || z.engagements.filter((e) => !e.fest).map((e) => e.engagementId) },
  geschuetzt: neue ? [] : z.engagements.filter((e) => e.fest).map((e) => e.engagementId), hebel: ["intern"], robustheit: [], empfaenger: { entscheider: "Geschäftsführung" } });
const HEUTE = "2026-12-14";
const json = (x) => JSON.stringify(x);
const karte = (wert) => schalterLeserSetzen(wert == null ? null : () => ({ [V2_ZIEL_HAUS]: wert }));
afterEach(() => schalterLeserSetzen(null));
// les écrans lisent la clé ; les moteurs purs reçoivent la recherche en option `suche` (aucun appelant écran aujourd'hui)
const ECRANS = ["abwaegungTafel", "strategieTafel"];

/** Les appelants, chacun avec la recherche donnée (undefined = défaut de l'appelant). */
function appelants(suche) {
  const o = suche ? { suche } : {};
  const ub = uebungsWelt(HEUTE);
  const aw = abwaegungsWelt();
  const z = zufallsZustand(7, { SEG, SEG2, SEG3 });
  const extra = [{ id: "X", label: "Übung", ressourcen: [{ typ: "person", id: "PX", verfuegbar: [SEG, SEG2, SEG3], eigenschaften: { funktionen: ["R", "SI"], hebel: "intern", bestaetigt: true } }] }];
  return {
    abwaegungTafel: abwaegungTafel({ ...o }),
    strategieTafel: strategieTafel({ heute: HEUTE, ...o }),
    strategieVergleich: strategieVergleich({ ...ub, heute: HEUTE, horizontTage: 30, optionen: [], ...o }),
    gewinnRechnen: gewinnRechnen({ mandat: mandat(z), zustand: z, aktionen: extra, ...o }),
    erwerbWirkung: erwerbWirkung({ mandat: mandat(z), zustand: z, aktionen: extra, ...o }),
    belastungsprobe: belastungsprobe(aw.mandat, aw.zustand, aw.mandat.robustheit, { ...o }),
    belegteEntlastung: belegteEntlastung({ mandat: mandat(z), zustand: z, aktionen: extra, ...o }),
  };
}

describe("concept 8.1 · clé concept:v2_ziel_haus_1219 AUS : sortie identique à l'octet", () => {
  for (const wert of [undefined, "aus", "AN", true, ""]) {
    it(`carte ${wert === undefined ? "absente" : JSON.stringify(wert)} : sucheFuer() est zielSuche lui-même`, () => {
      karte(wert);
      expect(zielHausAn()).toBe(false);
      expect(sucheFuer()).toBe(zielSuche);
    });
  }
  it("carte illisible (le lecteur jette) : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(sucheFuer()).toBe(zielSuche);
  });
  it("chaque appelant, clé AUS, rend la même sortie qu'avec zielSuche passé à la main (JSON identique)", () => {
    const a = appelants(undefined), b = appelants(zielSuche);
    for (const k of Object.keys(a)) expect(json(a[k]), k).toBe(json(b[k]));
  });
});

describe("concept 8.1 · clé AN : le jumeau inversé prend les règles de la maison", () => {
  it("carte « an » : sucheFuer() est zielSucheHaus, et chaque appelant suit", () => {
    karte("an");
    expect(zielHausAn()).toBe(true);
    expect(sucheFuer()).toBe(zielSucheHaus);
    const a = appelants(undefined), b = appelants(zielSucheHaus);
    for (const k of ECRANS) expect(json(a[k]), k).toBe(json(b[k]));
  });
  it("carte « an » : les moteurs purs (ziel/, versprechen/) ne lisent aucune clé — ils gardent zielSuche tant qu'on ne leur passe rien", () => {
    karte("an");
    const a = appelants(undefined), b = appelants(zielSuche);
    for (const k of Object.keys(a).filter((x) => !ECRANS.includes(x))) expect(json(a[k]), k).toBe(json(b[k]));
  });

  it("400 mondes du banc kreuz-8-1-1219, sans `regeln` : 0 variante refusée par le calcul direct, 0 possible perdu", () => {
    const suche = sucheFuer(true);
    let varianten = 0, blockiert = 0, vorher = 0;
    const sens1 = [], sens2 = [];
    for (const seed of SEEDS) {
      const z = zufallsZustand(seed, { SEG, SEG2, SEG3 });
      const pruefen = (r, liste) => { for (const v of r.varianten) {
        if (!v.abgedeckt.length) continue;
        const ids = [...new Set(v.zuteilungen.map((x) => x.ressourceId))];
        const g = gesamtPruefen(alsWelt(z, { nur: ids, engagements: v.abgedeckt }));
        const nein = g.jeEngagement.filter((x) => x.zustand === "nicht_moeglich").map((x) => x.engagementId);
        if (liste) { varianten += 1; if (nein.length) liste.push(`${seed}:${v.key}:${nein.join("")}`); } else if (nein.length) vorher += 1;
      } };
      pruefen(suche(mandat(z), z), sens1);
      pruefen(zielSuche(mandat(z), z), null);                // clé AUS : l'écart d'origine, mesuré sur les mêmes mondes
      const g = gesamtPruefen(alsWelt(z));
      if (g.jeEngagement.some((x) => x.zustand === "nicht_moeglich")) blockiert += 1;
      const ok = g.jeEngagement.filter((x) => x.zustand !== "nicht_moeglich").map((x) => x.engagementId);
      if (ok.length && !suche(mandat(z, ok), z).varianten.some((v) => ok.every((id) => v.abgedeckt.includes(id)))) sens2.push(`${seed}:${ok.join("")}`);
    }
    expect(sens1).toEqual([]);
    expect(sens2).toEqual([]);
    expect(varianten).toBeGreaterThan(250);
    expect(blockiert).toBeGreaterThan(50);
    expect(vorher).toBeGreaterThan(0);                       // clé AUS : le banc voit bien l'écart que la clé corrige
  });
});

describe("concept 8.1 · branchement : chaque appelant passe par la recherche reçue", () => {
  it("une recherche espion est appelée par chaque appelant", () => {
    const zaehler = {};
    for (const k of Object.keys(appelants(undefined))) {
      let n = 0;
      const spion = (...a) => { n += 1; return zielSuche(...a); };
      appelants(spion)[k];
      zaehler[k] = n;
    }
    for (const [k, n] of Object.entries(zaehler)) expect(n, k).toBeGreaterThan(0);
  });
  it("plus aucun appel direct à zielSuche( hors varianten.js et hausregeln.js ; reelWelt passe par sucheFuer", () => {
    const wurzel = path.resolve(__dirname, "../../../../../..");
    const V2 = path.join(wurzel, "src/modules/v2");
    const alle = (d) => fs.readdirSync(d).flatMap((n) => { const p = path.join(d, n); return fs.statSync(p).isDirectory() ? (n === "__tests__" ? [] : alle(p)) : /\.(m?js|jsx)$/.test(n) ? [p] : []; });
    // C2-INTEGRATION : ansicht/zwilling/zielUebung.js est un fichier du compte 1 (reprise/p-audit-09-10-1218, identique à l'octet) — il passera par sucheFuer côté compte 1 (BESOIN COMPTE 1).
    const treffer = alle(V2).filter((f) => !/ziel\/(varianten|hausregeln)\.js$/.test(f) && !/ansicht\/zwilling\/zielUebung\.js$/.test(f))
      .filter((f) => fs.readFileSync(f, "utf8").split("\n").some((l) => !/^\s*(\/\/|\*)/.test(l) && /\bzielSuche\(/.test(l)));
    expect(treffer.map((f) => path.relative(V2, f))).toEqual([]);
    const reel = fs.readFileSync(path.join(V2, "ansicht/inverse/reelWelt.js"), "utf8");
    expect((reel.match(/suche = sucheFuer\(\)/g) || []).length).toBe(2);
  });
});
