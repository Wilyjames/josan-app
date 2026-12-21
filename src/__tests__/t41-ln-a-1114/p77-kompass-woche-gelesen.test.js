// ============================================================
//  TRAIN 41 · P3 P77 — KOMPASS : PAS DE FAUX « LN OHNE ZUORDNUNG » POUR UNE
//  SEMAINE NON LUE (reprise de fix/cockpit-k10-kompass-name @1ff24099c1,
//  Cockpit-Test K10.3s + K3-PRÜFER-L).
//   ① AUS : la file d'hier — l'upload d'une semaine non lue est compté ;
//   ② AN : toutes les semaines lues → l'upload est rangé ;
//   ③ AN : seule la semaine ouverte lue → l'upload de l'autre semaine
//      n'est PAS « ohne Zuordnung » (rouge sans le patch) ;
//   ④ AN : semaine lue, Kasten disparu du plan → reste signalé, jamais
//      nommé par sa clé interne ;
//   ⑤ AN : semaine LUE sans aucun Kasten (lue des `weeks`) → l'orphelin reste ;
//   ⑥ AN : menu (seule la semaine 26.10 lue) → l'upload du 05.10 reste dehors.
//  Données inventées, préfixe « TEST-T41 ». Aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { postfachLesen, postfachQuellen } from "../../modules/ln/postfach.js";
import { lnKompassNurGelesenSetzen, klassischPlanWoche, ohneZuordnungGemessen } from "../../modules/ln/kompassWoche.js";

const P = "TEST-T41";
const kasten = (weekTag, bi, tage, titel) => ({ key: `${weekTag}|${bi}`, weekTag, bi, titel, kunde: `${P} Kunde`, anr: `A-${bi}`, tage });
const OFFEN = kasten("26.10-01.11.26", 0, { 0: "2026-10-26" }, `${P} Baustelle offen`);
const ALT = kasten("05.10-11.10.26", 0, { 0: "2026-10-05" }, `${P} Baustelle alt`);
const KLASSISCH = { "05.10-11.10.26|0|0": { st: "eingereicht", ts: "2026-10-06T08:00:00.000Z", fileId: "f1", fname: `${P}-scan.pdf` } };
const quellen = (kaesten) => postfachQuellen(postfachLesen({ dokumente: [], klassisch: KLASSISCH, kaesten }));

afterEach(() => lnKompassNurGelesenSetzen(null));

describe("P3 P77 · la file « ohne Zuordnung » du Kompass", () => {
  it("① AUS (défaut) : la file d'hier, l'upload de la semaine non lue est compté", () => {
    lnKompassNurGelesenSetzen(false);
    expect(quellen([OFFEN]).lnScanOhneZuordnung).toHaveLength(1);
  });
  it("② AN : toutes les semaines lues, l'upload est rangé", () => {
    lnKompassNurGelesenSetzen(true);
    expect(quellen([OFFEN, ALT]).lnScanOhneZuordnung).toEqual([]);
  });
  it("③ AN : seule la semaine ouverte lue, l'upload du 05.10 n'est PAS « ohne Zuordnung »", () => {
    lnKompassNurGelesenSetzen(true);
    expect(quellen([OFFEN]).lnScanOhneZuordnung).toEqual([]);
  });
  it("④ AN : semaine lue, Kasten disparu du plan : reste signalé, jamais par sa clé interne", () => {
    lnKompassNurGelesenSetzen(true);
    const liste = quellen([OFFEN, kasten("05.10-11.10.26", 3, { 0: "2026-10-05" }, `${P} anderer Kasten`)]).lnScanOhneZuordnung;
    expect(liste).toHaveLength(1);
    expect(liste[0].id).toMatch(/^kl:/);
    for (const feld of ["name", "titel"]) expect(liste[0][feld], feld).not.toMatch(/^kl:|#|\|/);
  });
  it("⑤ AN : la semaine lue se lit des `weeks`, même sans Kasten", () => {
    lnKompassNurGelesenSetzen(true);
    const d = klassischPlanWoche({ id: "kl:x" }, { weekTag: "05.10-11.10.26" }, [], [{ tag: "05.10-11.10.26", blocks: [] }]);
    expect(d.planWocheGelesen).toBe(true);
    expect(ohneZuordnungGemessen(d)).toBe(true);
  });
  it("⑥ AN : menu (seule la semaine 26.10 lue), l'upload du 05.10 reste dehors", () => {
    lnKompassNurGelesenSetzen(true);
    const d = klassischPlanWoche({ id: "kl:x" }, { weekTag: "05.10-11.10.26" }, [], [{ tag: "26.10-01.11.26", blocks: [] }]);
    expect(d.planWocheGelesen).toBe(false);
    expect(ohneZuordnungGemessen(d)).toBe(false);
  });
  it("⑦ AUS : la marque ne change pas la file, même pour une semaine non lue", () => {
    lnKompassNurGelesenSetzen(false);
    expect(ohneZuordnungGemessen({ planWocheGelesen: false })).toBe(true);
  });
});
