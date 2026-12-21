// TAGESBERICHT · A4 — entwurfAblage.js : les brouillons locaux ne traînent pas (constat N2 de TB.2, DSGVO).
// MONDE INVENTÉ : profils de démo, aucun réseau (le client Supabase est un double passé à la garde).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  ENTWURF_PRAEFIX, ENTWURF_TAGE, entwurfSchluessel, entwurfLesen, entwurfSchreiben, entwurfLoeschen,
  entwuerfeAufraeumen, alleEntwuerfeLoeschen, entwurfWacheStarten, entwurfWacheVergessen, entwuerfeListe,
} from "../entwurfAblage.js";

const ICH = "00000000-0000-4000-8000-0000000000aa", ANDERE = "00000000-0000-4000-8000-0000000000bb";
const JETZT = Date.UTC(2026, 10, 25, 10, 0, 0);
const TAG = 24 * 60 * 60 * 1000;

function speicher() {
  const m = new Map();
  return {
    m,
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  };
}
let ls;
beforeEach(() => { ls = speicher(); vi.stubGlobal("window", { localStorage: ls }); entwurfWacheVergessen(); });
afterEach(() => { vi.unstubAllGlobals(); });
const ablegen = (profil, datum, alterTage, extra = {}) =>
  ls.setItem(entwurfSchluessel(profil, datum), JSON.stringify({ version: 1, entwurf: { eintraege: {} }, beruehrt: [], am: JETZT - alterTage * TAG, ...extra }));
const ruhe = async () => { for (let k = 0; k < 10; k++) await Promise.resolve(); };

describe("entwurfAblage · forme et lecture", () => {
  it("la clé est tagesbericht:entwurf:<profil>:<datum> ; écrire, lire, effacer", () => {
    expect(entwurfSchluessel(ICH, "2026-11-24")).toBe(ENTWURF_PRAEFIX + ICH + ":2026-11-24");
    const k = entwurfSchluessel(ICH, "2026-11-24");
    entwurfSchreiben(k, { version: 3, entwurf: { eintraege: {} }, am: JETZT });
    expect(entwurfLesen(k, JETZT)).toMatchObject({ version: 3 });
    entwurfLoeschen(k);
    expect(ls.getItem(k)).toBeNull();
  });
});

describe("fiche TB.2 FICHE 2 · plus de repli « ich »", () => {
  it("pas de profil → pas de brouillon, localStorage identique (clé null : rien écrit, rien lu, rien effacé)", () => {
    ls.setItem("tagesbericht:entwurf:ich:2026-11-24", JSON.stringify({ version: 1, entwurf: { eintraege: {} }, am: JETZT }));
    ls.setItem("tagesbericht:ansicht", "tag");
    const vorher = JSON.stringify([...ls.m.entries()]);
    for (const p of [null, undefined, "", "  "]) {
      const k = entwurfSchluessel(p, "2026-11-24");
      expect(k).toBeNull();
      entwurfSchreiben(k, { version: 9, entwurf: { eintraege: {} }, am: JETZT });
      expect(entwurfLesen(k, JETZT)).toBeNull();
      entwurfLoeschen(k);
    }
    // une clé qui n'est pas celle d'un brouillon n'est ni lue ni écrite ni effacée
    entwurfSchreiben("tagesbericht:ansicht", { x: 1 });
    entwurfLoeschen("tagesbericht:ansicht");
    expect(entwurfLesen("tagesbericht:ansicht", JETZT)).toBeNull();
    expect(JSON.stringify([...ls.m.entries()])).toBe(vorher);
  });
});

describe("N2 ③ · durée de vie 14 jours (décision du propriétaire Q5)", () => {
  it("un brouillon de plus de 14 jours n'est jamais lu et est effacé ; 14 jours pile reste", () => {
    expect(ENTWURF_TAGE).toBe(14);
    ablegen(ICH, "2026-11-01", 14.01);
    ablegen(ICH, "2026-11-10", 14);
    expect(entwurfLesen(entwurfSchluessel(ICH, "2026-11-01"), JETZT)).toBeNull();
    expect(ls.getItem(entwurfSchluessel(ICH, "2026-11-01"))).toBeNull();
    expect(entwurfLesen(entwurfSchluessel(ICH, "2026-11-10"), JETZT)).not.toBeNull();
  });
  it("sans horodatage ou illisible : traité comme périmé, effacé", () => {
    ls.setItem(entwurfSchluessel(ICH, "2026-11-20"), JSON.stringify({ version: 1, entwurf: {} }));
    ls.setItem(entwurfSchluessel(ICH, "2026-11-21"), "{kaputt");
    expect(entwurfLesen(entwurfSchluessel(ICH, "2026-11-20"), JETZT)).toBeNull();
    expect(entwurfLesen(entwurfSchluessel(ICH, "2026-11-21"), JETZT)).toBeNull();
    expect(ls.m.size).toBe(0);
  });
  it("le balayage efface tous les brouillons périmés, garde les récents", () => {
    ablegen(ICH, "2026-10-01", 30); ablegen(ICH, "2026-11-24", 1);
    expect(entwuerfeAufraeumen({ jetzt: JETZT })).toBe(1);
    expect([...ls.m.keys()]).toEqual([entwurfSchluessel(ICH, "2026-11-24")]);
  });
});

describe("N2 ② · un brouillon d'un autre profil n'est jamais lu et est effacé", () => {
  it("balayage pour le compte connecté : ceux des autres profils partent, les siens et les clés étrangères restent", () => {
    ablegen(ICH, "2026-11-24", 1); ablegen(ANDERE, "2026-11-24", 1); ablegen(ANDERE, "2026-11-23", 2);
    ls.setItem("josan:andere-einstellung", "bleibt");
    expect(entwuerfeAufraeumen({ profil: ICH, jetzt: JETZT })).toBe(2);
    expect([...ls.m.keys()].sort()).toEqual([entwurfSchluessel(ICH, "2026-11-24"), "josan:andere-einstellung"].sort());
  });
});

describe("N2 ① (TB.2) · seule la déconnexion VOULUE purge ; une session expirée garde les brouillons", () => {
  // rot-j 10.12 : la garde balaie à l'heure du système (entwuerfeAufraeumen, jetzt = Date.now()) — les brouillons du banc
  //  datent de JETZT (25.11) ; depuis le 09.12 les 14 jours les emportaient : bombe de date. L'horloge est figée à JETZT.
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
  afterEach(() => { vi.useRealTimers(); });
  const client = () => {
    const hoerer = [];
    return { hoerer, supabase: { auth: { onAuthStateChange: (f) => { hoerer.push(f); return { data: { subscription: { unsubscribe() {} } } }; } } } };
  };
  it("N2 · SIGNED_OUT non voulu (session expirée) : aucune purge, les brouillons sont toujours là", async () => {
    const c = client();
    await entwurfWacheStarten(async () => c.supabase);
    c.hoerer[0]("INITIAL_SESSION", { user: { id: ICH } });
    ablegen(ICH, "2026-11-24", 1); ablegen(ICH, "2026-11-23", 2);
    ls.setItem("josan:andere-einstellung", "bleibt");
    c.hoerer[0]("SIGNED_OUT", null);
    expect([...ls.m.keys()].sort()).toEqual([entwurfSchluessel(ICH, "2026-11-23"), entwurfSchluessel(ICH, "2026-11-24"), "josan:andere-einstellung"].sort());
    expect(entwurfLesen(entwurfSchluessel(ICH, "2026-11-24"), JETZT)).toMatchObject({ version: 1 });
  });
  it("N2 · session perdue sans SIGNED_OUT (événement sans session) : rien n'est effacé", async () => {
    const c = client();
    await entwurfWacheStarten(async () => c.supabase);
    c.hoerer[0]("INITIAL_SESSION", { user: { id: ICH } });
    ablegen(ICH, "2026-11-24", 1);
    c.hoerer[0]("TOKEN_REFRESHED", null);
    expect(ls.m.size).toBe(1);
  });
  it("N2 · le même compte revient après l'expiration : ses brouillons sont repris", async () => {
    const c = client();
    await entwurfWacheStarten(async () => c.supabase);
    c.hoerer[0]("INITIAL_SESSION", { user: { id: ICH } });
    ablegen(ICH, "2026-11-24", 1);
    c.hoerer[0]("SIGNED_OUT", null);
    c.hoerer[0]("SIGNED_IN", { user: { id: ICH } });
    expect(entwurfLesen(entwurfSchluessel(ICH, "2026-11-24"), JETZT)).not.toBeNull();
  });
  it("N2 · après un SIGNED_OUT non voulu, les 14 jours purgent toujours", async () => {
    const c = client();
    await entwurfWacheStarten(async () => c.supabase);
    c.hoerer[0]("INITIAL_SESSION", { user: { id: ICH } });
    ablegen(ICH, "2026-10-01", 30); ablegen(ICH, "2026-11-24", 1);
    c.hoerer[0]("SIGNED_OUT", null);
    expect(ls.m.size).toBe(2);
    expect(entwurfLesen(entwurfSchluessel(ICH, "2026-10-01"), JETZT)).toBeNull();
    expect([...ls.m.keys()]).toEqual([entwurfSchluessel(ICH, "2026-11-24")]);
    ablegen(ICH, "2026-10-02", 20);
    expect(entwuerfeAufraeumen({ jetzt: JETZT })).toBe(1);
    expect([...ls.m.keys()]).toEqual([entwurfSchluessel(ICH, "2026-11-24")]);
  });
  it("N2 · après un SIGNED_OUT non voulu, le brouillon d'un autre profil est toujours effacé (autre compte connecté)", async () => {
    const c = client();
    await entwurfWacheStarten(async () => c.supabase);
    c.hoerer[0]("INITIAL_SESSION", { user: { id: ICH } });
    ablegen(ICH, "2026-11-24", 1);
    c.hoerer[0]("SIGNED_OUT", null);
    expect(ls.m.size).toBe(1);
    c.hoerer[0]("SIGNED_IN", { user: { id: ANDERE } });
    expect(ls.m.size).toBe(0);
  });
  it("changement de compte sans SIGNED_OUT : les brouillons de l'ancien compte partent", async () => {
    const c = client();
    await entwurfWacheStarten(async () => c.supabase);
    c.hoerer[0]("INITIAL_SESSION", { user: { id: ICH } });
    ablegen(ICH, "2026-11-24", 1);
    c.hoerer[0]("SIGNED_IN", { user: { id: ANDERE } });
    expect(ls.m.size).toBe(0);
  });
  it("la garde ne s'inscrit qu'une fois par onglet ; un client absent ne casse rien", async () => {
    const c = client();
    await entwurfWacheStarten(async () => c.supabase);
    await entwurfWacheStarten(async () => c.supabase);
    expect(c.hoerer).toHaveLength(1);
    entwurfWacheVergessen();
    expect(await entwurfWacheStarten(async () => null)).toBe(false);
    entwurfWacheVergessen();
    expect(await entwurfWacheStarten(async () => { throw new Error("kein Netz"); })).toBe(false);
    await ruhe();
  });
  it("alleEntwuerfeLoeschen (appelée par AuthGate au départ voulu) : TOUS les brouillons, et rien d'autre", () => {
    ablegen(ICH, "2026-11-24", 1); ablegen(ANDERE, "2026-11-24", 1);
    ls.setItem("josan:andere-einstellung", "bleibt");
    expect(alleEntwuerfeLoeschen()).toBe(2);
    expect([...ls.m.keys()]).toEqual(["josan:andere-einstellung"]);
  });
});

describe("stockage inaccessible (navigation privée, bloqué)", () => {
  it("aucune exception : rien lu, rien écrit, rien effacé", () => {
    vi.stubGlobal("window", Object.defineProperty({}, "localStorage", { get() { throw new Error("SecurityError"); } }));
    expect(entwurfLesen("x")).toBeNull();
    expect(() => entwurfSchreiben("x", {})).not.toThrow();
    expect(entwuerfeAufraeumen({ profil: ICH })).toBe(0);
    expect(alleEntwuerfeLoeschen()).toBe(0);
  });
});

describe("F1 (fiche TB.2 FICHE 3, règle 8) · entwuerfeListe : les brouillons non envoyés de CE profil", () => {
  it("cas 14 · un brouillon d'un autre jour du même profil est listé ; d'un autre profil, jamais (et rien n'en est lu)", () => {
    ablegen(ICH, "2026-11-24", 1); ablegen(ICH, "2026-11-20", 3); ablegen(ANDERE, "2026-11-23", 1);
    ls.setItem("josan:andere-einstellung", "bleibt");
    expect(entwuerfeListe(ICH, JETZT)).toEqual([{ datum: "2026-11-20", am: JETZT - 3 * TAG }, { datum: "2026-11-24", am: JETZT - TAG }]);
    expect(entwuerfeListe(ANDERE, JETZT).map((e) => e.datum)).toEqual(["2026-11-23"]);
    expect(ls.m.has(entwurfSchluessel(ANDERE, "2026-11-23"))).toBe(true);   // la liste ne purge pas les autres (règle ② ailleurs)
  });
  it("plus vieux que 14 jours ou illisible : effacé, jamais rendu ; sans profil : rien", () => {
    ablegen(ICH, "2026-11-01", ENTWURF_TAGE + 1); ls.setItem(entwurfSchluessel(ICH, "2026-11-02"), "{kaputt");
    ablegen(ICH, "2026-11-24", 0);
    expect(entwuerfeListe(ICH, JETZT).map((e) => e.datum)).toEqual(["2026-11-24"]);
    expect(ls.m.has(entwurfSchluessel(ICH, "2026-11-01"))).toBe(false);
    expect(ls.m.has(entwurfSchluessel(ICH, "2026-11-02"))).toBe(false);
    expect(entwuerfeListe(null, JETZT)).toEqual([]);
    expect(entwuerfeListe("  ", JETZT)).toEqual([]);
  });
  it("FIX9 · { raeumen: false } : lecture pure pour un rendu — le périmé n'est pas rendu, mais rien n'est effacé", () => {
    ablegen(ICH, "2026-11-01", ENTWURF_TAGE + 1); ablegen(ICH, "2026-11-24", 0);
    expect(entwuerfeListe(ICH, JETZT, { raeumen: false }).map((e) => e.datum)).toEqual(["2026-11-24"]);
    expect(ls.m.has(entwurfSchluessel(ICH, "2026-11-01"))).toBe(true);
    expect(entwuerfeListe(ICH, JETZT).map((e) => e.datum)).toEqual(["2026-11-24"]);   // par défaut : comme hier, effacé
    expect(ls.m.has(entwurfSchluessel(ICH, "2026-11-01"))).toBe(false);
  });
  it("la liste ne rend que des dates : aucun texte ne sort", () => {
    ablegen(ICH, "2026-11-24", 0, { entwurf: { eintraege: { t: { erledigt: "geheim" } } } });
    expect(JSON.stringify(entwuerfeListe(ICH, JETZT))).not.toContain("geheim");
  });
  it("stockage inaccessible : une liste vide, sans lever", () => {
    vi.stubGlobal("window", Object.defineProperty({}, "localStorage", { get() { throw new Error("SecurityError"); } }));
    expect(entwuerfeListe(ICH, JETZT)).toEqual([]);
  });
});
