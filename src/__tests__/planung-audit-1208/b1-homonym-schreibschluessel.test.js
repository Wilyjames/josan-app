// AUDIT PLANUNG 08.12 · B1 — deux homonymes (même nom, deux maId), interrupteur A22
// (ma:homonym_kein_namensrueckfall, AN en prod). A a déjà son entrée « <tag>_<maIdA> » (avec son nom dedans).
// B répond pour la première fois : la clé d'ÉCRITURE (`wKeyFuerEintrag`, kv.antwort / kv.wocheBestaetigen)
// doit être « <tag>_<maIdB> ». Rouge sur de68a37eea : le balayage par le nom rendait la clé de A — la
// réponse de B s'écrivait chez A (le serveur la refuse au compte Mitarbeiter : « fremder Eintrag »),
// alors que le lecteur pur (lib/wochenEintrag.js) et la réponse optimiste lisent « <tag>_<maIdB> ».
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => k === "ma:homonym_kein_namensrueckfall" };
});
const { wKeySuchen, wKeyFuerEintrag, nameFuerEintrag } = await import("../../modules/bestaetigung/homonymSchluessel.js");
const { wochenEintragSchluessel } = await import("../../lib/wochenEintrag.js");

const TAG = "07.12-13.12.26", NOM = "Jan Muster", A = "ma-a1", B = "ma-b2";
let karte;
beforeEach(() => { const kA = `${TAG}_${A}`; karte = { [kA]: { ...nameFuerEintrag(kA, TAG, NOM), schichten: { "b0:t1:p0": { st: "bestaetigt" } } } }; });
afterEach(() => { karte = null; });

describe("B1 · la clé d'écriture d'une homonyme n'est jamais celle de l'autre", () => {
  it("B (maId connue, aucune entrée) écrit sous « <tag>_<maIdB> »", () => {
    expect(karte[`${TAG}_${A}`].name).toBe(NOM);
    expect(wKeyFuerEintrag(karte, TAG, NOM, B)).toBe(`${TAG}_${B}`);
    expect(wKeySuchen(karte, TAG, NOM, B)).toBeNull();
  });
  it("le scripteur et le lecteur pur désignent la même entrée", () => {
    expect(wKeySuchen(karte, TAG, NOM, B)).toBe(wochenEintragSchluessel(karte, TAG, NOM, B, true));
    expect(wKeySuchen(karte, TAG, NOM, A)).toBe(wochenEintragSchluessel(karte, TAG, NOM, A, true));
  });
  it("A retrouve toujours la sienne ; une porte SANS maId balaie encore par le nom", () => {
    expect(wKeySuchen(karte, TAG, NOM, A)).toBe(`${TAG}_${A}`);
    expect(wKeySuchen(karte, TAG, NOM, null)).toBe(`${TAG}_${A}`);
  });
});
