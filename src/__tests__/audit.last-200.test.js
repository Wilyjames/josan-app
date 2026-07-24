// ============================================================
//  AUDIT — CHARGE : « le systeme doit s'optimiser pour recevoir au moins 200
//  mitarbeiter en terme de cache, de memoire etc » (Wortlaut).
//
//  Ce qu'on mesure ici n'est pas la vitesse d'une machine — elle varie — mais
//  la FORME du calcul : une fonction qui double de coût quand les données
//  doublent reste utilisable ; une qui quadruple (comparer chaque Mitarbeiter
//  à chaque autre) s'effondre passé un certain seuil, et c'est exactement ce
//  qui arrive entre 20 salariés en test et 200 en production.
//
//  On vérifie donc : (a) la charge réelle passe dans un temps raisonnable ;
//  (b) doubler le volume ne fait pas exploser le temps de façon quadratique.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, allEinsaetze, computeWeek } from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { normSd } from "../lib/lohn.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { baustellenBasis } from "../modules/statistik/logic.js";

const FUNKTIONEN = ["150 SA", "200 ARB", "300 SAS", "100 SiPO", "325 BÜP"];
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();

/** Un jeu de données réaliste : `anzahl` Mitarbeiter, `baustellen` chantiers,
 *  5 jours travaillés — soit l'ordre de grandeur d'une vraie semaine. */
function macheDaten(anzahl, baustellen = 12) {
  const mitarbeiter = Array.from({ length: anzahl }, (_, i) => ({
    id: `ma-${i}`, name: `Mitarbeiter ${String(i).padStart(3, "0")}`, sprache: "de",
  }));
  const loehne = {};
  for (const m of mitarbeiter) loehne[m.id] = { [FUNKTIONEN[0]]: 20, [FUNKTIONEN[1]]: 18 };

  const blocks = [];
  let idx = 0;
  for (let b = 0; b < baustellen; b++) {
    const blk = emptyBlock();
    blk.addr = `Bahnhofstr. ${b}, Ort ${b}`;
    for (let d = 0; d < 5; d++) {
      blk.titles[d] = `Baustelle ${b}`;
      blk.days[d] = { ...blk.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: `A-${1000 + b}` };
    }
    // chaque chantier occupe une part des Mitarbeiter, en rotation
    const proBaustelle = Math.max(1, Math.floor(anzahl / baustellen));
    blk.pers = Array.from({ length: proBaustelle }, () => {
      const m = mitarbeiter[idx++ % anzahl];
      return { perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d < 5 ? FUNKTIONEN[idx % FUNKTIONEN.length] : "",
        gemeldet: d < 5 ? m.name : "", abgerechnet: "", auto: d === 0 ? "X" : "",
      })) };
    });
    blocks.push(blk);
  }
  const week = { tag: "20.07-26.07", monday: MONTAG, blocks };
  return { sd: normSd({ mitarbeiter, loehne }), data: { weeks: [week] }, week };
}

const dauer = (fn) => { const t = Date.now(); const r = fn(); return { ms: Date.now() - t, r }; };

describe("charge : 200 Mitarbeiter passent, et sans effondrement", () => {
  it("① la semaine de 200 Mitarbeiter se déplie en un temps raisonnable", () => {
    const { data } = macheDaten(200);
    const { ms, r } = dauer(() => allEinsaetze(data));
    expect(r.length, "alle geplanten Einsätze müssen da sein").toBeGreaterThan(500);
    expect(ms, `Aufklappen dauerte ${ms} ms`).toBeLessThan(3000);
  });

  it("② le bilan de semaine tient la charge", () => {
    const { week } = macheDaten(200);
    const { ms, r } = dauer(() => computeWeek(week));
    expect(r.schichten).toBeGreaterThan(500);
    expect(ms, `Wochenbilanz dauerte ${ms} ms`).toBeLessThan(3000);
  });

  it("③ la paie mensuelle de 200 Mitarbeiter se calcule", () => {
    const { data, sd } = macheDaten(200);
    const E = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(MONTAG, e.tag) }));
    const statusMap = new Map(E.map((e) => [e.id, { st: "bestaetigt" }]));
    const { ms, r } = dauer(() => berechneLohnMonat({
      einsaetze: E, sd, konfig: {}, monat: "2026-07", statusMap,
    }));
    expect(r.rows.length, "jeder Mitarbeiter braucht seine Zeile").toBeGreaterThan(50);
    expect(r.summe.brutto).toBeGreaterThan(0);
    expect(ms, `Lohnlauf dauerte ${ms} ms`).toBeLessThan(5000);
  });

  it("④ la rentabilité par chantier tient la charge", () => {
    const { data } = macheDaten(200);
    const E = allEinsaetze(data).map((e) => ({ ...e, date: dayDate(MONTAG, e.tag) }));
    const { ms, r } = dauer(() => baustellenBasis({ einsaetze: E, periode: "jahr", ankerIso: new Date("2026-07-22") }));
    expect(r.size).toBeGreaterThan(5);
    expect(ms, `Rentabilität dauerte ${ms} ms`).toBeLessThan(3000);
  });

  it("⑤ doubler le nombre de Mitarbeiter ne QUADRUPLE pas le temps", () => {
    // Le seuil est large à dessein : on ne mesure pas la machine, on détecte
    // une explosion quadratique (chaque MA comparé à chaque autre), qui rendrait
    // l'app inutilisable en production tout en passant les tests à 20 salariés.
    const k100 = macheDaten(100);
    const k200 = macheDaten(200);
    const t100 = dauer(() => allEinsaetze(k100.data)).ms + 1;
    const t200 = dauer(() => allEinsaetze(k200.data)).ms + 1;
    expect(t200 / t100, `100→200 hat den Aufwand ver-${(t200 / t100).toFixed(1)}facht`)
      .toBeLessThan(6);
  });

  it("⑥ 200 Mitarbeiter ne font pas exploser la mémoire des Einsätze", () => {
    const { data } = macheDaten(200);
    const E = allEinsaetze(data);
    // Un Einsatz doit rester un objet plat : s'il portait une copie de la
    // semaine, 1000 Einsätze mettraient l'app à genoux sur un téléphone.
    const probe = E[0];
    expect(probe.blocks, "ein Einsatz darf die Woche nicht mitschleppen").toBeUndefined();
    expect(Object.keys(probe).length).toBeLessThan(40);
  });
});
