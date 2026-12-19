// ============================================================
//  RONDE ABC · INVENTAIRE — « CHAQUE COMMANDE D'ÉCRITURE A-T-ELLE UN
//  APPELANT D'ÉCRAN ? » (liste B, Einsatzsteuerung.)
//
//  §14.1 nomme DIX actes du métier (`lib/befehle.metier.js` + le module
//  pilote). Une commande, ce n'est pas de la plomberie : c'est l'endroit où
//  vivent le DROIT (`rechte`, lu dans la matrice), le refus métier
//  (`pruefen`), les CONSÉQUENCES annoncées à l'écran (`auswirkungen`) et les
//  clés à rafraîchir. Une commande sans appelant d'écran est donc une règle
//  qui ne s'applique à personne : l'écran écrit en direct sur le repository
//  et passe à côté de tout cela — sans que rien ne le dise.
//
//  CE BANC EST UNE GARDE, pas une photo : il fixe la liste EXACTE des
//  commandes sans écran, avec, pour chacune, la porte que l'écran appelle à
//  la place. Une onzième commande orpheline le fera rougir ; une des trois
//  qui trouve son écran aussi — et c'est le but : le jour où l'une est
//  branchée, ce fichier doit être relu et la ligne retirée à la main.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const SRC = fileURLToPath(new URL("../../..", import.meta.url));

function dateien(wurzel, endung, aus = []) {
  for (const n of readdirSync(wurzel)) {
    const p = join(wurzel, n);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (n === "__tests__" || n === "node_modules") continue;
      dateien(p, endung, aus);
    } else if (endung.some((e) => n.endsWith(e))) aus.push(p);
  }
  return aus;
}

const BEFEHLE_QUELLE = join(SRC, "lib", "befehle.metier.js");
const befehlsNamen = [...readFileSync(BEFEHLE_QUELLE, "utf8")
  .matchAll(/export const (\w+) = befehlDefinieren/g)].map((m) => m[1]);

// Les ÉCRANS : tout le JSX de la maison, plus l'hôte legacy.
const schirme = dateien(join(SRC, "modules"), [".jsx"])
  .concat(dateien(join(SRC, "components"), [".jsx"]))
  .concat([join(SRC, "legacy", "App.jsx")]);
const schirmText = schirme.map((f) => readFileSync(f, "utf8")).join("\n");

//  Ce que la ronde ABC a MESURÉ, et la porte que l'écran appelle à la place.
const OHNE_SCHIRM = {
  schichtAendern:
    "l'hôte legacy écrit la semaine par planungRepository.writeWeek (App.jsx) — "
    + "le réveil des confirmations (§3.4) déclaré par la commande n'est donc jamais annoncé",
  tankAnfrageEinreichen:
    "l'écran du Mitarbeiter passe par kraftstoff/hooks.js → kraftstoffRepository.einreichen",
  materialAusgeben:
    "l'écran passe par material/hooks.js → materialRepository.bewegungBuchen",
};

describe("EINSATZSTEUERUNG · ABC — l'inventaire des commandes §14.1", () => {
  it("les dix actes sont bien déclarés au même endroit", () => {
    expect(befehlsNamen).toContain("schichtAendern");
    expect(befehlsNamen.length).toBeGreaterThanOrEqual(9);
  });

  it("LA LISTE EXACTE des commandes qu'aucun écran n'appelle", () => {
    const ohne = befehlsNamen.filter((n) => !new RegExp(`\\b${n}\\s*\\(`).test(schirmText));
    expect(ohne.sort(), "onze commandes orphelines valent onze règles sans effet")
      .toEqual(Object.keys(OHNE_SCHIRM).sort());
  });

  it("LES AUTRES ont bien leur écran — la règle s'y applique vraiment", () => {
    for (const n of befehlsNamen) {
      if (OHNE_SCHIRM[n]) continue;
      expect(new RegExp(`\\b${n}\\s*\\(`).test(schirmText), n).toBe(true);
    }
  });

  it("POUR CHAQUE ORPHELINE, la porte QUE L'ÉCRAN APPELLE À LA PLACE existe", () => {
    // Ce n'est donc pas « un bouton manque » : le geste EST à l'écran, mais il
    // court-circuite la commande — droit, refus métier et conséquences avec.
    expect(schirmText, "la semaine s'écrit bien, sans passer par schichtAendern")
      .toMatch(/planungRepository\.writeWeek\s*\(/);
    const hooks = [join(SRC, "modules", "kraftstoff", "hooks.js"),
      join(SRC, "modules", "material", "hooks.js")]
      .map((f) => readFileSync(f, "utf8")).join("\n");
    expect(hooks).toMatch(/kraftstoffRepository\.einreichen\s*\(/);
    expect(hooks).toMatch(/materialRepository\.bewegungBuchen\s*\(/);
  });
});
