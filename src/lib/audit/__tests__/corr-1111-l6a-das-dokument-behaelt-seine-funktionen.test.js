// ============================================================
//  CORR-LIB 2 et 3 · 11.11.2026 (L6a et L6b, trouvées par l'audit pflichten)
//  — L'AUDIT-PROBE RETROUVE LES TITRES QUE LA PORTE DU PLANNING RETROUVE.
//
//  La porte du planning (`scheineFuer`, lib/planungsAssistent.js) rattache un
//  titre à une personne par le slug de son nom OU par son identifiant, et
//  reconnaît un document de « Dokumente & Scheine » par les fonctions qu'il
//  nomme lui-même (`fuerFunktionen`, règle du 27.10.2026). Ces documents sont
//  rangés sous `mitarbeiterId` — un identifiant, jamais un nom.
//
//  `nachweiseAusQualis` ne faisait ni l'un ni l'autre : rattachement par le
//  nom seul (L6b), et `fuerFunktionen` perdu en route (L6a). La même personne
//  sortait « ja » au planning et « Manquant » à l'Audit-Probe.
//
//  L6a n'est ici que la MOITIÉ de la maison : la pièce porte ses fonctions
//  jusqu'à `deckungVon`. Que `passt` (lib/pflichten/deckung.js) les lise est
//  l'autre moitié, tenue par la revue pflichten et son banc.
//
//  DONNÉES INVENTÉES : « Theo Muster », « Gerda Muster », ma-7, ma-8.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachweiseAusQualis } from "../quellen.js";
import { scheineFuer } from "../../planungsAssistent.js";

describe("L6a · un document qui nomme ses fonctions les garde jusqu'à la couverture", () => {
  const fuer = ["150", "175"];
  const dok = { id: "dok:d-1", maId: "ma-7", name: "Befähigungsnachweis", ablauf: "2026-12-31", fuerFunktionen: fuer, quelle: "dokument" };

  it("`fuerFunktionen` voyage avec la pièce (une copie : la source n'est pas prêtée)", () => {
    const n = nachweiseAusQualis([dok], "Theo Muster", "ma-7");
    expect(n).toHaveLength(1);
    expect(n[0], "avant : le champ était perdu").toMatchObject({ titel: "Befähigungsnachweis", gueltigBis: "2026-12-31", fuerFunktionen: ["150", "175"] });
    expect(n[0].fuerFunktionen).not.toBe(fuer);
  });

  it("la porte du planning dit « passt » pour ce document : la probe lui remet de quoi dire la même chose", () => {
    const tor = scheineFuer([dok], "Theo Muster", "150 SA", "ma-7");
    expect(tor.passt, "le libellé ne porte aucun mot-clé : seule la fonction nommée le reconnaît").toHaveLength(1);
    const n = nachweiseAusQualis([dok], "Theo Muster", "ma-7")[0];
    expect(n.fuerFunktionen).toEqual(tor.passt[0].fuerFunktionen);
  });

  it("un titre ordinaire garde EXACTEMENT sa forme : pas de clé neuve, pas de liste vide inventée", () => {
    const n = nachweiseAusQualis([{ maId: "theo-muster", name: "SAKRA", ablauf: "" }, { maId: "theo-muster", name: "SIPO", ablauf: "", fuerFunktionen: "150" }], "Theo Muster");
    expect(n).toStrictEqual([
      { titel: "SAKRA", gueltigVon: null, gueltigBis: null },
      { titel: "SIPO", gueltigVon: null, gueltigBis: null },
    ]);
  });
});
