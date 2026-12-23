// ============================================================
//  K3-FIX W1-h · 30.10.2026 — Audit 05-H1 (Client) : « Woche anlegen » et
//  « Woche kopieren » écrivent la semaine NEUVE et l'index, pas les N autres.
//
//  `persistAll`, `addWeek` et `copyWeek` sont pris VERBATIM dans App.jsx
//  (comme le banc R08) et tournent avec un dépôt qui compte ses écritures.
//  ① anlegen sur 20 semaines chargées → writeWeek 1 fois (la neuve), index 1,
//    Stammdaten 0 ; ② kopieren → la cible (+ la source seulement si elle a
//    reçu des ids de ligne) ; ③ les autres appelants : toujours tout.
//  ROUGE SANS LE FIX : App.jsx de ad11ace5f → writeWeek 21 fois.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { revDate, weekTagFor, dateLabel } from "../../lib/dates.js";
import { clean } from "../../lib/format.js";
import { wocheMitNeuenSids } from "../../lib/woche.js";
import { kopieDurchDieTuer } from "../../lib/kopieTuer.js";
import { zeilenIdsVergeben, reihenfolgeFuerKopie } from "../../lib/wochenplanZeilen.js";
import { sperrText } from "../../modules/einsatzsteuerung/logic.js";
import { persistTeile } from "../../lib/planTeilSchreiben.js"; import { kontingentWocheSperre } from "../../lib/planung/kontingentDurchgehend.js";   // n°1051 (22.11) : copyWeek lit kontingentWocheSperre depuis 98d4283796 (clé planung:vertrag_kontingent, AUS → "")

const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
function quelltext(debut, fin) {
  const a = APP.indexOf(debut);
  expect(a, `ancre introuvable : ${debut}`).toBeGreaterThan(-1);
  const b = APP.indexOf(fin, a);
  expect(b, `ancre de fin introuvable : ${fin}`).toBeGreaterThan(a);
  return APP.slice(a + debut.length, b).replace(/(\s*\/\/[^\n]*)+\s*$/, "").trim().replace(/;$/, "");
}
function ausApp(debut, fin, deps) {
  const noms = Object.keys(deps);
  return new Function(...noms, `"use strict"; return (${quelltext(debut, fin)});`)(...noms.map((n) => deps[n]));
}

const montag = (i) => { const m = new Date(2026, 0, 5); m.setDate(m.getDate() + 7 * i); return m; };
const woche = (i) => ({ tag: weekTagFor(montag(i)), monday: montag(i).toISOString(), blocks: [] });

function bank(n = 20) {
  let d = { weeks: Array.from({ length: n }, (_, i) => woche(i)), stammdaten: { mitarbeiter: [] } };
  const zaehler = { index: 0, wochen: [], stammdaten: 0 };
  const planungRepository = {
    writeIndex: async () => { zaehler.index++; },
    writeWeek: async (t) => { zaehler.wochen.push(t); },
  };
  const persistAll = ausApp("const persistAll=", "  // La saisie est protegee", {
    planungRepository, persistTeile, tt: (x) => x, sSet: () => {}, session: null,
    stammdatenSchreiben: async () => { zaehler.stammdaten++; },
    schreibFehlerSatz: (e, s) => s, schreibFehlerText: () => "x",
  });
  const toasts = [];
  const gemeinsam = {
    setData: (fn) => { d = fn(d); }, setWi: () => {}, weekTagFor, revDate, dateLabel, clean, sperrText,
    persistAll, JAHR_MIN: 2000, JAHR_MAX: 2099, tt: (x) => x, toast: (m, a) => toasts.push({ m, a }),
  };
  const addWeek = ausApp("const addWeek=", "  // n°105 : « ce n'est plus", {
    ...gemeinsam, frisch: { current: d }, normSd: (x) => x,
    // d9c0e7cda9 : addWeek lit jahrFrei et la clé AUS plan:woche_jahr_garde (absente = aus).
    jahrFrei: { current: null }, verankerRef: { current: null }, kastenKarte: () => ({}), wocheNichtGelesen: () => false, WOCHE_NICHT_GELADEN_TEXT: "",
  });
  const copyWeek = ausApp("const copyWeek=", "const loadFile=(f)=>{", {
    ...gemeinsam, logEreignis: async () => {}, kopieDurchDieTuer, wocheMitNeuenSids, zeilenIdsVergeben,
    reihenfolgeFuerKopie, kopierRef: { current: null }, verankerRef: { current: null }, kontingentWocheSperre,
  });
  return { addWeek, copyWeek, persistAll, zaehler, etat: () => d, toasts };
}
const warten = () => new Promise((r) => setTimeout(r, 0));

describe("05-H1 · anlegen/kopieren écrivent la seule semaine neuve", () => {
  it("① Woche anlegen (20 geladen) : writeWeek 1×, index 1×, Stammdaten 0×", async () => {
    const b = bank();
    const neu = montag(30);
    expect(b.addWeek(neu.toISOString())).toBe("ok");
    await warten();
    expect(b.zaehler.wochen, "nur die neue Woche").toEqual([weekTagFor(neu)]);
    expect(b.zaehler.index).toBe(1);
    expect(b.zaehler.stammdaten).toBe(0);
    expect(b.etat().weeks.length).toBe(21);
  });

  it("② Woche kopieren (20 geladen, Quelle ohne Zeilen) : nur die Zielwoche", async () => {
    const b = bank();
    b.copyWeek(19);
    await warten();
    expect(b.zaehler.wochen).toEqual([weekTagFor(montag(20))]);
    expect(b.zaehler.index).toBe(1);
    expect(b.zaehler.stammdaten).toBe(0);
  });

  it("②b Quelle bekommt Zeilen-IDs : Quelle + Ziel, sonst nichts", async () => {
    const b = bank();
    const src = b.etat().weeks[19];
    src.blocks = [{ titles: Array(7).fill("B"), days: Array.from({ length: 7 }, () => ({})),
      pers: [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }] }];
    expect(zeilenIdsVergeben(src).vergeben, "Vorbedingung : la source reçoit un id").toBeGreaterThan(0);
    b.copyWeek(19);
    await warten();
    expect([...b.zaehler.wochen].sort()).toEqual([src.tag, weekTagFor(montag(20))].sort());
    expect(b.zaehler.stammdaten).toBe(0);
  });

  it("③ persistAll ohne Auswahl (die anderen Aufrufer) : weiterhin alles", async () => {
    const b = bank(5);
    await b.persistAll(b.etat());
    expect(b.zaehler.wochen.length).toBe(5);
    expect(b.zaehler.stammdaten).toBe(1);
  });

  it("④ persistTeile : leere Auswahl schreibt keine Woche", () => {
    expect(persistTeile({ weeks: [woche(0)] }, { tags: [] })).toEqual({ wochen: [], stammdaten: false });
    expect(persistTeile({ weeks: [woche(0)] }).stammdaten).toBe(true);
  });
});
