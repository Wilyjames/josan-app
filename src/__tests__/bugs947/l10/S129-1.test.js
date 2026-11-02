// ============================================================
//  BUGS-947 / L10 · S129-1 — L'AVERTISSEMENT « SCHEIN PERIME » DISPARAISSAIT
//  PRECISEMENT POUR LES HOMONYMES.
//
//  Le fait : le garde-fou `namensDoppel` du Befund existe pour les magasins
//  cles par NOM (`arbzg`, et le second chemin d'`expiredCerts`) — « on ne
//  prete a personne ce qu'on ne sait pas lui attribuer ». Mais il coupait
//  AUSSI la lecture des Scheine quand la cellule portait un IDENTIFIANT,
//  c'est-a-dire quand on sait exactement de qui il s'agit. Depuis n155 les
//  Scheine s'ecrivent avec l'identifiant : la couche A bloquait l'homme, et
//  la couche B se taisait sur le pourquoi.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { befund, expiredCerts } from "../../../modules/einsatzsteuerung/logic.js";

const SD = {
  mitarbeiter: [
    { id: "MA-1", name: "Thomas Muster", start: "Musterweg 1, Hansestadt" },
    { id: "MA-2", name: "Thomas Muster", start: "Beispielallee 2, Seestadt" },
    { id: "MA-9", name: "Anna Beispiel", start: "Probeweg 3, Hansestadt" },
  ],
};
const QUALIS = [
  { maId: "MA-1", name: "SKT-Schein", ablauf: "2026-01-01" },
  { maId: "MA-9", name: "HIB-Schein", ablauf: "2026-01-01" },
];
const KTX = { stammdaten: SD, qualis: QUALIS, antraege: [], unterkuenfte: [] };
const ENTWURF = (ma) => ({ datum: "2026-06-02", tag: 1, baustelle: "Baustelle Beispiel",
  posten: [{ ma, funktion: "SAS" }] });

const zertifikate = (r) => r.b.filter((x) => x.code === "zertifikat").map((x) => x.text);

describe("S129-1 · un nom partage n'efface pas un identifiant", () => {
  it("l'homonyme resolu PAR IDENTIFIANT voit son Schein perime", () => {
    const r = befund(KTX, ENTWURF(SD.mitarbeiter[0]));
    expect(zertifikate(r)).toEqual(["SKT-Schein"]);
    // Et la Datenlage continue de dire que le nom est partage.
    expect(r.d.some((x) => x.code === "person_unklar")).toBe(true);
  });

  it("l'AUTRE homonyme, lui, ne recoit rien — rien n'est devine", () => {
    const r = befund(KTX, ENTWURF(SD.mitarbeiter[1]));
    expect(zertifikate(r)).toEqual([]);
  });

  it("un nom unique garde les deux chemins de lecture", () => {
    const r = befund(KTX, ENTWURF(SD.mitarbeiter[2]));
    expect(zertifikate(r)).toEqual(["HIB-Schein"]);
  });

  it("`nurId` coupe le chemin du slug, et ne devine donc rien", () => {
    const parSlug = [{ maId: "thomas-muster", name: "Slug-Schein", ablauf: "2026-01-01" }];
    expect(expiredCerts(parSlug, "Thomas Muster", "2026-06-02", "MA-1")).toEqual(["Slug-Schein"]);
    expect(expiredCerts(parSlug, "Thomas Muster", "2026-06-02", "MA-1", { nurId: true })).toEqual([]);
  });

  it("`nurId` sans identifiant ne matche rien — la porte ne devient pas une passoire", () => {
    expect(expiredCerts(QUALIS, "Thomas Muster", "2026-06-02", "", { nurId: true })).toEqual([]);
    expect(expiredCerts(QUALIS, "", "2026-06-02", "MA-1", { nurId: true })).toEqual(["SKT-Schein"]);
  });

  it("sans l'option, la fonction est mot pour mot celle d'hier", () => {
    expect(expiredCerts(QUALIS, "Thomas Muster", "2026-06-02", "MA-1")).toEqual(["SKT-Schein"]);
    expect(expiredCerts(QUALIS, "Thomas Muster", "2026-06-02", "")).toEqual([]);
    expect(expiredCerts(QUALIS, "", "2026-06-02", "")).toEqual([]);
    expect(expiredCerts(null, "x", "2026-06-02")).toEqual([]);
  });
});
