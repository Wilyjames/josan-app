// ============================================================
//  T05 (12.11.2026) · M1.ba-13 — « Tag nachmelden » et « Reklamieren » (concept travail/concepts/T05.md).
//  Les trois bancs du concept :
//   ① un jour non planifié n'est jamais payé avant validation (ni après : la demande n'est pas une Schicht ;
//      le Lohn de la maison — kategorienAusDaten, abwesenheitsTage, belegteTageAusFakten — ne la lit pas) ;
//   ② mois clos : réclamation acceptée (bouton, demande au Lohn), aucune écriture directe (aucun sSet, aucun
//      saut vers la saisie d'Ist) ;
//   ③ AUS = écran inchangé (markup à l'octet, avec ou sans la porte `onMeldung`).
//  Pas de DOM dans le dépôt : rendu SSR, et pour cliquer un répartiteur de hooks minimal (comme
//  src/modules/ln/__tests__/coquille-app-lnview.test.jsx). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as React from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const schalter = new Set();
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
const sSetSpy = vi.fn(async () => true);
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), sSet: (...a) => sSetSpy(...a) }));

const { Stunden, TagBlatt } = await import("../../maDesign2/stunden/Stunden.jsx");
const { stundenPalette } = await import("../../maDesign2/seedPalette.stunden.js");
const { NachmeldenForm, ReklamierenForm, MeineMeldungen } = await import("../ZeitMeldung.jsx");
const L = await import("../logic.js");
const { kategorienAusDaten } = await import("../../lohn/nachweis.js");
const { abwesenheitsTage } = await import("../../lohn/stundenkontoGutschrift.js");
const { belegteTageAusFakten } = await import("../../verwaltung/logic.js");

const EIN = () => schalter.add(L.ZEIT_MELDUNG_SCHALTER);
beforeEach(() => { schalter.clear(); sSetSpy.mockClear(); });
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T10:00:00+01:00")); });
afterAll(() => { vi.useRealTimers(); });

const palette = () => { const w = stundenPalette(); return { weeks: w.weeks, stammdaten: { mitarbeiter: [w.mitarbeiter] } }; };
const stunden = (p) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(Stunden, { data: palette(), name: "MA-13", befund: null, onUrlaub: () => {}, ...p })));

// ---- répartiteur de hooks minimal : useState/useRef gardés d'un rendu à l'autre, effets ignorés ----
const R = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
function flach(Comp, props, st) {
  const slots = st.slots || (st.slots = []); let i = 0; const vorher = R.H;
  R.H = { useState: (init) => { const k = i++; if (!(k in slots)) slots[k] = typeof init === "function" ? init() : init; return [slots[k], (v) => { slots[k] = typeof v === "function" ? v(slots[k]) : v; }]; },
    useRef: (init) => { const k = i++; if (!(k in slots)) slots[k] = { current: init }; return slots[k]; },
    useEffect() {}, useMemo: (f) => f(), useCallback: (f) => f, useContext: (c) => c._currentValue };
  try { return Comp(props); } finally { R.H = vorher; }
}
function finde(el, pred) {
  if (!el || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const x of el) { const f = finde(x, pred); if (f) return f; } return null; }
  if (el.props && pred(el)) return el;
  return el.props ? finde(el.props.children, pred) : null;
}
const tid = (id) => (e) => e.props["data-testid"] === id;

describe("T05 ③ — AUS = écran inchangé", () => {
  it("Schalter AUS : le markup avec la porte onMeldung est celui d'aujourd'hui, à l'octet", () => {
    const heute = stunden({});
    expect(stunden({ onMeldung: async () => {} })).toBe(heute);
    expect(heute).not.toContain("Tag nachmelden"); expect(heute).not.toContain("Meine Meldungen");
  });
  it("EIN sans porte, ou sous la vue empruntée (nurLesen) : rien de neuf", () => {
    EIN();
    expect(stunden({})).not.toContain("Tag nachmelden");
    expect(stunden({ onMeldung: async () => {}, nurLesen: true, onUrlaub: null })).not.toContain("Tag nachmelden");
  });
  it("EIN avec la porte : le bouton « Tag nachmelden » apparaît (le Schalter est la seule clé)", () => {
    EIN();
    expect(stunden({ onMeldung: async () => {} })).toContain('data-anker="ma-stunden-nachmelden-knopf"');
  });
  it("TagBlatt d'un mois clos sans onReklamieren (AUS) : aucun bouton Reklamieren", () => {
    const r = { d: "Mo", n: "05", m: "10", j: 2026, site: "BS-1 · Nord", fn: "", plan: "07:00 – 15:30", planNet: 480, src: "ist", ist: "07:00 – 15:30", net: 480, korr: null, geplant: false };
    const html = renderToStaticMarkup(createElement(TagBlatt, { r, zu: true, onClose: () => {}, onPlan: () => {} }));
    expect(html).not.toContain("Reklamieren"); expect(html).toContain("Monat abgeschlossen");
  });
});

describe("T05 ① — un jour non planifié n'est jamais payé avant validation", () => {
  const ma = { id: "m1", name: "Test Eins" };
  const basis = [{ id: "u1", typ: "urlaub", name: "Test Eins", von: "2026-10-12", bis: "2026-10-13", status: "genehmigt" }];
  const nach = (status) => ({ id: "n1", typ: L.NACHMELDUNG, name: "Test Eins", status, erstellt: "2026-10-21T08:00:00Z",
    ...L.nachmeldungPayload({ datum: "2026-10-20", baustelle: "BS-9 · Hilfe", stunden: "8", motiv: "Kolonne Süd ausgeholfen" }) });
  const rekl = (status) => ({ id: "r1", typ: L.REKLAMATION, name: "Test Eins", status, ...L.reklamationPayload({ datum: "2026-10-05", motiv: "Abgerechnet 6 h, waren 8 h" }, { monatZu: true }) });
  it("la demande porte une DÉCLARATION, jamais une heure Ist", () => {
    const p = L.nachmeldungPayload({ datum: "2026-10-20", baustelle: " BS-9 ", stunden: "7:30", motiv: "Kolonne Süd ausgeholfen" });
    expect(p).toMatchObject({ von: "2026-10-20", bis: "2026-10-20", baustelle: "BS-9", gemeldetMin: 450, zaehltNicht: true });
    for (const k of ["ist", "istZeit", "net", "echt", "abrechnung", "stunden"]) expect(p).not.toHaveProperty(k);
  });
  it.each(["eingereicht", "genehmigt"])("Lohn (kategorienAusDaten), Gutschrift, Urlaubstage : identiques avec une demande %s", (st) => {
    const avec = [...basis, nach(st), rekl(st)];
    expect(kategorienAusDaten({ monat: "2026-10", ma, antraege: avec, heute: "2026-11-09" }))
      .toEqual(kategorienAusDaten({ monat: "2026-10", ma, antraege: basis, heute: "2026-11-09" }));
    expect(abwesenheitsTage({ ma, antraege: avec })).toEqual(abwesenheitsTage({ ma, antraege: basis }));
    expect(belegteTageAusFakten({ ma, antraege: avec, buero: [], schulungen: [], feiertage: [], einsaetze: [] }))
      .toEqual(belegteTageAusFakten({ ma, antraege: basis, buero: [], schulungen: [], feiertage: [], einsaetze: [] }));
  });
  it("le formulaire refuse le futur, plus de 16 h, sans Baustelle, sans motif", () => {
    const ok = { datum: "2026-11-02", baustelle: "BS-9", stunden: "8", motiv: "Kolonne Süd ausgeholfen" };
    expect(L.nachmeldungFehler(ok, "2026-11-09")).toBeNull();
    expect(L.nachmeldungFehler({ ...ok, datum: "2026-11-10" }, "2026-11-09")).toMatch(/Zukunft/);
    expect(L.nachmeldungFehler({ ...ok, stunden: "17" }, "2026-11-09")).toMatch(/16 Stunden/);
    expect(L.nachmeldungFehler({ ...ok, baustelle: " " }, "2026-11-09")).toMatch(/Baustelle/);
    expect(L.nachmeldungFehler({ ...ok, motiv: "ja" }, "2026-11-09")).toMatch(/begründen/);
    expect(L.nachmeldungFehler({ ...ok, datum: "2026-02-30" }, "2026-11-09")).toMatch(/gültiges Datum/);
  });
  it("le geste : une seule demande « nachmeldung » à la porte d'Antrag, rien écrit ailleurs", async () => {
    const onMeldung = vi.fn(async () => {}); const onFertig = vi.fn(); const st = {};
    const props = { heuteIso: "2026-11-09", monatZu: (iso) => iso.startsWith("2026-10"), onMeldung, onFertig };
    let el = flach(NachmeldenForm, props, st);
    for (const [id, v] of [["nachmelden-datum", "2026-10-20"], ["nachmelden-baustelle", "BS-9 · Hilfe"], ["nachmelden-stunden", "8"], ["nachmelden-motiv", "Kolonne Süd ausgeholfen"]]) {
      finde(el, tid(id)).props.onChange({ target: { value: v } }); el = flach(NachmeldenForm, props, st);
    }
    const klick = finde(el, tid("nachmelden-senden")).props.onClick;
    await Promise.all([klick(), klick()]);   // double clic : une seule demande
    expect(onMeldung).toHaveBeenCalledTimes(1);
    const [typ, payload] = onMeldung.mock.calls[0];
    expect(typ).toBe("nachmeldung");
    expect(payload).toMatchObject({ von: "2026-10-20", baustelle: "BS-9 · Hilfe", gemeldetMin: 480, monatAbgeschlossen: true, zaehltNicht: true });
    expect(payload.entwurfId).toMatch(/^a\d+-/); expect(onFertig).toHaveBeenCalledTimes(1); expect(sSetSpy).not.toHaveBeenCalled();
  });
  it("un refus se lit dans le formulaire, rien ne part", async () => {
    const onMeldung = vi.fn(); const st = {}; const props = { heuteIso: "2026-11-09", onMeldung };
    await finde(flach(NachmeldenForm, props, st), tid("nachmelden-senden")).props.onClick();
    expect(onMeldung).not.toHaveBeenCalled();
    expect(renderToStaticMarkup(flach(NachmeldenForm, props, st))).toContain('data-testid="nachmelden-fehler"');
  });
});

describe("T05 ② — mois clos : réclamation acceptée, aucune écriture directe", () => {
  const r = { id: "e7", e: { date: new Date(2026, 9, 5) }, d: "Mo", n: "05", m: "10", j: 2026, site: "BS-1 · Nord", fn: "", plan: "07:00 – 15:30", planNet: 480, src: "ist", ist: "07:00 – 15:30", net: 480, korr: null, geplant: false };
  it("TagBlatt d'un mois clos, EIN : « Reklamieren » ouvre la feuille, ne saute pas vers la saisie d'Ist", () => {
    const onReklamieren = vi.fn(), onPlan = vi.fn();
    const el = TagBlatt({ r, zu: true, onClose: () => {}, onPlan, onReklamieren });
    const knopf = finde(el, (e) => e.props["data-anker"] === "ma-stunden-reklamieren-knopf");
    expect(knopf).toBeTruthy(); knopf.props.onClick();
    expect(onReklamieren).toHaveBeenCalledTimes(1); expect(onPlan).not.toHaveBeenCalled();
    expect(renderToStaticMarkup(createElement(TagBlatt, { r, zu: true, onClose: () => {}, onPlan, onReklamieren }))).toContain("Monat abgeschlossen");
  });
  it("ligne corrigée par le Lohn (korr) : Reklamieren ; ligne ouverte non corrigée : non ; vue empruntée : non", () => {
    const html = (p) => renderToStaticMarkup(createElement(TagBlatt, { onClose: () => {}, onPlan: () => {}, onReklamieren: () => {}, ...p }));
    expect(html({ r: { ...r, src: "korr", korr: { text: "6:00 h" } }, zu: false })).toContain("Reklamieren");
    expect(html({ r, zu: false })).not.toContain("Reklamieren");
    expect(html({ r, zu: true, nurLesen: true })).not.toContain("Reklamieren");
    expect(html({ r: { ...r, geplant: true }, zu: true })).not.toContain("Reklamieren");
  });
  it("la feuille envoie UNE « reklamation » au Lohn (pièce comprise), aucun sSet", async () => {
    const onMeldung = vi.fn(async () => {}); const st = {}; const props = { r, datumIso: "2026-10-05", monatZu: true, onMeldung };
    let el = flach(ReklamierenForm, props, st);
    finde(el, tid("reklamieren-motiv")).props.onChange({ target: { value: "Abgerechnet 6 h, waren 8 h" } });
    el = flach(ReklamierenForm, props, st);
    const datei = { name: "zettel.jpg" }; finde(el, tid("reklamieren-datei")).props.ref.current = { files: [datei] };
    await finde(el, tid("reklamieren-senden")).props.onClick();
    expect(onMeldung).toHaveBeenCalledTimes(1);
    const [typ, p] = onMeldung.mock.calls[0];
    expect(typ).toBe("reklamation");
    expect(p).toMatchObject({ von: "2026-10-05", monatAbgeschlossen: true, zaehltNicht: true, fileAtt: datei, bezug: { einsatzId: "e7", baustelle: "BS-1 · Nord", quelle: "ist", netMin: 480 } });
    expect(sSetSpy).not.toHaveBeenCalled();
  });
  it("le module n'écrit rien lui-même (ni storage, ni repository) ; la décision va au Lohn / à la Dispo", () => {
    for (const f of ["../logic.js", "../ZeitMeldung.jsx"]) {
      const src = readFileSync(new URL(f, import.meta.url), "utf8");
      expect(src).not.toMatch(/\bsSet\b|lib\/storage|repository/);
    }
    expect(L.ZEIT_MELDUNG_ZIELE).toEqual({ nachmeldung: ["dispo:einsatzleiter"], reklamation: ["dispo:lohn"] });
    expect(L.darfZeitMeldungEntscheiden("lohn", "reklamation")).toBe(true);
    expect(L.darfZeitMeldungEntscheiden("mitarbeiter", "reklamation")).toBe(false);
    expect(L.darfZeitMeldungEntscheiden("einsatzleiter", "nachmeldung")).toBe(true);
  });
});

describe("T05 — le Mitarbeiter suit le statut de ses demandes", () => {
  it("« Meine Meldungen » : les siennes seulement, statut en clair, motif du refus", () => {
    const l = [
      { id: "1", typ: "nachmeldung", name: "Test Eins", von: "2026-10-20", status: "eingereicht", erstellt: "2026-10-21", baustelle: "BS-9", gemeldetMin: 480 },
      { id: "2", typ: "reklamation", name: "Test Eins", von: "2026-10-05", status: "abgelehnt", entscheidGrund: "schon korrigiert", erstellt: "2026-10-22" },
      { id: "3", typ: "nachmeldung", name: "Autre", von: "2026-10-20", status: "eingereicht" },
      { id: "4", typ: "urlaub", name: "Test Eins", von: "2026-12-01", status: "eingereicht" },
    ];
    const html = renderToStaticMarkup(createElement(MeineMeldungen, { antraege: l, name: "test eins" }));
    expect((html.match(/data-testid="ma-meldung-zeile"/g) || []).length).toBe(2);
    expect(html).toContain("offen — wartet auf Prüfung"); expect(html).toContain("abgelehnt"); expect(html).toContain("schon korrigiert");
    expect(L.zeitMeldungStatus({ typ: "nachmeldung", status: "genehmigt" }).text).toBe("angenommen — wird eingeplant");
    expect(renderToStaticMarkup(createElement(MeineMeldungen, { antraege: l, name: "Niemand" }))).toBe("");
  });
});

describe("T05 + ajout M1 — le MA conteste une Ist saisie par un autre (Sakra, Dispo)", () => {
  const ist = (x) => ({ von: "07:00", bis: "15:30", ...x });
  it("fremdErfasst : la dernière main (quelle) tranche, puis la déclaration (meldung)", () => {
    expect(L.fremdErfasst(ist({ quelle: { wer: "Sakra Eins", kanal: "sakra" } }), "Test Eins")).toEqual({ wer: "Sakra Eins", kanal: "sakra" });
    expect(L.fremdErfasst(ist({ quelle: { wer: "test eins", kanal: "sakra" } }), "Test Eins")).toBeNull();
    expect(L.fremdErfasst(ist({ meldung: { wer: "Test Eins" } }), "Test Eins")).toBeNull();
    expect(L.fremdErfasst(ist({ meldung: { wer: "Sakra Eins" } }), "Test Eins")).toEqual({ wer: "Sakra Eins", kanal: null });
    // le Sakra a réécrit ce que le MA avait déclaré : la meldung du MA reste, la dernière main est le Sakra
    expect(L.fremdErfasst(ist({ meldung: { wer: "Test Eins" }, quelle: { wer: "Sakra Eins", kanal: "sakra" } }), "Test Eins")).toMatchObject({ wer: "Sakra Eins" });
    expect(L.fremdErfasst(ist({}), "Test Eins")).toBeNull();                         // auteur inconnu : rien à contester
    expect(L.fremdErfasst({ von: null, bis: null, quelle: { wer: "X", kanal: "sakra" } }, "Test Eins")).toBeNull();
  });
  const r = { id: "e8", e: { date: new Date(2026, 10, 3) }, d: "Di", n: "03", m: "11", j: 2026, site: "BS-2 · Ost", fn: "", plan: "07:00 – 15:30", planNet: 480, src: "ist", ist: "07:00 – 15:30", net: 480, korr: null, geplant: false };
  const fremd = { wer: "Sakra Eins", kanal: "sakra" };
  it("TagBlatt d'un mois OUVERT : « Zeiten bestreiten » et « Erfasst von » seulement si saisie par un autre, et sous EIN", () => {
    const html = (p) => renderToStaticMarkup(createElement(TagBlatt, { r, zu: false, onClose: () => {}, onPlan: () => {}, ...p }));
    const ein = html({ onReklamieren: () => {}, fremd });
    expect(ein).toContain("Zeiten bestreiten"); expect(ein).toContain("Erfasst von"); expect(ein).toContain("Sakra Eins");
    expect(html({ onReklamieren: () => {}, fremd: null })).not.toContain("bestreiten");
    expect(html({ onReklamieren: null, fremd: null })).not.toContain("Erfasst von");   // AUS : Stunden ne passe ni l'un ni l'autre
    expect(html({ onReklamieren: () => {}, fremd, nurLesen: true })).not.toContain("bestreiten");
  });
  it("la contestation part au Lohn ET au Sakra (son compte MA), aucune écriture d'heure", async () => {
    const onMeldung = vi.fn(async () => {}); const st = {};
    const props = { r, datumIso: "2026-11-03", fremd, sakraMaId: "s7", onMeldung };
    let el = flach(ReklamierenForm, props, st);
    expect(renderToStaticMarkup(el)).toContain('data-testid="reklamieren-fremd"');
    finde(el, tid("reklamieren-motiv")).props.onChange({ target: { value: "Ich war bis 17:00 da, nicht 15:30" } });
    el = flach(ReklamierenForm, props, st);
    await finde(el, tid("reklamieren-senden")).props.onClick();
    const [typ, p] = onMeldung.mock.calls[0];
    expect(typ).toBe("reklamation");
    expect(p).toMatchObject({ art: "ist_bestreiten", erfasstVon: fremd, glockeAuch: ["ma:s7"], zaehltNicht: true });
    for (const k of ["ist", "von_neu", "net", "abrechnung"]) expect(p).not.toHaveProperty(k);
    expect(sSetSpy).not.toHaveBeenCalled();
  });
  it("saisie par la Dispo (ou Sakra sans compte connu) : la cloche va à l'Einsatzleitung ; forme bornée", () => {
    expect(L.bestreitenGlocken({ wer: "Dispo X", kanal: "einsatzleiter" }, null)).toEqual(["dispo:einsatzleiter"]);
    expect(L.bestreitenGlocken(fremd, null)).toEqual(["dispo:einsatzleiter"]);
    expect(L.bestreitenGlocken(fremd, "x; drop")).toEqual(["dispo:einsatzleiter"]);
    expect(L.bestreitenGlocken(null, "s7")).toEqual([]);
    const ohne = L.reklamationPayload({ datum: "2026-10-05", motiv: "Abgerechnet 6 h, waren 8 h" }, {});
    expect(ohne).not.toHaveProperty("art"); expect(ohne).not.toHaveProperty("glockeAuch");
  });
  it("« Meine Meldungen » nomme la contestation", () => {
    const html = renderToStaticMarkup(createElement(MeineMeldungen, { antraege: [{ id: "9", typ: "reklamation", art: "ist_bestreiten", name: "Test Eins", von: "2026-11-03", status: "eingereicht" }], name: "Test Eins" }));
    expect(html).toContain("Zeiten bestritten");
  });
});
