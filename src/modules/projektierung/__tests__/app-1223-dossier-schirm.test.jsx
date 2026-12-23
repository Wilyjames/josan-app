// ============================================================
//  23.12.2026 · PROJEKTIERUNG · LE DOSSIER ET LES QUATRE YEUX, À L'ÉCRAN
//
//  L'écran entier (ProjektierungBereich) sur un magasin d'équipe doublé. La
//  doublure du serveur porte la règle « wer plant, prüft nicht » de
//  20261130122000 (le vrai SQL : app-1223-vier-augen-pglite.test.js).
//  Rouge avant la correction, sauf deux témoins (contrôle accepté, départ sans question). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
vi.mock("react", async (orig) => { const { miniReact } = await import("../../../modules/anforderungen/__tests__/miniHooks.js"); const m = miniReact(await orig()); const x = { useSyncExternalStore: (s, g) => g() }; return { ...m, ...x, default: { ...m.default, ...x } }; });
vi.mock("../components/BesetzungAbgleich.jsx", () => ({ default: () => null }));
vi.mock("../components/WochenplanTafel.jsx", () => ({ default: () => null }));
vi.mock("../../../modules/zwillingRegler/verhalten/ProjekteZwilling.jsx", () => ({ ProjektierungZwillingPanel: () => ({ $$typeof: Symbol.for("react.transitional.element"), type: "div", props: { "data-anker": "zwilling-stub" }, key: null }) }));
vi.mock("../components/LageplanAbschnitt.jsx", () => ({ default: (p) => ({ $$typeof: Symbol.for("react.transitional.element"), type: "lageplan-stub", props: p, key: null }) }));
vi.mock("../components/PlanungAusSipla.jsx", () => ({ default: () => null, PlanungAusSipla: () => null }));
const abgelegt = vi.hoisted(() => []);
vi.mock("../ablage.js", async (o) => ({ ...(await o()), blattAblegen: async (p) => { abgelegt.push({ zustand: p.dossier.zustand, pruefer: p.dossier.pruefer }); return {}; } }));
const halt = vi.hoisted(() => ({ los: null, geholt: [] }));
vi.mock("../lageplanAblage.js", async (o) => ({ ...(await o()), lageplanHolen: async (z) => { halt.geholt.push(z.dateiId); return { bytes: new Uint8Array([1]), seiten: z.seiten }; }, lageplanBehalten: () => new Promise((r) => { halt.los = () => r({ zeiger: { dateiId: "f-1", seiten: [3] } }); }) }));
vi.mock("../../../lib/pdfjsLaden.js", () => ({ pdfjsLaden: async () => ({ getDocument: () => ({ promise: Promise.resolve({ numPages: 9 }), destroy: async () => {} }) }) }));
vi.mock("../pdfWorker.js", () => ({ mitPdfWorker: async (p, f) => f(null), pdfWorkerVorwaermen: () => {} }));
const gelesen = vi.hoisted(() => ({ m: null }));
vi.mock("../siplaLesen.js", async (o) => ({ ...(await o()), siplaSeiten: async () => ({ seiten: [1], unklareKaestchen: [] }) }));
vi.mock("../siplaModell.js", async (o) => { const e = await o(); return { ...e, siplaModell: (s, w) => (s && s[0] === 1 ? JSON.parse(JSON.stringify(gelesen.m)) : e.siplaModell(s, w)) }; });
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
globalThis.sessionStorage = globalThis.localStorage;
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = { addEventListener() {}, removeEventListener() {}, createElement: () => ({ style: {}, click() {}, remove() {}, setAttribute() {} }), body: { appendChild() {}, removeChild() {} }, hidden: false, querySelector: () => null, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
const React = await import("react");
const { rendern, finden, text, zuruecksetzen } = await import("../../../modules/anforderungen/__tests__/miniHooks.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { setDemo, versionVergessen, MEM } = await import("../../../lib/storage.js");
const D = await import("../dossier.js");
const { projektierungRepository: repo, dossierKey, PROJEKTIERUNG_INDEX_KEY: IDX, PROJEKTIERUNG_REGELWERK_KEY: RW } = await import("../repository.js");
const { siplaModell } = await import("../siplaModell.js");
const { schulfall } = await import("./siplaFixture.js");
const { letzteProjektierung } = await import("../ergebnis.js");
const Bereich = (await import("../components/ProjektierungBereich.jsx")).default;
const A = { id: "Anna Planer", name: "Anna Planer" }, B = { id: "Bert Pruefer", name: "Bert Pruefer" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
const M = () => siplaModell(schulfall({ tabellen: { vzul: { agl1: 120, ngl1: 110, ngl2: 80 } } }));
const ok = (r) => { expect(r.fehler).toBeUndefined(); return r; };
const toasts = [];
const fragen = vi.hoisted(() => ({ antwort: false, gestellt: [] }));
vi.mock("../../../lib/frage.js", async (o) => ({ ...(await o()), frage: async (f) => { fragen.gestellt.push(f); return fragen.antwort; } }));
const ALLE = Object.fromEntries(["modul", "unterschriften", "vier_augen_server_1130", "pruefer_person_glocke_1130", "lageplan_behalten", "lageplan_haus_1117", "heute_zu_tun", "hinweis_bearbeiten", "fa_nur_abschnitt1", "fa_abschnitt1", "neue_fassung"].map((k) => ["projektierung:" + k, "an"]));
let S, konto, faelltAus;
beforeEach(() => {
  setDemo(false); mem.clear(); zuruecksetzen(); abgelegt.length = 0; toasts.length = 0; fragen.gestellt.length = 0; fragen.antwort = false; faelltAus = new Set();
  for (const k of Object.keys(MEM)) delete MEM[k];
  _readFromFuerBank(ALLE);
  S = new Map(); konto = "A";
  window.storage = { kontoId: () => null,
    async get(k) { if (faelltAus.has(k)) throw Object.assign(new TypeError("Failed to fetch"), {}); const r = S.get(k); return r ? { ...r, da: true } : null; },
    async set(k, value, erw) {
      const r = S.get(k); if (erw && erw.da && erw.v != null && (!r || r.version !== erw.v)) throw Object.assign(new Error("Kollision"), { kollision: true });
      if (k.startsWith("projektierung:dossier:") && JSON.parse(value)) { const n = JSON.parse(value), a = r && JSON.parse(r.value); let pk = (a && a.planKonten) || []; const az = a && a.dossier.zustand, nz = n.dossier.zustand;
        if (nz === "geprueft" && az === "zur_pruefung") { if (pk.includes(konto)) throw Object.assign(new Error("projektierung_vier_augen: wer plant, prüft nicht (Vordruck 132.0118V10)"), { code: "42501" }); pk = []; }
        if ((!a || nz === "entwurf" || (az === "entwurf" && nz === "zur_pruefung")) && !pk.includes(konto)) pk = [...pk, konto]; value = JSON.stringify({ ...n, planKonten: pk }); }
      const version = r ? r.version + 1 : 1; S.set(k, { value, version }); return { version }; },
    async getPraefix(p) { return { zeilen: [...S].filter(([k]) => k.startsWith(p)).map(([key, r]) => ({ key, value: r.value })), abgeschnitten: false }; } };
  for (const k of [IDX, RW]) versionVergessen(k);
});
const wert = (k) => (S.has(k) ? JSON.parse(S.get(k).value) : null);
const el = (p) => React.createElement(Bereich, { data: { weeks: [] }, drole: "einsatzleiter", toast: (t) => toasts.push(t), updateWeek() {}, ...p });
const warte = (ms = 60) => new Promise((r) => setTimeout(r, ms));
async function malen(e) { await rendern(e, React, 3); await warte(); return rendern(e, React, 2); }
const an = (b, a) => finden(b, "data-anker", a);
async function reiter(e, b, wort) { const k = finden(b, "onClick", () => true).filter((n) => text(n).includes(wort)); if (!k.length) throw new Error("kein Knopf " + wort); k[0].props.onClick({}); return malen(e); }

const anlegen = async (id, akteur = A) => ok(await repo.speichern({ dossier: ok(D.dossierAnlegen({ id, modell: M(), datei: { name: "p.pdf" }, akteur, zeit: T(1) })).dossier, akteur }));
const remettre = async (r, akteur, optionen) => ok(await repo.speichern({ dossier: ok(D.zurPruefungGeben(r.dossier, { akteur, zeit: T(3) }, optionen)).dossier, stand: r.stand, akteur }));
afterAll(() => _readFromFuerBank(null));

describe("D1 · un contrôle que le serveur refuse ne se montre jamais « geprüft »", () => {
  it("l'écran garde « Zur Prüfung », dit la vraie cause, et le dossier rangé n'a pas bougé", async () => {
    konto = "A"; await remettre(await anlegen("s1"), A);
    // Même compte au serveur (A), autre nom à l'écran : seul le serveur voit que c'est la même personne.
    letzteProjektierung.merken("s1");
    const e = el({ akteur: B.name }); let b = await malen(e); b = await reiter(e, b, "Prüfen und freigeben");
    const kn = an(b, "projektierung-dossier-pruefen")[0]; expect(kn.props.disabled).toBe(false);
    kn.props.onClick({}); await malen(e); b = await malen(e);
    expect(text(an(b, "projektierung-dossier-kopf")[0])).toContain("Zur Prüfung");
    expect(text(an(b, "projektierung-dossier-kopf")[0])).not.toContain("Geprüft");
    expect(text(an(b, "projektierung-pruefung-abgelehnt")[0])).toMatch(/nicht gespeichert.*mitgearbeitet/);
    expect(an(b, "projektierung-speicher-meldung")).toHaveLength(0);   // ce qui est montré est rangé
    expect(toasts.join(" ")).toContain("Die Planprüfung wurde nicht gespeichert.");
    expect(wert(dossierKey("s1")).dossier.zustand).toBe("zur_pruefung");
  });
  it("accepté par le serveur : « Geprüft », avec le nom du Planprüfer", async () => {
    konto = "A"; await remettre(await anlegen("s1b"), A); konto = "B"; letzteProjektierung.merken("s1b");
    const e = el({ akteur: B.name }); let b = await malen(e); b = await reiter(e, b, "Prüfen und freigeben");
    an(b, "projektierung-dossier-pruefen")[0].props.onClick({}); await malen(e); b = await malen(e);
    expect(text(an(b, "projektierung-dossier-kopf")[0])).toMatch(/Geprüft.*Bert Pruefer/);
    expect(wert(dossierKey("s1b")).dossier.zustand).toBe("geprueft");
  });
});

it("D2 · qui a créé le dossier voit le contrôle fermé, avant que le serveur le refuse", async () => {
  konto = "A"; let r = await anlegen("s2");
  konto = "B"; r = ok(await repo.speichern({ dossier: ok(D.optionSetzen(r.dossier, { feld: "abstandWarngeberM", wert: 25, akteur: B, zeit: T(2) })).dossier, stand: r.stand, akteur: B })); await remettre(r, B);
  konto = "A"; letzteProjektierung.merken("s2");
  const e = el({ akteur: A.name }); let b = await malen(e); b = await reiter(e, b, "Prüfen und freigeben");
  expect(an(b, "projektierung-dossier-pruefen")[0].props.disabled).toBe(true);
});

it("D4 · Rechenregeln du Haus non lues : pas de contrôle ; relues, il se fait sur les bonnes valeurs", async () => {
  konto = "A"; ok(await repo.regelwerkSpeichern({ werte: { raeumzeitNglS: 10 }, version: 0, grund: "x", akteur: A }));
  const HAUS = { haus: { raeumzeitNglS: 10 } };
  await remettre(await anlegen("s4"), A, HAUS);
  konto = "B"; faelltAus.add(RW); versionVergessen(RW); delete MEM[RW]; mem.clear(); letzteProjektierung.merken("s4");
  const e = el({ akteur: B.name }); let b = await malen(e); b = await reiter(e, b, "Prüfen und freigeben");
  expect(an(b, "projektierung-dossier-pruefen")[0].props.disabled).toBe(true);
  expect(text(an(b, "projektierung-dossier-haus-fehlt")[0])).toContain("Rechenregeln des Hauses sind noch nicht gelesen");
  an(b, "projektierung-dossier-pruefen")[0].props.onClick({}); b = await malen(e);
  expect(wert(dossierKey("s4")).dossier.zustand).toBe("zur_pruefung");
  faelltAus.clear(); an(b, "projektierung-dossier-haus-neu-lesen")[0].props.onClick({}); b = await malen(e);
  an(b, "projektierung-dossier-pruefen")[0].props.onClick({}); await malen(e); await malen(e);
  const s = wert(dossierKey("s4")).dossier;
  expect(s.zustand).toBe("geprueft"); expect(s.gepruefterPlan.blaetter[0].raeumzeitS).toBe(10);
});

it("D5 · une saisie faite pendant l'envoi de la page du Lageplan reste", async () => {
  await anlegen("s5"); letzteProjektierung.merken("s5");
  const e = el({ akteur: A.name }); let b = await malen(e); b = await reiter(e, b, "Alle Funktionen"); b = await reiter(e, b, "Lageplan");
  const stub = () => { const r = []; const g = (n) => { if (Array.isArray(n)) return n.forEach(g); if (n && n.type === "lageplan-stub") r.push(n); if (n && n.kinder) n.kinder.forEach(g); return undefined; }; g(b); return r[0]; };
  await stub().props.onDatei(new File([new Uint8Array([1])], "p.pdf")); b = await malen(e);
  const lauf = stub().props.behalten.onBehalten(3); await warte(300); b = await malen(e);
  stub().props.onZeichnungen({ 0: { seite: 3, referenzen: [{ km: 1 }] } }); b = await malen(e);
  halt.los(); await lauf; b = await malen(e);
  const s = wert(dossierKey("s5")).dossier;
  expect(s.zeichnungen).toEqual({ 0: { seite: 3, referenzen: [{ km: 1 }] } }); expect(s.lageplanDatei.dateiId).toBe("f-1");
});

describe("D6 · une saisie non enregistrée se dit partout, et ne se perd pas sans question", () => {
  async function gestoert(id) {
    await anlegen(id); letzteProjektierung.merken(id);
    const e = el({ akteur: A.name }); let b = await malen(e); b = await reiter(e, b, "Prüfen und freigeben");
    faelltAus.add(dossierKey(id)); faelltAus.add(IDX);
    an(b, "projektierung-dossier-eingabe-ngl1-vArbeitKmh")[0].props.onChange({ target: { value: "60" } }); b = await malen(e);
    an(b, "projektierung-dossier-uebernehmen-ngl1-vArbeitKmh")[0].props.onClick({}); b = await malen(e);
    return { e, b };
  }
  it("dit sur l'onglet Prüfen ; « Erneut speichern » la sauve quand le réseau revient", async () => {
    let { e, b } = await gestoert("s6");
    expect(text(an(b, "projektierung-speicher-meldung")[0])).toContain("nicht gespeichert");
    faelltAus.clear(); an(b, "projektierung-erneut-speichern")[0].props.onClick({}); await malen(e); b = await malen(e);
    expect(an(b, "projektierung-speicher-meldung")).toHaveLength(0);
    expect(wert(dossierKey("s6")).dossier.korrekturen.ngl1.vArbeitKmh.wert).toBe(60);
  });
  it("retour à la liste : la question ; « Abbrechen » garde le dossier ouvert, « Verwerfen » le ferme", async () => {
    let { e, b } = await gestoert("s7");
    an(b, "projektierung-telefon-zur-liste")[0].props.onClick({}); b = await malen(e);
    expect(fragen.gestellt).toHaveLength(1); expect(fragen.gestellt[0].titel).toBe("Nicht gespeicherte Eingaben verwerfen?");
    expect(an(b, "projektierung-telefon-zur-liste")).toHaveLength(1);
    fragen.antwort = true; an(b, "projektierung-telefon-zur-liste")[0].props.onClick({}); b = await malen(e);
    expect(an(b, "projektierung-telefon-zur-liste")).toHaveLength(0);
  });
  it("tout est rangé : aucune question", async () => {
    await anlegen("s8"); letzteProjektierung.merken("s8"); const e = el({ akteur: A.name }); let b = await malen(e);
    an(b, "projektierung-telefon-zur-liste")[0].props.onClick({}); b = await malen(e);
    expect(fragen.gestellt).toHaveLength(0); expect(an(b, "projektierung-telefon-zur-liste")).toHaveLength(0);
  });
});

it("D9 · la liste non lue n'est pas « nichts zu tun »", async () => {
  await anlegen("s9"); versionVergessen(IDX); delete MEM[IDX]; mem.clear(); faelltAus.add(IDX);
  const b = await malen(el({ akteur: B.name }));
  expect(an(b, "projektierung-zu-tun-leer")).toHaveLength(0);
  expect(text(an(b, "projektierung-zu-tun-nicht-gelesen")[0])).toContain("konnte nicht gelesen werden");
});

describe("lot 6 · ce que l'écran dit dès l'ouverture", () => {
  it("M5 : le dossier ouvert d'emblée charge aussi la page gardée du Lageplan", async () => {
    const r = await anlegen("s20"); halt.geholt.length = 0;
    ok(await repo.speichern({ dossier: ok(D.lageplanDateiSetzen(r.dossier, { zeiger: { dateiId: "f-20", seiten: [3] }, akteur: A, zeit: T(2) })).dossier, stand: r.stand, akteur: A }));
    letzteProjektierung.merken("s20"); await malen(el({ akteur: A.name })); await warte(100);
    expect(halt.geholt).toEqual(["f-20"]);
  });
  it("M2 : le Zwilling parle sous Ergebnis et Personal, pas au-dessus du contrôle ni des fonctions", async () => {
    await anlegen("s21"); letzteProjektierung.merken("s21"); const e = el({ akteur: A.name }); let b = await malen(e);
    expect(an(b, "zwilling-stub")).toHaveLength(1);
    const folge = finden(b, "data-anker", () => true).map((n) => n.props["data-anker"]);
    expect(folge.indexOf("zwilling-stub")).toBeGreaterThan(folge.indexOf("projektierung-kopf"));   // le résultat d'abord
    b = await reiter(e, b, "Prüfen und freigeben"); expect(an(b, "zwilling-stub")).toHaveLength(0);
    b = await reiter(e, b, "Alle Funktionen"); expect(an(b, "zwilling-stub")).toHaveLength(0);
    b = await reiter(e, b, "Personal und Material"); expect(an(b, "zwilling-stub")).toHaveLength(1);
  });
  it("M4 : un plan expiré se dit dans Ergebnis", async () => {
    await anlegen("s22"); letzteProjektierung.merken("s22"); const b = await malen(el({ akteur: A.name }));
    const g = an(b, "projektierung-gueltigkeit"); expect(g).toHaveLength(1); expect(g[0].props["data-gilt"]).toBe("vorbei"); expect(text(g[0])).toBe("abgelaufen");
  });
  it("M1 : dans la liste, le numéro ouvre le dossier", async () => {
    await anlegen("s23"); letzteProjektierung.merken(null); const e = el({ akteur: A.name }); let b = await malen(e);
    an(b, "projektierung-liste-nummer-s23")[0].props.onClick({}); await malen(e); b = await malen(e);
    expect(an(b, "projektierung-dossier-kopf").length + an(b, "projektierung-kopf").length).toBeGreaterThan(0);
  });
});
