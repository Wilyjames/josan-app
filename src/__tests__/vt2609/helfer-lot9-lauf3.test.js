// ============================================================
//  LAUF 3 · AUDIT LOT 9 (09.10.2026) · LES PARTIES PURES DES HELPERS PARTAGÉS.
//
//  Les helpers partagés des recettes ne se jouent qu'avec Chrome et le
//  staging ; ce banc tient ce qui, en eux, DÉCIDE sans navigateur :
//   ① le sixième argument de `gesteErgebnis` est la liste des ANCRES, et un
//     mot (« schonZu ») n'y devient plus une ancre ;
//   ② le filtre par colonne de `tabelleAbwarten` lit LA cellule de sa
//     colonne, et une date ne passe plus pour une Menge ;
//   ③ le jumeau `.jw-knopf` d'un sélecteur `select` (Schicht-Tausch,
//     modale Urlaub) ;
//   ④ l'heure de Berlin n'est plus écrite qu'une fois : `_rz-el-gemeinsam`
//     délègue à `_berlin-zeit` ;
//   ⑤ aucun helper partagé ne referme plus une feuille par Échap.
//  Chaque loi porte son témoin positif et son témoin négatif.
// ============================================================
import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gesteErgebnis } from "../../../scripts/v10/schirm/proben/_vt2609-kampagne.mjs";
import { spaltenFilter } from "../../../scripts/v10/schirm/proben/_vt2609-gemeinsam.mjs";
import { auchHauswahl, URLAUB_ARTEN } from "../../../scripts/v10/schirm/proben/_vt2609-frei-gemeinsam.mjs";
import { berlinVersatz as versatzEl, endeIso } from "../../../scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs";
import { berlinVersatz } from "../../../scripts/v10/schirm/proben/_berlin-zeit.mjs";

const quelle = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

/** Un greffier : il garde les mesures et les assertions. */
function greffier() {
  const mesures = [], oks = [];
  return { mesures, oks, mesure: (k, v) => mesures.push({ k, v }), ok: (b, t) => oks.push({ b, t }) };
}

describe("① le sixième argument de gesteErgebnis est une liste d'ancres", () => {
  test("témoin POSITIF : une liste passe, dédoublonnée", () => {
    const o = greffier();
    gesteErgebnis(o, { id: "g1", text: "t" }, "PASS", null, "", ["a.b", "a.b", "c.d"]);
    expect(o.mesures[0].v.be).toEqual(["a.b", "c.d"]);
    expect(o.oks[0].b).toBe(true);
  });
  test("témoin NÉGATIF : un MOT n'est pas une ancre, l'écart est mesuré et le verdict ne change pas", () => {
    const o = greffier();
    gesteErgebnis(o, { id: "g2", text: "t" }, "PASS", { schonZu: true }, null, "schonZu");
    const geste = o.mesures.find((m) => m.k === "geste:g2");
    expect(geste.v.be).toEqual([]);
    expect(geste.v.statut).toBe("PASS");
    expect(o.mesures.some((m) => m.k === "geste_be_refuse:g2")).toBe(true);
    expect(o.oks[0].b).toBe(true);
  });
  test("sans sixième argument, les ancres du geste (g.be) servent comme avant", () => {
    const o = greffier();
    gesteErgebnis(o, { id: "g3", text: "t", be: ["x.y"] }, "FAIL", null, "motif");
    expect(o.mesures[0].v.be).toEqual(["x.y"]);
    expect(o.oks[0].b).toBe(false);
  });
  test("aucune recette ne passe plus « schonZu » en sixième argument", () => {
    for (const f of ["rz-el-feststellung-zuruecknehmen", "rz-l3-j0-oktober", "rz-l3-j0-projekte", "rz-l3-j0-tuev"]) {
      const s = quelle(`../../../scripts/v10/schirm/proben/${f}.schirm.mjs`);
      expect(s, f).not.toMatch(/gesteErgebnis\([^;]*,\s*"schonZu"\s*\)/);
    }
  });
});

describe("② le filtre par colonne lit LA cellule de sa colonne", () => {
  const kopf = ["Wann", "Aktion", "Material", "Menge"];
  const zeile = ["03.12.2026 09:14", "Ausgabe", "Warnweste", "1"];
  test("témoin POSITIF : la Menge 1 se trouve dans la colonne Menge", () => {
    expect(spaltenFilter({ Menge: "1", Aktion: /Ausgabe/ })(zeile, kopf)).toBe(true);
  });
  test("témoin NÉGATIF : la Menge 3 ne se lit pas dans la date « 03.12 »", () => {
    expect(spaltenFilter({ Menge: "3" })(zeile, kopf)).toBe(false);
    // Le filtre « une cellule contient » d'avant se serait trompé :
    expect(zeile.some((c) => c.includes("3"))).toBe(true);
  });
  test("une colonne introuvable ne laisse rien passer, et un filtre vide non plus", () => {
    expect(spaltenFilter({ Preis: "1" })(zeile, kopf)).toBe(false);
    expect(spaltenFilter({})(zeile, kopf)).toBe(false);
  });
});

describe("③ le jumeau de la liste de la maison", () => {
  test("témoin POSITIF : chaque morceau qui finit par « select » gagne son .jw-knopf", () => {
    expect(auchHauswahl(".fp-form select")).toBe(".fp-form select, .fp-form .jw-knopf");
    expect(auchHauswahl(".modal select, .modal-bg select"))
      .toBe(".modal select, .modal .jw-knopf, .modal-bg select, .modal-bg .jw-knopf");
  });
  test("témoin NÉGATIF : un sélecteur qui ne vise pas la balise ne change pas", () => {
    expect(auchHauswahl('[data-testid="tausch-schicht"]')).toBe('[data-testid="tausch-schicht"]');
    expect(auchHauswahl(".selection-liste")).toBe(".selection-liste");
  });
  test("les valeurs de la modale Urlaub sont celles du code, dans son ordre", () => {
    const app = quelle("../../legacy/App.jsx");
    expect(app).toContain(`[${URLAUB_ARTEN.map((x) => JSON.stringify(x)).join(",")}].map(a=><option key={a} value={a}>`);
  });
});

describe("④ l'heure de Berlin n'est écrite qu'une fois", () => {
  test("les deux signatures rendent le même décalage, été comme hiver", () => {
    for (const [tag, h] of [["2026-11-30", "18:00"], ["2026-12-09", "06:00"], ["2026-07-15", "12:00"], ["2026-10-25", "00:30"], ["2026-10-25", "03:30"], ["2026-03-29", "01:30"], ["2026-03-29", "03:30"]]) {
      const [y, m, d] = tag.split("-").map(Number);
      const [hh, mi] = h.split(":").map(Number);
      expect(versatzEl(y, m, d, hh, mi), `${tag} ${h}`).toBe(berlinVersatz(tag, h));
    }
  });
  test("témoin : une fin de Schicht du LAUF 3 est en heure d'hiver, une de juillet en heure d'été", () => {
    expect(endeIso("2026-11-30", "06:00", "18:00")).toBe("2026-11-30T18:00:00+01:00");
    expect(endeIso("2026-07-15", "06:00", "18:00")).toBe("2026-07-15T18:00:00+02:00");
  });
});

describe("⑤ aucun helper partagé ne referme une feuille par Échap", () => {
  test("les modules de la liste de la maison ne pressent plus Échap", () => {
    for (const f of ["_hauswahl.mjs", "_josan-wahl.mjs", "rz-lnb-ln.schirm.mjs", "rz-lnb-rechnung.schirm.mjs"]) {
      // Le CODE, pas les commentaires qui racontent pourquoi Échap est parti.
      const code = quelle(`../../../scripts/v10/schirm/proben/${f}`).split("\n")
        .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
      expect(code, f).not.toMatch(/keyboard\.press\(\s*"Escape"\s*\)/);
    }
  });
  test("témoin NÉGATIF : la recherche voit bien une ligne de code qui presse Échap", () => {
    expect('    await page.keyboard.press("Escape").catch(() => null);').toMatch(/keyboard\.press\(\s*"Escape"\s*\)/);
  });
});
