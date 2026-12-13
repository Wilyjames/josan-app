// ============================================================
//  N1 (13.12.2026, lot réseau) — LES LECTURES RÉSEAU DU CLIENT : « lu », « pas encore lu », « échec ».
//  ① tagesbericht_auftraege_lesen : le serveur refuse (22023) un jour hors de [heute − 60 ; heute + 7] (jour de
//     Berlin) — 5 erreurs client le 01.12 (serveur-1213.md §2). auftraegeLaden n'envoie plus rien hors de la
//     fenêtre ; dans la fenêtre (bornes comprises), la lecture part, comme avant ;
//  ② si les todos (koordination) ne se lisent pas, la réponse le dit (aufgabenGelesen: false) — l'état des
//     Aufträge n'est jamais deviné en silence ; lus : aufgabenGelesen: true ;
//  ③ josan_gedaechtnis_lesen : 78 coupures en 9 jours (« netz ») — hors ligne ou onglet caché, aucune lecture
//     ne part ; une seule reprise au retour du réseau (online) ; la copie de l'appareil reste lisible.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const RPC = vi.hoisted(() => ({ aufrufe: [], antwort: async () => ({ data: { stand: 1, wert: [] }, error: null }) }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (name, args) => { RPC.aufrufe.push([name, args]); return RPC.antwort(name, args); },
    auth: { getSession: async () => ({ data: { session: { user: { id: "00000000-0000-4000-8000-0000000000aa" } } } }) },
  },
}));

import { auftraegeLaden, auftragDatumImFenster, _bancKoordSetzen } from "../../modules/tagesbericht/auftragDienst.js";
import { _bancClientSetzen } from "../../modules/tagesbericht/repository.js";
import { berlinTagPlus } from "../../lib/dates.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { geraeteSpeicher, _gedaechtnisSpeicherVergessen, _kontoSpeicherVergessen, netzBereit } from "../../modules/smart/speicher.js";

const HEUTE = "2026-12-13";

describe("① tagesbericht_auftraege_lesen : jamais hors de la fenêtre du serveur", () => {
  let gelesen; let antwort;
  beforeEach(() => {
    gelesen = [];
    antwort = (datum) => ({ data: { datum, quittung_stunden: 4, auftraege: [] }, error: null });
    _bancClientSetzen({ rpc: async (name, args) => { if (name === "tagesbericht_auftraege_lesen") { gelesen.push(args.p_datum); return antwort(args.p_datum); } return { data: null, error: null }; } });
    _bancKoordSetzen({ lesen: async () => [], speichern: async (t) => t, akteur: () => ({}) });
  });
  afterEach(() => { _bancClientSetzen(null); _bancKoordSetzen(null); });

  it("bornes : −60 et +7 dedans, −61 et +8 dehors (jour de Berlin) ; null = aujourd'hui (le serveur)", () => {
    expect(auftragDatumImFenster(berlinTagPlus(HEUTE, -60), HEUTE)).toBe(true);
    expect(auftragDatumImFenster(berlinTagPlus(HEUTE, 7), HEUTE)).toBe(true);
    expect(auftragDatumImFenster(berlinTagPlus(HEUTE, -61), HEUTE)).toBe(false);
    expect(auftragDatumImFenster(berlinTagPlus(HEUTE, 8), HEUTE)).toBe(false);
    expect(auftragDatumImFenster("2025-01-01", HEUTE)).toBe(false);
    expect(auftragDatumImFenster(null, HEUTE)).toBe(true);
    expect(auftragDatumImFenster("", HEUTE)).toBe(true);
    // fin de mois et changement d'année
    expect(auftragDatumImFenster("2027-01-03", "2026-12-27")).toBe(true);
    expect(auftragDatumImFenster("2027-01-04", "2026-12-27")).toBe(false);
  });

  it("hors fenêtre : AUCUN appel, une réponse vide marquée « ausserhalb » (pas une erreur)", async () => {
    for (const d of [berlinTagPlus(HEUTE, -61), berlinTagPlus(HEUTE, 8), "1900-01-01", "2999-12-31"]) {
      const r = await auftraegeLaden({ datum: d, heute: HEUTE });
      expect(r).toMatchObject({ datum: d, auftraege: [], ausserhalb: true });
      expect(typeof r.fehler).toBe("undefined");
    }
    expect(gelesen).toEqual([]);
  });

  it("dans la fenêtre : la lecture part, comme avant", async () => {
    for (const d of [berlinTagPlus(HEUTE, -60), HEUTE, berlinTagPlus(HEUTE, 7), null]) {
      const r = await auftraegeLaden({ datum: d, heute: HEUTE });
      expect(r.ausserhalb).toBeUndefined();
      expect(r.aufgabenGelesen).toBe(true);
    }
    expect(gelesen).toEqual([berlinTagPlus(HEUTE, -60), HEUTE, berlinTagPlus(HEUTE, 7), null]);
  });

  it("② les todos illisibles : aufgabenGelesen false (jamais un état deviné en silence)", async () => {
    antwort = () => ({ data: { datum: HEUTE, auftraege: [{ id: "tba-x", funktion_id: "f", frist: null }] }, error: null });
    _bancKoordSetzen({ lesen: async () => { throw new Error("Failed to fetch"); }, speichern: async (t) => t, akteur: () => ({}) });
    const r = await auftraegeLaden({ datum: HEUTE, heute: HEUTE });
    expect(r.aufgabenGelesen).toBe(false);
    expect(r.auftraege).toHaveLength(1);
  });

  it("une erreur du serveur reste une erreur (texte allemand, jamais une liste vide)", async () => {
    antwort = () => ({ data: null, error: { message: "TypeError: Failed to fetch", code: "" } });
    const r = await auftraegeLaden({ datum: HEUTE, heute: HEUTE });
    expect(typeof r.fehler).toBe("string");
    expect(r.fehler).not.toMatch(/Failed to fetch|TypeError/);
    expect(r.auftraege).toBeUndefined();
  });
});

describe("③ josan_gedaechtnis_lesen : hors ligne, rien ne part ; reprise au retour", () => {
  const lokal = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };
  let nav; let fenster; let dok;
  beforeEach(() => {
    RPC.aufrufe.length = 0;
    nav = { onLine: false };
    fenster = new EventTarget();
    dok = Object.assign(new EventTarget(), { visibilityState: "visible" });
    vi.stubGlobal("navigator", nav);
    vi.stubGlobal("window", fenster);
    vi.stubGlobal("document", dok);
    vi.stubGlobal("localStorage", lokal());
    _readFromFuerBank({ "josan.gedaechtnis": "ein" });
  });
  afterEach(() => { vi.unstubAllGlobals(); _readFromFuerBank({}); _gedaechtnisSpeicherVergessen(); _kontoSpeicherVergessen(); });
  const ruhe = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };
  const lesungen = () => RPC.aufrufe.filter(([n]) => n === "josan_gedaechtnis_lesen").length;

  it("hors ligne : le stockage répond (copie de l'appareil), AUCUNE lecture ; en ligne : 3 listes lues une fois", async () => {
    expect(netzBereit()).toBe(false);
    const s = geraeteSpeicher({ jetzt: 1_000_000 });
    expect(typeof s.getItem).toBe("function");
    s.getItem("josan:assistent:verlauf");
    geraeteSpeicher({ jetzt: 1_000_000 + 120_000 });   // un second appel pendant la panne : toujours rien, une seule reprise en attente
    await ruhe();
    expect(lesungen()).toBe(0);
    nav.onLine = true;
    fenster.dispatchEvent(new Event("online"));
    await ruhe();
    expect(lesungen()).toBe(3);
    fenster.dispatchEvent(new Event("online"));   // la reprise est faite : plus d'écoute
    await ruhe();
    expect(lesungen()).toBe(3);
  });

  it("onglet caché : rien ; visible : la reprise part", async () => {
    nav.onLine = true; dok.visibilityState = "hidden";
    geraeteSpeicher({ jetzt: 5_000_000 });
    await ruhe();
    expect(lesungen()).toBe(0);
    dok.visibilityState = "visible";
    dok.dispatchEvent(new Event("visibilitychange"));
    await ruhe();
    expect(lesungen()).toBe(3);
  });

  it("en ligne et visible : la lecture part tout de suite, comme avant", async () => {
    nav.onLine = true;
    geraeteSpeicher({ jetzt: 9_000_000 });
    await ruhe();
    expect(lesungen()).toBe(3);
  });
});

describe("④ aucun texte technique brut dans les refus du Netz côté client", () => {
  afterEach(() => { _bancClientSetzen(null); _bancKoordSetzen(null); });
  it("auftragSenden : la tâche (koordination) tombe → phrase allemande, jamais « Failed to fetch » ni « TypeError »", async () => {
    const { auftragSenden } = await import("../../modules/tagesbericht/auftragDienst.js");
    _bancClientSetzen({ rpc: async () => ({ data: { id: "tba-n1", rolle: "qm", frist: "2026-12-14T10:00:00Z" }, error: null }) });
    _bancKoordSetzen({ lesen: async () => { throw new TypeError("Failed to fetch"); }, speichern: async (t) => t, akteur: () => ({ drole: "chefin" }) });
    const r = await auftragSenden({ id: "tba-n1", titel: "Prüfen", funktion: "f", frist: "2026-12-14T10:00:00Z" });
    expect(r.schritt).toBe("aufgabe");
    expect(r.fehler).not.toMatch(/Failed to fetch|TypeError/);
    expect(r.fehler.length).toBeGreaterThan(5);
  });
});
