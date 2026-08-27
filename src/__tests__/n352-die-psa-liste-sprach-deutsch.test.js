// ============================================================
//  DÉFAUT n°352 — LA LISTE PSA SE RENDAIT EN ALLEMAND SOUS ro.
//
//  File v6, l.252, mesuré le 22.08 à l'écran (profil Administrator,
//  langue ro, écran Stammdaten) : la ligne d'équipement rendait
//  « Warnkleidung EN ISO 20471 Kl. 3 S3-Sicherheitsschuhe … » en
//  allemand, alors que i18n.auto.js porte la traduction. RACINE
//  DIFFÉRENTE du n°337 : la valeur n'est pas fausse, LE SITE NE LA
//  DEMANDE PAS — les placeholders de « PSA & SICHERHEIT JE FUNKTION »
//  concaténaient les constantes sans tt(). Famille (ii) sous sa forme
//  la plus nette : une valeur juste que personne ne lit.
//
//  Le balayage de famille (27.08) a borné le trou : seuls ces DEUX
//  sites concaténaient des constantes sans tt — les autres join()
//  portent des données (noms, plaques), les en-têtes FUNKTIONEN sont
//  des Fachbegriffe, l'export DATEV est allemand par contrat.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tt, setActiveLang } from "../i18n.js";
import { PSA_BASE, SAFE_BASE } from "../lib/psa.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const APP = readFileSync(join(RACINE, "src", "legacy", "App.jsx"), "utf8");

afterEach(() => setActiveLang("de"));

describe("n°352 · UNIT — le dictionnaire portait déjà les six langues", () => {
  it("① chaque constante rendue (PSA_BASE, et la tranche SAFE_BASE affichée) a sa traduction roumaine", () => {
    setActiveLang("ro");
    for (const c of [...PSA_BASE, ...SAFE_BASE.slice(0, 4)]) {
      const v = tt(c);
      expect(v, c).toBeTruthy();
      expect(v, c).not.toBe(c);
    }
  });

  it("② la valeur vue à l'écran le 22.08 se traduit bien — c'était le site qui ne demandait pas", () => {
    setActiveLang("ro");
    expect(tt("Warnkleidung EN ISO 20471 Kl. 3"))
      .toBe("Îmbrăcăminte de înaltă vizibilitate EN ISO 20471 clasa 3");
    expect(tt("Wasser & geladenes Telefon")).toBe("Apă și telefon încărcat");
  });
});

describe("n°352 · KETTE — les deux sites passent par tt, la saisie reste nue", () => {
  it("③ le placeholder PSA appelle map(tt) avant join", () => {
    expect(APP).toMatch(/placeholder=\{\(PSA\[f\]\|\|PSA_BASE\)\.map\(tt\)\.join\("\\n"\)\}/);
  });

  it("④ le placeholder SICHERHEIT aussi", () => {
    expect(APP).toMatch(/placeholder=\{\(SAFE\[f\]\|\|SAFE_BASE\)\.slice\(0,4\)\.map\(tt\)\.join\("\\n"\)\}/);
  });

  it("⑤ la defaultValue reste NUE — la saisie de l'utilisateur n'est pas une constante à traduire", () => {
    const nues = APP.match(/defaultValue=\{\(c\.[ks]\|\|\[\]\)\.join\("\\n"\)\}/g) || [];
    expect(nues.length, "les deux saisies, sans tt").toBe(2);
  });
});
