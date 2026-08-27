// ============================================================
//  28.08 · n380/n381 — UN REFUS DE TROP N'EST PAS UN BRUIT INCONNU,
//  ET UN CONSTAT DOIT SAVOIR DIRE POURQUOI IL EST ROUGE.
//
//  Origine : K-0042 (couloir A, 27.08 22h08) — « la sonde
//  netzwerk-ohne-sitzung est ROUGE en production », fehl: []. Un
//  constat ROUGE qui ne nomme AUCUNE assertion ratee. Les deux causes
//  se tiennent par la main :
//
//  n380 — konsoleSortieren jetait le DEPASSEMENT du plafond dans le
//  meme sac que le bruit jamais declare. La ligne 168 d'une sonde qui
//  en declare 167 MATCHE pourtant son motif : c'est le refus attendu,
//  une fois de plus. La confondre avec une erreur inconnue fait rougir
//  une sonde de mesure de refus parce qu'elle a mesure UN REFUS DE
//  TROP — et sans une seule assertion ratee pour l'expliquer.
//
//  n381 — le couloir A recopie `fehl` depuis les seules assertions.
//  Une sonde qui rougit par la CONSOLE depose donc un constat muet sur
//  sa propre cause. C'est ainsi que K-0042 est arrive au moteur.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { konsoleSortieren } from "../../scripts/v10/gemeinsam.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = (p) => readFileSync(join(RACINE, p), "utf8");

const ERWARTUNG = {
  muster: [/Failed to load resource.*status of 4(00|01|03|22)/],
  warum: "la sonde MESURE des refus",
  hoechstens: 3,
};
const REFUS = "Failed to load resource: the server responded with a status of 401 ()";
const INCONNU = "TypeError: undefined is not a function";

describe("v10 · n380 UNIT — le depassement d'un plafond se nomme, il ne se deguise pas en bruit", () => {
  it("① sous le plafond, rien ne change : les refus declares sont absorbes", () => {
    const t = konsoleSortieren([REFUS, REFUS], ERWARTUNG);
    expect(t.absorbiert.length, "les deux refus sont absorbes").toBe(2);
    expect(t.erreurs.length, "aucune erreur").toBe(0);
    expect(t.ueberzaehlig || [], "aucun depassement").toHaveLength(0);
  });

  it("② le bruit JAMAIS declare reste une erreur, plafond ou pas — la garde ne se desserre pas", () => {
    const t = konsoleSortieren([REFUS, INCONNU], ERWARTUNG);
    expect(t.erreurs, "l'inconnu rougit toujours").toEqual([INCONNU]);
    expect(t.ueberzaehlig || [], "ce n'est pas un depassement").toHaveLength(0);
  });

  it("③ LE FAIT — la ligne 4 sur un plafond de 3 MATCHE son motif : elle est EN TROP, pas INCONNUE", () => {
    const t = konsoleSortieren([REFUS, REFUS, REFUS, REFUS], ERWARTUNG);
    expect(t.absorbiert.length, "le plafond tient").toBe(3);
    expect(t.erreurs, "le refus de trop n'est PAS une erreur inconnue").toEqual([]);
    expect(t.ueberzaehlig, "il est compte a part, sous son propre nom").toHaveLength(1);
    expect(t.ueberzaehlig[0].zeile).toBe(REFUS);
    expect(t.ueberzaehlig[0].plafond, "le constat nomme le plafond franchi").toBe(3);
  });

  it("④ les deux sacs ne se melangent jamais : un depassement ET un inconnu restent distincts", () => {
    const t = konsoleSortieren([REFUS, REFUS, REFUS, REFUS, INCONNU], ERWARTUNG);
    expect(t.absorbiert.length).toBe(3);
    expect(t.erreurs, "seul l'inconnu est une erreur").toEqual([INCONNU]);
    expect(t.ueberzaehlig, "seul le refus de trop est un depassement").toHaveLength(1);
  });

  it("⑤ une declaration incomplete absorbe toujours zero, et ne fabrique aucun depassement", () => {
    const t = konsoleSortieren([REFUS], { muster: [], warum: "", hoechstens: 0 });
    expect(t.absorbiert).toHaveLength(0);
    expect(t.erreurs).toEqual([REFUS]);
    expect(t.ueberzaehlig || []).toHaveLength(0);
  });
});

describe("v10 · n380 KETTE — SCHIRM distingue le depassement du bruit, et le dit", () => {
  it("⑥ SCHIRM porte le depassement au rapport sous son propre nom", () => {
    const s = SRC("scripts/v10/schirm/schirm.mjs");
    expect(s, "le sac du depassement existe").toContain("ueberzaehlig");
    expect(s, "il va au rapport de la sonde").toContain("console_ueberzaehlig");
  });

  it("⑦ un depassement rougit AVEC SON MOTIF — jamais une sonde rouge sans cause nommee", () => {
    const s = SRC("scripts/v10/schirm/schirm.mjs");
    // La cause passe par o.ok(false, ...) : c'est le seul chemin qui
    // pousse une assertion ET pose le ROUGE d'un seul geste.
    expect(s, "le depassement produit une assertion, donc une cause lisible")
      .toMatch(/ueberzaehlig[\s\S]{0,400}o\.ok\(false,/);
    expect(s, "l'assertion nomme le plafond franchi").toMatch(/plafond des refus declares est franchi/);
  });

  it("⑧ le plafond de netzwerk-ohne-sitzung n'est plus colle a sa propre mesure", () => {
    const p = SRC("scripts/v10/schirm/proben/netzwerk-ohne-sitzung.schirm.mjs");
    const m = p.match(/hoechstens:\s*(\d+)/);
    expect(m, "la sonde declare un plafond").toBeTruthy();
    // 167 mesures pour 167 de plafond : la sonde vivait SUR son bord.
    expect(Number(m[1]), "le plafond laisse de la marge au-dessus des 167 mesures")
      .toBeGreaterThan(167);
  });
});

describe("v10 · n381 KETTE — le couloir A ne depose plus un constat muet sur sa cause", () => {
  it("⑨ un constat de sonde porte AUSSI la cause console, pas seulement les assertions", () => {
    const r = SRC("scripts/v10/moteur/ronde.mjs");
    expect(r, "la console entre dans le constat").toMatch(/fehl:[\s\S]{0,400}console_/);
  });

  it("⑩ le constat ne peut plus naitre vide : une cause au moins est toujours nommee", () => {
    const r = SRC("scripts/v10/moteur/ronde.mjs");
    expect(r, "un fehl vide recoit un motif de repli").toContain("verdict ROUGE sans cause nommee");
  });
});
