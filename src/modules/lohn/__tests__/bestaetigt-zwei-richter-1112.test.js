// ============================================================
//  12.11.2026 · DÉFAUT 1 (A …2d8a) — DEUX JUGES DE « bestätigt ». Banc qui MONTRE l'écart (M1.ba-11).
//
//  Juge PLANNING : la porte TOR (src/lib/woche.js:128 torBestaetigt, appliquée l.899) — elle met
//    e.unbestaetigt / wirk « Nicht bestätigt » ; c'est ce que voient le Wochenplan, le LN, la Tank-Anfrage.
//  Juge PAIE : src/modules/lohn/logic.js:184 zaehltMit, qui relit en plus statusMap (bestaetigung/logic.js:254
//    wochenStatus → statusFuer l.178) quand Konditionen « nur bestätigt » est vrai (défaut, logic.js:64).
//
//  « planning » = la Schicht passe la porte TOR (pas `unbestaetigt`) ; « paie » = zaehltMit rend vrai.
//  Les cas ÉCART sont figés tels qu'ils sont AUJOURD'HUI (prod 33) : quand une définition partagée les
//  aligne, ce banc doit être relu (il dit lui-même quelles lignes bougent).
//  Monde inventé : une personne « Testperson A », aucune donnée de paie réelle.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { setBestaetigungsTor, weekEinsaetze, schnappschuss, fingerprint } from "../../../lib/woche.js";
import * as wocheLib from "../../../lib/woche.js";
import { wochenStatus, wKey, sKey } from "../../bestaetigung/logic.js";
import { zaehltMit, statusMapAlle, bestaetigungsStandImMonat } from "../logic.js";
import { schluesselKarteNormalisieren } from "../../../lib/format.js";
import { bestaetigtEinRichterSetzen, zweiRichterAbweichung, BESTAETIGT_EIN_RICHTER_SCHALTER } from "../bestaetigtRichter.js";

const MONTAG = "2026-08-10", AB = "2026-08-04", KW = "KW33", NAME = "Testperson A";
const woche = ({ uhrzeit = "07:00-16:00", status = "" } = {}) => ({ tag: KW, monday: MONTAG, blocks: [{
  addr: "", rechnr: "", titles: ["OT-Baustelle", "", "", "", "", "", ""],
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 0 ? { uhrzeit, kunde: "OT", anr: "A-1", pnr: "P-1", ln: "", lo: "", re: "", status, kritisch: "", tp: "", ap: "" } : {})),
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 0 ? { funktion: "150 SA", gemeldet: NAME, abgerechnet: "", auto: "" } : {})) }], mat: [] }] });

/** Le premier Einsatz de la semaine, sans porte (pour fabriquer les clés et l'empreinte). */
const roh = (w) => { setBestaetigungsTor(null); const e = weekEinsaetze(w)[0]; return e; };
/** conf2 avec une entrée tri-état pour la Schicht. */
const conf2Mit = (w, eintrag) => { const e = roh(w); return { [wKey(KW, NAME)]: { schichten: { [sKey(e)]: eintrag } } }; };
const bestaetigtEintrag = (w, extra = {}) => { const e = roh(w); const snap = schnappschuss(e, MONTAG);
  return { st: "bestaetigt", ts: "2026-08-08T10:00:00Z", v: fingerprint(snap), snap, ...extra }; };

/** Les deux juges sur le même monde. `tor` : false = porte débranchée. */
//  `wieApp` : la porte reçoit les cartes NORMALISÉES (bestaetigung/repository.js:160), la paie les brutes
//  (lohnMonatQuelle.js useLohnStatusMap → statusMapAlle) — comme dans l'app.
function richter(w, { conf = {}, conf2 = {}, tor = true, konfig = { nurBestaetigt: true }, wieApp = false } = {}) {
  const n = (k) => (wieApp ? schluesselKarteNormalisieren(k) : k);
  setBestaetigungsTor(tor ? { conf: n(conf), conf2: n(conf2), ab: AB } : null);
  const e = weekEinsaetze(w)[0];
  const planning = !e.unbestaetigt && !!(e.wirk && e.wirk.lohn);
  const statusMap = wieApp ? statusMapAlle({ weeks: [w] }, conf, conf2) : wochenStatus(w, conf, conf2);
  const paie = zaehltMit(e, konfig, statusMap);
  return { planning, paie, abweichung: zweiRichterAbweichung(e, { nurBestaetigt: konfig.nurBestaetigt !== false }, statusMap) };
}
const altKey = (w) => { const c2 = conf2Mit(w, bestaetigtEintrag(w)); return { [`${KW}_${NAME}`]: c2[wKey(KW, NAME)] }; };   // la clé d'avant n°345 : nom non normalisé
const pp = ({ planning, paie }) => ({ planning, paie });
afterEach(() => { setBestaetigungsTor(null); bestaetigtEinRichterSetzen(null); });

describe("témoins — les deux juges d'accord", () => {
  it("confirmée à la version actuelle : planning oui, paie oui", () => {
    const w = woche(); expect(pp(richter(w, { conf2: conf2Mit(w, bestaetigtEintrag(w)) }))).toEqual({ planning: true, paie: true });
  });
  it("rien de confirmé : planning non, paie non", () => {
    expect(pp(richter(woche()))).toEqual({ planning: false, paie: false });
  });
  it("heure changée après confirmation (ordre du 22.10) : oui / oui", () => {
    const w = woche(); const c2 = conf2Mit(w, bestaetigtEintrag(w));
    expect(pp(richter(woche({ uhrzeit: "08:00-17:00" }), { conf2: c2 }))).toEqual({ planning: true, paie: true });
  });
  it("v1 semaine plus récente qu'un refus tri-état : oui / oui", () => {
    const w = woche(); const c2 = conf2Mit(w, { st: "abgelehnt", ts: "2026-08-08T09:00:00Z" });
    expect(pp(richter(w, { conf2: c2, conf: { [wKey(KW, NAME)]: "2026-08-08T11:00:00Z|app" } }))).toEqual({ planning: true, paie: true });
  });
  it("Ausfall bezahlt non confirmé : oui / oui (exemption des deux côtés)", () => {
    expect(pp(richter(woche({ status: "Ausfallschicht bezahlt" })))).toEqual({ planning: true, paie: true });
  });
});

describe("ÉCARTS — aujourd'hui (prod 33)", () => {
  it("É1 · entrée bestätigt dont aktuelleVersion ≠ v : planning OUI, paie NON", () => {
    // torBestaetigt (woche.js:159-163) ne lit pas `aktuelleVersion` ; statusFuer (bestaetigung/logic.js:214) rend « geaendert ».
    const w = woche(); const c2 = conf2Mit(w, bestaetigtEintrag(w, { aktuelleVersion: "2026-08-11|07:00-16:00|Autre|OT|150 SA" }));
    expect(pp(richter(w, { conf2: c2 }))).toEqual({ planning: true, paie: false });
  });
  it("É2 · porte TOR débranchée (TOR=null), rien de confirmé : planning OUI, paie NON", () => {
    // woche.js:129 — sans porte, tout passe ; logic.js:197 — istBestandGeschuetzt rend false sans porte (woche.js:125),
    // donc la paie re-juge par statusMap et retire la Schicht.
    expect(pp(richter(woche(), { tor: false }))).toEqual({ planning: true, paie: false });
  });
  it("É3 · Konditionen « nur bestätigt » = aus, rien de confirmé : la porte TOR retire quand même (non / non)", () => {
    // Le réglage de la paie (logic.js:64,75) n'a pas d'effet quand la porte TOR est branchée : wirk = « Nicht bestätigt »
    // (woche.js:899) fait sortir zaehltMit à sa première ligne (logic.js:186). Le réglage dit « tout compte », la paie ne compte pas.
    expect(pp(richter(woche(), { konfig: { nurBestaetigt: false } }))).toEqual({ planning: false, paie: false });
  });
});

describe("É4 · clé à l'ancienne graphie (avant n°345) — et l'interrupteur lohn:bestaetigt_ein_richter", () => {
  it("AUS (aujourd'hui) : planning OUI, paie NON — l'écart est nommé (« offen »)", () => {
    bestaetigtEinRichterSetzen(false); const w = woche();
    const r = richter(w, { conf2: altKey(w), wieApp: true });
    expect(pp(r)).toEqual({ planning: true, paie: false }); expect(r.abweichung).toBe("offen");
  });
  it("AN : la paie lit les mêmes clés que la porte — oui / oui, plus d'écart", () => {
    bestaetigtEinRichterSetzen(true); const w = woche();
    const r = richter(w, { conf2: altKey(w), wieApp: true });
    expect(pp(r)).toEqual({ planning: true, paie: true }); expect(r.abweichung).toBe(null);
  });
  it("AN : témoin négatif inchangé ; É1 aligné quand le wagon lib (a/ba11-e1-1111) est là, sinon inchangé", () => {
    bestaetigtEinRichterSetzen(true); const w = woche();
    expect(pp(richter(w, { wieApp: true }))).toEqual({ planning: false, paie: false });
    const c2 = conf2Mit(w, bestaetigtEintrag(w, { aktuelleVersion: "2026-08-11|07:00-16:00|Autre|OT|150 SA" }));
    const mitWagon = typeof wocheLib.bestaetigtEinRichterQuelleSetzen === "function";
    expect(pp(richter(w, { conf2: c2, wieApp: true }))).toEqual({ planning: !mitWagon, paie: false });
  });
  it("par défaut (carte app_config absente) : AUS", () => {
    const w = woche(); expect(pp(richter(w, { conf2: altKey(w), wieApp: true }))).toEqual({ planning: true, paie: false });
    expect(BESTAETIGT_EIN_RICHTER_SCHALTER).toBe("lohn:bestaetigt_ein_richter");
  });
  it("le Prüfassistent compte l'écart du mois (bestaetigungsStandImMonat.abweichung)", () => {
    bestaetigtEinRichterSetzen(false); const w = woche(); const conf2 = altKey(w);
    setBestaetigungsTor({ conf: {}, conf2: schluesselKarteNormalisieren(conf2), ab: AB });
    const es = weekEinsaetze(w).map((e) => ({ ...e, date: new Date(MONTAG + "T00:00:00"), wi: 0 }));
    const statusMap = statusMapAlle({ weeks: [w] }, {}, conf2);
    expect(bestaetigungsStandImMonat({ einsaetze: es, monat: "2026-08", konfig: { nurBestaetigt: true }, statusMap }).abweichung).toBe(1);
    expect(bestaetigungsStandImMonat({ einsaetze: es, monat: "2026-08" }).abweichung).toBe(undefined);   // sans Konfig : la forme d'avant
  });
});
