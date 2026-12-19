// ============================================================
//  HOTFIX I165 (19.12.2026, ordre COORD 07:40Z) — fix:v2_namen_verdikt_1219 et concept:v2_ausfuehrung_1218 sont AN en prod :
//  si l'état chargé (appStand) LÈVE à la lecture, namenSicht.namenTafel (l.48 stand.sd.mitarbeiter) plantait hors try →
//  l'écran Ausführung tombait (« Woche unlesbar »). Correctif sur des lignes existantes, aucune clé neuve :
//   ① état qui lève / null → « nicht gelesen » (nichtGelesen), 0 exception, aucun id affiché (« eine Person »)
//   ② la porte de sicht.js (aktuellerLeser) ne lève plus, même si la lecture lève
//   ③ l'écran Ausführung (clés de prod AN) se rend : 0 erreur de page
//   ④ état lu → identique à l'octet (même forme de table, mêmes textes)
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { appStandMelden, _appStandLeeren, appStand } from "../appStand.js";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";
import { V2_NAMEN_SCHALTER, namenTafel, namenErsetzen, leserMitNamen, EINE_PERSON } from "../namenSicht.js";
import { aktuellerLeser, leserAus } from "../sicht.js";
import { AUSFUEHRUNG_SCHALTER } from "../../ansicht/ausfuehrung/schalter.js";
import { SPEICHER_SCHALTER } from "../../dossier/speicher.js";
import { ausfuehrungDazu } from "../../ansicht/ausfuehrung/V2Ausfuehrung.jsx";

vi.mock("../../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }) } }));
const ID = "0b0c0d0e-0000-4000-8000-000000000001";
const PROD = { "concept:v2_echte_daten_1217": "an", [V2_NAMEN_SCHALTER]: "an", [AUSFUEHRUNG_SCHALTER]: "an", [SPEICHER_SCHALTER]: "an" };
const karte = (k) => { _readFromFuerBank(k); schalterLeserSetzen(() => k); };
afterEach(() => { schalterLeserSetzen(null); rechteLeeren(); _appStandLeeren(); });
const LEVEND = () => ({ sd: Object.defineProperty({}, "mitarbeiter", { enumerable: true, get() { throw new Error("Woche unlesbar"); } }), weeks: null });
const LEVENDE_WOCHE = () => ({ sd: { mitarbeiter: [] }, weeks: [{ get tage() { throw new Error("x"); } }] });
const LEVENDE_PERSON = () => ({ sd: { mitarbeiter: [Object.defineProperty({}, "id", { enumerable: true, get() { throw new Error("x"); } })] }, weeks: [] });

describe("HOTFIX I165 · ① état qui lève / null → « nicht gelesen », jamais un plantage ni un id", () => {
  it("namenTafel : sd.mitarbeiter qui lève, une personne qui lève, null → nichtGelesen, tables vides, 0 exception", () => {
    for (const s of [LEVEND(), LEVENDE_PERSON(), null, undefined, "x"]) {
      let t; expect(() => { t = namenTafel(s); }).not.toThrow();
      expect(t.nichtGelesen).toBe(true); expect(t.personen.size).toBe(0); expect(t.einsaetze.size).toBe(0);
    }
    expect(() => namenTafel(LEVENDE_WOCHE())).not.toThrow();
  });
  it("leserMitNamen / namenErsetzen sur un état illisible : aucun UUID affiché, « eine Person » à sa place", () => {
    karte(PROD);
    const L = leserMitNamen(leserAus({ profil: "chefin" }), LEVEND());
    expect(L.namenText(`Konflikt: ${ID} doppelt`)).toBe(`Konflikt: ${EINE_PERSON} doppelt`);
    expect(namenErsetzen(`${ID.toUpperCase()} fehlt`, namenTafel(null), "chefin")).toBe(`${EINE_PERSON} fehlt`);
  });
});

describe("HOTFIX I165 · ② la porte de sicht.js ne lève plus", () => {
  it("clés de prod AN, état déposé qui lève : aktuellerLeser() rend un lecteur, sans exception", () => {
    karte(PROD); alsProfil("chefin");
    expect(appStandMelden(LEVEND())).toBe(true);
    let L; expect(() => { L = aktuellerLeser(); }).not.toThrow();
    expect(typeof L.namenText).toBe("function");
    expect(L.namenText(`${ID} fehlt`)).toBe(`${EINE_PERSON} fehlt`);
  });
});

describe("HOTFIX I165 · ③ l'écran Ausführung (clés de prod) se rend", () => {
  it("état qui lève / null / vide : 0 erreur de page, l'écran est là", () => {
    for (const s of [LEVEND(), null, {}]) {
      karte(PROD); alsProfil("chefin"); _appStandLeeren(); if (s) appStandMelden(s);
      let html; expect(() => { html = r(h("div", null, ausfuehrungDazu())); }).not.toThrow();
      expect(html).toContain("Ausführung der Entscheidungen");
      expect(html).not.toMatch(/unlesbar/);
    }
  });
});

describe("HOTFIX I165 · ④ état lu → identique", () => {
  it("table d'un état sain : même forme (pas de nichtGelesen), noms et Einsätze lus ; texte sans id inchangé", () => {
    karte(PROD);
    const t = namenTafel(echtStand());
    expect(Object.keys(t).sort()).toEqual(["dinge", "einsaetze", "personen"]);   // HOTFIX UUID (COORD 08:03Z) : + les ids d'objets de l'état ; toujours pas de nichtGelesen
    expect(t.personen.size).toBeGreaterThan(0);
    expect(namenErsetzen("Montag frei", t, "chefin")).toBe("Montag frei");
    expect(namenErsetzen(`${ID} fehlt`, { personen: new Map(), einsaetze: new Map() }, "chefin")).toBe(`${EINE_PERSON} fehlt`);   // HOTFIX UUID (COORD 08:03Z) : table lue mais vide → aucun id visible (avant : l'id restait, défaut relevé par SELBST)
    appStandMelden(echtStand()); expect(appStand()).not.toBe(null);
  });
});
