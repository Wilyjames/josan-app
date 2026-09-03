// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « Le hash EXCLUT le rapprochement
//  économique : la même facture scannée deux fois n'est jamais signalée »
//  (dateien/qualitaet.js `dubletten`, chaîne if / else if).
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09 le cas a été écarté à la LECTURE :
//  « aucun producteur de documents ne porte `lieferant` ni `betragCt` — le
//  niveau ② n'est pas rendu inatteignable, il n'est pas alimenté ». Wilfrid
//  n'accepte plus un verdict rendu à la lecture. On ne relit donc pas les
//  producteurs : on FABRIQUE les documents comme la SEULE porte réelle les
//  fabrique — `DokumentPruefung.jsx` l.38-40, `{ id, name, hash: d.dateiId || "",
//  referenz: d.bezug, datum: d.datum }` — et on demande à `dubletten` ce
//  qu'elle en dit.
//
//  CE QUI EST MESURÉ, jamais supposé : la forme EXACTE que l'écran passe (lue
//  sur la source, pour qu'elle ne puisse pas dériver sans que ce banc le voie),
//  puis les trois cas qui comptent — deux octets identiques, deux scans du même
//  jour, deux scans de jours différents.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dubletten, DUBLETTE_SICHER, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";

const JSX = readFileSync(
  new URL("../../datencenter/components/DokumentPruefung.jsx", import.meta.url), "utf8");

/** La porte réelle, mot pour mot : ce que l'écran passe à `dubletten`. */
const wieDerBildschirm = (dok) => ({
  id: dok.id, name: dok.name, hash: dok.dateiId || "", referenz: dok.bezug, datum: dok.datum,
});

describe("NACHSPIEL dateien — la même facture scannée deux fois, par la vraie porte", () => {
  it("la porte n'a pas changé : ni `lieferant` ni `betragCt` ne la franchissent", () => {
    expect(JSX).toMatch(/hash:\s*d\.dateiId\s*\|\|\s*""/);
    expect(JSX).toMatch(/referenz:\s*d\.bezug/);
    expect(JSX, "aucune identité économique n'entre — le niveau ② n'est pas alimenté")
      .not.toMatch(/lieferant:\s*d\./);
    expect(JSX).not.toMatch(/betragCt:\s*d\./);
  });

  it("DEUX SCANS DU MÊME JOUR sont bien signalés — par le nom, le dossier et le jour", () => {
    const gruppen = dubletten([
      wieDerBildschirm({ id: "d1", name: "Rechnung Speyer", dateiId: "f-aaa",
        bezug: "Speyer Bf", datum: "2026-08-10T09:12:00.000Z" }),
      wieDerBildschirm({ id: "d2", name: "Rechnung Speyer", dateiId: "f-bbb",
        bezug: "Speyer Bf", datum: "2026-08-10T16:40:00.000Z" }),
    ]);
    expect(gruppen.length, "le rapprochement se fait — le hash ne l'empêche pas")
      .toBe(1);
    expect(gruppen[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(gruppen[0].dateien.map((d) => d.id)).toEqual(["d1", "d2"]);
  });

  it("le même octet reste un doublon CERTAIN", () => {
    const gruppen = dubletten([
      wieDerBildschirm({ id: "d1", name: "Rechnung Speyer", dateiId: "f-aaa",
        bezug: "Speyer Bf", datum: "2026-08-10" }),
      wieDerBildschirm({ id: "d2", name: "Rechnung Speyer (Kopie)", dateiId: "f-aaa",
        bezug: "Anderer Bezug", datum: "2026-09-01" }),
    ]);
    expect(gruppen.length).toBe(1);
    expect(gruppen[0].art).toBe(DUBLETTE_SICHER);
  });

  // CE QUE LE REJEU LAISSE OUVERT, et qu'il faut savoir en lisant ce banc :
  // deux scans du même document à des JOURS différents ne sont pas rapprochés.
  // Ce n'est pas la chaîne if/else qui l'empêche — c'est que la porte ne
  // transporte ni fournisseur ni montant : les niveaux ② et ③ n'ont rien à
  // manger. Rendu en `offen` ; le jour où `DokumentPruefung` passera `lieferant`
  // et `betragCt`, ce témoin rougira, et ce sera une bonne nouvelle.
  it("état du jour — deux jours différents ne se rapprochent pas (la porte ne le permet pas)", () => {
    const gruppen = dubletten([
      wieDerBildschirm({ id: "d1", name: "Rechnung Speyer", dateiId: "f-aaa",
        bezug: "Speyer Bf", datum: "2026-08-10" }),
      wieDerBildschirm({ id: "d2", name: "Rechnung Speyer", dateiId: "f-bbb",
        bezug: "Speyer Bf", datum: "2026-08-14" }),
    ]);
    expect(gruppen.length,
      "sans fournisseur ni montant, aucun niveau économique ne peut les joindre")
      .toBe(0);
  });

  it("le niveau ② EXISTE et fonctionne — dès qu'on lui donne à manger", () => {
    // Ce que la porte ne transporte pas ENCORE, la logique sait déjà le faire :
    // c'est la preuve que le manque est d'alimentation, pas de raisonnement.
    const gruppen = dubletten([
      { id: "d1", name: "Rechnung", lieferant: "Aral", referenz: "R-26010",
        betragCt: 6240, datum: "2026-08-10" },
      { id: "d2", name: "Scan Rechnung", lieferant: "aral", referenz: "r-26010",
        betragCt: 6240, datum: "2026-08-14" },
    ]);
    expect(gruppen.length).toBe(1);
    expect(gruppen[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(gruppen[0].grund).toBe("gleicher Lieferant und gleiche Belegnummer");
  });
});
