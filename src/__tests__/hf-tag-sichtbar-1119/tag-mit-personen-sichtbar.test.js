// ============================================================
//  HOTFIX 19.11.2026 · « planung:tag_mit_personen_sichtbar_1119 ».
//  Règle du propriétaire : « Aucune Schicht planifiée ne doit disparaître de
//  l'Einsatzplanung / Einsatzleitung. »
//
//  Les deux formes mesurées en prod (données anonymes, reconstruites ici) :
//    · KW46 b9:t6 — un Kasten avec un titre lundi..vendredi (jours 4 et 5
//      avec heure), et le dimanche TROIS personnes, sans heure ni titre ;
//    · KW45 b14:t6 — un Kasten SANS titre ni heure, et le dimanche DEUX
//      personnes.
//  AUS (défaut, la prod) : ces jours n'ont pas de carte (rien ne change).
//  AN : ils sont une Schicht visible, « ohne Uhrzeit », incomplète.
//  Toujours : un jour vide reste invisible ; un jour normal ne change pas ;
//  `tagGeplant`, `weekEinsaetze` et `computeWeek` (paie, Zeitbefund, LN)
//  ne bougent pas d'un octet.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { emptyBlock, packWeek, unpackWeek, tagAmBoard, tagHatDaten, weekEinsaetze, computeWeek } from "../../lib/woche.js";
import * as W from "../../lib/woche.js";
import * as M from "../../lib/tagMarken.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { schichtLuecken } from "../../lib/schichtVollstaendig.js";
import { dispoHeute } from "../../lib/smart/startTag.js";
import { doppelteAmTag } from "../../modules/einsatzsteuerung/logic.js";
// « Heute » est le jour LOCAL de l'appareil, à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const KEY = "planung:tag_mit_personen_sichtbar_1119";
const MONTAG = "2026-11-08T23:00:00.000Z";   // lundi 09.11.2026, Berlin
const SONNTAG_MITTAG = new Date("2026-11-15T11:00:00.000Z");

const zeile = (tage) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage[d] ? { funktion: tage[d][0], gemeldet: tage[d][1], abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function woche() {
  // b0 : un jour normal (lundi, heure + Kunde, une personne).
  const b0 = emptyBlock();
  b0.titles[0] = "Baustelle Normal"; b0.days[0].uhrzeit = "07:00-15:00"; b0.days[0].kunde = "Kunde A";
  b0.pers = [zeile({ 0: ["100 SI", "Person N0"] })];
  // b1 : forme KW46 b9 — titres jours 4 et 5 (avec heure), dimanche : trois personnes, rien d'autre.
  const b1 = emptyBlock();
  b1.titles[4] = "Baustelle Neun"; b1.titles[5] = "Baustelle Neun";
  b1.days[4].uhrzeit = "23:00-10:00"; b1.days[5].uhrzeit = "23:00-10:00";
  b1.pers = [zeile({ 4: ["150 SA", "Person Q1"], 6: ["150 SA", "Person Q1"] }), zeile({ 6: ["100 SI", "Person L0"] }), zeile({ 6: ["250 BAE", "Person R1"] })];
  // b2 : forme KW45 b14 — aucun titre, aucune heure ; dimanche : deux personnes.
  const b2 = emptyBlock();
  b2.pers = [zeile({ 6: ["100 SI", "Person T0"] }), zeile({ 6: ["100 SI", "Person U0"] })];
  // b3 : un Kasten vide ; et une ligne avec une fonction SANS nom le mardi (un poste, pas une personne).
  const b3 = emptyBlock();
  b3.pers = [zeile({ 1: ["100 SI", ""] })];
  return unpackWeek(packWeek({ tag: "09.11-15.11.26", monday: MONTAG, blocks: [b0, b1, b2, b3] }));
}

const karten = (w) => w.blocks.flatMap((b, bi) => [0, 1, 2, 3, 4, 5, 6].filter((d) => tagAmBoard(b, d)).map((d) => `b${bi}:t${d}`));

const AN = () => schalterLeserSetzen(() => ({ [KEY]: "an" }));
const AUS = () => schalterLeserSetzen(null);
afterEach(() => { if (M.tagMitPersonenSichtbarSetzen) M.tagMitPersonenSichtbarSetzen(null); AUS(); });

describe("HOTFIX 1119 · la clé", () => {
  it("existe, AUS par défaut (carte vide ou illisible), AN seulement sur « an »", () => {
    expect(M.TAG_MIT_PERSONEN_SICHTBAR).toBe(KEY);
    expect(M.tagMitPersonenSichtbarAn()).toBe(false);
    schalterLeserSetzen(() => ({ [KEY]: "ein" })); expect(M.tagMitPersonenSichtbarAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(M.tagMitPersonenSichtbarAn()).toBe(false);
    schalterLeserSetzen(() => ({ [KEY]: "an" })); expect(M.tagMitPersonenSichtbarAn()).toBe(true);
    M.tagMitPersonenSichtbarSetzen(false); expect(M.tagMitPersonenSichtbarAn()).toBe(false);   // banc : forcer
  });
});

describe("HOTFIX 1119 · la grille du Wochenplan (tagAmBoard)", () => {
  it("AUS : les jours qui ne portent que des personnes n'ont PAS de carte (la prod)", () => {
    expect(karten(woche())).toEqual(["b0:t0", "b1:t4", "b1:t5"]);
  });
  it("AN : b1:t6 (trois personnes) et b2:t6 (deux personnes) ont une carte ; le reste est inchangé", () => {
    AN();
    expect(karten(woche())).toEqual(["b0:t0", "b1:t4", "b1:t5", "b1:t6", "b2:t6"]);
  });
  it("jour vide et poste sans nom : jamais de carte, ni AUS ni AN", () => {
    for (const an of [false, true]) {
      if (an) AN(); else AUS();
      const w = woche();
      expect([0, 1, 2, 3, 4, 5, 6].some((d) => tagAmBoard(w.blocks[3], d))).toBe(false);
      expect([0, 1, 2, 3, 4, 5].some((d) => tagAmBoard(w.blocks[2], d))).toBe(false);
    }
  });
  it("AN : le repli de nom (n°400) cède devant un jour à personnes — pas de seconde carte", () => {
    AN();
    const w = woche(); w.blocks[2].titles[0] = "Nur Name";
    expect([0, 1, 2, 3, 4, 5, 6].filter((d) => tagAmBoard(w.blocks[2], d))).toEqual([6]);
    AUS();
    expect([0, 1, 2, 3, 4, 5, 6].filter((d) => tagAmBoard(w.blocks[2], d))).toEqual([0]);
  });
  it("la donnée n'est pas « planifiée » pour autant : tagGeplant / tagHatDaten restent faux sous AN", () => {
    AN();
    const w = woche();
    expect(M.tagGeplant(w.blocks[1].days[6])).toBe(false);
    expect(tagHatDaten(w.blocks[1], 6)).toBe(false);
    expect(M.tagSichtbar(w.blocks[1], 6)).toBe(true);
    expect(M.tagSichtbar(w.blocks[3], 1)).toBe(false);
  });
});

describe("HOTFIX 1119 · la carte dit ce qui manque (schichtLuecken)", () => {
  it("AUS : rien (jour non planifié) ; AN : « Uhrzeit » manque", () => {
    expect(schichtLuecken(woche().blocks[1], 6)).toEqual([]);
    AN();
    const codes = schichtLuecken(woche().blocks[1], 6).map((l) => l.code);
    expect(codes).toContain("uhrzeit");
    expect(codes).not.toContain("personal");
  });
  it("un jour normal : la même liste AUS et AN", () => {
    const aus = schichtLuecken(woche().blocks[0], 0);
    AN();
    expect(schichtLuecken(woche().blocks[0], 0)).toEqual(aus);
  });
});

describe("HOTFIX 1119 · Einsatzleitung : Heute im Einsatz, Cockpit, Einsatzsteuerung", () => {
  it("AUS : weekEinsaetzeSichtbar rend la MÊME liste (même objet) que weekEinsaetze", () => {
    const w = woche(); const E = weekEinsaetze(w);
    expect(typeof W.weekEinsaetzeSichtbar).toBe("function");
    expect(W.weekEinsaetzeSichtbar(w, E)).toBe(E);
  });
  it("AN : + les 5 personnes des deux jours, marquées nurPersonen, sans heure ni net", () => {
    AN();
    const w = woche(); const E = weekEinsaetze(w);
    const S = W.weekEinsaetzeSichtbar(w, E);
    const dazu = S.slice(E.length);
    expect(dazu.map((e) => `b${e.block}:t${e.tag}:${e.name}`).sort()).toEqual(["b1:t6:Person L0", "b1:t6:Person Q1", "b1:t6:Person R1", "b2:t6:Person T0", "b2:t6:Person U0"]);
    expect(dazu.every((e) => e.nurPersonen === true && !e.uhrzeit && e.net === 0)).toBe(true);
    expect(dazu.find((e) => e.block === 1).baustelle).toBe("Baustelle Neun");
  });
  it("Lage « Heute im Einsatz » (dimanche) : AUS 0 Schicht ; AN 5 Leute sur 2 Baustellen, « ohne Uhrzeit »", () => {
    const aus = dispoHeute({ weeks: [woche()], jetzt: SONNTAG_MITTAG });
    expect(aus.plan).toBe(true);
    expect(aus.schichten).toBe(0);
    expect(aus.baustellen.some((b) => "ohneUhrzeit" in b)).toBe(false);
    AN();
    const an = dispoHeute({ weeks: [woche()], jetzt: SONNTAG_MITTAG });
    expect(an.schichten).toBe(5); expect(an.leute).toBe(5); expect(an.baustellen.length).toBe(2);
    expect(an.baustellen.every((b) => b.ohneUhrzeit === true && b.von === null)).toBe(true);
  });
  it("Lage, jour normal (lundi) : identique AUS et AN", () => {
    const lundi = new Date("2026-11-09T11:00:00.000Z");
    const aus = JSON.stringify(dispoHeute({ weeks: [woche()], jetzt: lundi }));
    AN();
    expect(JSON.stringify(dispoHeute({ weeks: [woche()], jetzt: lundi }))).toBe(aus);
  });
  it("Einsatzsteuerung (doppelteAmTag) : AN voit aussi les personnes du Kasten sans titre", () => {
    const sd = { mitarbeiter: [] };
    const aus = doppelteAmTag(sd, woche(), 6);
    AN();
    const an = doppelteAmTag(sd, woche(), 6);
    expect(an.size - aus.size).toBe(2);   // Person T0, Person U0 (b2 n'a aucun titre)
  });
});

describe("HOTFIX 1119 · la paie ne bouge pas", () => {
  it("weekEinsaetze et computeWeek : octet pour octet AUS = AN", () => {
    const aus = JSON.stringify([weekEinsaetze(woche()), computeWeek(woche())]);
    AN();
    expect(JSON.stringify([weekEinsaetze(woche()), computeWeek(woche())])).toBe(aus);
  });
  it("la semaine n'est pas écrite par l'affichage", () => {
    AN();
    const w = woche(); const avant = JSON.stringify(w);
    karten(w); W.weekEinsaetzeSichtbar(w); schichtLuecken(w.blocks[1], 6); dispoHeute({ weeks: [w], jetzt: SONNTAG_MITTAG });
    expect(JSON.stringify(w)).toBe(avant);
  });
});
