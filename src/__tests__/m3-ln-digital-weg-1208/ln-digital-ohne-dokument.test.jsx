// ============================================================
//  08.12.2026 · M3 — « DIGITAL » SANS DOCUMENT NE VAUT PLUS LN (ordre de la propriétaire, 08.12).
//  « il y a bcp de mitarbeiter qui ont cliqué digital alors que digital n'existe plus. et dans le system ça a fait
//    comme si le leistungsnachweis existait alors que tout est vide... corrige cela.. enlève le bouton digital côté
//    mitarbeiter.. »
//  Rouge sur c7856fce90 : le module digitalOhneDokument.js n'existe pas, le Plan offre « digital ✓ » / « digital erfasst ✓ »
//  dès que la porte dit oui, et un « digital » sans fichier compte « eingereicht », couvre, est « reçu » et « erfüllt ».
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Karte, Plan } from "../../modules/maDesign2/plan/Plan.jsx";
import { lnDigitalAnSetzen } from "../../modules/maDesign2/plan/lnDigitalAn.js";
import { planPalette, PALETTE_ICH } from "../../modules/maDesign2/seedPalette.plan.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { abgeleiteteSid } from "../../lib/schichtId.js";
import { mapStatus, lnVorhanden, deckenderLn, lnRecMitInhalt, lnKey } from "../../modules/ln/logic.js";
import { dossierStatusVonRec } from "../../modules/ln/dossier.js";
import { lnEinreichungen } from "../../modules/ln/lnTafelStand.js";
import { lnAnfrageErfuellt } from "../../modules/ln/anfrageErfuellt.js";
import { ausKlassisch } from "../../modules/ln/postfachAdapter.js";
import { lnManagementListe } from "../../modules/ln/management.js";
import * as dod from "../../modules/ln/digitalOhneDokument.js";

const { lnDigitalOhneDokumentSetzen, lnAbgeleitetZaehltNichtSetzen, LN_DIGITAL_OHNE_DOKUMENT_SCHALTER, LN_ABGELEITET_ZAEHLT_NICHT_SCHALTER } = dod;
afterEach(() => { lnDigitalOhneDokumentSetzen(null); lnAbgeleitetZaehltNichtSetzen(null); lnDigitalAnSetzen(null); });

const TAG = "28.12-03.01.27";
const K = (d) => lnKey(TAG, 0, d);
const DIGITAL = { st: "digital", wer: "MA-1", quelle: "mitarbeiter", ts: "2026-12-30T08:00:00.000Z", zeitraum: { von: "2026-12-28", bis: "2027-01-03" } };
const MIT_DATEI = { ...DIGITAL, fileId: "f-1", fname: "LN.pdf" };
const HUELLE = { st: "", wer: "MA-1", quelle: "mitarbeiter", ts: "2026-12-30T08:00:00.000Z", korrektur_1208: { st_vorher: "digital", quelle_vorher: "mitarbeiter", ts: "2026-12-08T03:00:00Z", migration: "20261208025500" } };
const beide = (fn) => { lnDigitalOhneDokumentSetzen(false); const aus = fn(); lnDigitalOhneDokumentSetzen(true); const an = fn(); lnDigitalOhneDokumentSetzen(null); return { aus, an }; };
// (b) la SECONDE clé, séparée (décision M3) : le LNW du plan non signé
const beideB = (fn) => { lnAbgeleitetZaehltNichtSetzen(false); const aus = fn(); lnAbgeleitetZaehltNichtSetzen(true); const an = fn(); lnAbgeleitetZaehltNichtSetzen(null); return { aus, an }; };   // chaque aide rend la carte (AUS) : pas de fuite d'un test à l'autre

describe("1208 · la clé", () => {
  it("le nom des deux clés, et AUS par défaut (carte vide)", () => {
    expect(LN_DIGITAL_OHNE_DOKUMENT_SCHALTER).toBe("ln:digital_ohne_dokument_zaehlt_nicht_1208");
    expect(LN_ABGELEITET_ZAEHLT_NICHT_SCHALTER).toBe("ln:abgeleitet_zaehlt_nicht_1208");
    expect(dod.lnDigitalOhneDokumentAn()).toBe(false);
    expect(dod.lnAbgeleitetZaehltNichtAn()).toBe(false);
  });
  it("les deux clés sont indépendantes : (a) seule ne touche pas « abgeleitet », (b) seule ne touche pas « digital »", () => {
    expect(beide(() => lnVorhanden("abgeleitet"))).toEqual({ aus: true, an: true });
    expect(beideB(() => mapStatus(DIGITAL))).toEqual({ aus: "eingereicht", an: "eingereicht" });
  });
});

describe("1208 · « digital » sans document ne compte plus (sous AN)", () => {
  it("mapStatus : eingereicht (AUS) → angefordert (AN) ; avec fichier reste eingereicht", () => {
    expect(beide(() => mapStatus(DIGITAL))).toEqual({ aus: "eingereicht", an: "angefordert" });
    expect(beide(() => mapStatus(MIT_DATEI))).toEqual({ aus: "eingereicht", an: "eingereicht" });
    expect(beide(() => mapStatus({ ...DIGITAL, dateien: [{ fileId: "x" }] }))).toEqual({ aus: "eingereicht", an: "eingereicht" });
  });
  it("lnRecMitInhalt : le rec disparaît sous AN ; la coquille 1208 disparaît toujours", () => {
    expect(beide(() => lnRecMitInhalt(DIGITAL) !== null)).toEqual({ aus: true, an: false });
    expect(beide(() => lnRecMitInhalt(HUELLE))).toEqual({ aus: null, an: null });
    expect(beide(() => lnRecMitInhalt(MIT_DATEI) !== null)).toEqual({ aus: true, an: true });
  });
  it("deckenderLn : un « digital » sans fichier ne couvre plus les journées voisines", () => {
    const etat = { [K(2)]: DIGITAL };
    const r = beide(() => !!deckenderLn(etat, { tag: TAG, bi: 0, dd: new Date(2026, 11, 31), key: K(3) }));
    expect(r).toEqual({ aus: true, an: false });
    const mit = { [K(2)]: MIT_DATEI };
    expect(beide(() => !!deckenderLn(mit, { tag: TAG, bi: 0, dd: new Date(2026, 11, 31), key: K(3) }))).toEqual({ aus: true, an: true });
  });
  it("dossier : eingereicht → angefordert", () => {
    expect(beide(() => dossierStatusVonRec(DIGITAL))).toEqual({ aus: "eingereicht", an: "angefordert" });
    expect(beide(() => dossierStatusVonRec(HUELLE))).toEqual({ aus: "angefordert", an: "angefordert" });
  });
  it("Tafel : plus une remise", () => {
    const box = { tage: [{ key: K(2), d: 2 }] };
    expect(beide(() => lnEinreichungen(box, { [K(2)]: DIGITAL }).length)).toEqual({ aus: 1, an: 0 });
    expect(beide(() => lnEinreichungen(box, { [K(2)]: MIT_DATEI }).length)).toEqual({ aus: 1, an: 1 });
  });
  it("Anfrage : un « digital » sans fichier ne l'erfüllt plus", () => {
    const a = { key: `${TAG}|0`, createdAt: "2026-12-29T00:00:00.000Z" };
    expect(beide(() => lnAnfrageErfuellt(a, { [K(2)]: DIGITAL }))).toEqual({ aus: true, an: false });
  });
  it("Postfach : plus un dossier « reçu »", () => {
    expect(beide(() => ausKlassisch({ [K(2)]: DIGITAL }).eintraege.length)).toEqual({ aus: 1, an: 0 });
    expect(beide(() => ausKlassisch({ [K(2)]: HUELLE }).eintraege.length)).toEqual({ aus: 0, an: 0 });
  });
  it("lnVorhanden (clé b) : un LNW du plan NON signé (abgeleitet) n'est plus un LN ; signé ou accepté le reste", () => {
    expect(beideB(() => lnVorhanden("abgeleitet"))).toEqual({ aus: true, an: false });
    expect(beideB(() => lnVorhanden("unterschrieben"))).toEqual({ aus: true, an: true });
    expect(beideB(() => lnVorhanden("akzeptiert"))).toEqual({ aus: true, an: true });
  });
});

// Le LN-Management (KPI « Ohne LN ») sur un vrai gabarit de semaine.
const semaine = () => ({
  tag: TAG, monday: new Date(2026, 11, 28),
  blocks: [{
    titles: Array(7).fill("P-TEST-1208"),
    days: Array.from({ length: 7 }, (_, d) => ({ status: "", ln: "", re: "", kunde: "", anr: "", uhrzeit: [1, 2].includes(d) ? "07:00-15:00" : "" })),
    pers: [{ perDay: Array.from({ length: 7 }, (_, d) => ([1, 2].includes(d) ? { gemeldet: "MA-1", funktion: "325 BUEP" } : {})) }],
  }],
});
describe("1208 · LN-Management : ces journées redeviennent « LN fehlt »", () => {
  const tag = (liste, d) => liste.find((e) => e.d === d) || {};
  // un dépôt non accepté reste dans la file (needsLn) des deux côtés ; ce qui change, c'est qu'il n'est plus « eingereicht »
  it("« digital » sans fichier : « eingereicht » (AUS) → « angefordert » (AN)", () => {
    const r = beide(() => { const e = tag(lnManagementListe(semaine(), { [K(2)]: DIGITAL }), 2); return [e.lnStatus, e.needsLn]; });
    expect(r.aus).toEqual(["eingereicht", true]);
    expect(r.an).toEqual(["angefordert", true]);
  });
  it("LNW du plan à signer (Entwurf vide), clé b : plus compté ; signé : compté", () => {
    const dok = (unterschriften) => [{ id: "d1", vorlage: "LNW-FWD", zustand: unterschriften.length ? "unterschrieben" : "Entwurf", version: 1, erstelltAm: "2026-12-29", sids: [abgeleiteteSid(TAG, 0, 1), abgeleiteteSid(TAG, 0, 2)], unterschriften, zuErgaenzen: [] }];
    const leer = beideB(() => { const e = tag(lnManagementListe(semaine(), {}, null, dok([])), 2); return [e.lnStatus, e.needsLn]; });
    expect(leer.aus).toEqual(["abgeleitet", false]);
    expect(leer.an).toEqual(["abgeleitet", true]);
    const sig = beideB(() => tag(lnManagementListe(semaine(), {}, null, dok([{ id: "z1" }])), 2).needsLn);
    expect(sig).toEqual({ aus: false, an: false });
  });
});

// ---- Le bouton côté Mitarbeiter : retiré, même si la porte serveur disait oui ----
const vorher = globalThis.document;
beforeAll(() => { globalThis.document = { querySelector: () => null, getElementById: () => null, head: { appendChild: () => {} }, createElement: () => ({ setAttribute() {}, appendChild() {} }) }; });
afterAll(() => { if (vorher === undefined) delete globalThis.document; else globalThis.document = vorher; });
const welt = () => { const { week } = planPalette(); const all = weekEinsaetze(week);
  return { week, all, e: all.find((x) => x.name === PALETTE_ICH && x.block === 0 && x.tag === 0) }; };
const karte = () => { const { week, all, e } = welt();
  const k = { week, data: { stammdaten: {}, weeks: [week] }, all, name: PALETTE_ICH, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {}, nurLesen: false, toast: () => {} };
  return renderToStaticMarkup(createElement(Karte, { e, d: e.tag, heute: false, vorbei: true, sel: false, k, bst: { st: "bestaetigt" }, m: {},
    abw: null, neu: false, gesperrt: "", onOpen: () => {}, antworte: () => {} })); };
const panneau = () => { const { week, all, e } = welt(); const eins = all.filter((x) => x.name === PALETTE_ICH);
  const k = { data: { weeks: [week], stammdaten: {} }, name: PALETTE_ICH, me: { id: "ma-13", name: PALETTE_ICH }, week, wi: 0, abs: new Map(), toast: () => {},
    nurLesen: false, wocheFreigegeben: true, eins, all, best: { statusVon: () => ({ st: "bestaetigt" }), neueSeit: () => ({ neue: [] }), faellige: [] },
    karten: eins, total: 0, hinweise: {}, schichtZiel: { block: e.block, tag: e.tag, t: 1 }, ist: {}, lnState: {}, setLnState: () => {}, setLnForm: () => {},
    anwesen: {}, mutiereAnwesen: async () => {}, psaq: {}, setPsaq: () => {}, lnMonatZu: {}, setMsgs: () => {}, setProb: () => {}, setPtxt: () => {}, saveIst: () => {} };
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(Plan, { k }))); };

describe("1208 · côté Mitarbeiter, plus aucun bouton « digital »", () => {
  it("Plan (carte et panneau) : ni « digital ✓ » ni « digital erfasst ✓ », même porte « oui » ; « hochladen » reste", () => {
    lnDigitalAnSetzen(true);
    const h = karte();
    expect(h).toContain('data-anker="mitarbeiter-ln"');
    expect(h).not.toContain(">digital ✓<");
    expect(h).not.toContain("digital erfasst ✓");
    const p = panneau();
    expect(p).toContain('data-anker="mitarbeiter-ln"');
    expect(p).not.toContain(">digital erfasst ✓<");
  });
  it("le geste lnDigital n'existe plus ; MaPlan et la Dispo n'écrivent plus « digital »", async () => {
    const g = await import("../../modules/maDesign2/plan/planGesten.js");
    expect(g.lnDigital).toBeUndefined();
    const ma = fs.readFileSync(path.join(process.cwd(), "src/modules/ma/MaPlan.jsx"), "utf8");
    expect(ma).not.toContain('{tt("digital erfasst ✓")}</button>');
    expect(ma).not.toMatch(/st:"digital"/);
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).not.toContain('["digital","digital erfasst"]');
    expect(app).not.toContain("oder „digital erfasst“ markieren");
    // revue : un rec « digital » d'avant se LIT de façon cohérente — la puce et l'option grisée (non sélectionnable) disent la même chose
    expect(app).toContain('<span className="wchip blue">{tt("digital erfasst (alt)")}</span>');
    expect(app).toContain('{r.rec&&r.rec.st==="digital"&&<option value="digital" disabled>{tt("digital erfasst (alt)")}</option>');
  });
});
