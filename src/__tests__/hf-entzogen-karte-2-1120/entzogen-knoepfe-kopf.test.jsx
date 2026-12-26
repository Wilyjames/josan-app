// ============================================================
//  HF 20.11 (suite) · planung:bestaetigte_schicht_schutz_1119 — LA LIGNE « verlassen », 2e passe.
//  Le cas (comme hf-entzogen-karte-1119) : il a confirmé, la Dispo l'a retiré de la case
//  (« Trotzdem ändern ») SANS renvoyer le plan ; `weltFuerMa` lui rend la Schicht depuis
//  la copie envoyée (`ausKopie`, `nurLesenIds`). La 1re passe a retiré Bestätigen/Ablehnen.
//  Restaient, sur cette ligne retirée : « PSA vollständig », « Problem … melden »,
//  « Kann nicht », Unterwegs / Vor Ort (et Feierabend, le même groupe) ; et la Schicht
//  comptait dans l'en-tête (« N Einsätze · H h »).
//  Attendu sous AN : aucun de ces boutons, et la ligne ne compte ni en Schichten ni en heures.
//  AUS : comme aujourd'hui. Une Schicht confirmée NON retirée : boutons et compte, comme avant.
//  Affichage seul : aucune fonction qui écrit n'est appelée ni changée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { weekEinsaetze, schnappschuss, geplanteSchicht } from "../../lib/woche.js";
import { gleicherName, fmtH } from "../../lib/format.js";
import { dayDate } from "../../lib/dates.js";
import { istGeleistet } from "../../modules/zeitbefund/maStundenZeitraum.js";
import { wKey, sKey, wochenStatus, neueSeitBestaetigung } from "../../modules/bestaetigung/logic.js";
import { wochenplanListe } from "../../modules/bestaetigung/wochenplanBestaetigen.js";
import { schichtSchutzSetzen } from "../../lib/planung/bestaetigteSchichtSchutz.js";

const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });
afterEach(() => { schichtSchutzSetzen(null); vi.useRealTimers(); });

const ICH = "Testa Eins", ANDERER = "Testo Zwei";
const TAG = "23.11-29.11.26";
const MONTAG = new Date(2026, 10, 23).toISOString();
const GESENDET_AM = "2026-11-20T08:00:00.000Z";
const zelle = (n) => ({ gemeldet: n, abgerechnet: "", funktion: "100 SI", auto: "" });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const reihe = (mo) => ({ perDay: [mo, leer(), leer(), leer(), leer(), leer(), leer()] });

/** Le plan ENVOYÉ : Mo 23.11, 08:00–12:00, un Kasten, p0 l'autre, p1 lui. */
function gesendet() {
  const week = { tag: TAG, monday: MONTAG, blocks: [{
    titles: ["BST-TEST-KONTINGENT", "", "", "", "", "", ""],
    days: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ sid: `sid-test-${d}`, uhrzeit: d === 0 ? "08:00-12:00" : "" })),
    pers: [reihe(zelle(ANDERER)), reihe(zelle(ICH))],
  }] };
  return kopieStempeln(week, [ICH, ANDERER], GESENDET_AM);
}
/** Retiré de sa case SANS renvoi : la copie envoyée reste. */
function ohneIhn(w) {
  const b = w.blocks[0];
  return { ...w, blocks: [{ ...b, pers: b.pers.map((p, pi) => (pi === 1 ? reihe(leer()) : p)) }] };
}
const WA = { [wKey(TAG, ICH)]: GESENDET_AM, [wKey(TAG, ANDERER)]: GESENDET_AM };
function conf2Bestaetigt() {
  const e = weekEinsaetze(gesendet()).find((x) => gleicherName(x.name, ICH));
  return { [wKey(TAG, ICH)]: { ts: GESENDET_AM, schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-11-20T09:00:00.000Z", snap: schnappschuss(e, MONTAG) } } } };
}

/** `total` tel que MaPlan.jsx le calcule pour l'en-tête (la même règle, lue ici, rien de changé). */
const maPlanTotal = (eins, week) => eins.filter((e) => geplanteSchicht(e) && (e.wirk.zaehlt || !istGeleistet({ ...e, date: dayDate(week.monday, e.tag) }, new Date()))).reduce((s, e) => s + e.net, 0);

function welt(planWoche, conf2, heute) {
  const week = weltFuerMa({ weeks: [planWoche] }, ICH, WA, heute).weeks[0];
  const all = weekEinsaetze(week);
  const eins = all.filter((e) => gleicherName(e.name, ICH));
  const map = wochenStatus(week, {}, conf2);
  const best = { conf2, statusVon: (e) => map.get(e.id) || { st: "offen" },
    neueSeit: () => neueSeitBestaetigung(week, ICH, conf2, map),
    faellige: wochenplanListe(week, ICH, map, { conf2 }).faellige };
  return { week, all, eins, best };
}
function rendu(planWoche, conf2, { heute }) {
  const { week, all, eins, best } = welt(planWoche, conf2, heute);
  const e = eins[0];
  const total = maPlanTotal(eins, week);
  const k = { data: { weeks: [week], stammdaten: {} }, name: ICH, me: { id: "t-ma-1", name: ICH }, week, wi: 0, abs: new Map(), toast: () => {},
    nurLesen: false, wocheFreigegeben: true, eins, all, best, bstBusy: false, karten: eins, nurUnbest: false, setNurUnbest: () => {},
    antworte: () => {}, wocheOk: () => {}, total, notif: "", askNotif: () => {}, zuWoche: () => {}, hinweise: {},
    schichtZiel: e ? { block: e.block, tag: e.tag, t: 1 } : null, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {},
    anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
  const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k })));
  return { html, total, eins, week };
}
/** Jour J (Mo 23.11, 10:00, Schicht 08:00–12:00 en cours) : Unterwegs / Vor Ort sont offerts. */
const amTag = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(2026, 10, 23, 10, 0)); return "2026-11-23"; };
/** Avant (Fr 20.11) : PSA, Problem, Kann nicht sont offerts. */
const vorher20 = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(2026, 10, 20, 10, 0)); return "2026-11-20"; };

const KNOEPFE = [
  ["PSA vollständig", "PSA vollständig"],
  ["Problem melden", "Problem auf dieser Baustelle melden"],
  ["Kann nicht", "ma-kann-nicht"],
  ["Unterwegs", 'data-anker="ma-anwesenheit-unterwegs"'],
  ["Vor Ort", 'data-anker="ma-anwesenheit-vorort"'],
];
/** L'en-tête de la semaine (`.mx-wk-c small`). */
const kopf = (html) => { const m = /<span class="mx-wk-c mx-q-wk">[\s\S]*?<small>([\s\S]*?)<\/small>/.exec(html); return m ? m[1] : null; };

describe("le cas rejoué : la ligne reconstruite est là, au jour J comme avant", () => {
  it("weltFuerMa rend la Schicht perdue (ausKopie, lecture seule) ; elle a des minutes nettes", () => {
    for (const h of [amTag(), vorher20()]) {
      const { week, eins } = welt(ohneIhn(gesendet()), conf2Bestaetigt(), h);
      expect(eins).toHaveLength(1);
      expect(sKey(eins[0])).toBe("b0:t0:p2");
      expect(week.blocks[0].pers[2].ausKopie).toBe(true);
      expect(week.nurLesenIds).toContain(eins[0].id);
      expect(eins[0].net).toBeGreaterThan(0);
    }
  });
});

describe("sous AN : retiré sans renvoi → aucun des 5 boutons, et rien dans l'en-tête", () => {
  for (const [nom, marke] of KNOEPFE) {
    it(`pas de « ${nom} » (jour J et avant)`, () => {
      for (const t of [amTag, vorher20]) {
        const heute = t(); schichtSchutzSetzen(true);
        const { html } = rendu(ohneIhn(gesendet()), conf2Bestaetigt(), { heute });
        expect(html).toContain('data-anker="ma-plan-schicht"');   // le panneau est bien ouvert
        expect(html).toContain('data-anker="ma-plan.entzogen-blatt"');
        expect(html).not.toContain(marke);
      }
    });
  }
  it("le groupe de statut du jour (Feierabend compris) n'est pas offert", () => {
    const heute = amTag(); schichtSchutzSetzen(true);
    const { html } = rendu(ohneIhn(gesendet()), conf2Bestaetigt(), { heute });
    expect(html).not.toContain("ma-anwesenheit-");
    expect(html).not.toContain('aria-label="Dein Status"');
  });
  it("en-tête : ni « Einsatz » ni heures pour cette Schicht", () => {
    for (const t of [amTag, vorher20]) {
      const heute = t(); schichtSchutzSetzen(true);
      const { html, total } = rendu(ohneIhn(gesendet()), conf2Bestaetigt(), { heute });
      expect(total).toBeGreaterThan(0);   // MaPlan la compte encore : c'est le Plan qui la retire de l'en-tête
      const k = kopf(html);
      expect(k).not.toBeNull();
      expect(k).not.toContain("Einsatz");
      expect(k).not.toContain("Einsätze");
      expect(k).not.toContain(`${fmtH(total)} h`);
    }
  });
});

describe("sous AN : une Schicht confirmée NON retirée → boutons présents et comptée", () => {
  it("jour J : PSA, Problem, Kann nicht, Unterwegs, Vor Ort ; en-tête « 1 Einsatz · H h »", () => {
    const heute = amTag(); schichtSchutzSetzen(true);
    const { html, total } = rendu(gesendet(), conf2Bestaetigt(), { heute });
    for (const [, marke] of KNOEPFE) expect(html).toContain(marke);
    expect(html).not.toContain("ma-plan.entzogen");
    expect(total).toBeGreaterThan(0);
    expect(kopf(html)).toContain(`· 1\u00a0Einsatz · ${fmtH(total)} Std.`);
  });
});

describe("sous AUS : comme aujourd'hui", () => {
  it("retiré sans renvoi : les 5 boutons et le compte de l'en-tête restent", () => {
    const heute = amTag(); schichtSchutzSetzen(false);
    const { html, total } = rendu(ohneIhn(gesendet()), conf2Bestaetigt(), { heute });
    for (const [, marke] of KNOEPFE) expect(html).toContain(marke);
    expect(html).not.toContain("ma-plan.entzogen");
    expect(kopf(html)).toContain(`· 1\u00a0Einsatz · ${fmtH(total)} Std.`);
  });
});
