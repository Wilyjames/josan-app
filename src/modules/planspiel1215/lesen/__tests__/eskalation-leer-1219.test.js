// ============================================================
//  HOTFIX PLANSPIEL 19.12.2026 (COORD 08:50Z, trouvé par QUELLEN) — « Eskalation · geschützte Schritte : 0 von 0 Schritten »
//  et « eigene Ketten : 0 Schritte » (lesen/regelkreis.js, eskalationTeil) sous la clé du hotfix fix:planspiel_keine_fakezahlen_1219 :
//   · AN, lecture faite mais aucun Schritt : « keine geschützten Schritte gelesen » / « keine eigenen Ketten gelesen », jamais « 0 » ;
//   · non lu (RPC absent, refusé, réponse sans schutz/ketten) : comme avant, aucune ligne « geschützte Schritte », « nicht gemessen »
//     dans nichtGemessen — les deux restent distincts ;
//   · une lecture avec des Schritte : inchangée, clé AN ou AUS ;
//   · AUS (absente, "aus", "AUS", "", false) : la sortie entière à l'octet de 21309d3a82 sans le lot.
//  Contre-épreuve : sur 21309d3a82 sans le lot, AUS vert, AN rouge. Données inventées ; aucune paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { lesenRegelkreis } from "../regelkreis.js";

const K = "fix:planspiel_keine_fakezahlen_1219";
const HEUTE = "2026-12-15";
const sha = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);
const STD = { erinnerung: 1, vertretung: 2, leitung: 3, gf: 5 };
const LEER = { standard: STD, paliers: ["erinnerung", "vertretung", "leitung", "gf"], max_werktage: 60, schutz: {}, ketten: [] };
const VOLL = { ...LEER, schutz: { "tankbeleg#1": null, "tankbeleg#2": "geld", "fahrzeug#1": null }, ketten: [{ ablauf_id: "fahrzeug", nr: 1, kette: [{ palier: "leitung", nach_werktagen: 1 }], version: 1 }] };
const lies = (eskalation, karte) => lesenRegelkreis({ eskalation, schalter: { "zwilling:eskalation_1204": "an", ...karte } }, { profil: "chefin", heute: HEUTE });
const schutz = (o) => o.eintraege.find((e) => e.id === "esk.schutz");
// sha de la sortie entière sur 21309d3a82 SANS le lot (UTC et Europe/Berlin), mesuré avant le changement
const VORHER = { leer: "ef6ee078129a4859", voll: "abd75f1ee7e13f4f" };
const AUS = [["absente", {}], ["aus", { [K]: "aus" }], ["AUS", { [K]: "AUS" }], ["vide", { [K]: "" }], ["false", { [K]: false }]];

describe("AUS : à l'octet", () => {
  for (const [n, k] of AUS) it(`${n} : lu vide et lu plein = la sortie d'avant`, () => {
    expect(sha(lies(LEER, k))).toBe(VORHER.leer);
    expect(sha(lies(VOLL, k))).toBe(VORHER.voll);
  });
});

describe("AN : lu mais vide ≠ « 0 von 0 » ≠ non lu", () => {
  it("lu, aucun Schritt : « keine geschützten Schritte gelesen », mesuré, jamais « 0 von 0 »", () => {
    const e = schutz(lies(LEER, { [K]: "an" }));
    expect(e.wert).toBe("keine geschützten Schritte gelesen");
    expect(e.text).toBe("Keine geschützten Schritte gelesen: die Antwort nennt keinen Schritt.");
    expect(e.gemessen).toBe(true);
    expect(JSON.stringify(e)).not.toMatch(/0 von 0/);
    const g = lies(LEER, { [K]: "an" }).eintraege.find((x) => x.id === "esk.eigen");
    expect(g.wert).toBe("keine eigenen Ketten gelesen");
    expect(g.text).toBe("Keine eigenen Ketten gelesen: die Antwort nennt keinen Schritt.");
    expect(JSON.stringify(g)).not.toMatch(/\b0 Schritte/);
    const m = lesenRegelkreis({ eskalation: LEER, schalter: { "zwilling:eskalation_1204": "an", [K]: "an" } }, { profil: "master", heute: HEUTE }).eintraege.find((x) => x.id === "esk.eigen");
    expect(m.text).toBe("Keine eigenen Ketten gelesen: die Antwort nennt keinen Schritt. Nur die Geschäftsführung ändert Eskalationsketten.");
  });
  it("non lu (absent, refusé, sans schutz) : aucune ligne « geschützte Schritte », « nicht gemessen » dans nichtGemessen", () => {
    for (const roh of [null, { fehler: true }, { standard: STD }]) {
      const o = lies(roh, { [K]: "an" });
      expect(schutz(o)).toBeUndefined();
      expect(o.nichtGemessen.some((x) => x.id === "esk.schritte")).toBe(true);
    }
  });
  it("lu avec des Schritte : identique clé AN et AUS (« 1 von 3 Schritten »)", () => {
    expect(sha(lies(VOLL, { [K]: "an" }))).toBe(sha(lies(VOLL, {})));
    expect(schutz(lies(VOLL, { [K]: "an" })).wert).toBe("1 von 3 Schritten");
  });
});
