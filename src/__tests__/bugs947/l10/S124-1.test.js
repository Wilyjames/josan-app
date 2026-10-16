// ============================================================
//  BUGS-947 / L10 · S124-1 et S124-2 — DEUX PROMESSES DU KASTEN-AUFTRAG.
//
//  S124-1 · OUVRIR UN CHAMP N'EST PAS DIRE QUELQUE CHOSE. Le bouton
//  « Sonstiges » appelait `kundeSetzen("")` sur-le-champ quand le nom
//  enregistre correspondait a un type connu : le nom du client etait efface
//  AVANT qu'on ait tape quoi que ce soit — et avec lui partait la Vorlage
//  deduite du nom (`vorlageDesKastens`, Wortlaut 257 : Infrago → Infrago
//  Leistungsnachweis). Un clic par erreur suffisait. Le champ s'ouvre, vide ;
//  l'ecriture reste au `onCommit`, le seul geste ou quelqu'un a parle.
//
//  S124-2 · « NUR LESEN » NE DIT PAS POURQUOI. Les bulles de tous les
//  boutons bloques disaient « Nur lesen » quelle que soit la cause, alors que
//  l'ecran SAIT quand c'est un mois clos (`nurLesen === true`). Le motif se
//  nomme quand on le connait, et il n'invente aucun texte neuf : « Dieser
//  Monat ist abgeschlossen » et « Nur lesen » existent deja dans les cinq
//  langues de la maison.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import AUTO from "../../../i18n.auto.js";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/KastenAuftrag.jsx", import.meta.url), "utf8");
// Le CODE seul : les commentaires racontent le defaut, et ils ont le droit de
// le citer.
const CODE = SRC.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

describe("S124-1 · ouvrir le champ n'efface pas le client", () => {
  it("le bouton « Sonstiges » n'ecrit plus rien", () => {
    expect(SRC).toMatch(/onClick=\{\(\) => setSonstOffen\(true\)\}>\{tt\("Sonstiges"\)\}/);
    expect(CODE).not.toMatch(/kundeSetzen\(""\)/);
  });

  it("l'ecriture reste au geste ou quelqu'un a parle", () => {
    expect(SRC).toMatch(/onCommit=\{\(wert\) => kundeSetzen\(wert\)\}/);
  });

  it("les boutons des types connus ecrivent toujours, eux", () => {
    expect(SRC).toMatch(/onClick=\{\(\) => \{ setSonstOffen\(false\); kundeSetzen\(nameFuer\(k\)\); \}\}/);
  });
});

describe("S124-2 · un blocage nomme sa cause quand il la connait", () => {
  it("le mois clos se dit, et seulement quand c'est lui", () => {
    expect(SRC).toMatch(/const lesenGrund = nurLesen === true \? "Dieser Monat ist abgeschlossen" : "Nur lesen";/);
    expect(SRC).toMatch(/tt\(lesenGrund\)/);
  });

  it("aucun texte neuf : les deux libelles sont deja traduits", () => {
    for (const s of ["Dieser Monat ist abgeschlossen", "Nur lesen"]) {
      expect(AUTO.fr[s], s).toBeTruthy();
      expect(AUTO.fr[s]).not.toBe(s);
    }
  });

  it("plus aucune bulle ne dit « Nur lesen » en dur a la place du motif", () => {
    expect(SRC).not.toMatch(/title=\{lesen \? tt\("Nur lesen"\)/);
  });
});
