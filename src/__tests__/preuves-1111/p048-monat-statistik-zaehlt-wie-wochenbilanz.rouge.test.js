// ROUGE VOULU : « Monat & Statistik » ne compte que les Schichten CONFIRMÉES (filtre de paie `wirk.zaehlt`) quand la Wochenbilanz, sous les mêmes libellés, compte le plan — à verdir par la correction dans src/legacy/App.jsx (MonatView, l.12532)
// ============================================================
//  PARCOURS 048 (11.11.2026) · Verwaltung · Controlling → « Monat & Statistik »
//  puis Disposition → « Wochenbilanz », monde de banc local.
//
//  À l'écran, même données, mêmes libellés :
//    Wochenbilanz KW 41 … KW 45 (chaque semaine) : 7 SCHICHTEN · 53:00
//      NETTO-STUNDEN · 5 MITARBEITER · 4 ERFOLGREICH · 1 KRITISCH
//    Monat & Statistik, November 2026 (quatre de ces semaines) :
//      4 EINSÄTZE · 30:00 NETTO-STUNDEN · 1 AKTIVE MITARBEITER ·
//      0 ERFOLGREICH · 0 KRITISCH — et la note dit « Stunden aus dem Plan ».
//  Le mois annonce moins qu'UNE de ses semaines. Seules restent les Ausfall
//  PAYÉS (seuls `zaehlt` sans promesse) : exactement le défaut n°190, corrigé
//  le 16.08 pour la Wochenbilanz et la Wochen-Übersicht (base « geplant »),
//  resté dans MonatView. La raison de l'ancien filtre (n°188 : « le calcul
//  reste sur ce qui COMPTE ») était l'argent ; depuis la liste des modules
//  n°5 (27.10), Monat & Statistik ne calcule plus aucun montant.
//
//  Le banc exécute l'expression RÉELLE de MonatView (lue dans App.jsx, puis
//  évaluée avec les vraies fonctions de lib/woche.js et lib/dates.js) et celle
//  de la Wochenbilanz, sur un mois où rien n'est encore confirmé.
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, weekEinsaetze, allEinsaetze, geplanteSchicht, setBestaetigungsTor, BESTAETIGUNG_PFLICHT_AB } from "../../lib/woche.js";
import { dayDate, monthKey } from "../../lib/dates.js";

const SRC = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const ab = SRC.indexOf("function MonatView(");
const monatAll = /const all=useMemo\(\(\)=>(.+?),\[data\]\);/.exec(SRC.slice(ab, ab + 4000));
const bil = SRC.indexOf("function Bilanz(");
const bilanzE = /const E=useMemo\(\(\)=>(.+?),\[week,abwP\]\);/.exec(SRC.slice(bil, bil + 8000));

const PERDAY = () => Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
function woche(montag) {
  const b = emptyBlock();
  b.pers = [{ perDay: PERDAY() }, { perDay: PERDAY() }];
  for (const d of [0, 1, 2]) { b.titles[d] = "BS-Muster"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", status: "Erfolgreich" }; }
  b.pers[0].perDay = b.pers[0].perDay.map((x, d) => (d <= 2 ? { ...x, funktion: "100 SI", gemeldet: "MA-Eins" } : x));
  b.pers[1].perDay = b.pers[1].perDay.map((x, d) => (d <= 2 ? { ...x, funktion: "100 SI", gemeldet: "MA-Zwei" } : x));
  const tag = `${String(montag.getDate()).padStart(2, "0")}.${String(montag.getMonth() + 1).padStart(2, "0")}-x`;
  return { tag, monday: montag.toISOString(), blocks: [b] };
}
// deux semaines de novembre 2026 (au-delà du Stichtag), rien n'est confirmé
const DATA = { weeks: [woche(new Date(2026, 10, 9)), woche(new Date(2026, 10, 16))], stammdaten: {} };
const mitTor = (fn) => { setBestaetigungsTor({ conf: {}, conf2: {}, ab: BESTAETIGUNG_PFLICHT_AB }); try { return fn(); } finally { setBestaetigungsTor(null); } };

describe("parcours 048 · Monat & Statistik et Wochenbilanz disent le même plan", () => {
  it("les deux expressions se trouvent dans App.jsx", () => {
    expect(monatAll, "MonatView : const all=useMemo(...)").toBeTruthy();
    expect(bilanzE, "Bilanz : const E=useMemo(...)").toBeTruthy();
  });

  it("les Einsätze du mois = la somme des Schichten de ses Wochenbilanzen (rien de confirmé)", () => {
    const monat = mitTor(() => new Function("allEinsaetze", "dayDate", "geplanteSchicht", "data", "return " + monatAll[1])(allEinsaetze, dayDate, geplanteSchicht, DATA));
    const imMonat = monat.filter((e) => monthKey(e.date) === "2026-11");
    const bilanz = mitTor(() => DATA.weeks.flatMap((week) => new Function("weekEinsaetze", "geplanteSchicht", "abwP", "week", "return " + bilanzE[1])(weekEinsaetze, geplanteSchicht, () => false, week)));
    expect(bilanz, "contrôle : la Wochenbilanz voit les 12 Schichten planifiées").toHaveLength(12);
    expect(imMonat.length, "Monat & Statistik doit annoncer les mêmes Einsätze que ses semaines").toBe(bilanz.length);
    expect(new Set(imMonat.map((e) => e.name)).size, "« Aktive Mitarbeiter »").toBe(2);
  });
});
