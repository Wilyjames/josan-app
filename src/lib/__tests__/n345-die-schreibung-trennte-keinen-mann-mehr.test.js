// ============================================================
//  DÉFAUT n°345 — LA CASSE NE DISTINGUE PLUS DEUX HOMMES.
//
//  Wortlaut 169 (décision de le propriétaire, 26.08, verbatim « q15)a ») :
//  « Hans Müller » et « hans müller » sont le MÊME homme, partout.
//
//  Sonde de production du 29.08, AVANT toute ligne de code : ZÉRO paire
//  réelle divergente par la casse parmi les 69 fiches, ZÉRO nom du plan
//  divergeant d'une fiche — l'unification ne change aucun droit réel.
//
//  Le changement vit à UN endroit (`namensSchluessel`) et tout suit :
//  `gleicherName` (loi du n°321), `wKey` (les cartes persistées
//  state:conf / state:conf2 / state:wa), le Stepper du Kraftstoff (son
//  jumeau local disparaît), la comparaison de l'einsatzsteuerung. Les
//  clés déjà écrites en casse d'origine sont rattrapées au chargement
//  par `schluesselKarteNormalisieren`.
//
//  Les attendus viennent du Wortlaut 169 et de la doctrine n°321 (les
//  deux visages ne divergent jamais) — pas de l'implémentation.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { gleicherName, namensSchluessel, schluesselKarteNormalisieren } from "../format.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const quelle = (p) => readFileSync(join(RACINE, p), "utf8");

describe("n345 · UNIT — l'autorité, insensible à la casse", () => {
  it("① Hans Müller et hans müller sont le même homme, l'espace en trop non plus ne sépare pas", () => {
    expect(gleicherName("Hans Müller", "hans müller")).toBe(true);
    expect(gleicherName(" Hans  Müller ", "hans müller")).toBe(true);
    expect(gleicherName("HANS MÜLLER", "hans müller")).toBe(true);
  });

  it("② deux hommes réellement différents le RESTENT", () => {
    expect(gleicherName("Alex Nguefack", "Alexa Nguefack")).toBe(false);
    expect(gleicherName("Hans Müller", "Hans Mueller")).toBe(false);
  });

  it("③ la loi du n°321 tient : les deux visages ne divergent jamais", () => {
    const noms = ["Hans Müller", "hans müller", " T4-MA-STORNO", "t4-ma-storno", "Alex Nguefack"];
    for (const a of noms) for (const b of noms) {
      expect(gleicherName(a, b)).toBe(namensSchluessel(a) === namensSchluessel(b));
    }
  });

  it("④ wKey suit l'autorité : la clé persistée ne sépare plus la casse", () => {
    expect(wKey("kw35", "T4-MA-STORNO")).toBe(wKey("kw35", "t4-ma-storno"));
    expect(wKey("15.02-21.02.27", "Hans Müller")).toBe("15.02-21.02.27_hans müller");
  });

  it("⑤ le rattrapage normalise les vieilles clés, rend la MÊME carte si rien ne change", () => {
    const vieille = { "15.02-21.02.27_T4-MA-STORNO": "2026-08-20T10:00:00Z|whatsapp" };
    const neuve = schluesselKarteNormalisieren(vieille);
    expect(Object.keys(neuve)).toEqual(["15.02-21.02.27_t4-ma-storno"]);
    expect(neuve["15.02-21.02.27_t4-ma-storno"]).toBe(vieille["15.02-21.02.27_T4-MA-STORNO"]);
    const propre = { "kw_a b": "x", sans_tiret_bas_mais_deja_bon: "y" };
    expect(schluesselKarteNormalisieren(propre)).toBe(propre);
  });

  it("⑥ en collision (deux vieilles clés, un homme), la valeur la plus récente gagne", () => {
    const deux = { "kw35_Hans Müller": "2026-08-01T09:00:00Z", "kw35_hans müller": "2026-08-20T09:00:00Z" };
    const n = schluesselKarteNormalisieren(deux);
    expect(Object.keys(n)).toEqual(["kw35_hans müller"]);
    expect(n["kw35_hans müller"]).toBe("2026-08-20T09:00:00Z");
  });
});

describe("n345 · KETTE — les vrais voisins lisent l'autorité, aucune copie ne survit", () => {
  it("⑦ le Stepper du Kraftstoff n'a plus de jumeau local : il importe l'autorité", () => {
    const src = quelle("src/modules/kraftstoff/hooks.js");
    expect(src).not.toMatch(/const\s+gleicherName\s*=/);
    expect(src).toMatch(/import \{[^}]*gleicherName[^}]*\} from "\.\.\/\.\.\/lib\/format\.js"/);
  });

  it("⑧ l'einsatzsteuerung compare par l'autorité, plus par une copie toLowerCase", () => {
    const src = quelle("src/modules/einsatzsteuerung/logic.js");
    expect(src).toMatch(/import \{[^}]*gleicherName[^}]*\} from "\.\.\/\.\.\/lib\/format\.js"/);
    expect(src).not.toMatch(/alt\.toLowerCase\(\) !== clean\(nameNu\)\.toLowerCase\(\)/);
  });

  it("⑨ App.jsx n'a plus AUCUN fabricant brut de clé conf/wa : wKey est le seul", () => {
    const src = quelle("src/legacy/App.jsx");
    // le motif interdit : une clé de carte persistée collée à la main
    const bruts = src.match(/\$\{week\.tag\}_\$\{(n|cur|name|namensSchluessel\(name\))\}/g) || [];
    expect(bruts, `fabrications brutes restantes: ${bruts.join(" · ")}`).toEqual([]);
    expect(src).toMatch(/wKey,/);
  });

  it("⑩ le rattrapage est branché au chargement des trois cartes", () => {
    const src = quelle("src/legacy/App.jsx");
    // 03.09.2026 : le demarrage lit ses clefs en UNE vague (Promise.all) —
    // les trois cartes arrivent par vConf/vWa/vConf2 ; le rattrapage reste branche.
    expect(src).toMatch(/confGeladen\((await sGet\("state:conf"|vConf)\)/);
    expect(src).toMatch(/waGeladen\((await sGet\("state:wa"|vWa)\)/);
    expect(src).toMatch(/conf2Geladen\((await sGet\("state:conf2"|vConf2)\)/);
    // 27.10.2026 · R3.3 perf P1 : la vague est groupée (lib/ladeplan.js#BOOT_ZUSTAND,
    // attendue par `vorab.zust()`) — les trois cartes s'y lisent, mêmes replis.
    const plan = quelle("src/lib/ladeplan.js");
    expect(src).toMatch(/\]=await vorab\.zust\(\);/);
    expect(plan).toMatch(/\["state:conf", \{\}\], \["state:conf2", \{\}\]/);
    expect(plan).toMatch(/\["state:wa", \{\}\]/);
    expect(src).toMatch(/lade\("state:conf",confGeladen/);
    expect(src).toMatch(/lade\("state:wa",waGeladen/);
  });

  it("⑪ la chaîne du Tor : une confirmation posée hier en casse d'origine se relit aujourd'hui", () => {
    // hier : la Dispo a coché — clé écrite AVANT la loi, casse d'origine
    const persiste = { "kw35_T4-MA-STORNO": "2026-08-20T10:00:00Z|whatsapp" };
    // aujourd'hui : le chargement rattrape, puis chaque lecteur fabrique par wKey
    const conf = schluesselKarteNormalisieren(persiste);
    expect(conf[wKey("kw35", "T4-MA-STORNO")]).toBeTruthy();
    expect(conf[wKey("kw35", "t4-ma-storno")]).toBeTruthy();
  });
});
