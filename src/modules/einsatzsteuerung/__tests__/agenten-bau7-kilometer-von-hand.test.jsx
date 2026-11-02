// ============================================================
//  RONDE 7 · CONSTRUCTION — « LE KILOMÈTRE SE CORRIGE À LA MAIN ».
//
//  SZENARIEN-100-BILDSCHIRME l.64 et l.171 : « `distanzRepository.setzen`
//  (repository.js:175) SANS AUCUN APPELANT : personne ne peut corriger un km
//  à la main, la matrice n'a qu'une source automatique. » La ronde 6 l'a
//  nommée « la commande la plus clairement due d'un bouton dans ce module —
//  elle touche des kilomètres qui deviennent de l'argent ».
//
//  CE QUE COÛTAIT L'ABSENCE : le runner géo a un repli DÉCLARÉ (vol d'oiseau
//  ×1,3 quand OSRM ne répond pas). Le nombre est faux de vingt kilomètres,
//  dans les deux sens, et il entre dans le Kraftstoff. Personne, dans toute
//  la maison, ne pouvait écrire « non, c'est 34 km, je fais ce trajet tous
//  les jours ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { distanzRepository } from "../repository.js";
import { distanzSchluessel, DISTANZ_QUELLE, DISTANZ_LAGE, LAGE, darfRanken,
  zeilenAusMatrix } from "../logic.js";
import DistanzKorrektur from "../components/DistanzKorrektur.jsx";
import GeoLauf from "../components/GeoLauf.jsx";

const STRECKE = { art: "ma_bau", von: "Hauptstr 1, Kehl", nach: "T4 Bau, Straßburg" };
const K = distanzSchluessel(STRECKE);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Einsatzleiter", rolle: "einsatzleiter" });
});

const eintraege = async (aktion) =>
  (await verlaufListe("einsatzsteuerung")).filter((e) => e.aktion === aktion);

describe("EINSATZSTEUERUNG · R7 — la porte de correction du km", () => {
  it("MESURE DU TORT : une case `luftlinie` ne peut pas départager, et rien ne la remplaçait", async () => {
    await distanzRepository.setzen(STRECKE,
      { km: 61.4, quelle: DISTANZ_QUELLE.LUFTLINIE, lage: DISTANZ_LAGE[DISTANZ_QUELLE.LUFTLINIE] },
      "geo");
    const m = await distanzRepository.lesen();
    expect(m[K].km).toBe(61.4);
    expect(darfRanken(m[K].lage), "une estimation s'affiche, elle ne classe pas").toBe(false);
  });

  it("LA CORRECTION écrit `manuell` — ni `gemessen`, ni `geschätzt`", async () => {
    await distanzRepository.setzen(STRECKE,
      { km: 61.4, quelle: DISTANZ_QUELLE.LUFTLINIE, lage: DISTANZ_LAGE[DISTANZ_QUELLE.LUFTLINIE] },
      "geo");
    await distanzRepository.setzen(STRECKE,
      { km: 34, quelle: DISTANZ_QUELLE.MANUELL, lage: DISTANZ_LAGE[DISTANZ_QUELLE.MANUELL] },
      "einsatzleiter", { grund: "Ich fahre die Strecke täglich" });
    const m = await distanzRepository.lesen();
    expect(m[K].km).toBe(34);
    expect(m[K].quelle).toBe("manuell");
    expect(m[K].lage, "saisie par quelqu'un qui connaît le trajet = berechnet")
      .toBe(LAGE.BERECHNET);
    expect(darfRanken(m[K].lage), "et elle a le droit de départager").toBe(true);
  });

  it("LA TRACE dit CE QU'ELLE REMPLACE — l'ancien km, le nouveau, le motif", async () => {
    await distanzRepository.setzen(STRECKE,
      { km: 61.4, quelle: DISTANZ_QUELLE.LUFTLINIE, lage: DISTANZ_LAGE[DISTANZ_QUELLE.LUFTLINIE] },
      "geo");
    await distanzRepository.setzen(STRECKE,
      { km: 34, quelle: DISTANZ_QUELLE.MANUELL, lage: DISTANZ_LAGE[DISTANZ_QUELLE.MANUELL] },
      "einsatzleiter", { grund: "Ich fahre die Strecke täglich" });
    const alle = await eintraege("distanz_gesetzt");
    const e = alle[0]; // plus récent d'abord
    expect(e.ref).toBe(K);
    expect(e.vorher, "sans l'ancien nombre, on ne peut rien relire").toBe("61.4");
    expect(e.nachher).toBe("34");
    expect(e.grund).toBe("Ich fahre die Strecke täglich");
    expect(e.details.quelleVorher).toBe("luftlinie");
    expect(e.details.quelle).toBe("manuell");
  });

  it("LE RUNNER GÉO N'EST PAS ALOURDI : sans motif, la porte écrit toujours", async () => {
    // Il pose des centaines de cases et sa raison est dans sa source : le
    // `grund` est facultatif à la porte, exigé par l'écran de correction.
    await distanzRepository.setzen(STRECKE, { km: 61.4, quelle: DISTANZ_QUELLE.ROUTE }, "geo");
    const [e] = await eintraege("distanz_gesetzt");
    expect(e.grund).toBeUndefined();
    expect(e.vorher, "première écriture : il n'y avait rien avant, et on le dit").toBe(null);
    expect(e.nachher).toBe("61.4");
  });

  it("UNE STRECKE INCOMPLÈTE SE REFUSE (la garde d'origine ne bouge pas)", async () => {
    await expect(distanzRepository.setzen({ art: "ma_bau", von: "", nach: "x" }, { km: 3 }, "x"))
      .rejects.toThrow(/Unvollständige Strecke/);
  });
});

describe("EINSATZSTEUERUNG · R7 — la lecture des cases pour l'écran", () => {
  const matrix = {
    [distanzSchluessel({ art: "ma_bau", von: "Bergstr 2", nach: "T4 Bau" })]:
      { km: 12, quelle: "route", lage: LAGE.GEMESSEN },
    [distanzSchluessel({ art: "ma_bau", von: "Hauptstr 1", nach: "T4 Bau" })]:
      { km: 61.4, quelle: "luftlinie", lage: LAGE.GESCHAETZT },
    "kaputt:schluessel": { km: 9 },
  };

  it("UNE CLÉ QU'ON NE SAIT PAS RELIRE N'EST PAS AFFICHÉE COMME UNE STRECKE", () => {
    const z = zeilenAusMatrix(matrix);
    expect(z.length).toBe(2);
    expect(z.map((x) => x.von)).toEqual(["bergstr 2", "hauptstr 1"]);
  });

  it("LE FILTRE cherche des deux côtés du trajet", () => {
    expect(zeilenAusMatrix(matrix, "hauptstr").length).toBe(1);
    expect(zeilenAusMatrix(matrix, "t4").length).toBe(2);
    expect(zeilenAusMatrix(matrix, "zzz").length).toBe(0);
  });
});

// ------------------------------------------------------------
//  LE RENDU — la garde de la maison depuis le n°302 : sans le droit, pas de
//  bouton. On ne montre pas une porte pour la refuser au clic.
// ------------------------------------------------------------
const matrixVoll = {
  [distanzSchluessel({ art: "ma_bau", von: "Hauptstr 1", nach: "T4 Bau" })]:
    { km: 61.4, quelle: "luftlinie", lage: LAGE.GESCHAETZT },
};

describe("EINSATZSTEUERUNG · R7 — le rendu du bouton de correction", () => {
  it("SANS LE DROIT : rien du tout", () => {
    const html = renderToStaticMarkup(
      <DistanzKorrektur matrix={matrixVoll} darfKorrigieren={false} />);
    expect(html).toBe("");
  });

  it("AVEC LE DROIT : « ✎ Entfernung korrigieren »", () => {
    const html = renderToStaticMarkup(
      <DistanzKorrektur matrix={matrixVoll} darfKorrigieren />);
    expect(html).toContain("dist-korr");
    expect(html).toContain("Entfernung korrigieren");
  });

  it("DANS LE BANDEAU : master oui, mitarbeiter non, personne sans rôle non", () => {
    const props = { matrix: matrixVoll, mitarbeiter: [{ name: "Dorian", start: "Hauptstr 1" }],
      baustellen: ["T4 Bau"], tt: (s) => s, toast: () => {} };
    expect(renderToStaticMarkup(<GeoLauf {...props} drole="einsatzleiter" />))
      .toContain("dist-korr");
    expect(renderToStaticMarkup(<GeoLauf {...props} drole="mitarbeiter" />))
      .not.toContain("dist-korr");
    expect(renderToStaticMarkup(<GeoLauf {...props} />), "aucun rôle = aucune porte")
      .not.toContain("dist-korr");
  });

  it("UNE MATRICE PLEINE GARDE LA PORTE DE CORRECTION", () => {
    // C'est exactement le cas où une case fausse passe inaperçue : plus rien
    // à calculer, donc plus rien à regarder — le bandeau n'offre plus que son
    // compteur « 1 / 1 », et le seul geste qui reste utile est la correction.
    const html = renderToStaticMarkup(
      <GeoLauf matrix={matrixVoll}
        mitarbeiter={[{ name: "Dorian", start: "Hauptstr 1" }]}
        baustellen={["T4 Bau"]} tt={(s) => s} toast={() => {}} drole="master" />);
    expect(html).toContain("dist-korr");
    expect(html, "plus rien à remplir…").not.toContain("Matrix füllen");
    expect(html, "…et pourtant la case fausse est toujours là").toContain("1 / 1");
  });

  it("PENDANT QUE LE BANDEAU TRAVAILLE, la correction reste atteignable", () => {
    const html = renderToStaticMarkup(
      <GeoLauf matrix={{}} mitarbeiter={[{ name: "Dorian", start: "Hauptstr 1" }]}
        baustellen={["T4 Bau"]} tt={(s) => s} toast={() => {}} drole="master" />);
    expect(html).toContain("Matrix füllen");
    expect(html).toContain("dist-korr");
  });
});
