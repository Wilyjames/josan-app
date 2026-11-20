// ============================================================
//  HF 20.11 · planung:bestaetigte_schicht_schutz_1119 — LA CARTE « verlassen ».
//  Le cas : un Mitarbeiter confirme sa Schicht (b0:t0:p1). La Dispo le retire de la case
//  (« Trotzdem ändern »), SANS renvoyer le plan. `weltFuerMa` (planSenden.js, cas
//  « verlassen ») reconstruit la Schicht depuis la copie envoyée, à la FIN du Kasten
//  (p2, `ausKopie`, `nurLesenIds`). La carte y cherchait la confirmation à b0:t0:p2 :
//  « offen », avec Ablehnen / Noch unsicher / Bestätigen.
//  Attendu sous AN : ni « offen » ni boutons ; l'état retiré, au ton gris et au texte
//  de la ligne grise (« Schicht am … geändert – nicht mehr für dich eingeplant »).
//  AUS : la carte d'aujourd'hui. Une Schicht confirmée NON retirée reste « bestätigt ».
//  Le cas est rejoué avec le vrai code : kopieStempeln (l'envoi), weltFuerMa, wochenStatus,
//  wochenplanListe, neueSeitBestaetigung, puis le vrai <Plan>. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { weekEinsaetze, schnappschuss } from "../../lib/woche.js";
import { gleicherName } from "../../lib/format.js";
import { wKey, sKey, wochenStatus, neueSeitBestaetigung } from "../../modules/bestaetigung/logic.js";
import { wochenplanListe } from "../../modules/bestaetigung/wochenplanBestaetigen.js";
import { schichtSchutzSetzen, verlasseneZeile } from "../../lib/planung/bestaetigteSchichtSchutz.js";

const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });
afterEach(() => { schichtSchutzSetzen(null); vi.useRealTimers(); });

const ICH = "Testa Eins", ANDERER = "Testo Zwei";
const TAG = "23.11-29.11.26";
const MONTAG = new Date(2026, 10, 23).toISOString();
const HEUTE = "2026-11-20";
const GESENDET_AM = "2026-11-20T08:00:00.000Z";
const zelle = (n) => ({ gemeldet: n, abgerechnet: "", funktion: "100 SI", auto: "" });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const reihe = (mo) => ({ perDay: [mo, leer(), leer(), leer(), leer(), leer(), leer()] });

/** Le plan tel que la Dispo l'a ENVOYÉ : Mo 23.11, un Kasten, deux lignes (p0 : l'autre, p1 : lui). */
function gesendet() {
  const week = { tag: TAG, monday: MONTAG, blocks: [{
    titles: ["BST-TEST-KONTINGENT", "", "", "", "", "", ""],
    days: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ sid: `sid-test-${d}`, uhrzeit: d === 0 ? "08:00-12:00" : "" })),
    pers: [reihe(zelle(ANDERER)), reihe(zelle(ICH))],
  }] };
  return kopieStempeln(week, [ICH, ANDERER], GESENDET_AM);
}
/** La Dispo le retire de sa case (« Trotzdem ändern »), SANS renvoyer le plan : la copie reste. */
function ohneIhn(w) {
  const b = w.blocks[0];
  return { ...w, blocks: [{ ...b, pers: b.pers.map((p, pi) => (pi === 1 ? reihe(leer()) : p)) }] };
}
const WA = { [wKey(TAG, ICH)]: GESENDET_AM, [wKey(TAG, ANDERER)]: GESENDET_AM };

/** Il a confirmé SA case (b0:t0:p1), avec le snap de la Schicht qu'il a reçue. */
function conf2Bestaetigt() {
  const e = weekEinsaetze(gesendet()).find((x) => gleicherName(x.name, ICH));
  return { [wKey(TAG, ICH)]: { ts: GESENDET_AM, schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-11-20T09:00:00.000Z", snap: schnappschuss(e, MONTAG) } } } };
}

/** Le monde du Mitarbeiter (App.jsx : weltFuerMa) et le `k` que MaPlan passe à <Plan>. */
function welt(planWoche, conf2) {
  const week = weltFuerMa({ weeks: [planWoche] }, ICH, WA, HEUTE).weeks[0];
  const all = weekEinsaetze(week);
  const eins = all.filter((e) => gleicherName(e.name, ICH));
  const map = wochenStatus(week, {}, conf2);
  const best = { conf2, statusVon: (e) => map.get(e.id) || { st: "offen" },
    neueSeit: () => neueSeitBestaetigung(week, ICH, conf2, map),
    faellige: wochenplanListe(week, ICH, map, { conf2 }).faellige };
  return { week, all, eins, map, best };
}
function rendu(planWoche, conf2, { ziel = false } = {}) {
  const { week, all, eins, best } = welt(planWoche, conf2);
  const e = eins[0];
  const k = { data: { weeks: [week], stammdaten: {} }, name: ICH, me: { id: "t-ma-1", name: ICH }, week, wi: 0, abs: new Map(), toast: () => {},
    nurLesen: false, wocheFreigegeben: true, eins, all, best, bstBusy: false, karten: eins, nurUnbest: false, setNurUnbest: () => {},
    antworte: () => {}, wocheOk: () => {}, total: 0, notif: "", askNotif: () => {}, zuWoche: () => {}, hinweise: {},
    schichtZiel: ziel && e ? { block: e.block, tag: e.tag, t: 1 } : null, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {},
    anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k })));
}
const jetzt = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(2026, 10, 20, 10, 0)); };
const ZEILE = "Schicht am Montag 23.11. geändert – nicht mehr für dich eingeplant";
const KNOEPFE = ["Ablehnen", "Noch unsicher", "Bestätigen<"];

describe("le cas rejoué avec le vrai code (le défaut, tel que le diagnostic le décrit)", () => {
  it("weltFuerMa pose la Schicht perdue à la FIN du Kasten (p2), en lecture seule ; la confirmation est à p1", () => {
    const { week, eins, map } = welt(ohneIhn(gesendet()), conf2Bestaetigt());
    expect(eins).toHaveLength(1);
    expect(sKey(eins[0])).toBe("b0:t0:p2");
    expect(week.blocks[0].pers[2].ausKopie).toBe(true);
    expect(week.nurLesenIds).toContain(eins[0].id);
    expect(Object.keys(conf2Bestaetigt()[wKey(TAG, ICH)].schichten)).toEqual(["b0:t0:p1"]);
    expect(map.get(eins[0].id).st).toBe("offen");   // la carte ne la trouve pas à p2 : « offen » sans la correction
  });
});

describe("sous AN : la Schicht confirmée puis retirée sans renvoi se dit retirée", () => {
  it("carte : ni « offen » ni boutons ; l'état retiré, ton gris, texte de la ligne grise", () => {
    jetzt(); schichtSchutzSetzen(true);
    const html = rendu(ohneIhn(gesendet()), conf2Bestaetigt());
    expect(html).not.toContain(">offen<");
    for (const k of KNOEPFE) expect(html).not.toContain(k);
    expect(html).not.toContain("wartet auf deine Antwort");
    expect(html).not.toContain("warten auf deine Antwort");
    expect(html).toContain('class="mx-sc st-p');   // le ton gris de la carte (celui de « vorbei »)
    expect(html).toContain('class="mx-stc p"');
    expect(html).toContain(`<span class="mx-q-ws-leer" data-anker="ma-plan.entzogen-karte">${ZEILE}</span>`);
    expect(html).not.toContain("kam NACH deiner Bestätigung dazu");
  });
  it("panneau de la Schicht (Blatt) : pas de barre de réponse, la même ligne grise", () => {
    jetzt(); schichtSchutzSetzen(true);
    const html = rendu(ohneIhn(gesendet()), conf2Bestaetigt(), { ziel: true });
    expect(html).toContain('data-anker="ma-plan-schicht"');
    for (const k of KNOEPFE) expect(html).not.toContain(k);
    expect(html).not.toContain("Neu bestätigen");
    expect(html).toContain(`<div class="mx-q-ws-leer" data-anker="ma-plan.entzogen-blatt">${ZEILE}</div>`);
  });
  it("une Schicht confirmée NON retirée reste « bestätigt »", () => {
    jetzt(); schichtSchutzSetzen(true);
    const html = rendu(gesendet(), conf2Bestaetigt());
    expect(html).toContain(">bestätigt<");
    expect(html).toContain('class="mx-sc st-g');
    for (const k of KNOEPFE) expect(html).not.toContain(k);
    expect(html).not.toContain("nicht mehr für dich eingeplant");
  });
  it("une Schicht envoyée, ni confirmée ni retirée : « offen » avec ses boutons, comme avant", () => {
    jetzt(); schichtSchutzSetzen(true);
    const html = rendu(gesendet(), {});
    expect(html).toContain(">offen<");
    for (const k of KNOEPFE) expect(html).toContain(k);
    expect(html).not.toContain("nicht mehr für dich eingeplant");
  });
});

describe("le juge `verlasseneZeile` : seulement la ligne reconstruite « verlassen »", () => {
  it("retiré sans confirmation : la ligne reconstruite se dit retirée aussi (il n'a plus rien à confirmer)", () => {
    jetzt(); schichtSchutzSetzen(true);
    const html = rendu(ohneIhn(gesendet()), {});
    expect(html).toContain(ZEILE);
    for (const k of KNOEPFE) expect(html).not.toContain(k);
  });
  it("une ligne en lecture seule qui n'est PAS reconstruite (ajoutée après l'envoi) n'est pas « retirée »", () => {
    schichtSchutzSetzen(true);
    const e = { id: `${TAG}_0_0_0`, block: 0, tag: 0, pi: 0 };
    const w = { tag: TAG, monday: MONTAG, nurLesenIds: [e.id], blocks: [{ pers: [reihe(zelle(ICH))] }] };
    expect(verlasseneZeile(w, e)).toBe(false);
    w.blocks[0].pers[0] = { ...w.blocks[0].pers[0], ausKopie: true };
    expect(verlasseneZeile(w, e)).toBe(true);
    expect(verlasseneZeile({ ...w, nurLesenIds: [] }, e)).toBe(false);
    schichtSchutzSetzen(false);
    expect(verlasseneZeile(w, e)).toBe(false);   // AUS : rien
  });
});

describe("sous AUS : la carte d'aujourd'hui, rien ne change", () => {
  it("retirée sans renvoi : « offen » et les boutons, aucune ligne grise", () => {
    jetzt(); schichtSchutzSetzen(false);
    const html = rendu(ohneIhn(gesendet()), conf2Bestaetigt());
    expect(html).toContain(">offen<");
    for (const k of KNOEPFE) expect(html).toContain(k);
    expect(html).not.toContain("nicht mehr für dich eingeplant");
    expect(html).not.toContain("ma-plan.entzogen");
    expect(html).not.toContain('class="mx-sc st-p');
  });
  it("confirmée non retirée : « bestätigt »", () => {
    jetzt(); schichtSchutzSetzen(false);
    expect(rendu(gesendet(), conf2Bestaetigt())).toContain(">bestätigt<");
  });
});
