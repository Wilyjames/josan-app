// ============================================================
//  22.11.2026 · M3.w9, LOT PAIE — lohn:gruppe_maid_1122, LohnBereich (Freigabe, Sperre, exports, clé de ligne).
//  L'écran lisait l'id de Freigabe par NOM (`lohnFreigabeId(sd, A.name)`) : deux homonymes partageaient la
//  Freigabe (et le verrou, et le filtre des exports) du premier ; clé React et dépliage par `A.name`.
//  Sous AN : l'id de la FICHE de la ligne ; la ligne sans fiche n'a pas d'id de Freigabe deviné. AUS : aujourd'hui.
//  DONNÉES INVENTÉES. Aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { lohnFreigabeId } from "../../modules/lohn/logic.js";
import * as G from "../../modules/lohn/lohnGruppeMaId.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168" };
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const sd = () => normSd({ mitarbeiter: [H1, H2, SOLO] });
const zeile = (ma, maId = ma.id) => ({ name: ma.name, maId });

describe("AN — deux homonymes", () => {
  it("chaque ligne a l'id de Freigabe de SA fiche ; la ligne sans fiche n'a pas celui de l'homonyme", () => {
    setze(true);
    expect(G.lohnZeileFreigabeId(sd(), H1.name, zeile(H1))).toBe(H1.id);
    expect(G.lohnZeileFreigabeId(sd(), H2.name, zeile(H2))).toBe(H2.id);
    const ohne = G.lohnZeileFreigabeId(sd(), H1.name, zeile(H1, null));
    expect([H1.id, H2.id]).not.toContain(ohne);
  });
  it("deux clés de ligne distinctes (clé React, dépliage)", () => {
    setze(true);
    expect(G.lohnZeileAnzeigeKey(sd(), zeile(H1))).not.toBe(G.lohnZeileAnzeigeKey(sd(), zeile(H2)));
  });
});

describe("AUS et monde sans homonyme — aujourd'hui", () => {
  it("AUS : l'id d'aujourd'hui (lohnFreigabeId), la clé A.name", () => {
    setze(false);
    for (const A of [zeile(H1), zeile(H2), zeile(H1, null), zeile(SOLO)]) {
      expect(G.lohnZeileFreigabeId(sd(), A.name, A)).toBe(lohnFreigabeId(sd(), A.name));
      expect(G.lohnZeileAnzeigeKey(sd(), A)).toBe(A.name);
    }
  });
  it("AN, nom non partagé : AUS = AN", () => {
    for (const an of [true, false]) { setze(an); expect(G.lohnZeileFreigabeId(sd(), SOLO.name, zeile(SOLO))).toBe(lohnFreigabeId(sd(), SOLO.name)); expect(G.lohnZeileAnzeigeKey(sd(), zeile(SOLO))).toBe(SOLO.name); }
  });
});

describe("LohnBereich lit la ligne, plus le nom seul", () => {
  const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
  it("Freigabe, Sperre, exports par la ligne A ; clé et dépliage par lohnZeileAnzeigeKey", () => {
    expect(src).toContain("const maIdVon = (name, A = null) => lohnZeileFreigabeId(sd, name, A);");
    expect(src).toContain("frei={istFreigegeben(freigaben, mk, maIdVon(A.name, A), A)}");
    expect(src).toContain("dokSperre={sperrGruende(A.name, A)}");
    expect(src).toContain("onFreigeben={() => freigeben(A.name, A.auszahlung, A)}");
    expect(src).toContain("istFreigegeben(freigaben, mk, maIdVon(name, A), A)");
    expect(src).toContain("key={lohnZeileAnzeigeKey(sd, A)}");
    expect(src).not.toContain("key={A.name}");
  });
});
