// ============================================================
//  BUGS-947 / L10 · S128-6 — UNE PANNE DE RESEAU PASSAGERE GELAIT UNE
//  DISTANCE POUR TOUJOURS.
//
//  Le fait : `geoTakt` ecrit `endgueltig: true` quand le service a TRANCHE
//  (« adresse inconnue ») — c'est juste, et c'est le n°174. Mais deux
//  chemins y menaient a faux :
//   ① `antwort || {}` : un `holen` qui ne rend RIEN (reseau tombe, promesse
//      resolue a `undefined`) devenait un objet vide, donc `km == null`,
//      donc NICHT_GEFUNDEN definitif ;
//   ② `holenMitQuelle` ne distinguait pas « pas trouve » de « pas
//      joignable », parce que `geocode` (lib/geo.js) avale tout.
//
//  CE QUI RESTE A ROUTER, hors perimetre L10 : `src/lib/geo.js` doit nommer
//  ses propres echecs (un 429 n'est pas une adresse inconnue). Tant qu'il
//  rend `null` pour les deux, seul le cas CONSTATABLE est repare ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { geoTakt, GEO_ERGEBNIS, LAGE } from "../../../modules/einsatzsteuerung/logic.js";

const HOLEN_SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/strecke-holen.js", import.meta.url), "utf8");

const STRECKE = { art: "ma_bau", von: "Musterweg 1, Hansestadt",
  nach: "Probestrasse 9, Beispielstadt",
  schluessel: "dist:ma_bau:musterweg 1, hansestadt:probestrasse 9, beispielstadt" };

const takt = (holen) => geoTakt({ matrix: {}, strecken: [STRECKE], versuche: {},
  holen, weiter: () => true, letzterAufruf: 0, jetzt: Date.now(), pauseMs: 0 });

describe("S128-6 · pas de reponse n'est pas une reponse", () => {
  it("un `holen` qui ne rend rien se retente, et n'ecrit RIEN", async () => {
    for (const leer of [undefined, null, ""]) {
      const t = await takt(async () => leer);
      expect(t.ergebnis, String(leer)).toBe(GEO_ERGEBNIS.NETZ);
      expect(t.matrix[STRECKE.schluessel], String(leer)).toBeUndefined();
      expect(t.versuche[STRECKE.schluessel], String(leer)).toBe(1);
    }
  });

  it("un `{fehler:\"netz\"}` nomme se comporte pareil", async () => {
    const t = await takt(async () => ({ fehler: "netz" }));
    expect(t.ergebnis).toBe(GEO_ERGEBNIS.NETZ);
    expect(t.matrix[STRECKE.schluessel]).toBeUndefined();
  });

  it("un `holen` qui leve se retente aussi", async () => {
    const t = await takt(async () => { throw new Error("fetch failed"); });
    expect(t.ergebnis).toBe(GEO_ERGEBNIS.NETZ);
    expect(t.matrix[STRECKE.schluessel]).toBeUndefined();
  });

  it("une VRAIE reponse « pas trouve » reste definitive — le n°174 ne bouge pas", async () => {
    const t = await takt(async () => ({ km: null, grund: "Startadresse nicht gefunden" }));
    expect(t.ergebnis).toBe(GEO_ERGEBNIS.NICHT_GEFUNDEN);
    const e = t.matrix[STRECKE.schluessel];
    expect(e).toMatchObject({ km: null, lage: LAGE.UNBEKANNT, endgueltig: true });
    expect(e.grund).toBe("Startadresse nicht gefunden");
  });

  it("une distance s'ecrit comme avant", async () => {
    const t = await takt(async () => ({ km: 42.5, lage: LAGE.GEMESSEN, quelle: "route" }));
    expect(t.ergebnis).toBe(GEO_ERGEBNIS.GESCHRIEBEN);
    expect(t.matrix[STRECKE.schluessel]).toMatchObject({ km: 42.5, quelle: "route" });
  });

  it("`holenMitQuelle` nomme le reseau quand l'appareil se sait hors ligne", () => {
    expect(HOLEN_SRC).toContain(
      'const ohneNetz = () => typeof navigator !== "undefined" && navigator.onLine === false;');
    expect(HOLEN_SRC).toContain('if (ohneNetz()) return { fehler: "netz" };');
    expect(HOLEN_SRC).toContain(
      'if (!A) return ohneNetz() ? { fehler: "netz" } : { km: null, grund: "Startadresse nicht gefunden" };');
    expect(HOLEN_SRC).toContain(
      'if (!B) return ohneNetz() ? { fehler: "netz" } : { km: null, grund: "Zieladresse nicht gefunden" };');
  });
});
