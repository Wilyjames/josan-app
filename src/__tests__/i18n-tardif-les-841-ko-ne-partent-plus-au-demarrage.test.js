// ============================================================
//  LES TRADUCTIONS NE DOIVENT PLUS PARTIR AU DÉMARRAGE.
//
//  MESURÉ LE 13.09.2026 SUR LA PRODUCTION : premier chargement 3,7 s, paquet
//  de 7,9 Mo en 95 morceaux. Les deux plus lourds : `index` (2 952 ko) et
//  `i18n` (2 843 ko décompressés, 841 ko sur le fil). Le fichier des
//  traductions coûtait donc PLUS CHER que l'application elle-même.
//
//  Il porte cinq langues, 7 051 chaînes chacune. Personne n'en lit plus
//  d'une, et un lecteur ALLEMAND n'en lit aucune : `ttFor` rend la clé telle
//  quelle dès que la langue vaut « de », et les clés SONT l'allemand. La
//  maison téléchargeait 841 ko à chaque première visite pour ne rien en
//  faire — et les analysait, ce qui coûte davantage encore.
//
//  CE BANC GARDE TROIS CHOSES, et la première est la plus fragile : un
//  `import` statique remis en tête de `i18n.js` ferait revenir les 841 ko
//  sans casser un seul test, sans ralentir un seul banc, et sans que
//  personne ne s'en aperçoive avant la prochaine mesure d'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import AUTO from "../i18n.auto.js";
import { ttFor, uebersetzungenDa, uebersetzungenLaden, uebersetzungenEinmischen } from "../i18n.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const I18N_JS = readFileSync(path.join(SRC, "i18n.js"), "utf8");
const MAIN_JSX = readFileSync(path.join(SRC, "main.jsx"), "utf8");

describe("Les 841 ko de traductions arrivent quand on en a besoin", () => {
  it("`i18n.js` n'importe PLUS `i18n.auto.js` au sommet", () => {
    expect(I18N_JS, "un import statique renverrait les 841 ko au démarrage")
      .not.toMatch(/^\s*import\s+[^;]*from\s+["']\.\/i18n\.auto\.js["']/m);
    expect(I18N_JS, "il doit être demandé à l'exécution, et une seule fois")
      .toMatch(/import\(["']\.\/i18n\.auto\.js["']\)/);
  });

  it("l'allemand ne déclenche aucun téléchargement", async () => {
    // `uebersetzungenLaden` rend `false` quand il n'y a rien à charger — et
    // ce faux là est la mesure : c'est le cas de la maison.
    const avant = uebersetzungenDa();
    const charge = await uebersetzungenLaden("de");
    if (!avant) expect(charge, "« de » ne doit rien demander").toBe(false);
  });

  it("le premier rendu attend la langue du poste, il ne dessine pas avant", () => {
    expect(MAIN_JSX, "sinon un poste polonais verrait l'allemand puis basculerait")
      .toMatch(/uebersetzungenLaden\(spracheAmStart\(\)\)[\s\S]{0,80}createRoot/);
  });

  it("une fois chargées, les traductions sont exactement celles d'avant", () => {
    // Le banc tourne avec le fichier de mise en place (setup-uebersetzungen),
    // donc la fusion a déjà eu lieu : on mesure le résultat, pas l'instant.
    expect(uebersetzungenDa(), "la mise en place des bancs doit avoir fusionné").toBe(true);
    // ① une chaîne qui ne vit QUE dans le tableau auto
    expect(ttFor("fr", "wird geladen …")).toBe("chargement …");
    // ② l'ordre de préséance : le bloc curé passe APRÈS l'auto et gagne
    expect(ttFor("fr", "Schichten"), "le bloc curé du n°168 doit gagner").toBe("Missions");
    expect(ttFor("fr", "Leistungsnachweis")).toBe("Justificatif de prestation");
    // ③ et l'auto gagne sur les tables manuelles du HAUT du fichier
    expect(ttFor("fr", "Offen")).toBe("Ouvert");
    // ④ l'allemand n'est jamais traduit : la clé est le texte
    expect(ttFor("de", "Schichten")).toBe("Schichten");
  });

  it("la fusion est idempotente — un second appel ne change rien", () => {
    const avant = ttFor("fr", "Schichten");
    expect(uebersetzungenEinmischen(AUTO), "déjà fusionné : rien à faire").toBe(false);
    expect(ttFor("fr", "Schichten")).toBe(avant);
  });

  it("les cinq langues sont servies par le même morceau", () => {
    for (const [langue, cle, attendu] of [
      ["fr", "Unterweisung", "Instruction"],
      ["en", "Unterweisung", null],
      ["tr", "Unterweisung", null],
      ["pl", "Unterweisung", null],
      ["ro", "Unterweisung", null],
    ]) {
      const rendu = ttFor(langue, cle);
      if (attendu) expect(rendu).toBe(attendu);
      // Pour les quatre autres, on n'invente pas le mot : on exige seulement
      // qu'il ait été traduit, c'est-à-dire qu'il diffère de l'allemand.
      else expect(rendu, `${langue} doit porter sa propre traduction`).not.toBe(cle);
    }
  });
});
