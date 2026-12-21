// ============================================================
//  M2 · 12.11.2026 — FAUTE CLIENT avant l'allumage de
//  read_from["schicht:nach_versand_streng"] = "an" (20261111430000).
//
//  Sous "an", le serveur refuse (42501) qu'un MA confirme une Schicht qui
//  n'est « ok » que par l'exception du jour passé : son juge est rejoué SANS
//  cette exception (schicht_sicht_fuer_ma(…, date '1900-01-01')). Le client
//  (planSenden.js zelleBestaetigbar) gardait l'exception : la case ajoutée
//  après l'envoi, jour passé, restait « confirmable » — un bouton qui finit
//  en 42501.
//
//  Ce banc : sous "an", le client juge comme le serveur ; sous AUS (absent,
//  ou toute autre valeur), exactement la prod (train 33 @8ccb1e3112).
//  L'interrupteur est posé comme le navigateur le lit (la carte read_from,
//  _readFromFuerBank), pas par un argument de banc.
//  Le jour joué ne compte pas : `heute` est donné (16.11, toute la KW 46
//  est passée ; 07.11, rien ne l'est).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { zelleBestaetigbar, weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { wKey, offeneVon } from "../../modules/bestaetigung/logic.js";
import { weekEinsaetze } from "../../lib/woche.js";
import "../../modules/bestaetigung/befehle.js";
import { befehlDefinition } from "../../lib/befehle.js";

//  Le lecteur est le moyen du correctif ; sur la prod le module n'existe pas :
//  le banc y est ROUGE par ses assertions, pas par un import cassé.
const S = await import("../../modules/einsatzsteuerung/nachVersandStreng.js").catch(() => ({}));
const nachVersandStrengAn = S.nachVersandStrengAn || (() => false);
const nachVersandNurLesen = S.nachVersandNurLesen || (() => false);
const pruefenDef = befehlDefinition("schichtBestaetigen").pruefen;   // 14.11 (M3.plan-b, T40) : `pruefen` est ASYNC depuis AUDIT2-1113 A2-gestes-03 (mois clos) — les appels ci-dessous attendent la promesse ; les assertions sont celles du 12.11, inchangées

const NAME = "Anna Muster";
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const ENVOI = "2026-11-06T18:00:00.000Z";
const PASSE = "2026-11-16";      //  toute la KW 46 est passée
const AVANT = "2026-11-07";      //  aucun jour de la KW 46 n'est passé
const ws = { [wKey(TAG, NAME)]: ENVOI };

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const sas = () => ({ funktion: "SAS", gemeldet: NAME, abgerechnet: "", auto: "" });

//  Transition (aucune copie) : mardi daté APRÈS l'envoi (ajouté), mercredi AVANT,
//  lundi sans tampon — la fixture du banc 20261111430000.
const STAND = { 1: "2026-11-07T09:00:00.000Z", 2: "2026-11-05T09:00:00.000Z" };
function uebergang() {
  return { tag: TAG, monday: MONTAG, blocks: [{ titles: Array(7).fill("Baustelle Muster"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}`,
      ...(STAND[d] ? { stand: { am: STAND[d], von: "dispo" } } : {}) })),
    pers: [{ perDay: Array(7).fill(null).map((_, d) => (d < 3 ? sas() : leer())) }], mat: [] }] };
}
//  Régime de la copie : Anna reçoit lundi et mercredi (copie posée à l'envoi),
//  puis on l'ajoute le mardi — sans renvoi : mardi n'a pas SA copie.
function regime() {
  const w = uebergang();
  w.blocks[0].days.forEach((D) => { delete D.stand; });
  w.blocks[0].pers[0].perDay[1] = leer();
  const k = kopieStempeln(w, [NAME], ENVOI);
  k.blocks[0].pers[0].perDay[1] = sas();
  return k;
}
const bestaetigbar = (w, d, heute) => zelleBestaetigbar({ week: w, block: w.blocks[0], d, zellName: NAME, waState: ws, heute });
const schalter = (wert) => _readFromFuerBank(wert === undefined ? null : { "schicht:nach_versand_streng": wert });

afterEach(() => _readFromFuerBank(null));

describe("lecteur de l'interrupteur (valeur exacte \"an\", comme le serveur)", () => {
  it("absent, \"aus\", \"ein\", \"AN\", true : AUS ; \"an\" : AN", () => {
    for (const w of [undefined, "aus", "ein", "AN", true]) { schalter(w); expect(nachVersandStrengAn(), String(w)).toBe(false); }
    schalter("an");
    expect(nachVersandStrengAn()).toBe(true);
  });
});

describe("le cas exact : Schicht ajoutée après l'envoi, jour passé", () => {
  it("transition — AUS : confirmable (la prod) ; \"an\" : NON confirmable", () => {
    const w = uebergang();
    schalter(undefined);
    expect(bestaetigbar(w, 1, PASSE)).toBe(true);
    schalter("an");
    expect(bestaetigbar(w, 1, PASSE)).toBe(false);
  });
  it("régime de la copie — AUS : confirmable (la prod) ; \"an\" : NON confirmable", () => {
    const w = regime();
    schalter(undefined);
    expect(bestaetigbar(w, 1, PASSE)).toBe(true);
    schalter("an");
    expect(bestaetigbar(w, 1, PASSE)).toBe(false);
  });
  it("l'écran ne la propose pas : weltFuerMa la met en lecture seule, « Wochenplan bestätigen » l'écarte (\"an\")", () => {
    for (const fab of [uebergang, regime]) {
      const id = `${TAG}_0_1_0`;
      schalter(undefined);
      let wk = weltFuerMa({ weeks: [fab()] }, NAME, ws, PASSE).weeks[0];
      expect((wk.nurLesenIds || []).includes(id), fab.name + " AUS").toBe(false);
      schalter("an");
      wk = weltFuerMa({ weeks: [fab()] }, NAME, ws, PASSE).weeks[0];
      expect(wk.nurLesenIds, fab.name + " an").toContain(id);
      const offen = offeneVon(wk, NAME, new Map()).map((e) => e.id);
      expect(offen, fab.name).not.toContain(id);
      expect(offen, fab.name).toContain(`${TAG}_0_0_0`);
    }
  });
  it("la barre de réponse par Schicht (Plan MA) et la porte de la commande la refusent (\"an\") ; AUS : rien ne change", async () => {
    schalter("an");
    const wk = weltFuerMa({ weeks: [uebergang()] }, NAME, ws, PASSE).weeks[0];
    const [mo, di] = ["0", "1"].map((d) => weekEinsaetze(wk).find((e) => e.id === `${TAG}_0_${d}_0`));
    expect(nachVersandNurLesen(wk, di)).toBe(true);
    expect(nachVersandNurLesen(wk, mo)).toBe(false);
    const pruefen = (e, status) => pruefenDef({ einsatz: { ...e, von: "", bis: "" }, week: wk, status, grund: status === "abgelehnt" ? "krank" : null });
    expect(await pruefen(di, "bestaetigt")).toMatch(/nach dem Versand/);
    expect(await pruefen(mo, "bestaetigt")).toBe(null);   // M9 (01.12) F4 : vrai sous AUS de bestaetigung:schicht_ohne_ende_1201 seulement (cas suivant)
    expect(await pruefen(di, "abgelehnt")).toBe(null);   //  le serveur accepte le refus (③ de 20261111430000)
    schalter(undefined);
    expect(nachVersandNurLesen(wk, di)).toBe(false);
    expect(await pruefen(di, "bestaetigt")).toBe(null);
  });
  it("F4 (décision du 30.11) : sous bestaetigung:schicht_ohne_ende_1201, la Schicht passée sans heure (lundi) n'est plus confirmable par le MA — comme le serveur", async () => {
    _readFromFuerBank({ "schicht:nach_versand_streng": "an", "bestaetigung:schicht_ohne_ende_1201": "an" });
    try {
      const wk = weltFuerMa({ weeks: [uebergang()] }, NAME, ws, PASSE).weeks[0];
      const mo = weekEinsaetze(wk).find((e) => e.id === `${TAG}_0_0_0`);
      const pruefen = (e, status) => pruefenDef({ einsatz: { ...e, von: "", bis: "" }, week: wk, status, grund: status === "abgelehnt" ? "krank" : null });
      expect(await pruefen(mo, "bestaetigt")).toMatch(/Die Schicht ist vorbei/);
    } finally { schalter(undefined); }
  });
});

describe("les témoins (le serveur les accepte sous \"an\")", () => {
  it("transition : envoyée avant (mercredi) et sans tampon (lundi), jour passé : confirmables sous \"an\" et AUS", () => {
    const w = uebergang();
    for (const s of [undefined, "an"]) {
      schalter(s);
      expect(bestaetigbar(w, 0, PASSE), String(s)).toBe(true);
      expect(bestaetigbar(w, 2, PASSE), String(s)).toBe(true);
    }
  });
  it("régime de la copie : la case qui porte SA copie, jour passé, reste confirmable sous \"an\"", () => {
    const w = regime();
    for (const s of [undefined, "an"]) {
      schalter(s);
      expect(bestaetigbar(w, 0, PASSE), String(s)).toBe(true);
      expect(bestaetigbar(w, 2, PASSE), String(s)).toBe(true);
    }
  });
  it("régime de la copie : sa copie, contenu changé depuis (« kopie »), jour à venir : confirmable sous \"an\"", () => {
    const w = regime();
    w.blocks[0].days[0] = { ...w.blocks[0].days[0], uhrzeit: "08:00-16:00" };
    for (const s of [undefined, "an"]) { schalter(s); expect(bestaetigbar(w, 0, AVANT), String(s)).toBe(true); }
  });
  it("jour à venir : la case ajoutée après l'envoi n'est confirmable ni sous AUS ni sous \"an\" (inchangé)", () => {
    for (const s of [undefined, "an"]) {
      schalter(s);
      expect(bestaetigbar(uebergang(), 1, AVANT), "transition " + s).toBe(false);
      expect(bestaetigbar(regime(), 1, AVANT), "régime " + s).toBe(false);
      expect(bestaetigbar(uebergang(), 0, AVANT), "lundi " + s).toBe(true);
    }
  });
  it("semaine non envoyée : jamais confirmable", () => {
    for (const s of [undefined, "an"]) {
      schalter(s);
      const w = uebergang();
      expect(zelleBestaetigbar({ week: w, block: w.blocks[0], d: 0, zellName: NAME, waState: {}, heute: PASSE })).toBe(false);
    }
  });
});
