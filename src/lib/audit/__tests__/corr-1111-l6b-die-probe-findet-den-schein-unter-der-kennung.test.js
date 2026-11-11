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
import { qualifikationenFuerProbe, nachweiseAusQualis } from "../quellen.js";
import { scheineFuer } from "../../planungsAssistent.js";
import { DECKUNG } from "../../pflichten/index.js";

const JETZT = new Date("2026-10-01T06:00:00.000Z");
const ZEITRAUM = { von: "2026-09-21", bis: "2026-09-25" };

describe("L6b · un titre rangé sous l'IDENTIFIANT de la personne est vu", () => {
  const qualis = [
    { maId: "ma-7", name: "SAKRA", ablauf: "2026-12-31" },          // rangé sous l'id de Theo
    { maId: "ma-8", name: "SAKRA", ablauf: "2026-12-31" },          // celui de Gerda
    { maId: "theo-muster", name: "SIPO", ablauf: "2027-01-31" },    // rangé sous le slug du nom
    { maId: "", name: "SAS", ablauf: "" },                          // sans personne
  ];

  it("par l'identifiant ET par le nom : les deux rangements de la maison", () => {
    expect(nachweiseAusQualis(qualis, "Theo Muster", "ma-7")).toEqual([
      { titel: "SAKRA", gueltigVon: null, gueltigBis: "2026-12-31" },
      { titel: "SIPO", gueltigVon: null, gueltigBis: "2027-01-31" },
    ]);
  });

  it("la probe voit les mêmes titres que la porte du planning", () => {
    const tor = scheineFuer(qualis, "Theo Muster", "150 SA", "ma-7");
    const probe = nachweiseAusQualis(qualis, "Theo Muster", "ma-7");
    expect(probe.map((n) => n.titel).sort()).toEqual(tor.meine.map((q) => q.name).sort());
  });

  it("sans identifiant, rien ne change ; un identifiant VIDE n'attribue pas les titres sans personne", () => {
    expect(nachweiseAusQualis(qualis, "Theo Muster")).toEqual([
      { titel: "SIPO", gueltigVon: null, gueltigBis: "2027-01-31" },
    ]);
    expect(nachweiseAusQualis(qualis, "Theo Muster", "")).toHaveLength(1);
    expect(nachweiseAusQualis(qualis, "", ""), "ni nom ni identifiant : personne").toEqual([]);
    // L'identifiant d'un AUTRE ne prête pas ses titres.
    expect(nachweiseAusQualis(qualis, "Theo Muster", "ma-8").map((n) => n.titel).sort()).toEqual(["SAKRA", "SIPO"]);
    expect(nachweiseAusQualis(qualis, "Gerda Muster", "ma-8")).toHaveLength(1);
  });

  it("CHAÎNE : l'équipe qui porte `maId` sort « couvert » pour un titre rangé sous l'id", () => {
    const nurId = [{ maId: "ma-7", name: "SAKRA", ablauf: "2026-12-31" }];
    const mit = qualifikationenFuerProbe({
      team: [{ name: "Theo Muster", funktion: "150 SA", maId: "ma-7" }], qualis: nurId, zeitraum: ZEITRAUM, jetzt: JETZT,
    });
    expect(mit).toHaveLength(1);
    expect(mit[0], "avant : Manquant").toMatchObject({ personId: "Theo Muster", gueltigAmTag: true, deckung: DECKUNG.GEDECKT });
    // Sans identifiant dans l'équipe : comme avant, le titre n'est pas rattachable.
    const ohne = qualifikationenFuerProbe({
      team: [{ name: "Theo Muster", funktion: "150 SA" }], qualis: nurId, zeitraum: ZEITRAUM, jetzt: JETZT,
    });
    expect(ohne[0].deckung).toBe(DECKUNG.FEHLT);
    // L'identifiant ne change ni la personne nommée ni l'obligation.
    expect(mit[0].dokumentId).toBe(ohne[0].dokumentId);
  });
});
