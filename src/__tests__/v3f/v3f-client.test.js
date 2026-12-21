// ============================================================
//  V3.f (16.11.2026, DIAG) — banc CLIENT de la vague paie V3, carte ENTIÈRE
//  (règle R9 : jamais une clé isolée). Deux clés :
//   · lohn:sperre_failclosed (src/lib/sperrLesung.js, porte : abschlussRepository.istGeschlossen)
//   · urlaub:op_id_einmal    (src/modules/abwesenheit/luSchalter.js, porte : verwaltungRepository.urlaubSpeichern)
//  Chaque essai se joue sous KARTEN.AVANT (après V2) et KARTEN.APRES (après V3).
//  Geste attendu : le Monatsabschluss lisible donne le mois ouvert ; une saisie Urlaub s'applique une fois.
//  Garde attendue : verrou illisible → le mois n'est PAS ouvert ; la même saisie (même opId) rejouée ne
//  s'applique PAS deux fois. Les valeurs AVANT sont MESURÉES (le comportement d'avant la pose), pas supposées.
//  Sans V3F_KARTEN : sauté (jamais un vert inventé). DONNÉES INVENTÉES, aucune base, aucun réseau.
// ============================================================
import { describe, it, expect, afterEach, afterAll, beforeEach, vi } from "vitest";
import { DA, KARTEN, clientKarte } from "./_karte.js";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { luSchalterSetzen, luAn, LU_SCHALTER } from "../../modules/abwesenheit/luSchalter.js";

const PHASEN = ["AVANT", "APRES"];

// ---------------------------------------------------------------------------
//  1) lohn:sperre_failclosed — magasin d'équipe en petit (window.storage), une lecture qui tombe en 401.
//     Modules rechargés à chaque essai : la carte est posée sur l'instance FRAÎCHE de backendFlag
//     (import dynamique de _karte.js après vi.resetModules), la même que lit abschluss/repository.js.
// ---------------------------------------------------------------------------
const DB = new Map();
const FAELLT = new Set();
const fehler401 = () => Object.assign(new Error("JWT expired"), { status: 401, code: "PGRST301" });
const speicher = () => ({
  async get(key) {
    if (FAELLT.has(key)) throw fehler401();
    const r = DB.get(key);
    return r ? { value: r.value, version: r.version, am: null, da: true } : null;
  },
  async set(key, value) { const r = DB.get(key); const v = (r ? r.version : 0) + 1; DB.set(key, { value, version: v }); return { version: v }; },
  async delete(key) { DB.delete(key); return {}; },
  async list() { return { keys: [...DB.keys()] }; },
});
let A, ereignisse, frischeKarte;
async function laden(carte) {
  vi.resetModules();
  DB.clear(); FAELLT.clear(); ereignisse = [];
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", {
    storage: speicher(), addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: (e) => { ereignisse.push(e); return true; }, location: { search: "" }, localStorage: globalThis.localStorage,
  });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  frischeKarte = await import("./_karte.js");
  frischeKarte.clientKarte(carte);
  A = (await import("../../modules/abschluss/repository.js")).abschlussRepository;
  return await import("../../lib/sperrLesung.js");
}
const setze = (key, wert) => DB.set(key, { value: JSON.stringify(wert), version: 3 });
const MONAT = "2026-09";
const OFFEN = { [MONAT]: { monat: MONAT, status: "offen" } };
const ZU = { [MONAT]: { monat: MONAT, status: "geschlossen" } };

// Ce que chaque phase DOIT montrer (R9) : AVANT = le défaut d'avant (fail-open), APRES = la garde.
const SPERRE_ERWARTET = {
  AVANT: { schalter: false, geste: false, gardeGeschlossen: false, ereignis: false },
  APRES: { schalter: true, geste: false, gardeGeschlossen: true, ereignis: true },
};

describe.skipIf(!DA)("V3.f client · lohn:sperre_failclosed sous la carte entière", () => {
  afterEach(() => {
    try { frischeKarte && frischeKarte.clientKarte(null); } catch { /* instance déjà jetée */ }
    vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks();
  });

  for (const phase of PHASEN) {
    const soll = SPERRE_ERWARTET[phase];
    it(`${phase} · la clé vaut ${JSON.stringify(KARTEN[phase]["lohn:sperre_failclosed"])} → sperreFailClosedAn() = ${soll.schalter}`, async () => {
      const L = await laden(KARTEN[phase]);
      expect(L.sperreFailClosedAn()).toBe(soll.schalter);
    });

    it(`${phase} · GESTE : Monatsabschluss lisible, mois ouvert → istGeschlossen = false, sperrStand = « offen »`, async () => {
      await laden(KARTEN[phase]);
      setze("state:monatsabschluss", OFFEN);
      expect(await A.istGeschlossen(MONAT), "lecture fraîche, mois ouvert").toBe(soll.geste);
      expect(await A.sperrStand(MONAT)).toBe("offen");
      // parité : le mois clos lisible reste clos dans les deux phases
      setze("state:monatsabschluss", ZU);
      expect(await A.istGeschlossen(MONAT), "lecture fraîche, mois clos").toBe(true);
    });

    it(`${phase} · GARDE : la lecture du verrou tombe (401) → istGeschlossen = ${soll.gardeGeschlossen}${soll.gardeGeschlossen ? " (le mois ne s'ouvre pas)" : " (fail-open d'avant, mesuré)"}`, async () => {
      await laden(KARTEN[phase]);
      setze("state:monatsabschluss", ZU);
      FAELLT.add("state:monatsabschluss");
      expect(await A.istGeschlossen(MONAT)).toBe(soll.gardeGeschlossen);
      expect(ereignisse.some((e) => e && e.type === "josan:sperre-unbekannt"), "événement josan:sperre-unbekannt").toBe(soll.ereignis);
      // un gardien du modèle kraftstoff/verwaltung (catch → false) laisse-t-il passer ?
      const waechter = async (m) => { let zu; try { zu = await A.istGeschlossen(m); } catch { zu = false; } if (zu) throw new Error(`Monat ${m} ist abgeschlossen`); return "durch"; };
      if (soll.gardeGeschlossen) await expect(waechter(MONAT)).rejects.toThrow(/2026-09/);
      else await expect(waechter(MONAT)).resolves.toBe("durch");
    });
  }
});

// ---------------------------------------------------------------------------
//  2) urlaub:op_id_einmal — magasin de démo (MEM), modules chargés une fois (imports statiques) ;
//     la carte est posée par clientKarte sur la même instance de backendFlag que lit luSchalter.
// ---------------------------------------------------------------------------
const MA = "v3f-ma";
const QUI = "Verwaltung";
const K = LU_SCHALTER.OP_ID_EINMAL;
async function konto() { const S = (await sGet(VERWALTUNG_KEY, null)) || {}; return (S.urlaubKonto || {})[MA] || null; }
const saisie = (genommen, von, opId) => ({ anspruch: 30, genommen, uebertrag: 0, jahr: 2026, basis: { anspruch: 30, genommen: von, uebertrag: 0 }, opId });

const URLAUB_ERWARTET = {
  AVANT: { schalter: false, spaetRejeuGenommen: 13, spaetSchonGetan: undefined },   // MESURÉ au 1er passage : 11 + (12 − 10) = 13, le delta A rejoué s'applique une 2e fois (valeur 12 d'abord écrite = erreur de calcul du banc, corrigée)
  APRES: { schalter: true, spaetRejeuGenommen: 11, spaetSchonGetan: true },
};

describe.skipIf(!DA)("V3.f client · urlaub:op_id_einmal sous la carte entière", () => {
  afterAll(() => { clientKarte(null); luSchalterSetzen(K, null); });

  for (const phase of PHASEN) {
    const soll = URLAUB_ERWARTET[phase];
    describe(phase, () => {
      beforeEach(async () => {
        luSchalterSetzen(K, null);   // aucune force de banc : seule la carte décide
        clientKarte(KARTEN[phase]);
        for (const k of Object.keys(MEM)) delete MEM[k];
        setDemo(true);
        await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 }, QUI);
      });
      afterEach(() => clientKarte(null));

      it(`la clé vaut ${JSON.stringify(KARTEN[phase][K])} → luAn = ${soll.schalter}`, () => {
        expect(luAn(K)).toBe(soll.schalter);
      });

      it("GESTE : une saisie Urlaub (genommen 0 → 10, un jeton) s'applique une fois", async () => {
        expect((await konto()).genommen, "départ mesuré").toBe(0);
        const r = await verwaltungRepository.urlaubSpeichern(MA, saisie(10, 0, "v3f-c1"), QUI);
        expect(r && r.schonGetan).toBeFalsy();
        expect((await konto()).genommen).toBe(10);
      });

      it("GARDE (rejeu immédiat, même opId) : ne s'applique pas deux fois", async () => {
        const s = saisie(10, 0, "v3f-c1");
        await verwaltungRepository.urlaubSpeichern(MA, { ...s }, QUI);
        await verwaltungRepository.urlaubSpeichern(MA, { ...s }, QUI);
        expect((await konto()).genommen).toBe(10);
      });

      it(`GARDE (rejeu EN RETARD, même opId : A, B, A) → genommen = ${soll.spaetRejeuGenommen}, schonGetan = ${soll.spaetSchonGetan}`, async () => {
        const A0 = saisie(10, 0, "v3f-c0");
        const Aa = saisie(12, 10, "v3f-ca");
        const Bb = saisie(11, 12, "v3f-cb");
        await verwaltungRepository.urlaubSpeichern(MA, { ...A0 }, QUI);
        await verwaltungRepository.urlaubSpeichern(MA, { ...Aa }, QUI);
        await verwaltungRepository.urlaubSpeichern(MA, { ...Bb }, QUI);
        expect((await konto()).genommen, "après A puis B").toBe(11);
        const r = await verwaltungRepository.urlaubSpeichern(MA, { ...Aa }, QUI);
        expect(r && r.schonGetan).toBe(soll.spaetSchonGetan);
        expect((await konto()).genommen).toBe(soll.spaetRejeuGenommen);
      });
    });
  }
});
