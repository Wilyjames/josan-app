// ============================================================
//  EXPERTE-KOPIE-1219 (COORD3 19.12.2026, arbitrage experte-codes) — verrou : avec concept:v2_echte_daten_1217 AUS, l'Experte de la
//  Lage ne montre AUCUN id de Rechnung. Chaîne : V2LageVoll → datenWahl → fiktiv { kopie: true, kopf: null } → lage/modell.js experte()
//  → « Kopie · Referenz 17.2 (erfunden) » (jamais « Rechnung <id> »).
//   ① echte_daten AUS + concept:v2_ohne_id_null_1219 AN : « Kopie · Referenz 17.2 », ni « Rechnung r- », ni r-7f3a9c2e ;
//   ② toutes les clés AUS : idem ;
//   ③ contre-épreuve : experte({ kopie: false, kopf: { rechnungsId: "r-7f3a9c2e" } }) appelé directement → « Rechnung r-7f3a9c2e » (le détecteur marche).
//  Seulement ces phrases (aucun rendu figé). Données de test = celles des bancs Lage (la Kopie 17.2). Lancé en TZ=UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
// la paie n'est jamais chargée : modules de paie atteints par _rechte.js remplacés, noms d'export relevés chez les importeurs (comme lage-echt-10-2)
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));
vi.mock("../../../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2LageVoll } from "../V2LageVoll.jsx";
import { experte } from "../modell.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { _laufLeeren } from "../../../anschluss/echt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";

const ECHT = "concept:v2_echte_daten_1217";
const OHNE_ID = "concept:v2_ohne_id_null_1219";
const ID = "r-7f3a9c2e";
const bild = () => r(h(V2LageVoll, { lage: null, heute: "2026-12-16" })).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");

beforeEach(() => { _appStandLeeren(); _laufLeeren(); alsProfil("chefin"); });
afterEach(() => { _appStandLeeren(); _laufLeeren(); rechteLeeren(); schalterLeserSetzen(null); });

describe("EXPERTE-KOPIE-1219 · echte_daten AUS : aucun id de Rechnung", () => {
  it("① echte_daten AUS + ohne_id_null AN : « Kopie · Referenz 17.2 », jamais « Rechnung r- » ni l'id", () => {
    schalterLeserSetzen(() => ({ [OHNE_ID]: "an" }));
    const t = bild();
    expect(t).toContain("Kopie · Referenz 17.2");
    expect(t).not.toContain("Rechnung r-");
    expect(t).not.toContain(ID);
  });
  it("② toutes les clés AUS : idem", () => {
    schalterLeserSetzen(() => ({}));
    const t = bild();
    expect(t).toContain("Kopie · Referenz 17.2");
    expect(t).not.toContain("Rechnung r-");
    expect(t).not.toContain(ID);
  });
  it("②b echte_daten « aus » explicite : idem", () => {
    schalterLeserSetzen(() => ({ [ECHT]: "aus", [OHNE_ID]: "an" }));
    const t = bild();
    expect(t).toContain("Kopie · Referenz 17.2");
    expect(t).not.toContain("Rechnung r-");
  });
  it("③ contre-épreuve : experte({ kopie: false, kopf: { rechnungsId } }) → « Rechnung r-7f3a9c2e » (le détecteur marche)", () => {
    schalterLeserSetzen(() => ({}));
    const ex = experte({ kopie: false, kopf: { rechnungsId: ID } });
    expect(JSON.stringify(ex)).toContain(`Rechnung ${ID}`);
    expect(JSON.stringify(experte({ kopie: true, kopf: { rechnungsId: ID } }))).not.toContain(ID);
  });
});
