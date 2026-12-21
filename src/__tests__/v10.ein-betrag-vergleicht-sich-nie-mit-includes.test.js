// ============================================================
//  V10 · UN MONTANT NE SE COMPARE JAMAIS PAR `includes`.
//
//  12.09.2026, ordre de Proprietaire : « corrige tout les erreus au fur et a mesure ».
//
//  CE QUE LA MESURE A TROUVÉ. Au rejeu du 29.09, l'Anfrage nr 22 de M07 rendait
//  BLOCKED « l'Anfrage n'a pas été déposée ». Sa carte, relue à l'écran, disait :
//
//     « M07 Kamil Nowak BELEG ERHALTEN … VORSCHLAG 0,00 € FREIGEGEBEN 250,00 € »
//
//  Le montant y était. La recette comparait `texte.includes(eur(250))`, et les
//  deux chaînes ne s'égalent jamais :
//
//     eur(250)              → 32 35 30 2c 30 30 [A0] 20AC   (espace insécable)
//     texte de l'écran, n() → 32 35 30 2c 30 30 [20] 20AC   (espace ordinaire)
//
//  `n()` normalise par `\s+`, et `\s` ÉCRASE U+00A0. Le `.replace()` d'`eur()`
//  ne vise pas ce caractère-là. Deux chaînes identiques à l'œil, jamais égales.
//
//  POURQUOI C'EST GRAVE. Le verdict accusait l'app de ne pas avoir déposé une
//  Anfrage qu'elle affichait. Ce faux rouge-là ne se voit pas en relisant le
//  code : il faut afficher les codes de caractères pour le croire.
//
//  CE QUE CE BANC TIENT. Que `hatBetrag`, le comparateur de la maison, accepte
//  les trois espaces que l'app peut écrire ; et qu'aucune recette de campagne
//  ne compare un montant à `eur(...)` par `includes`.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readdirSync, readFileSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";
import { eur, hatBetrag } from "../../scripts/v10/schirm/proben/_vt2609-gemeinsam.mjs";

const PROBEN = fileURLToPath(new URL("../../scripts/v10/schirm/proben/", import.meta.url));
const ESPACE = 32, INSECABLE = 160, FINE = 8239;
const NL = String.fromCharCode(10);
const sansProse = (s) => s.split(NL).filter((l) => !/^\s*(\/\/|\/?\*)/.test(l)).join(NL);
/** Le texte de la carte de M07, tel que l'écran l'a rendu, normalisé par `n()`. */
const CARTE_M07 = "M07 Kamil Nowak BELEG ERHALTEN 06:00 🛠 Schicht: VT2609-B06 Nürnberg · Donnerstag 24.09.26"
  + " · 06:00-18:00 VORSCHLAG 0,00" + String.fromCharCode(ESPACE) + "€ FREIGEGEBEN 250,00"
  + String.fromCharCode(ESPACE) + "€ 📝 Freigegeben gemäß";

describe("le piège, tel qu'il s'est produit", () => {
  it("eur() écrit un espace INSÉCABLE devant l'euro", () => {
    expect([...eur(250)].map((c) => c.charCodeAt(0))).toContain(INSECABLE);
  });
  it("et la carte de M07, normalisée, porte un espace ORDINAIRE : includes rend faux", () => {
    expect(CARTE_M07.includes(eur(250))).toBe(false);
  });
});

describe("hatBetrag, le comparateur de la maison", () => {
  it("retrouve les 250 € sur la carte exacte qui a produit le faux rouge", () => {
    expect(hatBetrag(CARTE_M07, 250)).toBe(true);
  });
  it("accepte les trois espaces que l'app peut écrire", () => {
    for (const code of [ESPACE, INSECABLE, FINE]) {
      expect(hatBetrag("FREIGEGEBEN 250,00" + String.fromCharCode(code) + "€", 250)).toBe(true);
    }
  });
  it("ne confond pas deux montants voisins", () => {
    expect(hatBetrag(CARTE_M07, 25)).toBe(false);
    expect(hatBetrag(CARTE_M07, 2500)).toBe(false);
    expect(hatBetrag(CARTE_M07, 0)).toBe(true); // « VORSCHLAG 0,00 € » est bien là
  });
});

describe("les recettes de la campagne", () => {
  it("ne comparent aucun montant à `eur(...)` par `includes`", () => {
    const coupables = [];
    for (const f of readdirSync(PROBEN).filter((x) => x.endsWith(".mjs"))) {
      const src = sansProse(readFileSync(PROBEN + f, "utf8"));
      // `.includes(eur(…))`, et la forme détournée `betragTxt: eur(…)` passée
      // dans un evaluate pour y être comparée par includes.
      for (const m of src.matchAll(/\.includes\(\s*eur\(/g)) coupables.push(`${f} · ${m[0]}`);
      for (const m of src.matchAll(/betragTxt\s*:\s*eur\(/g)) coupables.push(`${f} · ${m[0]}`);
    }
    expect(coupables).toEqual([]);
  });
});
