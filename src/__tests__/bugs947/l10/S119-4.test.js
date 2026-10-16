// ============================================================
//  BUGS-947 / L10 · S119-4 — N'IMPORTE QUEL TEXTE ENTRAIT DANS LES
//  IST-ZEITEN, DONC DANS LA PAIE.
//
//  Le fait : `istSetzen` ecrivait `st: "ok"` avec la valeur brute du champ —
//  « abc », « 7 », ou une case qu'on vient de vider. Or « une Ist-Zeit
//  CONFIRMEE est exactement ce que le Lohn paiera ». `istAbweignung` n'en
//  tirait aucune minute : l'ecart devenait silencieusement nul. Et les deux
//  ecritures partaient de la prop `ist` capturee au rendu : deux sorties de
//  champ rapides s'ecrasaient l'une l'autre.
//
//  La regle de forme vit maintenant en logique pure (`normierteIstZeit`), ou
//  un banc l'atteint sans rendre l'ecran — ce depot n'a ni jsdom ni
//  testing-library.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normierteIstZeit } from "../../../modules/durchfuehrung/logic.js";
import { istAbweichung } from "../../../modules/durchfuehrung/differenz.js";

const PKX_SRC = readFileSync(
  new URL("../../../modules/durchfuehrung/components/PraesenzKontrolle.jsx", import.meta.url), "utf8");

describe("S119-4 · une Ist-Zeit est une heure, ou elle n'est pas", () => {
  it("ce que le champ laissait passer est refuse", () => {
    for (const x of ["abc", "7", "", "   ", "7:5", "25:00", "12:60", "07:00-15:00",
      "sieben", "0700", null, undefined, {}, []]) {
      expect(normierteIstZeit(x)).toBeNull();
    }
  });

  it("les ecritures d'heure de la maison sont acceptees et normalisees", () => {
    expect(normierteIstZeit("7:00")).toBe("07:00");
    expect(normierteIstZeit("07:00")).toBe("07:00");
    expect(normierteIstZeit("07.00")).toBe("07:00");
    expect(normierteIstZeit(" 23:40 ")).toBe("23:40");
    expect(normierteIstZeit("23:59")).toBe("23:59");
    expect(normierteIstZeit("00:00")).toBe("00:00");
  });

  it("POURQUOI : un mot dans les Ist-Zeiten rend un ecart silencieusement nul", () => {
    expect(istAbweichung({ plan: { von: "07:00", bis: "15:00" },
      ist: { von: "07:00", bis: "abc" } })).toBeFalsy();
    const echt = istAbweichung({ plan: { von: "07:00", bis: "15:00" },
      ist: { von: "07:00", bis: "23:40" } });
    expect(echt.minuten).toBe(520);
  });

  it("l'ecran juge la saisie avant d'ecrire, et rend la valeur d'avant", () => {
    expect(PKX_SRC).toContain("const wert = normierteIstZeit(roh);");
    expect(PKX_SRC).toContain('if (roh !== "" && wert === null) {');
    expect(PKX_SRC).toContain('toast && toast(tt("Zeiten im Format HH:MM"), "warn");');
    expect(PKX_SRC).toContain('if (roh === "") { if (el) el.value = alt; return; }');
  });

  it("et il part de la carte relue, non de la prop capturee au rendu", () => {
    expect(PKX_SRC).toContain("const istRef = useRef(ist);");
    expect(PKX_SRC).toContain("useEffect(() => { istRef.current = ist; }, [ist]);");
    expect(PKX_SRC).toContain("const jetzt = istRef.current || ist || {};");
    expect(PKX_SRC).toContain("istRef.current = neu;");
    expect(PKX_SRC).not.toContain("setIst && setIst({ ...ist,");
  });
});
