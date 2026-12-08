// ============================================================
//  04.11.2026 · AUD-D08-408 (Business-Audit) — « 0 gedeckt · 1 noch offen »
//  au-dessus de 348 lignes du 23.09 au 21.12 sous « KW 45 », dates ISO.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { deckung } from "../postfach.js";

const erw = (sid, datum, bestaetigt) => ({ sid, datum, baustelleKey: "02.11-08.11.26|0", baustelle: "Musterstrecke", bestaetigt, stand: bestaetigt ? "ln_fehlt" : "zu_bestaetigen", einheit: "Schicht" });

describe("AUD-D08-408 · la Deckung compte ce qu'elle montre", () => {
  it("deckung() dit combien de lignes sont confirmées et combien ne le sont pas", () => {
    const d = deckung([erw("s1", "2026-11-02", true), erw("s2", "2026-11-03", false), erw("s3", "2026-11-04", false)], []);
    expect(d.gemessen).toBe(true);
    expect(d.bestaetigt).toBe(1);
    expect(d.unbestaetigt).toBe(2);
    expect(d.offen).toBe(1);
  });
  it("l'écran borne la liste à la KW de l'en-tête sans bornes saisies, et écrit les dates TT.MM.JJJJ", () => {
    const s = readFileSync("src/modules/ln/components/LnPostfach.jsx", "utf8");
    // M3 GROS-3 n°16 (08.12.2026) — motif : la KW de l'en-tête se lit au jour de BERLIN (berlinTag) ; isoDay lisait l'horloge locale
    // et glissait d'un jour hors du fuseau. La règle (sans bornes, la KW de l'en-tête) reste.
    expect(s).toContain("kwSpanneVonTag(berlinTag(week.monday))");
    expect(s).toContain('<span className="mono">{dateLabel(revDate(e.datum))}</span>');
    expect(s).not.toContain('<span className="mono">{e.datum}</span>');
    expect(s).toContain("{tt(\"unbestätigt — nicht gezählt\")}");
    expect(readFileSync("src/modules/ln/components/LnManagementView.jsx", "utf8")).toContain("data={data} week={week} stammdaten=");
  });
});
