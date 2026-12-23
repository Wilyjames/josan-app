// Z5 · 23.12.2026 — fix:netz_schritt_eins_1223 : un pas d'un Ablauf (« Schritt 2/7 ») compte pour un cas au menu, pas pour sept.  DONNÉES INVENTÉES.
//  ① AUS (absente, « aus ») : le nombre d'hier ; ② AN : un pas = 1, le texte « Schritt 2/7 » reste, un cas du Kompass garde son nombre ;
//  ③ le menu, la bande et les sommes lisent la même entrée.
import { describe, it, expect, vi, beforeEach } from "vitest";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) }));
import { zaehlerFuerMenue, entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { ZUSTAND_SCHALTER, NETZ_EINS_SCHALTER, zustandSetzen, faktAlsEintrag, _zustandZuruecksetzen } from "../zustand.js";
const Q2 = "zwilling:q2_konzept_1213", an = (...k) => { KARTE.an = new Set([ZUSTAND_SCHALTER, Q2, ...k]); };
const netz = (id, nr, anzahl) => ({ id: `netz:funktion_folge:${id}#${nr}`, quelle: "netz", herkunft: id, regel: "kette_schritt_wartet", titel: "Fahrzeug tauschen", daten: { name: "Panne", nr, anzahl }, frist: null, schwere: "orange" });
const STAND = { ich: ["fuhrpark"], gelesenAm: "t", fakten: [netz("panne", 2, 7), netz("neu", 3, 7), { id: "kompass:aufgabe_ueberfaellig:x", quelle: "kompass", herkunft: "aufgabe_ueberfaellig", regel: "aufgabe_ueberfaellig", titel: "Aufgabe überfällig", daten: { ziel: "lage", anzahl: 3 }, frist: null, schwere: "rot" }] };
beforeEach(() => { _zustandZuruecksetzen(); zustandSetzen(STAND); });
describe("fix:netz_schritt_eins_1223", () => {
  it("① AUS : 7 + 7 + 3, comme hier", () => { an(); expect(zaehlerFuerMenue("fuhrpark", {}).lage).toBe(17); });
  it("② AN : 1 + 1 + 3 ; le pas reste écrit", () => {
    an(NETZ_EINS_SCHALTER); expect(zaehlerFuerMenue("fuhrpark", {}).lage).toBe(5);
    const e = faktAlsEintrag(STAND.fakten[0], new Set(["lage"])); expect([e.anzahl, e.ursache]).toEqual([null, "Panne · Schritt 2/7"]); expect(faktAlsEintrag(STAND.fakten[2], new Set(["lage"])).anzahl).toBe(3);
  });
  it("③ la somme que font les écrans (anzahl || 1) est la même que le menu", () => { an(NETZ_EINS_SCHALTER); expect(entscheidungenFuer("fuhrpark", {}).filter((e) => e.ziel === "lage").reduce((n, e) => n + (Number(e.anzahl) || 1), 0)).toBe(zaehlerFuerMenue("fuhrpark", {}).lage); });
});
