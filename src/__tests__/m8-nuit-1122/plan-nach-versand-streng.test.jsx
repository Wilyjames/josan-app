// ============================================================
//  M8 · nuit du 22.11.2026 — n°559 : le Plan MA suit le refus du serveur sous l'interrupteur
//  EXISTANT read_from["schicht:nach_versand_streng"] (20261111430000, fiche du module
//  einsatzsteuerung/nachVersandStreng.js).
//  DÉFAUT (1b24) : à "an", le serveur refuse (42501) qu'un MA confirme une Schicht ajoutée
//  après l'envoi dont le jour est passé ; weltFuerMa la met en lecture seule (nurLesenIds),
//  « Wochenplan bestätigen » l'écarte, la porte de la commande la refuse — mais la barre de
//  réponse par Schicht du Plan (maDesign2/plan/Plan.jsx, `bstVon`) l'offrait encore : un
//  « Bestätigen » qui finit en refus, et le bandeau « N Schichten warten » la comptait.
//  La garde existait sur m3/t40-p25-cma-1114 (@acd3fd9fea) et manquait en prod.
//  Le cas réel : une Nachtschicht 22:00–06:00 du mardi, ajoutée après l'envoi, regardée le
//  mercredi à 05:00 — le jour (mardi) est passé, la Schicht n'est pas finie (pas « vorbei »).
//  AUS (absent, « aus », « ein ») = le Plan d'aujourd'hui, octet pour octet (rendu comparé).
//  Sur 1b24 : ② ROUGE, ①③ VERTS.  DONNÉES INVENTÉES.
//  22.11 (correction, majorité M3 + F3) : le juge serveur (schicht_antwort_richter, 20261111430000)
//  ne refuse que « bestaetigt » ; « abgelehnt » et « pendeln » passent, comme la porte de la commande
//  (befehle.js, `status === "bestaetigt"`). La barre reste donc, « Ablehnen » cliquable, et seul
//  « Bestätigen » est désactivé, avec NACH_VERSAND_TEXT pour motif.  Sur 391bd929ad : ④ ROUGE.
// ============================================================
import { describe, it, expect, afterEach, afterAll, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.useFakeTimers({ now: new Date(2026, 10, 11, 5, 0, 0), toFake: ["Date"] });   // mercredi 11.11, 05:00 à Berlin   // M9 (01.12) : heure murale locale, le monde est le même sous UTC et sous Berlin (hier : new Date("2026-11-11T04:00:00.000Z"), 04:00 sous UTC)
afterAll(() => { vi.useRealTimers(); });

const { weltFuerMa } = await import("../../modules/einsatzsteuerung/planSenden.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");
const { weekEinsaetze } = await import("../../lib/woche.js");
const { Plan } = await import("../../modules/maDesign2/plan/Plan.jsx");
const { NACH_VERSAND_TEXT } = await import("../../modules/einsatzsteuerung/nachVersandStreng.js");

const NAME = "Anna Muster";
const TAG = "09.11-15.11.26";
const MONTAG = new Date(2026, 10, 9).toISOString();   // M9 (01.12) : minuit local du lundi 09.11, comme l'écrit le client de son fuseau ; sous UTC l'instant de Berlin tombait le dimanche 23:00 et décalait la semaine d'un jour (hier : "2026-11-08T23:00:00.000Z")
const ENVOI = "2026-11-06T18:00:00.000Z";
const HEUTE = "2026-11-11";
const ws = { [wKey(TAG, NAME)]: ENVOI };
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const sas = () => ({ funktion: "SAS", gemeldet: NAME, abgerechnet: "", auto: "" });
//  lundi : avant l'envoi ; mardi : Nachtschicht AJOUTÉE après l'envoi ; jeudi : à venir.
const STAND = { 1: "2026-11-07T09:00:00.000Z" };
const UHR = { 0: "07:00-15:00", 1: "22:00-06:00", 3: "07:00-15:00" };
function woche() {
  return { tag: TAG, monday: MONTAG, blocks: [{ titles: Array(7).fill("Baustelle Muster"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: UHR[d] || "07:00-15:00", sid: `s${d}`,
      ...(STAND[d] ? { stand: { am: STAND[d], von: "dispo" } } : {}) })),
    pers: [{ perDay: Array(7).fill(null).map((_, d) => ([0, 1, 3].includes(d) ? sas() : leer())) }], mat: [] }] };
}
const schalter = (wert) => _readFromFuerBank(wert === undefined ? null : { "schicht:nach_versand_streng": wert });
afterEach(() => _readFromFuerBank(null));

function rendu() {
  const week = weltFuerMa({ weeks: [woche()] }, NAME, ws, HEUTE).weeks[0];
  const eins = weekEinsaetze(week).filter((e) => e.name === NAME);
  const html = renderToStaticMarkup(createElement(Plan, { k: { data: { weeks: [week], stammdaten: {} }, name: NAME, me: { id: "ma-anna", name: NAME },
    week, wi: 0, abs: new Map(), eins, all: eins, karten: eins, hinweise: [], onProfil: () => {}, wocheFreigegeben: true, antworte: () => {}, lnState: {}, ist: {}, setLnState: () => {}, setLnForm: () => {}, toast: () => {},
    best: { neueSeit: () => ({ neue: [] }), statusVon: () => ({ st: "offen" }), faellige: [] } } }));
  return { week, eins, html };
}
/** La carte d'une Schicht (de son id d'ancre à la suivante) : porte-t-elle la barre de réponse ? */
const karte = (html, e) => { const i = html.indexOf(`id="mcard-${e.block}-${e.tag}"`); const j = html.indexOf('id="mcard-', i + 1); return html.slice(i, j < 0 ? undefined : j); };
const knopf = (html, e, art) => (new RegExp(`<button class="mx-sa ${art}"[^>]*>`).exec(karte(html, e)) || [null])[0];   // la balise du bouton, ou null
const barre = (html, e) => { const b = knopf(html, e, "ok"); return !!b && !/ disabled=/.test(b); };   // « Bestätigen » cliquable (la rangée mx-sc-a sert aussi à la ligne LN)
const warten = (html) => { const m = /(\d+)\s*(?:<!-- -->)?\s*Schicht(?:en)? warte/.exec(html.replace(/<[^>]+>/g, " ")); return m ? +m[1] : 0; };

describe("M8 1122 · n°559 — la barre de réponse du Plan MA et schicht:nach_versand_streng", () => {
  it("① le monde du banc : sous \"an\", seule la Nachtschicht du mardi est en lecture seule ; elle n'est pas « vorbei »", () => {
    schalter("an");
    const { week, eins } = rendu();
    const di = eins.find((e) => e.tag === 1);
    expect(week.nurLesenIds).toEqual([di.id]);
    schalter(undefined);
    expect(rendu().week.nurLesenIds || []).toEqual([]);
  });

  it("② \"an\" : la Nachtschicht ajoutée après l'envoi n'a pas de barre de réponse et ne compte pas dans « warten »", () => {
    schalter("an");
    const { eins, html } = rendu();
    const [mo, di, don] = [0, 1, 3].map((t) => eins.find((e) => e.tag === t));
    expect(karte(html, di), "la carte est rendue").toContain("mcard-0-1");
    expect(barre(html, di), "pas de « Bestätigen » que le serveur refuserait").toBe(false);
    expect(barre(html, don), "la Schicht à venir garde sa barre").toBe(true);
    expect(barre(html, mo), "lundi est fini : « vorbei », comme avant").toBe(false);
    expect(warten(html)).toBe(1);
  });

  it("③ AUS (absent, « aus », « ein ») : le Plan d'aujourd'hui, octet pour octet — la Nachtschicht garde sa barre", () => {
    schalter(undefined);
    const ref = rendu().html;
    const di = rendu().eins.find((e) => e.tag === 1);
    expect(barre(ref, di)).toBe(true);
    expect(warten(ref)).toBe(2);
    for (const w of ["aus", "ein", "AN"]) { schalter(w); expect(rendu().html, String(w)).toBe(ref); }
  });

  it("④ \"an\" : sur la Nachtschicht ajoutée après l'envoi, « Ablehnen » est visible et cliquable, « Bestätigen » non (motif : NACH_VERSAND_TEXT)", () => {
    schalter("an");
    const { eins, html } = rendu();
    const di = eins.find((e) => e.tag === 1);
    const nein = knopf(html, di, "no"), ok = knopf(html, di, "ok");
    expect(nein, "« Ablehnen » est rendu : le serveur accepte le refus").not.toBeNull();
    expect(nein, "« Ablehnen » est cliquable").not.toMatch(/ disabled=/);
    expect(karte(html, di)).toContain("Ablehnen");
    expect(ok, "« Bestätigen » reste à sa place").not.toBeNull();
    expect(ok, "« Bestätigen » est désactivé").toMatch(/ disabled=""/);
    expect(ok, "le bouton désactivé dit pourquoi").toContain(`title="${NACH_VERSAND_TEXT}"`);
    expect(knopf(html, eins.find((e) => e.tag === 3), "ok"), "la Schicht à venir : « Bestätigen » libre").not.toMatch(/ disabled=/);
  });
});
