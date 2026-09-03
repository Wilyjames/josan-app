// ============================================================
//  FINITION i18n — 03.09.2026 (17 h 30) · LES DEUX REFUS VISIBLES DE LA DEMO
//
//  CE QUI ETAIT MESURE (R25/A8) : « les deux refus de ce territoire sont des
//  `Error.message` bruts : ils n'ont pas de traduction ». Ce sont les SEULES
//  chaines visibles du Revier, et `DiagnoseView.jsx` les affiche par
//  `toast(e.message)` SANS `tt()` — la reforme ne pouvait donc pas vivre a
//  l'ecran (fichier hors propriete), elle vit AU THROW.
//
//  CE QUI EST MESURE ICI : le refus du master est une phrase ENTIERE, donc UNE
//  clef (la parenthese « (Master) » est au milieu, aucun pli ne la coupe) ; le
//  refus du reset porte le pli « A — B » que `tt()` sait couper, donc DEUX
//  clefs courtes. L'allemand sort au caractere comme avant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { globalDemoAktivieren, werksReset } from "../global.js";
import { setActiveLang } from "../../../i18n.js";

const SRC = readFileSync(fileURLToPath(new URL("../global.js", import.meta.url)), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
});
afterEach(() => { setGlobalDemo(false); setActiveLang("de"); });

describe("finition i18n · les deux refus visibles de la demo", () => {
  it("① le refus du master est UNE clef entiere passee par tt()", () => {
    expect(SRC).toContain('tt("Nur der Administrator (Master) darf das.")');
    expect(SRC, "plus de chaine allemande nue au throw")
      .not.toMatch(/throw new Error\("Nur der Administrator/);
  });

  it("② le refus du reset est coupe au pli « A — B » : deux clefs courtes", () => {
    expect(SRC).toContain('tt("Erst die globale Demo ausschalten")');
    expect(SRC).toContain('tt("der Reset gilt der echten Welt.")');
    expect(SRC).not.toMatch(/throw new Error\("Erst die globale Demo/);
    // Le pli est celui que `tt()` connait : « — » entoure d'espaces. Une fois
    // les deux clefs posees, la phrase entiere se traduit SANS entree pour la
    // phrase entiere — c'est tout l'interet de la coupe.
    expect(SRC).toContain('} — ${tt("der Reset gilt der echten Welt.")}');
  });

  it("③ le depot importe la porte des langues, une seule fois", () => {
    expect([...SRC.matchAll(/import \{ tt \} from "\.\.\/\.\.\/i18n\.js"/g)].length).toBe(1);
  });

  it("④ l'ALLEMAND ne bouge pas d'un caractere — les deux refus, joues", async () => {
    await expect(globalDemoAktivieren("Kolleg", "mitarbeiter"))
      .rejects.toThrow("Nur der Administrator (Master) darf das.");
    await globalDemoAktivieren("Administrator", "master");
    await expect(werksReset("Administrator", "master"))
      .rejects.toThrow("Erst die globale Demo ausschalten — der Reset gilt der echten Welt.");
  });

  it("⑤ la dette restante est un REGISTRE : trois clefs nommees", () => {
    // Les trois clefs partent au rapport `i18n_manquant` ; les dictionnaires
    // sont hors de la propriete R25 — ce banc mesure, il ne paie pas.
    for (const clef of ["Nur der Administrator (Master) darf das.",
      "Erst die globale Demo ausschalten", "der Reset gilt der echten Welt."])
      expect(SRC, `« ${clef} » est nommee et passee par tt()`).toContain(`tt("${clef}")`);
  });
});
