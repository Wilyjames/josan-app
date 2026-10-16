// ============================================================
//  BUGS-947 / L10 · S129-2 — UNE PORTE INSATISFAISABLE EST UN MUR :
//  « KEINE UNTERKUNFT » NE POUVAIT JAMAIS PARAITRE.
//
//  Le fait : la garde du Befund lisait `e.unterkunftNoetig`, et AUCUN
//  appelant ne le posait — ni `wochenBefund` (datum/tag/baustelle/posten),
//  ni le tiroir. L'avertissement KEIN_BETT etait donc du code mort : un
//  homme attendu a trois cents kilometres sans lit ne se signalait nulle
//  part. Le besoin se MESURE, par la meme autorite que l'ecran des
//  Unterkuenfte (`maBedarfStufe`).
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { befund, wochenBefund } from "../../../modules/einsatzsteuerung/logic.js";
import { maBedarfStufe } from "../../../modules/unterkunft/logic.js";

// Deux adresses que `naehe` juge « fern » l'une de l'autre, et deux proches.
const FERN_A = "Musterweg 1, 24103 Hansestadt";
const FERN_B = "Probestrasse 9, 81675 Beispielstadt";
const NAH_A = "Musterweg 1, 24103 Hansestadt";
const NAH_B = "Beispielallee 2, 24103 Hansestadt";

const SD = (start) => ({ mitarbeiter: [{ id: "MA-1", name: "Thomas Muster", start }] });
const bett = (r) => r.b.filter((x) => x.code === "kein_bett");

const lauf = (start, adr, extra = {}) => befund(
  { stammdaten: SD(start), qualis: [], antraege: [], unterkuenfte: [] },
  { datum: "2026-06-02", tag: 1, baustelle: "Baustelle Beispiel", baustellenAdr: adr,
    posten: [{ ma: SD(start).mitarbeiter[0], funktion: "SAS" }], ...extra });

describe("S129-2 · le besoin de lit se mesure", () => {
  it("l'autorite de la maison dit bien « bedarf » pour un chantier lointain", () => {
    expect(maBedarfStufe(FERN_A, FERN_B, null)).toBe("bedarf");
    expect(maBedarfStufe(NAH_A, NAH_B, null)).toBe("kein");
  });

  it("chantier lointain, aucun lit : l'avertissement parait enfin", () => {
    const r = lauf(FERN_A, FERN_B);
    expect(bett(r)).toHaveLength(1);
    expect(bett(r)[0].text).toBe("Keine Unterkunft für diesen Tag");
  });

  it("chantier de proximite : rien — le bruit masque les vrais manques", () => {
    expect(bett(lauf(NAH_A, NAH_B))).toEqual([]);
  });

  it("sans adresse de chantier, la garde se tait : on ne sait pas", () => {
    expect(bett(lauf(FERN_A, ""))).toEqual([]);
    expect(bett(lauf("", FERN_B))).toEqual([]);
  });

  it("l'appelant garde le dernier mot : `true` force, `false` tait", () => {
    expect(bett(lauf(NAH_A, NAH_B, { unterkunftNoetig: true }))).toHaveLength(1);
    expect(bett(lauf(FERN_A, FERN_B, { unterkunftNoetig: false }))).toEqual([]);
  });

  it("un lit pose pour ce jour fait taire l'avertissement", () => {
    const r = befund({ stammdaten: SD(FERN_A), qualis: [], antraege: [],
      unterkuenfte: [{ id: "UK-1", name: "Muster-Pension", baustelle: "Baustelle Beispiel",
        belegungen: [{ maId: "MA-1", von: "2026-06-01", bis: "2026-06-05" }] }] },
    { datum: "2026-06-02", tag: 1, baustelle: "Baustelle Beispiel", baustellenAdr: FERN_B,
      posten: [{ ma: SD(FERN_A).mitarbeiter[0], funktion: "SAS" }] });
    expect(bett(r)).toEqual([]);
  });

  it("et `wochenBefund` passe desormais l'adresse du Kasten", () => {
    const week = {
      tag: "2026-KW23", monday: "2026-06-01",
      blocks: [{ addr: FERN_B, titles: Array(7).fill("Baustelle Beispiel"),
        days: [{}, { uhrzeit: "06:00-14:00", kunde: "Muster AG" }, {}, {}, {}, {}, {}],
        pers: [{ name: "Thomas Muster",
          perDay: [{}, { gemeldet: "Thomas Muster", funktion: "SAS" }, {}, {}, {}, {}, {}] }] }],
    };
    const r = wochenBefund({ stammdaten: SD(FERN_A), qualis: [], antraege: [], unterkuenfte: [] }, week);
    const alle = r.schichten.flatMap((s) => s.b).filter((x) => x.code === "kein_bett");
    expect(alle).toHaveLength(1);
  });
});
