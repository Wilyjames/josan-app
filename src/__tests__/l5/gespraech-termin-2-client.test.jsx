// ============================================================
//  M9 (30.11.2026) · C24-2 — le CLIENT du Gesprächstermin vivant (gespraechTermin.js, GespraechTermin2Dialog,
//  GespraechTerminEntscheiderZeile, GespraechTerminHeuteKarte, GespraechTerminMaZeile, MaHeute), sous
//  antraege:gespraech_termin_2_1201 (et C24, antraege:gespraech_termin_ma_1130).
//   ① AUS : rien n'est lu ni appelé ; les composants neufs rendent "" ; la suite d'un Gespräch sans maId = la
//      tâche C43 d'hier, mot pour mot ; Heute (MaHeute, seed de DEV) sans trace du Gesprächstermin ;
//   ② le choix du MA (Gespräch sans maId) : la liste des comptes, sans présélection (même nom = rien de choisi) ;
//      choix → gespraech_termin_ma_anlegen_gewaehlt (p_ma_profil) ; sans choix / choix hors liste / liste vide →
//      la tâche C43, mot pour mot ; une demande AVEC maId garde la porte d'hier ;
//   ③ verschieben / absagen / bestätigen : les bons arguments (la version lue), PT409 → un message, jamais brut ;
//   ④ l'heure de Berlin : pré-remplissage hiver / été, la fenêtre Heute (aujourd'hui … +7 jours de Berlin) —
//      sous TZ=UTC comme sous TZ=Europe/Berlin (le banc se lance deux fois) ;
//   ⑤ l'état vu par le décideur et le MA (bestätigt / abgesagt / verschoben) ; Heute : la carte, son bouton.
//  Données INVENTÉES. Rouge sur la base (helpers et composants absents), vert sur la pointe.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const H = vi.hoisted(() => ({ schalter: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => H.schalter[d] === "an" }));
// Wortlaut 459 (M13, 03.12) : le choix du compte passe par JosanWahl, qui ne rend ses lignes qu'à l'ouverture. Le VRAI
// composant est rendu ; ses props sont gardées pour relire ses <option> exactement comme le natif les rendait.
const W = vi.hoisted(() => ({ wahlen: [] }));
vi.mock("../../modules/gemeinsam/JosanWahl.jsx", async (orig) => {
  const Echt = (await orig()).default;
  const { createElement: ce } = await import("react");
  return { default: (p) => { W.wahlen.push(p); return ce(Echt, p); } };
});
const optionenVon = (anker) => W.wahlen.filter((p) => p["data-anker"] === anker)
  .map((p) => renderToStaticMarkup(createElement("select", { value: p.value, onChange: () => {} }, p.children))).join("");

const gt = await import("../../modules/abwesenheit/gespraechTermin.js");
const lade = (p) => import(p).then((m) => m.default).catch(() => null);
const Dialog2 = await lade("../../modules/abwesenheit/components/GespraechTermin2Dialog.jsx");
const Entscheider = await lade("../../modules/abwesenheit/components/GespraechTerminEntscheiderZeile.jsx");
const HeuteKarte = await lade("../../modules/abwesenheit/components/GespraechTerminHeuteKarte.jsx");
const MaAntragAktionen = (await import("../../modules/abwesenheit/components/MaAntragAktionen.jsx")).default;
const MaHeute = (await import("../../modules/ma-design/MaHeute.jsx")).default;
const { heuteSeed } = await import("../../modules/ma-design/vorschau/heuteSeed.js");

const S1 = "antraege:gespraech_termin_ma_1130", S2 = "antraege:gespraech_termin_2_1201";
const ANNA = "00000000-0000-4000-8000-0000000000a1", ANNA2 = "00000000-0000-4000-8000-0000000000a2";
const KONTEN = [{ id: ANNA, name: "Testa Muster", ma_id: "m-1" }, { id: ANNA2, name: "Testa Muster", ma_id: "m-7" }];
const G = (extra = {}) => ({ id: "g2c-1", typ: "gespraech", name: "Testa Muster", maId: "", status: "genehmigt", detail: "Thema privat erfunden", ...extra });
const ROLLEN = ["teamleiter", "chefin", "master"];
const rufe = [];
const client = (antwort = (fn) => (fn === "gespraech_termin_ma_konten" ? { data: KONTEN, error: null } : { data: "gs-g2c-1", error: null })) => ({
  auth: { getSession: async () => ({ data: { session: { user: { id: "00000000-0000-4000-8000-000000000001" } } } }) },
  rpc: async (fn, a) => { rufe.push([fn, a]); return typeof antwort === "function" ? antwort(fn, a) : antwort; },
});
const aufgaben = [];
const speichern = async (t) => { aufgaben.push(t); return { id: "todo-1" }; };
const beide = () => { H.schalter[S1] = "an"; H.schalter[S2] = "an"; };
const T = (extra = {}) => ({ id: "gs-g2c-1", antrag_id: "g2c-1", beginn: "2026-12-15T22:30:00+00:00", ende: null, ort: "Büro", abgesagt: false,
  eigene: true, mit_name: "Testa Muster", version: 1, bestaetigt: false, ...extra });

beforeEach(() => {
  H.schalter = {}; rufe.length = 0; aufgaben.length = 0;
  gt._bancGespraechMaFragenSetzen(null); gt._bancGespraechClientSetzen(null);
  gt._bancGespraechWahlFragenSetzen && gt._bancGespraechWahlFragenSetzen(null);
  gt.gespraechTermineVergessen();
});

describe("① AUS : le comportement d'hier", () => {
  it("clé neuve absente (C24 allumée) : pas de choix, rien n'est lu, la tâche C43 mot pour mot", async () => {
    H.schalter[S1] = "an";
    expect(gt.gespraechTermin2An()).toBe(false);
    const wahl = vi.fn(async () => ({ lokal: "2026-12-15T10:00", ma: ANNA }));
    gt._bancGespraechWahlFragenSetzen(wahl);
    const r = await gt.gespraechFolge(G(), { client: client(), aufgabeSpeichern: speichern, drole: "teamleiter", rollen: ROLLEN });
    expect(r).toEqual({ art: "aufgabe", id: "todo-1" });
    expect(aufgaben).toEqual([gt.gespraechAufgabe(G(), "teamleiter", ROLLEN)]);
    expect(wahl).not.toHaveBeenCalled();
    expect(rufe).toEqual([]);
    expect(await gt.gespraechTerminWahlVersuch(G(), { client: client(), fragen: wahl })).toBe(null);
  });
  it("clé neuve allumée SANS C24 : éteint aussi", () => {
    H.schalter[S2] = "an";
    expect(gt.gespraechTermin2An()).toBe(false);
  });
  it("les composants neufs rendent rien ; la ligne du MA reste celle d'hier ; Heute sans trace", () => {
    H.schalter[S1] = "an";
    expect(renderToStaticMarkup(createElement(Entscheider, { antrag: G(), vorgabe: T() }))).toBe("");
    expect(renderToStaticMarkup(createElement(HeuteKarte, { vorgabe: [T({ eigene: false })], jetzt: new Date("2026-12-14T10:00:00Z") }))).toBe("");
    expect(renderToStaticMarkup(createElement(MaAntragAktionen, { antrag: G({ maId: "m-1" }) }))).toBe('<div class="ma-antrag-aktionen" data-anker="ma-antrag-aktionen"></div>');
    H.schalter = {};
    expect(renderToStaticMarkup(createElement(MaAntragAktionen, { antrag: G({ maId: "m-1" }) }))).toBe("");
    const seed = heuteSeed("frei");
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    qc.setQueryData(["sonstige_antraege", "uebersicht"], { checkins: [] }); qc.setQueryData(["sonstige_antraege", "papierkorb"], []); qc.setQueryData(["fahrgemeinschaft", "bestaetigt"], []);
    const h = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, createElement(MaHeute, seed.props)));
    expect(h).toContain('data-anker="ma-heute"');
    expect(h).not.toMatch(/gespraech|Gesprächstermin/);
    expect(rufe).toEqual([]);
  });
  it("Heute : la carte est montée par import STATIQUE dans MaHeute.jsx (aucun chunk neuf), juste après la liste « Für dich »", () => {
    const src = readFileSync(new URL("../../modules/ma-design/MaHeute.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/^import GespraechTerminHeuteKarte from "\.\.\/abwesenheit\/components\/GespraechTerminHeuteKarte\.jsx";$/m);
    expect(src).not.toMatch(/import\(["'][^"']*GespraechTerminHeuteKarte/);
    // dans la case `aufgaben` : les deux mises en page (bureau, téléphone) la placent sans que leur ordre écrit change
    expect(src).toMatch(/const aufgaben = <><AufgabenKarte [^\n]*\n[^\n]*\/><GespraechTerminHeuteKarte nurLesen=\{nurLesen\} jetzt=\{zeit\} \/>(?:\{stand \? <div [^\n]* : null\}\{morgenKarte\})?<\/>;/);
    expect(src.match(/<GespraechTerminHeuteKarte /g)).toHaveLength(1);
    expect(src).toContain("{held}{unterwegs}{alles}{weitere}{woche}{aushaenge}{aufgaben}{zu}{lageKarte}{leise}{josan}</>)}");
  });
});

describe("② le choix du MA, Gespräch sans maId", () => {
  it("choix → la porte NEUVE avec p_ma_profil et l'instant de Berlin ; pas de tâche ; jamais le Thema", async () => {
    beide();
    const wahl = vi.fn(async (antrag, konten) => { expect(konten).toEqual(KONTEN); return { lokal: "2026-12-15T23:30", bis: "", ort: "Büro", ma: ANNA2 }; });
    gt._bancGespraechWahlFragenSetzen(wahl);
    const r = await gt.gespraechFolge(G(), { client: client(), aufgabeSpeichern: speichern, drole: "teamleiter", rollen: ROLLEN });
    expect(r).toEqual({ art: "termin", id: "gs-g2c-1", mit: "ma" });
    expect(rufe).toEqual([["gespraech_termin_ma_konten", undefined],
      ["gespraech_termin_ma_anlegen_gewaehlt", { p_antrag_id: "g2c-1", p_ma_profil: ANNA2, p_beginn: "2026-12-15T22:30:00.000Z", p_ende: null, p_ort: "Büro" }]]);
    expect(aufgaben).toHaveLength(0);
    expect(JSON.stringify(rufe)).not.toContain("Thema");
  });
  it("sans choix, choix hors liste, sans date, boîte fermée, liste vide, refus de la porte → la tâche C43, mot pour mot", async () => {
    beide();
    const faelle = [
      [async () => ({ lokal: "2026-12-15T10:00", ma: "" }), client()],
      [async () => ({ lokal: "2026-12-15T10:00", ma: "00000000-0000-4000-8000-0000000000ff" }), client()],
      [async () => ({ lokal: "", ma: ANNA }), client()],
      [async () => null, client()],
      [async () => ({ lokal: "2026-12-15T10:00", ma: ANNA }), client((fn) => (fn === "gespraech_termin_ma_konten" ? { data: [], error: null } : { data: "x", error: null }))],
      [async () => ({ lokal: "2026-12-15T10:00", ma: ANNA }), client((fn) => (fn === "gespraech_termin_ma_konten" ? { data: KONTEN, error: null } : { data: null, error: { code: "22023" } }))],
    ];
    for (const [f, c] of faelle) {
      gt._bancGespraechWahlFragenSetzen(f);
      expect(await gt.gespraechFolge(G(), { client: c, aufgabeSpeichern: speichern, drole: "teamleiter", rollen: ROLLEN })).toEqual({ art: "aufgabe", id: "todo-1" });
    }
    expect(aufgaben).toHaveLength(faelle.length);
    for (const a of aufgaben) expect(a).toEqual(gt.gespraechAufgabe(G(), "teamleiter", ROLLEN));
    expect(rufe.filter((x) => x[0] === "gespraech_termin_ma_anlegen_gewaehlt")).toHaveLength(1);   // seulement le cas « refus »
  });
  it("une demande AVEC maId garde la porte d'hier (gespraech_termin_ma_anlegen), pas de liste", async () => {
    beide();
    gt._bancGespraechMaFragenSetzen(async () => ({ lokal: "2026-12-15T23:30" }));
    const wahl = vi.fn(); gt._bancGespraechWahlFragenSetzen(wahl);
    expect(await gt.gespraechTerminMaVersuch(G({ maId: "m-1" }), { client: client() })).toEqual({ art: "termin", id: "gs-g2c-1", mit: "ma" });
    expect(rufe.map((x) => x[0])).toEqual(["gespraech_termin_ma_anlegen"]);
    expect(wahl).not.toHaveBeenCalled();
  });
  it("la boîte du choix : aucune option choisie d'office, même si le nom de la demande est celui d'un compte", () => {
    W.wahlen.length = 0;
    const schirm = renderToStaticMarkup(createElement(Dialog2, { modus: "wahl", name: "Testa Muster", konten: KONTEN, onFertig: () => {} }));
    expect(schirm).toContain('data-anker="gespraech-termin-ma"');
    expect(schirm).not.toContain("<select");   // Wortlaut 459
    const h = schirm + optionenVon("gespraech-termin-ma");
    expect(h).toContain('<option value="" selected="">');
    expect(h).not.toMatch(new RegExp(`value="${ANNA}" selected|value="${ANNA2}" selected`));
    expect(h).toContain("Testa Muster · m-1");
    expect(h).toContain("Testa Muster · m-7");
    expect(h).toContain("Ohne Termin");
    expect(h).not.toContain("Thema privat");
  });
});

describe("③ verschieben, absagen, bestätigen : les arguments, la version, PT409", () => {
  it("verschieben : la version lue et l'instant de Berlin ; PT409 → un message, jamais le texte du serveur", async () => {
    beide();
    expect(await gt.gespraechTerminVerschieben(T({ version: 3 }), { lokal: "2027-07-15T23:30", bis: "23:45", ort: "Raum 2" }, { client: client({ data: 4, error: null }) })).toEqual({ ok: true, data: 4 });
    expect(rufe.pop()).toEqual(["gespraech_termin_verschieben", { p_id: "gs-g2c-1", p_version: 3, p_beginn: "2027-07-15T21:30:00.000Z", p_ende: "2027-07-15T21:45:00.000Z", p_ort: "Raum 2" }]);
    const r = await gt.gespraechTerminVerschieben(T(), { lokal: "2027-07-15T23:30" }, { client: client({ data: null, error: { code: "PT409", message: "intern xyz" } }) });
    expect(r).toMatchObject({ ok: false, code: "PT409" });
    expect(r.fehler).toMatch(/geändert/);
    expect(r.fehler).not.toContain("intern");
    expect(await gt.gespraechTerminVerschieben(T(), { lokal: "" }, { client: client() })).toMatchObject({ ok: false });
    expect(rufe).toHaveLength(1);
  });
  it("absagen et bestätigen : l'id, la version ; refus → ok false", async () => {
    beide();
    expect((await gt.gespraechTerminAbsagen(T(), { client: client({ data: "2026-12-01T10:00:00Z", error: null }) })).ok).toBe(true);
    expect((await gt.gespraechTerminBestaetigen(T({ version: 2 }), { client: client({ data: "2026-12-01T10:00:00Z", error: null }) })).ok).toBe(true);
    expect(rufe).toEqual([["gespraech_termin_absagen", { p_id: "gs-g2c-1" }], ["gespraech_termin_bestaetigen", { p_id: "gs-g2c-1", p_version: 2 }]]);
    expect(await gt.gespraechTerminBestaetigen(T(), { client: client({ data: null, error: { code: "42501" } }) })).toMatchObject({ ok: false, code: "42501" });
  });
  it("la lecture avec état passe par lesen_2 et s'oublie après une écriture", async () => {
    beide();
    await gt.gespraechTermine2Lesen({ client: client({ data: [T()], error: null }) });
    await gt.gespraechTermine2Lesen({ client: client({ data: [T()], error: null }) });
    expect(rufe.map((x) => x[0])).toEqual(["gespraech_termine_lesen_2"]);
    await gt.gespraechTerminAbsagen(T(), { client: client({ data: "x", error: null }) });
    await gt.gespraechTermine2Lesen({ client: client({ data: [], error: null }) });
    expect(rufe.map((x) => x[0])).toEqual(["gespraech_termine_lesen_2", "gespraech_termin_absagen", "gespraech_termine_lesen_2"]);
  });
});

describe(`④ l'heure de Berlin (TZ du poste : ${process.env.TZ || "non posé"})`, () => {
  it("pré-remplissage : hiver 22:30Z = 23:30, été 21:30Z = 23:30 ; illisible = \"\"", () => {
    expect(gt.gespraechIsoNachLokal("2026-12-15T22:30:00Z")).toBe("2026-12-15T23:30");
    expect(gt.gespraechIsoNachLokal("2027-07-15T21:30:00Z")).toBe("2027-07-15T23:30");
    expect(gt.gespraechIsoNachLokal("2026-12-31T23:30:00Z")).toBe("2027-01-01T00:30");
    expect(gt.gespraechIsoNachLokal(null)).toBe("");
    expect(gt.gespraechIsoNachLokal("kaputt")).toBe("");
    for (const iso of ["2026-12-15T22:30:00.000Z", "2027-07-15T21:30:00.000Z"]) expect(gt.gespraechLokalNachIso(gt.gespraechIsoNachLokal(iso))).toBe(iso);
  });
  it("Heute : aujourd'hui … +7 jours de BERLIN, pas fini, pas abgesagt, pas le décideur — hiver et été", () => {
    const ma = (beginn, extra = {}) => T({ eigene: false, beginn, ...extra });
    // hiver : jetzt = 15.12. 23:30 Berlin (22:30Z)
    const w = new Date("2026-12-15T22:30:00Z");
    expect(gt.gespraechTerminHeuteZeigen(ma("2026-12-15T22:45:00Z"), w)).toBe(true);    // tout à l'heure
    expect(gt.gespraechTerminHeuteZeigen(ma("2026-12-22T22:59:00Z"), w)).toBe(true);    // 22.12. 23:59 Berlin = +7
    expect(gt.gespraechTerminHeuteZeigen(ma("2026-12-22T23:00:00Z"), w)).toBe(false);   // 23.12. 00:00 Berlin = +8
    expect(gt.gespraechTerminHeuteZeigen(ma("2026-12-15T22:00:00Z"), w)).toBe(false);   // déjà commencé, sans fin
    expect(gt.gespraechTerminHeuteZeigen(ma("2026-12-15T22:00:00Z", { ende: "2026-12-15T23:00:00Z" }), w)).toBe(true);   // en cours
    // été : jetzt = 15.07. 23:30 Berlin (21:30Z)
    const s = new Date("2027-07-15T21:30:00Z");
    expect(gt.gespraechTerminHeuteZeigen(ma("2027-07-22T21:59:00Z"), s)).toBe(true);
    expect(gt.gespraechTerminHeuteZeigen(ma("2027-07-22T22:00:00Z"), s)).toBe(false);
    expect(gt.gespraechTerminHeuteZeigen(ma("2027-07-16T08:00:00Z", { abgesagt: true }), s)).toBe(false);
    expect(gt.gespraechTerminHeuteZeigen(T({ beginn: "2027-07-16T08:00:00Z", eigene: true }), s)).toBe(false);
    expect(gt.gespraechTerminHeute([ma("2027-07-18T08:00:00Z", { id: "b" }), ma("2027-07-16T08:00:00Z", { id: "a" }), ma("2027-08-30T08:00:00Z", { id: "c" })], s).id).toBe("a");
    expect(gt.gespraechTerminHeute(null, s)).toBe(null);
  });
});

describe("⑤ l'état vu par le décideur et le MA ; la carte Heute", () => {
  it("les mots de l'état : verschoben · bestätigt, noch nicht bestätigt, abgesagt", () => {
    expect(gt.gespraechZustandText(T())).toBe("noch nicht bestätigt");
    expect(gt.gespraechZustandText(T({ version: 2, bestaetigt: true }))).toBe("verschoben · bestätigt");
    expect(gt.gespraechZustandText(T({ version: 2 }))).toBe("verschoben · noch nicht bestätigt");
    expect(gt.gespraechZustandText(T({ abgesagt: true, bestaetigt: true }))).toBe("abgesagt");
  });
  it("décideur : la ligne dit l'état ; Verschieben et Absagen tant que non abgesagt ; rien en vue empruntée", () => {
    beide();
    const z = (t, p = {}) => renderToStaticMarkup(createElement(Entscheider, { antrag: G({ maId: "m-1" }), vorgabe: t, ...p }));
    const h = z(T({ version: 2, bestaetigt: true }));
    expect(h).toContain('data-anker="gespraech-termin-entscheider"');
    expect(h).toContain('data-zustand="bestaetigt"');
    expect(h).toContain("15.12.2026, 23:30 · Büro · mit Testa Muster · verschoben · bestätigt");
    expect(h).toContain('data-anker="gespraech-termin-verschieben"');
    expect(h).toContain('data-anker="gespraech-termin-absagen"');
    const ab = z(T({ abgesagt: true }));
    expect(ab).toContain("abgesagt");
    expect(ab).not.toContain('data-anker="gespraech-termin-verschieben"');
    expect(z(T(), { nurLesen: true })).toBe("");
    expect(renderToStaticMarkup(createElement(Entscheider, { antrag: G({ status: "eingereicht" }), vorgabe: T() }))).toBe("");
    expect(h).not.toContain("Thema");
  });
  it("Heute : la carte du prochain Termin, « Bestätigen » tant que non confirmé ; rien sous nurLesen", () => {
    beide();
    const jetzt = new Date("2026-12-14T10:00:00Z");
    const k = (l, p = {}) => renderToStaticMarkup(createElement(HeuteKarte, { vorgabe: l, jetzt, ...p }));
    const h = k([T({ eigene: false, mit_name: "Tom Leiter" })]);
    expect(h).toContain('data-anker="heute.gespraech-termin"');
    expect(h).toContain("15.12.2026, 23:30 · Büro · mit Tom Leiter");
    expect(h).toContain('data-anker="heute.gespraech-termin.bestaetigen"');
    expect(k([T({ eigene: false, bestaetigt: true })])).not.toContain("heute.gespraech-termin.bestaetigen");
    expect(k([T({ eigene: false, abgesagt: true })])).toBe("");
    expect(k([T({ eigene: false, beginn: "2026-12-30T10:00:00Z" })])).toBe("");
    expect(k([T({ eigene: false })], { nurLesen: true })).toBe("");
    expect(k([])).toBe("");
  });
  it("la boîte « verschieben » : pré-remplie, « Abbrechen », pas de liste de comptes", () => {
    const h = renderToStaticMarkup(createElement(Dialog2, { modus: "verschieben", name: "Testa Muster", vorher: { lokal: "2026-12-15T23:30", bis: "23:45", ort: "Büro" }, onFertig: () => {} }));
    // N4 (13.12, audit app-A MOYEN) : le début se pré-remplit dans les DEUX champs de la maison (date + heure), plus
    // dans un datetime-local natif — même valeur « 2026-12-15T23:30 », coupée en deux.
    expect(h).toContain('value="2026-12-15"');
    expect(h).toContain('value="23:30"');
    expect(h).not.toContain('datetime-local');
    expect(h).toContain('value="23:45"');
    expect(h).toContain("Abbrechen");
    expect(h).toContain("Gesprächstermin verschieben");
    expect(h).not.toContain('data-anker="gespraech-termin-ma"');
  });
});
