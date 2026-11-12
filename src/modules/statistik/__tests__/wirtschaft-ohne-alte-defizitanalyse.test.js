// ============================================================
//  27.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « rien ne doit être redondant » ;
//  choix du jour : « Retirer l'ancien ». L'écran Wirtschaft (vue `defizit`)
//  montrait sous lui l'ancienne Defizitanalyse (`DefizitTab`) : deux
//  diagnostics de la même Baustelle. L'ancien n'est plus monté.
//  CE QUI SERAIT TOMBÉ AVEC LUI : la Baustelle choisie par « Analysieren »
//  (Rentabilität) n'était lue QUE par `DefizitTab` ; Wirtschaft ouvrait le
//  premier déficit. Wirtschaft la lit désormais.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { startBaustelle, DEFIZIT_SEL } from "../wirtschaft.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const Z = [{ baustelle: "A" }, { baustelle: "B", defizit: true }, { baustelle: "C", erloesFehlt: true }];

describe("Wirtschaft seul, et il ouvre la Baustelle qu'on a choisie", () => {
  it("la Baustelle de « Analysieren » d'abord, sinon le premier déficit", () => {
    expect(startBaustelle(Z, "C")).toBe("C");
    expect(startBaustelle(Z, "")).toBe("B");
    expect(startBaustelle(Z, "X")).toBe("B");       // un nom périmé ne gagne pas
    expect(startBaustelle([], "C")).toBe("C");       // les lignes pas encore là : on garde le choix
    expect(startBaustelle([{ baustelle: "A" }], "")).toBe("A");
  });
  it("une seule clé, lue par Wirtschaft et écrite par la Rentabilität", () => {
    expect(DEFIZIT_SEL).toBe("statistik:defizit:baustelle");
    const w = lies("../components/Wirtschaft.jsx");
    expect(w).toContain("sessionStorage.getItem(DEFIZIT_SEL)");
    const sb = lies("../components/StatistikBereich.jsx");
    expect(sb).toMatch(/import \{[^}]*\bDEFIZIT_SEL\b[^}]*\} from "\.\.\/wirtschaft\.js"/);
    expect(sb).toContain("sessionStorage.setItem(DEFIZIT_SEL, r.baustelle)");
  });
  it("la vue `defizit` ne monte plus l'ancienne analyse", () => {
    const sb = lies("../components/StatistikBereich.jsx");
    const bloc = sb.slice(sb.indexOf('if (view === "defizit")'), sb.indexOf('if (view === "defizit")') + 700);
    expect(bloc).toContain("<Wirtschaft ctx={ctx} />");
    expect(bloc).not.toContain("<DefizitTab ctx={ctx} />");
  });
});
