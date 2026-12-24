// A2 (17.11.2026) · une version LN-ABGLEICH supprimée dans l'éditeur des Zuschläge ne revient plus au chargement suivant :
// la suppression écrit la marque `lnAbgleichRegeln` que lib/lohn.js lit depuis toujours et que personne n'écrivait.
// Clé lohn:ln_versionen_marke_1117 — AUS = les mêmes Stammdaten qu'avant (les versions reviennent). MONDE INVENTÉ.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, zuschlaegeFuer, netMinutes, mitFestenLohnarten, LN_ZUSCHLAG_MARKE } from "../../lib/lohn.js";
import { ohneLohnTeil } from "../../lib/lohnsaetze.js";
import { LN_VERSIONEN_MARKE_SCHALTER, mitLnMarkeNachLoeschen } from "../../modules/lohn/lnVersionenMarke.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const roh = { mitarbeiter: [{ id: "m1", name: "Probe Delta", vertrag: "vollzeit_168" }], loehne: { m1: { std: 20 } } };
// le geste de « Regel löschen » (legacy/App.jsx, ZuschlagConfig#del), tel que l'écran le fait
const loeschen = (sd, id) => { const Z = sd.zuschlaege, i = Z.regeln.findIndex((r) => r.id === id), r = Z.regeln[i] || {};
  return mitLnMarkeNachLoeschen({ ...sd, zuschlaege: { ...Z, regeln: mitFestenLohnarten(Z.regeln).filter((_, x) => x !== i) } }, r); };
const ids = (sd) => sd.zuschlaege.regeln.map((r) => r.id).filter((x) => x.startsWith("ln-"));
const eur = (sd, tag, von, bis, name) => { const net = netMinutes(von, bis, tag);
  return zuschlaegeFuer(sd, { von, bis, net }, tag, 20).list.filter((z) => z.name === name).reduce((s, z) => s + z.eur, 0); };
const alleDrei = () => { let sd = normSd(roh); for (const id of ["ln-z-uez", "ln-z-fei", "ln-z-nacht"]) sd = normSd(loeschen(sd, id)); return sd; };

afterEach(() => lohnEntscheidSetzen(LN_VERSIONEN_MARKE_SCHALTER, null));

describe("A2 · une version supprimée ne revient pas", () => {
  it("témoin : au départ les trois versions sont là", () => {
    expect(ids(normSd(roh))).toEqual(["ln-z-nacht", "ln-z-fei", "ln-z-uez"]);
  });
  it("AUS (défaut) : la dernière version supprimée, tout revient au chargement suivant ; aucun champ n'est ajouté", () => {
    const sd = alleDrei();
    expect(ids(sd)).toEqual(["ln-z-nacht", "ln-z-fei", "ln-z-uez"]);
    expect(sd.lnAbgleichRegeln).toBeUndefined();
  });
  it("AN : les trois versions supprimées restent supprimées, rechargement après rechargement", () => {
    lohnEntscheidSetzen(LN_VERSIONEN_MARKE_SCHALTER, true);
    const sd = alleDrei();
    expect(ids(sd)).toEqual([]);
    expect(sd.lnAbgleichRegeln).toBe(LN_ZUSCHLAG_MARKE);
    expect(ids(normSd(normSd(sd)))).toEqual([]);
  });
  it("AN : en euros — plus d'ÜZ le 25.11.2026 (10 h nettes), et le 03.10.2026 paie de nouveau 125 %", () => {
    lohnEntscheidSetzen(LN_VERSIONEN_MARKE_SCHALTER, true);
    const sd = alleDrei();
    expect([eur(sd, "2026-11-25", "06:00", "17:00", "Überstundenzuschlag"), eur(sd, "2026-10-03", "08:00", "16:00", "Feiertagszuschlag")]).toEqual([0, 187.5]);
  });
  it("AN : supprimer une règle de la maison ne pose aucune marque (même objet) ; « aus » reste « aus »", () => {
    lohnEntscheidSetzen(LN_VERSIONEN_MARKE_SCHALTER, true);
    const sd = normSd(roh), neu = { ...sd };
    expect(mitLnMarkeNachLoeschen(neu, { id: "eigene", name: "Hausregel" })).toBe(neu);
    expect(mitLnMarkeNachLoeschen(neu, null)).toBe(neu);
    const aus = { ...sd, lnAbgleichRegeln: "aus" };
    expect(mitLnMarkeNachLoeschen(aus, { herkunft: "ln-abgleich" })).toBe(aus);
  });
  it("la marque voyage dans la partie générale des Stammdaten (elle n'est pas dans la partie Lohn)", () => {
    lohnEntscheidSetzen(LN_VERSIONEN_MARKE_SCHALTER, true);
    expect(ohneLohnTeil(alleDrei()).lnAbgleichRegeln).toBe(LN_ZUSCHLAG_MARKE);
  });
  it("l'éditeur passe sa suppression par mitLnMarkeNachLoeschen, avec la règle supprimée", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("regelSchutz.schreiben(mitLnMarkeNachLoeschen({...sd,zuschlaege:{...Z,regeln:mitFestenLohnarten(Z.regeln).filter((_,x)=>x!==i)}},r));");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
