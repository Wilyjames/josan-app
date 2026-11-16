// ============================================================
//  H3 · tour 2 de la relecture (06.11.2026) — LA CASCADE DE LA DURCHFÜHRUNG
//  EST UN ÉCRIVAIN DE FOND. `durchfuehrung/repository.js` l.102/108
//  (`fahrerAusfall` / `fahrerWiederDa`, conséquence best-effort d'un constat)
//  appelle `fahrerAusgefallen` / `fahrerZurueck` du module FG. Sans personne
//  devant, un Monatsabschluss ILLISIBLE ne vaut plus « ouvert » : elle passe
//  `hintergrund: true` et le module refuse, message allemand qui dit pourquoi.
//  Un GESTE (sans `hintergrund`) garde la règle des gestes (« inconnu =
//  ouvert ») — et `speichern` des Vorschläge (l.716, « Analyse aktualisieren »)
//  est un geste. Scénarios repris du banc de la relecture adverse.
//  Aucun serveur. Données inventées.
// ============================================================
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: () => ({ then: (ok) => ok({ data: null, error: null }) }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../lib/storage.js");
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const fgMod = await import("../../modules/fahrgemeinschaft/repository.js");
const { fahrgemeinschaftRepository, fahrgemeinschaftenRepository, fgVorschlagRepository, fahrerAusgefallen, fahrerZurueck, FAHRGN_KEY, FAHRG_VORSCHLAG_KEY } = fgMod;
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");
const { frageHostSetzen } = await import("../../lib/frage.js");
const { FG_KASKADE_TITEL } = await import("../../modules/fahrgemeinschaft/kaskadeRefus.js");
let FRAGEN = []; let hostAb = null;

const CHEFIN = "P-DP-CH Chefin";
const TAG = "2026-04-15";
const FAHRER = { maId: "ma-a", name: "Anna Muster" };
const MITFAHRER = [{ maId: "ma-b", name: "Bernd Klein" }];
const fgDaten = (datum) => ({ id: null, datum, baustelle: "Speyer Bf", treffpunkt: "Netto Speyer",
  abfahrtZeit: "05:30", fahrer: { ...FAHRER }, mitfahrer: MITFAHRER.map((m) => ({ ...m })),
  fahrzeugId: null, privatAuto: true, kmGesamt: 80, ersparnis: 24 });

const SERVER = new Map();
let GESCHRIEBEN = [];
let KAPUTT = new Set();
let ABGELAUFEN = new Set();
let echterWindow, FG_ID;

beforeEach(async () => {
  setGlobalDemo(false);
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  const fg = await fahrgemeinschaftenRepository.bestaetigen(fgDaten(TAG), CHEFIN);
  FG_ID = fg.id;
  await abschlussRepository.schliessen({ monat: "2026-04", akteur: CHEFIN, rolle: "chefin", notiz: "relecture H3" });
  const welt = Object.fromEntries(Object.entries(MEM).map(([k, v]) => [k, JSON.stringify(v)]));
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setDemo(false);
  SERVER.clear(); GESCHRIEBEN = []; KAPUTT = new Set(); ABGELAUFEN = new Set(); FRAGEN = []; hostAb = frageHostSetzen((q) => FRAGEN.push(q));
  for (const [k, v] of Object.entries(welt)) SERVER.set(k, { value: v, version: 1 });
  try { _leseFehlerVergessen(); } catch { /* rien */ }
  setVerlaufAkteur({ name: CHEFIN, drole: "chefin" });
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true,
    storage: {
      get: async (key) => {
        if (KAPUTT.has(key)) throw Object.assign(new Error("Netzabbruch: " + key), { status: 503 });
        if (ABGELAUFEN.has(key)) throw Object.assign(new Error("JWT expired: " + key), { status: 401 });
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
afterEach(() => { globalThis.window = echterWindow; setVerlaufAkteur(null); setDemo(false); sitzungWiederDa(); if (hostAb) hostAb();
  try { _leseFehlerVergessen(); } catch { /* rien */ } });

const fgAusServer = () => {
  const r = SERVER.get(FAHRGN_KEY); if (!r) return null;
  return (JSON.parse(r.value).fahrgemeinschaften || []).find((x) => x && x.id === FG_ID) || null;
};

const fgSetzen = (patch) => {
  const w = JSON.parse(SERVER.get(FAHRGN_KEY).value);
  w.fahrgemeinschaften = w.fahrgemeinschaften.map((x) => (x && x.id === FG_ID ? { ...x, ...patch } : x));
  SERVER.set(FAHRGN_KEY, { value: JSON.stringify(w), version: 2 });
};
const ausfall = (opts = {}) => fahrerAusgefallen("ma-a", TAG, { grund: "Schicht nicht durchgeführt", akteur: "System", ...opts }).then(() => null, (x) => x);

describe("H3 FG · la cascade de fond tient un mois illisible pour clos", () => {
  it("témoin : mois CLOS et LISIBLE → refusé, rien n'est écrit", async () => {
    const e = await ausfall({ hintergrund: true });
    expect(String((e && e.message) || "")).toMatch(/ist geschlossen/);
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
  });
  it("① fahrerAusgefallen de FOND, mois illisible (503) → refusé, le message dit pourquoi, le conducteur reste", async () => {
    KAPUTT.add(ABSCHLUSS_KEY);
    const e = await ausfall({ hintergrund: true });
    expect(String((e && e.message) || "")).toMatch(/nicht lesbar — wie geschlossen behandelt \(2026-04\)/);
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
    expect(fgAusServer().fahrer.maId).toBe("ma-a");
  });
  it("① fahrerAusgefallen de FOND, session expirée (401) à la lecture du Monatsabschluss → refusé, rien n'est écrit", async () => {
    ABGELAUFEN.add(ABSCHLUSS_KEY);
    const e = await ausfall({ hintergrund: true });
    expect(e).toBeTruthy();
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
    expect(fgAusServer().fahrer.maId).toBe("ma-a");
  });
  it("② fahrerZurueck de FOND, mois illisible → refusé, la FG n'est pas réécrite", async () => {
    fgSetzen({ fahrerFehlt: true, fahrerAusgefallenId: "ma-a", fahrer: { name: "Anna Muster", maId: null } });
    KAPUTT.add(ABSCHLUSS_KEY);
    const e = await fahrerZurueck("ma-a", TAG, { akteur: "System", hintergrund: true }).then(() => null, (x) => x);
    expect(String((e && e.message) || "")).toMatch(/nicht lesbar/);
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
  });
  it("③ la CHAÎNE réelle : un constat « nicht durchgeführt » posé (rôle et motif) sur le mois illisible ne réécrit PAS la FG de son conducteur", async () => {
    const { durchfuehrungRepository } = await import("../../modules/durchfuehrung/repository.js");
    KAPUTT.add(ABSCHLUSS_KEY);
    await durchfuehrungRepository.setzen({ tag: "13.04-19.04.26", name: FAHRER.name, maId: "ma-a", schichtKey: "B01|2026-04-15|05:30-14:00",
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "Nachweis liegt vor (Bank)", akteur: CHEFIN, rolle: "chefin",
      baustelle: "Speyer Bf", datumLabel: "15.04.", schichtDatum: TAG });
    expect(GESCHRIEBEN.some((k) => /durchfuehrung/.test(k)), "le constat, lui, est posé (rôle et motif, comme dans un mois clos)").toBe(true);
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY), "la cascade de fond ne réécrit pas la FG").toEqual([]);
    expect(fgAusServer().fahrer.maId, "le conducteur du mois payé reste").toBe("ma-a");
    const q = FRAGEN.filter((x) => x.titel === FG_KASKADE_TITEL);
    expect(q.length, "le refus est NOMMÉ à l'écran, une fois").toBe(1);
    expect(q[0].text).toMatch(/NICHT aus seiner Fahrgemeinschaft genommen.*nicht lesbar/);
  });
  it("③ bis : le constat DÉMENTI sur le mois illisible (fahrerWiederDa) ne réécrit pas non plus la FG", async () => {
    const { durchfuehrungRepository } = await import("../../modules/durchfuehrung/repository.js");
    const geste = (status, extra = {}) => durchfuehrungRepository.setzen({ tag: "13.04-19.04.26", name: FAHRER.name, maId: "ma-a",
      schichtKey: "B01|2026-04-15|05:30-14:00", status, notiz: "Nachweis liegt vor (Bank)", akteur: CHEFIN, rolle: "chefin",
      baustelle: "Speyer Bf", datumLabel: "15.04.", schichtDatum: TAG, ...extra });
    await geste("nicht_durchgefuehrt", { grundId: "krank" });          // mois clos et lisible : la cascade est refusée, la FG reste
    expect(FRAGEN.filter((x) => x.titel === FG_KASKADE_TITEL), "mois CLOS et bien lu : la règle connue, pas d'annonce").toEqual([]);
    fgSetzen({ fahrerFehlt: true, fahrerAusgefallenId: "ma-a", fahrer: { name: FAHRER.name, maId: null } });   // l'état qu'une cascade aurait laissé
    GESCHRIEBEN = [];
    KAPUTT.add(ABSCHLUSS_KEY);
    await geste("durchgefuehrt");
    expect(GESCHRIEBEN.some((k) => /durchfuehrung/.test(k)), "le démenti est posé").toBe(true);
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY), "la cascade de retour ne réécrit pas la FG").toEqual([]);
    const q = FRAGEN.filter((x) => x.titel === FG_KASKADE_TITEL);
    expect(q.length, "le refus du retour est NOMMÉ à l'écran").toBe(1);
    expect(q[0].text).toMatch(/NICHT in seine Fahrgemeinschaft zurückgesetzt/);
  });
  it("④ règle des gestes : le même appel SANS `hintergrund` (un geste) passe sur un mois illisible, comme avant", async () => {
    KAPUTT.add(ABSCHLUSS_KEY);
    await ausfall();
    expect(GESCHRIEBEN).toContain(FAHRGN_KEY);
  });
  it("⑤ `speichern` des Vorschläge (l.716) est un GESTE : mois illisible → la proposition s'écrit", async () => {
    KAPUTT.add(ABSCHLUSS_KEY);
    await fgVorschlagRepository.speichern({ datum: TAG, baustelle: "Speyer Bf",
      vorschlaege: [{ datum: TAG, baustelle: "Speyer Bf", fahrer: { ...FAHRER }, mitfahrer: [] }] }, CHEFIN);
    expect(GESCHRIEBEN).toContain(FAHRG_VORSCHLAG_KEY);
  });
  it("⑥ chacun des DEUX magasins FG refuse de lui-même (le wrapper ne masque pas l'un par l'autre)", async () => {
    KAPUTT.add(ABSCHLUSS_KEY);
    const o = { akteur: "System", hintergrund: true };
    for (const [name, f] of [["alt·ausfall", () => fahrgemeinschaftRepository.fahrerAusgefallen("ma-a", TAG, o)],
      ["alt·zurück", () => fahrgemeinschaftRepository.fahrerZurueck("ma-a", TAG, o)],
      ["neu·ausfall", () => fahrgemeinschaftenRepository.fahrerAusgefallen("ma-a", TAG, o)],
      ["neu·zurück", () => fahrgemeinschaftenRepository.fahrerZurueck("ma-a", TAG, o)]]) {
      const e = await f().then(() => null, (x) => x);
      expect(String((e && e.message) || ""), name).toMatch(/nicht lesbar/);
    }
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
  });
});

describe("H3 FG · tour 3 — le chemin de l'exception, et le départ d'un Mitarbeiter", () => {
  it("⑦ la porte du registre JETTE (et non une lecture tombée) : la cascade de fond refuse aussi", async () => {
    const spion = vi.spyOn(abschlussRepository, "istGeschlossen").mockRejectedValue(new Error("Netzabbruch (Bank)"));
    try {
      const e = await ausfall({ hintergrund: true });
      expect(String((e && e.message) || "")).toMatch(/nicht lesbar/);
      expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
    } finally { spion.mockRestore(); }
  });
  it("⑧ mitarbeiterEntfernt (cascade de l'Austritt) : un trajet d'un mois CLOS n'est pas réécrit", async () => {
    const r = await fahrgemeinschaftenRepository.mitarbeiterEntfernt("ma-a", "System");
    expect(r.fahrten).toBe(0);
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
    expect(fgAusServer().fahrer.maId).toBe("ma-a");
  });
  it("⑧ mitarbeiterEntfernt : mois PASSÉ et registre illisible → pas réécrit non plus", async () => {
    KAPUTT.add(ABSCHLUSS_KEY);
    await fahrgemeinschaftenRepository.mitarbeiterEntfernt("ma-a", "System");
    expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
  });
  it("⑧ mitarbeiterEntfernt : un trajet À VENIR perd son conducteur, même registre illisible (pas de conducteur fantôme)", async () => {
    const zukunft = "2099-01-10";
    fgSetzen({ datum: zukunft });
    KAPUTT.add(ABSCHLUSS_KEY);
    const r = await fahrgemeinschaftenRepository.mitarbeiterEntfernt("ma-a", "System");
    expect(r.fahrten).toBe(1);
    expect(fgAusServer().fahrer.maId).toBe(null);
  });
  it("⑧ l'ancien magasin FG (state:fahrgemeinschaft) : mois clos gardé, trajet à venir coupé", async () => {
    const { FAHRG_KEY } = fgMod;
    SERVER.set(FAHRG_KEY, { value: JSON.stringify({ fahrten: [{ id: "alt-zu", datum: TAG, fahrerId: "ma-a", fahrerName: "Anna Muster", mitfahrer: [] },
      { id: "alt-neu", datum: "2099-01-10", fahrerId: "ma-a", fahrerName: "Anna Muster", mitfahrer: [] }] }), version: 1 });
    const r = await fahrgemeinschaftRepository.mitarbeiterEntfernt("ma-a", "System");
    expect(r.fahrten).toBe(1);
    const f = JSON.parse(SERVER.get(FAHRG_KEY).value).fahrten;
    expect(f.find((x) => x.id === "alt-zu").fahrerId, "le mois payé reste").toBe("ma-a");
    expect(f.find((x) => x.id === "alt-neu").fahrerId, "le trajet à venir perd son conducteur").toBe(null);
  });
  it("⑧ h3MonateZu : clos → fermé ; passé illisible → fermé ; à venir → jamais demandé", async () => {
    const { h3MonateZu } = await import("../../modules/fahrgemeinschaft/monateZu.js");
    expect([...(await h3MonateZu(["2026-04-15", "2099-01-10"]))]).toEqual(["2026-04"]);
    KAPUTT.add(ABSCHLUSS_KEY);
    expect([...(await h3MonateZu(["2026-05-02", "2099-01-10"]))], "mois passé illisible : fermé ; futur : ouvert").toEqual(["2026-05"]);
  });

  // ── tour 4 ──────────────────────────────────────────────────────────
  it("⑨ h3MonateZu : le mois EN COURS clos est fermé (au magasin il peut l'être)", async () => {
    const { h3MonateZu } = await import("../../modules/fahrgemeinschaft/monateZu.js");
    expect([...(await h3MonateZu(["2026-04-15"], "2026-04"))]).toEqual(["2026-04"]);
  });
  it("⑨ mitarbeiterEntfernt : un trajet du mois EN COURS, mois clos et bien lu → pas réécrit", async () => {
    const { heuteMonat } = await import("../../lib/dates.js");
    fgSetzen({ datum: `${heuteMonat()}-01` });
    await abschlussRepository.istGeschlossen("2026-04");   // le registre est lu, et bien lu
    const spion = vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    try {
      const r = await fahrgemeinschaftenRepository.mitarbeiterEntfernt("ma-a", "System");
      expect(r.fahrten).toBe(0);
      expect(GESCHRIEBEN.filter((k) => k === FAHRGN_KEY)).toEqual([]);
      expect(fgAusServer().fahrer.maId).toBe("ma-a");
    } finally { spion.mockRestore(); }
  });
  it("⑨ la porte du registre JETTE alors que la clé a été lue frais : le mois reste fermé", async () => {
    const { h3MonateZu } = await import("../../modules/fahrgemeinschaft/monateZu.js");
    await abschlussRepository.istGeschlossen("2026-04");
    const spion = vi.spyOn(abschlussRepository, "istGeschlossen").mockRejectedValue(new Error("torWache (Bank)"));
    try { expect([...(await h3MonateZu(["2026-05-02"], "2026-11"))]).toEqual(["2026-05"]); }
    finally { spion.mockRestore(); }
  });
  for (const [titel, alt] of [["neuer Magasin (state:fahrgemeinschaften)", false], ["ancien magasin (state:fahrgemeinschaft)", true]]) {
    it(`⑨ ${titel} : la LISTE lue en échec, copie ancienne dans l'onglet → refus nommé, rien n'est écrit, le trajet d'un autre poste reste`, async () => {
      const key = alt ? fgMod.FAHRG_KEY : FAHRGN_KEY;
      if (alt) SERVER.set(key, { value: JSON.stringify({ fahrten: [{ id: "f1", datum: "2099-01-10", fahrerId: "ma-a", fahrerName: "Anna Muster", mitfahrer: [] }] }), version: 1 });
      else fgSetzen({ datum: "2099-01-10" });
      await sGet(key, {});                                   // l'onglet garde sa copie
      const w = JSON.parse(SERVER.get(key).value);           // un AUTRE poste ajoute un trajet
      if (alt) w.fahrten.push({ id: "fremd", datum: "2099-02-01", fahrerId: "ma-z", mitfahrer: [] });
      else w.fahrgemeinschaften.push({ id: "fremd", datum: "2099-02-01", fahrer: { maId: "ma-z" }, mitfahrer: [], status: "Bestätigt" });
      SERVER.set(key, { value: JSON.stringify(w), version: 7 });
      KAPUTT.add(key); GESCHRIEBEN = [];
      const repo = alt ? fahrgemeinschaftRepository : fahrgemeinschaftenRepository;
      const r = await repo.mitarbeiterEntfernt("ma-a", "System");
      expect(String(r.abgebrochen || "")).toMatch(/nicht sicher gelesen/);
      expect(GESCHRIEBEN.filter((k) => k === key)).toEqual([]);
      expect(SERVER.get(key).value).toContain("fremd");
    });
  }
});

