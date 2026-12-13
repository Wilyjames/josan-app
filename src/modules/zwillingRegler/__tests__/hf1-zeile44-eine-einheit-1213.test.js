// ============================================================
//  HF1 · LIGNE 44 DU TABLEAU (13.12.2026) — « L'ÉCART REMONTE DANS UNE SEULE UNITÉ ».
//  Écart Q1 (q1-kapitel-3 › #44) : « deux calculs d'heures divergents — Lücke ketteVoll > ketteWahrRechnen ; forfait 8 h ».
//  Sous `fix:stundenkette_wahrheit_1213` :
//   · le Leitstand complet (ketteVoll avec les magasins lus) et la Kette der Stunde (ketteWahrRechnen) rendent, pour la même
//     période, LES MÊMES heures maillon par maillon (Ist, offen, Verlust) et la même Lücke — une Schicht « nicht
//     durchgeführt » est perdue au maillon 4 dans les deux (elle était planifiée) ;
//   · les heures d'un fait du Regelkreis d'un profil = les heures des Schichten qu'il nomme (faktTrifft, le lecteur de la
//     chaîne) ; aucune Schicht nommée → pas d'heures, jamais le forfait de 8 h mélangé aux heures mesurées.
//  Témoins : clé AUS → les deux calculs d'hier (Leitstand sans magasins : Lücke 1.052 h ; forfait 8 h « geschätzt »).
//  Données inventées (hotfix-kette-1213.welt.js), aucun nom réel, aucune donnée de paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import * as W from "./hotfix-kette-1213.welt.js";
import { setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { ketteVoll } from "../leitstand/kette.js";
import { nurFreigabeStatus, nurIstErfasst } from "../leitstand/laden.js";
import { profilZieleVoll, stundenVoll } from "../leitstand/ziele.js";
import { bedingungsEinsaetze } from "../stundenKette.js";
import { ketteWahrMessen, ketteWahrRechnen, zeitraum } from "../kettePremium/wahrheit.js";

const R1 = (x) => Math.round(x * 10) / 10;
const schalter = (an) => { const k = an ? { "fix:stundenkette_wahrheit_1213": "an" } : {}; schalterLeserSetzen(() => k); _readFromFuerBank(k); };
const Z = zeitraum(W.HEUTE);
beforeAll(() => { setBestaetigungsTor(W.bestaetigungsTor()); });
afterAll(() => { setBestaetigungsTor(null); setDurchfuehrung({}); });
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); setDurchfuehrung({}); });

const er = () => W.erfasst();
const leitstand = () => { const e = er(); setDurchfuehrung(e.durch);
  return ketteVoll(W.wochen(), { lnState: W.lnState(), istState: nurFreigabeStatus(e.ist), bis: W.HEUTE, stand: W.JETZT,
    wahr: { durch: e.durch, ist: nurIstErfasst(e.ist), anwesen: e.anwesen } }).kette; };
const kette = () => ketteWahrRechnen(ketteWahrMessen(W.wochen(), { von: Z.von, bis: W.HEUTE, ...er(), ln: W.lnState() }));
// la Leitstand montre « Ist » (wirksam − offen) quand des heures sont offen, sinon wirksam (gliedAnzeige)
const istVon = (g) => (g.offen > 0 ? g.ist : g.wirksam);

describe("ligne 44 · Leitstand et Kette der Stunde : les mêmes heures, maillon par maillon", () => {
  it("clé AN : Ist, offen et Verlust égaux aux maillons 1 à 5 ; même Lücke", () => {
    schalter(true);
    const ls = leitstand(), kd = kette();
    for (const nr of [1, 2, 3, 4, 5]) {
      const a = ls.glieder.find((g) => g.nr === nr), b = kd.glieder[nr - 1];
      expect([nr, R1(istVon(a)), R1(a.offen || 0), R1(a.verlust || 0)]).toEqual([nr, b.wirksam, b.offen, b.verlust]);
    }
    expect(ls.luecke).toBe(kd.luecke);
  });
  it("une Schicht « nicht durchgeführt » est perdue au maillon 4 dans les deux vues (elle était planifiée)", () => {
    schalter(true);
    const ls = leitstand(), kd = kette();
    expect(ls.glieder.find((g) => g.nr === 4).verlust).toBe(kd.glieder[3].verlust);
    expect(kd.glieder[3].verlust).toBeGreaterThan(0);
  });
  it("témoin, clé AUS : le Leitstand d'hier (sans magasins) compte « pas constaté » comme perte — l'écart que Q1 fige", () => {
    schalter(false);
    setDurchfuehrung(er().durch);
    const alt = ketteVoll(W.wochen(), { lnState: W.lnState(), bis: W.HEUTE }).kette;
    expect(alt.luecke).toBeGreaterThan(kette().luecke);
  });
});

describe("ligne 44 · les heures d'un fait : celles de ses Schichten, jamais un forfait", () => {
  const EINS = () => bedingungsEinsaetze(W.wochen(), "2026-12-07");   // les Schichten mesurées (wocheMessen) dès le 07.12
  it("clé AN : un fait sans Schicht nommée n'a pas d'heures (plus de 8 h « geschätzt »)", () => {
    schalter(true);
    const r = profilZieleVoll("einsatzleiter", { gelesen: true, aufgaben: [{ id: "a", regel: "schicht_problem", text: "x", aktion: { view: "plan" } }] }, { heute: W.HEUTE, einsaetze: [] });
    expect(r.aktionen[0].stunden).toBe(null);
    expect(r.aktionen[0].stundenArt).toBe(null);
    expect(r.stundenArt).not.toBe("geschaetzt");
  });
  it("clé AN : un fait qui nomme ses Schichten (betroffen) porte leurs heures du plan", () => {
    schalter(true);
    const e = EINS().filter((x) => x.baustelle === W.BAUSTELLEN.A);
    expect(e.length).toBeGreaterThan(1);
    const x0 = e[0];
    const fall = { regel: "schicht_problem", person: txt(x0.e.name), betroffen: [{ sid: x0.sid, name: txt(x0.e.name) }] };
    expect(stundenVoll(fall, e)).toEqual({ h: R1(x0.stunden), art: "plan" });
  });
  it("témoin, clé AUS : le forfait d'hier (8 h, geschätzt)", () => {
    schalter(false);
    const r = profilZieleVoll("einsatzleiter", { gelesen: true, aufgaben: [{ id: "a", regel: "schicht_problem", text: "x", aktion: { view: "plan" } }] }, { heute: W.HEUTE, einsaetze: [] });
    expect(r.aktionen[0]).toMatchObject({ stunden: 8, stundenArt: "geschaetzt" });
  });
});

function txt(v) { return (v == null ? "" : String(v)).trim(); }
