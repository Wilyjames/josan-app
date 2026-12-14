// ============================================================
//  Z1 · HF1 · 13.12.2026 — LIGNE 155 (préparée, hors du module de paie) : lohnPruefFakten.
//   ① clé zwilling:lohn_pruefung_1213 AUS : null, rien ne part
//   ② AN : seulement le type d'anomalie, ses rôles, une référence hachée mois:code — ni montant, ni heures, ni nom, ni maId
//   ③ la référence ne dépend que du mois et du code (deux personnes, même type → un seul fait)
//  Le branchement dans src/modules/lohn (un import, un appel) n'est PAS fait : refusé par le contrôle de permissions.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { lohnPruefFakten, LOHN_PRUEF_SCHALTER } from "../lohnPruefung.js";

const an = (o) => { schalterLeserSetzen(() => o); _readFromFuerBank(o); };
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); });
const PUNKTE = [
  { typ: "doppelte_stunden", name: "Erfundene Person A", maId: "ma-1", schwere: "hoch", text: "12,5 h am 03.12 · 431,20 €" },
  { typ: "doppelte_stunden", name: "Erfundene Person B", maId: "ma-2", schwere: "hoch", text: "9 h am 04.12" },
  { typ: "nicht_bestaetigt", name: "Erfundene Person A", maId: "ma-1", schwere: "mittel", text: "3 Schichten" },
  { typ: "gibt_es_nicht", name: "X", maId: "ma-3" },
];

describe("ligne 155 — lohnPruefFakten", () => {
  it("① clé AUS : null", () => {
    an({});
    expect(lohnPruefFakten({ punkte: PUNKTE, monat: "2026-12" })).toBeNull();
  });
  it("② AN : type + rôles + référence hachée, rien d'individuel", () => {
    an({ [LOHN_PRUEF_SCHALTER]: "an" });
    const f = lohnPruefFakten({ punkte: PUNKTE, monat: "2026-12" });
    expect(f.map((x) => x.daten.ursache)).toEqual(["doppelte_stunden", "nicht_bestaetigt"]);
    expect(f[0]).toMatchObject({ regel: "lohn_pruefung", inhaber: ["einsatzleiter"], daten: { ursache: "doppelte_stunden", rolle: ["einsatzleiter"] } });
    const roh = JSON.stringify(f);
    for (const verboten of ["Erfundene", "ma-1", "ma-2", "431", "12,5", "€", "3 Schichten"]) expect(roh).not.toContain(verboten);
    expect(f[0].objekt_ref).toMatch(/^[a-z0-9]+$/);
  });
  it("③ la référence ne dépend que du mois et du code", () => {
    an({ [LOHN_PRUEF_SCHALTER]: "an" });
    const a = lohnPruefFakten({ punkte: PUNKTE.slice(0, 1), monat: "2026-12" })[0].objekt_ref;
    const b = lohnPruefFakten({ punkte: PUNKTE.slice(1, 2), monat: "2026-12" })[0].objekt_ref;
    const c = lohnPruefFakten({ punkte: PUNKTE.slice(0, 1), monat: "2026-11" })[0].objekt_ref;
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
});
