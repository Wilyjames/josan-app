// ============================================================
//  l-revue-d (relève) — CANDIDATE 3 : umzug/d6Anmelden.js `neueEintraege`
//  (state:warueck, interrupteur schreib_zeile.warueck AUS par défaut).
//  Une NAISSANCE doit prendre le chemin d'aujourd'hui (CAS de la clé) : sinon
//  deux appareils qui saisissent le même retour (même clientRequestId, deux
//  ids) passent chacun par sa ligne → doublon. Avec une base `null` (clé jamais
//  écrite : zeileSchreiben la lit comme vide), la fonction rendait `false`.
// ============================================================
import { describe, it, expect } from "vitest";
import { neueEintraege } from "../../lib/umzug/d6Anmelden.js";

describe("candidate 3 · une naissance sur une clé jamais écrite prend le CAS de la clé", () => {
  it("base null, une entrée neuve → chemin d'aujourd'hui", () => {
    expect(neueEintraege(null, [{ id: "r1", clientRequestId: "c1" }])).toBe(true);
  });
  it("base undefined, une entrée neuve → chemin d'aujourd'hui", () => {
    expect(neueEintraege(undefined, [{ id: "r1" }])).toBe(true);
  });
  it("TÉMOIN : base null, liste vide → rien ne naît", () => {
    expect(neueEintraege(null, [])).toBe(false);
  });
  it("TÉMOIN : changement de statut d'une entrée existante → la ligne", () => {
    expect(neueEintraege([{ id: "r1", status: "neu" }], [{ id: "r1", status: "ok" }])).toBe(false);
  });
  it("TÉMOIN : une entrée neuve à côté d'une ancienne → chemin d'aujourd'hui", () => {
    expect(neueEintraege([{ id: "r1" }], [{ id: "r1" }, { id: "r2" }])).toBe(true);
  });
  it("TÉMOIN : valeur non liste → pas une naissance", () => {
    expect(neueEintraege([{ id: "r1" }], null)).toBe(false);
  });
});
