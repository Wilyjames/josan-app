// ============================================================
//  H3 · tour 4 de la relecture (06.11.2026) — verwaltung : LES GESTES, PAS
//  SEULEMENT CINQ. Douze gestes de toutes les familles (catalogue, pièces,
//  congés, argent, EPI, fonctions, libérations), les trois lectures qui
//  disaient « nicht gefunden » d'une lecture tombée, le recensement des
//  lectures du registre, et l'écrivain du permis (fuhrpark, branche locale).
//  Tout est simulé (faux window.storage en mode équipe, faux localStorage).
//  Données inventées.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabaseSpeicher: { bank: "nicht der echte Speicher" },
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } = await import("../../modules/verwaltung/repository.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");

import { readFileSync } from "node:fs";
const SERVER = new Map();
let GESCHRIEBEN = [];
let KAPUTT = new Map();        // key -> fabrique d'erreur
let echterWindow, echterLS;
let LS;                        // le faux disque (miroir)
const lies = (k) => { const r = SERVER.get(k); return r ? JSON.parse(r.value) : undefined; };
const setz = (k, v) => SERVER.set(k, { value: JSON.stringify(v), version: 1 });

const E503 = () => Object.assign(new Error("Netzabbruch (Bank)"), { status: 503 });

const TYP = { id: "t-ausweis", name: "Personalausweis", kategorie: "sonstiges", pflicht: true };
const REGISTER = (extra = {}) => ({
  dokumentTypen: [TYP, { id: "t-schein", name: "Prüfungsschein", kategorie: "sonstiges" }],
  maDokumente: [{ id: "d1", maId: "m1", mitarbeiterId: "m1", typId: "t-ausweis" }],
  urlaubKonto: { m1: { jahr: 2026, anspruch: 30, genommen: 4, rest: 26, gebuchteAntraege: { "a-alt": { tage: 2 } } } },
  maFunktionen: { m1: ["150 SA"] },
  schulungen: [{ id: "sch-1", mitarbeiterId: "m1", thema: "SiPo", datum: "2026-05-01" }],
  kostenPositionen: [{ id: "kp-1", kategorie: "steuern", bezeichnung: "Kfz-Steuer", betrag: 1240, datum: "2026-10-01" }],
  psaArtikel: [{ id: "psa-1", name: "Helm", einheit: "Stück", bestand: 12, mindest: 6 }],
  psaBestellungen: [{ id: "psb-1", artikelId: "psa-1", artikelName: "Helm", menge: 5, lieferant: "Würth", betrag: 300, datum: "2026-10-02", status: "bestellt" }],
  uebertragVerfallGebucht: {},
  urlaubFreigaben: { "a-1": { antragId: "a-1", maId: "m1", status: "offen" } },
  ...extra });
const AKTE = { dokumente: { d0: { dateiId: "f-alt", notiz: "Akte von m0" }, d1: { dateiId: "f-d1" } },
  medizinischZugriffe: [{ id: "z0", wer: "Büro", am: "2026-10-01" }] };

beforeEach(() => {
  setDemo(false); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  SERVER.clear(); GESCHRIEBEN = []; KAPUTT = new Map();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: "Sarah Kim", drole: "master" });
  LS = new Map();
  echterWindow = globalThis.window; echterLS = globalThis.localStorage;
  globalThis.localStorage = {
    get length() { return LS.size; },
    key: (i) => [...LS.keys()][i] ?? null,
    getItem: (k) => (LS.has(k) ? LS.get(k) : null),
    setItem: (k, v) => LS.set(k, String(v)),
    removeItem: (k) => LS.delete(k),
  };
  globalThis.window = { ...(echterWindow || {}), localStorage: globalThis.localStorage,
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        const f = KAPUTT.get(key);
        if (f) throw f();
        const r = SERVER.get(key);
        return r ? { value: r.value, version: r.version } : null;
      },
      set: async (key, json) => {
        GESCHRIEBEN.push(key);
        const v = ((SERVER.get(key) || {}).version || 0) + 1;
        if (json == null || json === "null") SERVER.delete(key); else SERVER.set(key, { value: json, version: v });
        return { version: v };
      },
    } };
});
afterEach(() => {
  globalThis.window = echterWindow; globalThis.localStorage = echterLS;
  setVerlaufAkteur(null); sitzungWiederDa();
  try { _leseFehlerVergessen(); } catch { /* rien */ }
});

const GESTEN = () => [
  ["dokumentSpeichern", () => verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: "t-ausweis", ausgestelltAm: "2026-09-01", ablaufAm: "2027-09-01", fname: "p.pdf" })],
  ["dokumentLoeschen", () => verwaltungRepository.dokumentLoeschen("d1", { akteur: "Sarah Kim", grund: "erfunden" })],
  ["dokumentTypLoeschen", () => verwaltungRepository.dokumentTypLoeschen("t-schein", "Sarah Kim", "erfunden")],
  ["funktionenSetzen", () => verwaltungRepository.funktionenSetzen("m1", [], "Sarah Kim")],
  ["urlaubSpeichern", () => verwaltungRepository.urlaubSpeichern("m1", { jahr: 2026, anspruch: 25 }, "Sarah Kim")],
  ["urlaubVerbuchen", () => verwaltungRepository.urlaubVerbuchen({ maId: "m1", antragId: "a-2", von: "2026-11-09", bis: "2026-11-10", akteur: "Sarah Kim" })],
  ["urlaubStornieren", () => verwaltungRepository.urlaubStornieren({ maId: "m1", antragId: "a-alt", akteur: "Sarah Kim", grund: "erfunden" })],
  ["kostenSpeichern", () => verwaltungRepository.kostenSpeichern({ kategorie: "steuern", bezeichnung: "Neu", betrag: 10, datum: "2026-11-02" })],
  ["kostenLoeschen", () => verwaltungRepository.kostenLoeschen("kp-1", { grund: "erfunden", akteur: "Sarah Kim" })],
  ["psaBestellungLiefern", () => verwaltungRepository.psaBestellungLiefern("psb-1")],
  ["uebertragVerfallBuchen", () => verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, betroffene: ["m1"], akteur: "Sarah Kim" })],
  ["einsatzFreigabeEntscheiden", () => verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: "a-1", status: "freigegeben", akteur: "Sarah Kim", drole: "master" })],
];

const NOMMÉ = /Die Verwaltungsdaten konnten nicht sicher gelesen werden — es wurde nichts geändert\./;

describe("H3 tour 4 · verwaltung, les gestes", () => {
  for (const [name] of GESTEN()) {
    it(`A ${name} — 503 sur le registre, Personalakte lisible : refus nommé, rien n'est écrit`, async () => {
      setz(VERWALTUNG_KEY, REGISTER()); setz(PERSONALAKTE_KEY, AKTE);
      KAPUTT.set(VERWALTUNG_KEY, E503);
      const geste = GESTEN().find(([n]) => n === name)[1];
      const e = await geste().then(() => null, (x) => x);
      expect(e && e.verwaltungUnlesbar, `${name} : le refus est NOMMÉ`).toBe(true);
      expect(String(e.message)).toMatch(NOMMÉ);
      expect(GESCHRIEBEN).toEqual([]);
      expect(lies(VERWALTUNG_KEY)).toEqual(REGISTER());
      expect(lies(PERSONALAKTE_KEY)).toEqual(AKTE);
    });
  }
  for (const [nr, name, geste, register] of [
    ["C1", "dokumentTypPflichtUmschalten", () => verwaltungRepository.dokumentTypPflichtUmschalten("t-ausweis", "Sarah Kim", false), REGISTER()],
    ["C2", "dokumentAnfordern", () => verwaltungRepository.dokumentAnfordern({ mitarbeiterId: "m1", typId: "t-ausweis", akteur: "Sarah Kim" }), REGISTER()],
    ["C3", "medizinischOeffnen", () => verwaltungRepository.medizinischOeffnen({ dokumentId: "dm", akteur: "Sarah Kim" }),
      REGISTER({ dokumentTypen: [{ id: "t-med", name: "Bahnarzt", kategorie: "medizinisch" }], maDokumente: [{ id: "dm", mitarbeiterId: "m1", typId: "t-med" }] })],
  ]) {
    it(`${nr} ${name} : registre tombé → le message dit la VÉRITÉ (pas « nicht gefunden »), rien n'est écrit`, async () => {
      setz(VERWALTUNG_KEY, register); setz(PERSONALAKTE_KEY, AKTE);
      KAPUTT.set(VERWALTUNG_KEY, E503);
      const e = await geste().then(() => null, (x) => x);
      expect(e && e.verwaltungUnlesbar).toBe(true);
      expect(String(e.message)).toMatch(NOMMÉ);
      expect(String(e.message)).not.toMatch(/nicht gefunden|gibt es nicht mehr/);
      expect(GESCHRIEBEN).toEqual([]);
    });
  }
  it("recensement : hors les deux lecteurs purs (dokumentAblaufMelden, einsatzFreigaben), CHAQUE lecture du registre porte sa garde", () => {
    const src = readFileSync(new URL("../../modules/verwaltung/repository.js", import.meta.url), "utf8");
    const ohne = src.split("\n").filter((l) => /const S = norm\(await sGet\(VERWALTUNG_KEY, null\)\);/.test(l) && !/h3RegisterGeprueft\(\)|h3SicherGelesen\(VERWALTUNG_KEY\)/.test(l));
    expect(ohne.length, "deux lecteurs purs, pas un de plus").toBe(2);
    // tour 5 : mitarbeiterEntfernt ne jette plus (h3SicherGelesen, la seule branche des Dokumente saute) : 38
    expect(src.split("h3RegisterGeprueft();").length - 1).toBeGreaterThanOrEqual(38);
  });
  it("fuhrpark · fuehrerscheinSetzen (branche locale) : registre tombé → refus nommé, le registre n'est PAS réécrit avec la seule pièce du permis", async () => {
    const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");
    setz(VERWALTUNG_KEY, REGISTER()); setz(PERSONALAKTE_KEY, AKTE);
    KAPUTT.set(VERWALTUNG_KEY, E503);
    const e = await fuhrparkRepository.fuehrerscheinSetzen("m1", { nummer: "B072", klasse: "B", gueltigBis: "2030-01-01", geprueftVon: "Sarah Kim", rolle: "master" }).then(() => null, (x) => x);
    expect(String((e && e.message) || "")).toMatch(NOMMÉ);
    expect(GESCHRIEBEN).not.toContain(VERWALTUNG_KEY);
    expect(lies(VERWALTUNG_KEY)).toEqual(REGISTER());
  });
  it("uebertragVerfallBuchen (fond, VerwaltungBereich) : son refus se DIT, une fois, comme les trois migrations du montage", async () => {
    const { montageMelden, _montageMeldungVergessen, MONTAGE_UNLESBAR } = await import("../../modules/verwaltung/montageMeldung.js");
    const jsx = readFileSync(new URL("../../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    const zeile = jsx.split("\n").find((l) => /uebertragVerfallBuchen|akteur: \(verlaufAkteur\(\) && verlaufAkteur\(\)\.name\) \|\| "System" \}\)\.catch/.test(l) && /\.catch\(/.test(l));
    expect(zeile, "le catch du report ne jette plus le refus").toMatch(/\.catch\(\(e\) => montageMelden\(toast, tt\)\(e && e\.verwaltungUnlesbar \? \{ abgebrochen: true \} : null\)\)/);
    setz(VERWALTUNG_KEY, REGISTER()); KAPUTT.set(VERWALTUNG_KEY, E503); _montageMeldungVergessen();
    const toasts = [];
    const fang = (e) => montageMelden((t) => toasts.push(t), (x) => x)(e && e.verwaltungUnlesbar ? { abgebrochen: true } : null);
    await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, betroffene: ["m1"], akteur: "Sarah Kim" }).catch(fang);
    await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026, betroffene: ["m1"], akteur: "Sarah Kim" }).catch(fang);
    expect(toasts).toEqual([MONTAGE_UNLESBAR]);
    expect(GESCHRIEBEN).toEqual([]);
  });
});

describe("H3 verwaltung · tour 5 — la cascade du départ n'est plus abandonnée en silence", () => {
  let FRAGEN = []; let hostAb = null;
  beforeEach(async () => {
    const { frageHostSetzen } = await import("../../lib/frage.js");
    FRAGEN = []; hostAb = frageHostSetzen((f) => FRAGEN.push(f));
    setz(VERWALTUNG_KEY, REGISTER({ maDokumente: [{ id: "d1", maId: "m1", mitarbeiterId: "m1", typId: "t-ausweis" },
      { id: "d9", maId: "m9", mitarbeiterId: "m9", typId: "t-schein" }] }));
    setz(PERSONALAKTE_KEY, AKTE);
    setz("state:qualis", [{ id: "q1", maId: "m9", name: "Ersthelfer", ablauf: "2027-01-01" }, { id: "q2", maId: "m1", name: "Sipo" }]);
  });
  afterEach(() => { if (hostAb) hostAb(); });
  const REG9 = () => REGISTER({ maDokumente: [{ id: "d1", maId: "m1", mitarbeiterId: "m1", typId: "t-ausweis" },
    { id: "d9", maId: "m9", mitarbeiterId: "m9", typId: "t-schein" }] });
  it("K1 registre TOMBÉ : la cascade se fait (Nachweise archivés), le registre n'est PAS réécrit, le saut s'annonce une fois", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    const r = await verwaltungRepository.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt");
    KAPUTT.clear();
    expect(r.dokumenteNichtLesbar).toBe(true);
    expect(r.archiviert).toBe(0);
    expect(r.nachweise, "la branche Nachweise se fait").toBe(1);
    expect((lies("state:qualis") || []).find((q) => q.id === "q1").deletedAt).toBeTruthy();
    expect(GESCHRIEBEN).not.toContain(VERWALTUNG_KEY);
    expect(lies(VERWALTUNG_KEY)).toEqual(REG9());
    expect(FRAGEN.length).toBe(1);
    expect(FRAGEN[0].titel).toBe("Dokumente nicht archiviert");
    expect(FRAGEN[0].text).toMatch(/nicht sicher gelesen.*NICHT archiviert.*Urlaubsfreigaben.*nichts geändert/s);   // tour 6 : le texte de la boîte ne promet plus les autres branches (h3-verwaltung-austritt-erneut-versuchen)
    expect(FRAGEN[0].details).toContain("Ion Popa");
    expect(FRAGEN[0].okLabel).toBe("Erneut versuchen");
  });
  it("K1 « Erneut versuchen », la lecture revenue : les Dokumente du partant SEULS sont archivés, le reste du registre intact", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    await verwaltungRepository.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt");
    KAPUTT.clear();
    FRAGEN[0].aufloesen(true);
    await vi.waitFor(() => expect((lies(VERWALTUNG_KEY).maDokumente.find((d) => d.id === "d9") || {}).deletedAt).toBeTruthy());
    const V = lies(VERWALTUNG_KEY);
    expect(V.maDokumente.find((d) => d.id === "d9").archiviertGrund).toBe("mitarbeiter_entfernt");
    expect(V.maDokumente.find((d) => d.id === "d1").deletedAt).toBeUndefined();
    expect({ ...V, maDokumente: null }).toEqual({ ...REG9(), maDokumente: null });
  });
  it("K1 « Erneut versuchen », la lecture encore tombée : refus, rien n'est écrit, la boîte revient", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    await verwaltungRepository.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt");
    GESCHRIEBEN = [];
    FRAGEN[0].aufloesen(true);
    await vi.waitFor(() => expect(FRAGEN.length).toBe(2));
    KAPUTT.clear();
    expect(GESCHRIEBEN).not.toContain(VERWALTUNG_KEY);
    expect(lies(VERWALTUNG_KEY)).toEqual(REG9());
  });
  it("K1 registre TOMBÉ, copie PÉRIMÉE dans l'onglet (qui porte encore d9) : le registre n'est PAS réécrit depuis elle", async () => {
    MEM[VERWALTUNG_KEY] = { ...REG9(), dokumentTypen: [TYP] };
    KAPUTT.set(VERWALTUNG_KEY, E503);
    const r = await verwaltungRepository.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt");
    KAPUTT.clear();
    expect(r.dokumenteNichtLesbar).toBe(true);
    expect(GESCHRIEBEN).not.toContain(VERWALTUNG_KEY);
    expect(lies(VERWALTUNG_KEY)).toEqual(REG9());
  });
  it("K1 « Später » : rien ne repart", async () => {
    KAPUTT.set(VERWALTUNG_KEY, E503);
    await verwaltungRepository.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt");
    KAPUTT.clear(); GESCHRIEBEN = [];
    FRAGEN[0].aufloesen(false);
    await new Promise((res) => setTimeout(res, 20));
    expect(GESCHRIEBEN).not.toContain(VERWALTUNG_KEY);
  });
  it("K1 témoin : registre bien lu — Dokumente archivés dans la cascade, aucune question, pas de marque", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt("m9", "Sarah Kim", "Ion Popa", "Austritt");
    expect(r.archiviert).toBe(1);
    expect("dokumenteNichtLesbar" in r).toBe(false);
    expect(FRAGEN).toEqual([]);
    expect(lies(VERWALTUNG_KEY).maDokumente.find((d) => d.id === "d9").deletedAt).toBeTruthy();
  });
});
