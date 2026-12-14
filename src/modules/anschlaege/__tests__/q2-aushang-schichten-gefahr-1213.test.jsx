// ============================================================
//  Z1 · Q2 (13.12.2026) — concept ch. 6 « Anschläge : qui n'a pas lu, et quelles Schichten cela met en risque »
//  (clé zwilling:q2_konzept_1213).
//   ① le calcul pur : les Schichten planifiées à venir des Mitarbeiter non signés, dans la validité de l'Aushang (≤ 14 j)
//   ② l'écran (rendu serveur, plan injecté) : AUS = le Brett d'hier, au caractère près ; AN = « ⚠ n Schichten in Gefahr · ab TT.MM. »
//  Monde inventé : aucune vraie personne, aucun réseau.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schichtenInGefahr, risikoFenster, tagKurz } from "../../zwillingRegler/q2/aushangRisiko.js";

const stand = { liste: [], offen: [] };
vi.mock("../hooks.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, useAnschlaege: () => ({
    laedt: false, liste: stand.liste, lesungen: {}, ungelesen: 0, leserId: "d:buero", hatGelesen: () => false,
    bilanz: () => ({ gelesen: 0, gesamt: 3, dispo: 0, alle: 0, veraltet: 0 }), offeneLeser: () => stand.offen, anschlagVon: () => null,
    erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {}, aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
  }) };
});

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montag = (iso) => { const d = new Date(`${iso}T12:00:00Z`); return plus(iso, -((d.getUTCDay() + 6) % 7)); };
const leer = (uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
/** Une semaine : Nord lu–me, deux personnes ; Süd je–ve, une personne. */
const woche = (mo, i) => ({ tag: `KW-q2-${i}`, monday: mo, blocks: [
  { titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (d <= 2 ? "Baustelle Nord" : "")), days: [0, 1, 2, 3, 4, 5, 6].map((d) => leer(d <= 2 ? "06:00-14:30 P30" : "")),
    pers: [{ perDay: { 0: { gemeldet: "Person A (erfunden)", funktion: "100" }, 1: { gemeldet: "Person A (erfunden)", funktion: "100" }, 2: { gemeldet: "Person A (erfunden)", funktion: "100" } } },
      { perDay: { 0: { gemeldet: "Person B (erfunden)", funktion: "100" } } }] },
  { titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (d >= 3 && d <= 4 ? "Baustelle Süd" : "")), days: [0, 1, 2, 3, 4, 5, 6].map((d) => leer(d >= 3 && d <= 4 ? "06:00-14:30 P30" : "")),
    pers: [{ perDay: { 3: { gemeldet: "Person C (erfunden)", funktion: "100" }, 4: { gemeldet: "Person C (erfunden)", funktion: "100" } } }] },
] });
const OFFEN = [{ art: "ma", id: "ma-a", name: "Person A (erfunden)" }, { art: "ma", id: "ma-c", name: "Person C (erfunden)" }, { art: "dispo", id: "dispo:lohn", name: "Lohnbuchhaltung" }];

describe("① le calcul", () => {
  const MO = "2026-12-14";
  const W = [woche(MO, 0), woche(plus(MO, 7), 1)];
  it("fenêtre : jusqu'à la fin de validité, jamais au-delà de 14 jours", () => {
    expect(risikoFenster("2026-12-14", "")).toEqual({ von: "2026-12-14", bis: "2026-12-27" });
    expect(risikoFenster("2026-12-14", "2026-12-16")).toEqual({ von: "2026-12-14", bis: "2026-12-16" });
    expect(risikoFenster("2026-12-14", "2027-03-01")).toEqual({ von: "2026-12-14", bis: "2026-12-27" });
  });
  it("seuls les Mitarbeiter non signés comptent, avec leurs Schichten à venir, la plus proche d'abord", () => {
    const r = schichtenInGefahr(OFFEN, W, risikoFenster("2026-12-15", ""));
    // A : 15.12, 16.12 (le lundi 14 est passé), puis 21-23.12 ; C : 17-18.12 et 24-25.12 ; B a signé (absent d'OFFEN)
    expect(r.personen.map((p) => p.name)).toEqual(["Person A (erfunden)", "Person C (erfunden)"]);
    expect(r.personen[0].schichten.map((s) => s.iso)).toEqual(["2026-12-15", "2026-12-16", "2026-12-21", "2026-12-22", "2026-12-23"]);
    expect(r.personen[1].schichten).toEqual([{ iso: "2026-12-17", baustelle: "Baustelle Süd" }, { iso: "2026-12-18", baustelle: "Baustelle Süd" },
      { iso: "2026-12-24", baustelle: "Baustelle Süd" }, { iso: "2026-12-25", baustelle: "Baustelle Süd" }]);
    expect(r.schichten).toBe(9);
    expect(r.erste).toBe("2026-12-15");
  });
  it("la validité coupe : un Aushang valable jusqu'au 16.12 ne met en risque que deux Schichten", () => {
    const r = schichtenInGefahr(OFFEN, W, risikoFenster("2026-12-15", "2026-12-16"));
    expect(r.schichten).toBe(2);
    expect(r.personen.map((p) => p.name)).toEqual(["Person A (erfunden)"]);
  });
  it("rien à signer, aucun plan, ou seulement le bureau : rien en risque", () => {
    expect(schichtenInGefahr([], W, risikoFenster("2026-12-15"))).toEqual({ personen: [], schichten: 0, erste: null });
    expect(schichtenInGefahr(OFFEN, [], risikoFenster("2026-12-15")).schichten).toBe(0);
    expect(schichtenInGefahr([OFFEN[2]], W, risikoFenster("2026-12-15")).schichten).toBe(0);
  });
  it("une Schicht annulée ne compte pas ; l'identifiant prime sur le nom", () => {
    const w = woche(MO, 0);
    w.blocks[0].days[1].status = "Storniert";
    const r = schichtenInGefahr([{ art: "ma", id: "ma-a", name: "Autre nom" }], [w], risikoFenster("2026-12-14"));
    expect(r.schichten).toBe(0);   // sans maId au plan, le nom doit correspondre
    expect(tagKurz("2026-12-15")).toBe("15.12.");
  });
});

describe("② l'écran du Brett", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  const heute = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
  async function rendern(q2) {
    vi.resetModules();
    const karte = q2 ? { "zwilling:q2_konzept_1213": "an" } : {};
    const F = await import("../../../data/backendFlag.js"); F._readFromFuerBank(karte);
    const S = await import("../../../lib/schalterKarte.js"); S.schalterLeserSetzen(() => karte);
    const { default: SchwarzesBrett } = await import("../components/SchwarzesBrett.jsx");
    stand.liste = [{ id: "an-q2", titel: "Neue Sicherheitsregel", text: "Bitte lesen.", zielgruppe: "alle", von: "Büro", vonRolle: "einsatzleiter", ts: Date.now() }];
    stand.offen = OFFEN;
    const plan = [woche(montag(heute), 0), woche(plus(montag(heute), 7), 1), woche(plus(montag(heute), 14), 2)];
    const props = { leser: { istDispo: true, drole: "einsatzleiter", id: "d:buero", name: "Büro" }, darfVerwalten: true, gesamtMitarbeiter: 3 };
    return { mit: renderToStaticMarkup(<SchwarzesBrett {...props} risikoPlanStart={plan} />), ohne: renderToStaticMarkup(<SchwarzesBrett {...props} />) };
  }
  it("AUS : le Brett d'hier, même avec un plan donné — aucune pastille", async () => {
    const { mit, ohne } = await rendern(false);
    expect(mit).toBe(ohne);
    expect(mit).not.toContain("in Gefahr");
    expect(mit).toContain("ohne Lesebestätigung");
  });
  it("AN : « ⚠ n Schichten in Gefahr · ab TT.MM. » à côté de « Erinnern », sans <select> ni date native", async () => {
    const { mit, ohne } = await rendern(true);
    expect(mit).toMatch(/data-anker="aushang\.schichten\.gefahr"[^>]*>⚠ \d+ Schicht(en)? in Gefahr · ab \d\d\.\d\d\.</);
    expect(ohne).not.toContain("in Gefahr");   // plan pas encore lu (rendu serveur) : rien n'est inventé
    expect(mit).not.toMatch(/undefined|NaN|\[object/);
    expect(mit.indexOf("Erinnern")).toBeLessThan(mit.indexOf("in Gefahr"));
  });
});
