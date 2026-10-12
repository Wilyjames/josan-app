// ============================================================
//  LAUF 4 · PHASE D — L'INSTRUMENT SE CALIBRE AVANT DE SERVIR.
//
//  Un instrument qu'on n'a pas étalonné rend des verdicts qu'on croit.
//  Celui-ci se calibre sur une correction d'harmonie DÉJÀ FAITE dans
//  l'histoire du dépôt, dont on connaît la réponse : le Wortlaut 538 du
//  08.10 (`c819fb750`), où le nom d'une carte de l'assistant n'était plus
//  écrasé par sa pastille. Deux règles y ont été réécrites, `.ja-karte-kopf`
//  et `.ja-pille`, et le commit les porte en clair.
//
//  Si l'instrument voit ce changement-là, aux quatre largeurs et dans les
//  deux thèmes, et s'il sait dire que la règle a été RÉÉCRITE et non
//  recouverte, alors il sait mesurer mes corrections à venir. S'il ne le
//  voit pas, tout ce que je prouverai avec lui ne vaudra rien.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  avantApres, ueberAlleBreiten, recouvrement, el, pile, BREITEN, vorkommen,
  feuilleVon, feuilleJetzt, harmonieLesen, modulVon, vorsortieren,
} from "./_harmonie.js";

const AVANT = "c819fb750^";
const APRES = "c819fb750";

describe("l'instrument lit les deux feuilles, et ce sont bien des feuilles", () => {
  it("la feuille d'une révision s'ÉVALUE : les jetons sont résolus, pas laissés en gabarit", async () => {
    const f = await feuilleVon(AVANT);
    expect(typeof f).toBe("string");
    expect(f.length).toBeGreaterThan(100000);
    // Le piège du gabarit : si le fichier avait été lu comme du texte, il
    // resterait des `${` et les jetons ne seraient pas en place.
    expect(f).not.toContain("${");
    expect(f).toContain(":root{");
  });

  it("une révision qui n'existe pas rend `null` — pas une feuille vide", async () => {
    expect(await feuilleVon("ce-nom-nexiste-pas-du-tout")).toBe(null);
  });

  it("la feuille de l'arbre de travail se lit, et c'est celle que je corrige", async () => {
    const f = await feuilleJetzt();
    expect(typeof f).toBe("string");
    expect(f.length).toBeGreaterThan(100000);
    expect(f).not.toContain("${");
  });
});

describe("CALIBRAGE · Wortlaut 538 — l'instrument voit la correction de `.ja-pille`", () => {
  const cible = [el("div", ["ja-karte-kopf"]), el("span", ["ja-pille"])];

  it("`white-space` passe de « nowrap » à « normal », et par la MÊME règle", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...cible), props: ["white-space"],
      ctx: { breite: 375 }, ref: AVANT, refNachher: APRES,
    });
    expect(l.vorher.wert).toBe("nowrap");
    expect(l.nachher.wert).toBe("normal");
    expect(l.geaendert).toBe(true);
    // Le verdict qui sépare une correction d'un pansement : même sélecteur
    // gagnant des deux côtés, donc la règle a été réécrite sur place.
    expect(l.vorher.durch).toBe(".ja-pille");
    expect(l.nachher.durch).toBe(".ja-pille");
    expect(l.recouvrung).toBe(null);
  });

  it("`overflow-wrap` naît : avant il n'y en avait pas, et « absent » n'est pas « hérité »", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...cible), props: ["overflow-wrap"],
      ctx: { breite: 1366 }, ref: AVANT, refNachher: APRES,
    });
    expect(l.vorher.wert).toBe(null);
    expect(l.vorher.durch).toBe(null);
    expect(l.nachher.wert).toBe("break-word");
  });

  it("le parent reçoit `flex-wrap`, et le changement tient aux QUATRE largeurs et aux deux thèmes", async () => {
    const vues = await ueberAlleBreiten({
      els: [el("div", ["ja-karte-kopf"])], props: ["flex-wrap"],
      ref: AVANT, refNachher: APRES,
    });
    expect(vues).toHaveLength(2 * BREITEN.length);
    for (const v of vues) {
      const [l] = v.lignes;
      expect(l.vorher.wert, `thème ${v.thema} à ${v.breite}px`).toBe(null);
      expect(l.nachher.wert, `thème ${v.thema} à ${v.breite}px`).toBe("wrap");
      expect(l.recouvrung).toBe(null);
    }
  });

  it("une propriété que ce commit n'a pas touchée ne bouge pas : l'instrument ne crie pas à tort", async () => {
    const [l] = await avantApres({
      pile: pile("hell", ...cible), props: ["font-weight"],
      ctx: { breite: 375 }, ref: AVANT, refNachher: APRES,
    });
    // 600, et non le 800 qu'on lit dans la règle `.ja-pille` du diff : une
    // déclaration PLUS TARDIVE du même sélecteur l'emporte (voir le cas
    // suivant). C'est la valeur MESURÉE, pas celle qu'on suppose en lisant.
    expect(l.vorher.wert).toBe("600");
    expect(l.nachher.wert).toBe("600");
    expect(l.geaendert).toBe(false);
  });

  it("l'instrument voit qu'un sélecteur est écrit PLUSIEURS fois — sinon je corrigerais une règle morte", async () => {
    const v = await vorkommen(".ja-pille");
    expect(Array.isArray(v)).toBe(true);
    // Mesure du 12.10 : trois déclarations hors @media sur la feuille
    // d'aujourd'hui. Le chiffre peut bouger ; ce qui ne doit pas bouger,
    // c'est que l'instrument en voie PLUS D'UNE et sache laquelle gagne.
    expect(v.length).toBeGreaterThan(1);
    expect(v.every((x) => typeof x.rang === "number")).toBe(true);
    // La dernière qui porte `font-weight` est celle qui l'emporte, et c'est
    // elle qu'il faudrait corriger — pas la première que montre un grep.
    const porteuses = v.filter((x) => x.props.includes("font-weight"));
    expect(porteuses.length).toBeGreaterThan(0);
    const [l] = await avantApres({
      pile: pile("hell", ...cible), props: ["font-weight"], ctx: { breite: 375 }, ref: AVANT,
    });
    expect(l.nachher.durch).toBe(".ja-pille");
  });

  it("un sélecteur qui n'existe pas rend une liste VIDE — et c'est un fait, pas une erreur", async () => {
    expect(await vorkommen(".ce-selecteur-nexiste-pas")).toEqual([]);
  });

  it("une révision absente se dit, elle ne rend pas un verdict vide", async () => {
    await expect(avantApres({
      pile: pile("hell", ...cible), props: ["color"], ref: "pas-une-revision",
    })).rejects.toThrow(/introuvable/);
  });
});

describe("le verdict « corrigé ou recouvert »", () => {
  it("la même règle réécrite n'est pas un recouvrement", () => {
    expect(recouvrement(".ja-pille", ".ja-pille")).toBe(null);
  });

  it("une règle PLUS spécifique posée par-dessus est nommée comme telle", () => {
    const r = recouvrement(".ja-pille", ".ja-karte .ja-pille.stark");
    expect(r).toBeTruthy();
    expect(r.plusSpezifisch).toBe(true);
    expect(r.vorher).toBe(".ja-pille");
  });

  it("une règle MOINS spécifique qui gagne est un changement d'ordre, et se distingue", () => {
    const r = recouvrement("#id .x", ".x");
    expect(r).toBeTruthy();
    expect(r.plusSpezifisch).toBe(false);
  });
});

describe("le lecteur du paquet de M3", () => {
  const CHEMIN = "docs/AUTOPILOT/VT2609/LAUF-4/SCHIRM-HARMONIE.jsonl";

  it("un paquet pas encore poussé se dit « pas lu », jamais « aucun défaut »", () => {
    const r = harmonieLesen("docs/AUTOPILOT/VT2609/LAUF-4/CE-FICHIER-NEXISTE-PAS.jsonl");
    expect(r.gelesen).toBe(false);
    expect(r.zeilen).toBe(null);
    expect(r.module).toBe(null);
  });

  it("le module se lit sur plusieurs noms de champ, et se déduit du fichier à défaut", () => {
    expect(modulVon({ modul: "koordination" })).toBe("koordination");
    expect(modulVon({ schirm: "bericht-leser" })).toBe("bericht-leser");
    expect(modulVon({ datei: "src/modules/zeitbefund/components/Zeiterfassung.jsx" })).toBe("zeitbefund");
    expect(modulVon({ datei: "src/legacy/App.jsx" })).toBe("legacy");
  });

  it("une ligne qu'on ne peut PAS ranger n'est pas rangée sous un nom inventé", () => {
    expect(modulVon({ befund: "quelque chose", zeile: 12 })).toBe(null);
    expect(modulVon(null)).toBe(null);
  });

  it("le pré-tri sépare ce qui est de mon ressort de ce qui ne l'est pas", () => {
    expect(vorsortieren({ befund: "Der Text ist abgeschnitten bei 375px" })).toBe("css");
    expect(vorsortieren({ befund: "Das Label zeigt undefined" })).toBe("text");
    expect(vorsortieren({ befund: "Dem Profil fehlt die Berechtigung" })).toBe("nicht-mein");
    expect(vorsortieren({ befund: "Exception beim Öffnen des Schirms" })).toBe("nicht-mein");
    // Et quand les mots ne tranchent pas, il le DIT : `null` veut dire « à
    // lire moi-même », pas « rien à faire ».
    expect(vorsortieren({ befund: "Die Karte sieht komisch aus" })).toBe(null);
  });

  it("un mot-clé ne s'attrape pas DANS un autre mot — « nach rechts » n'est pas un droit", () => {
    // Mesuré le 12.10 sur un paquet d'essai : « recht » attrapait « rechts »
    // et rangeait un pur débordement sous « pas à moi ». Un défaut de CSS
    // que je n'aurais jamais lu. [[underscore-desarme-la-frontiere-de-mot]]
    expect(vorsortieren({
      befund: "Der Titel ist bei 375px abgeschnitten (ueberlauf nach rechts)",
    })).toBe("css");
    // Et les autres pièges du même genre : un bouton qui ne marche pas n'est
    // pas « une fonction », et une boîte vide n'est pas une console.
    expect(vorsortieren({ befund: "Der Knopf funktioniert, sieht aber zu eng aus" })).toBe("css");
  });

  it("une ligne qui dit DEUX choses penche vers la lecture, jamais vers l'abandon", () => {
    // Un libellé vide dans une boîte trop étroite : le texte d'abord (il se
    // corrige sans toucher la feuille), et surtout pas « pas à moi ».
    const d = vorsortieren({ befund: "Das Label ist leer und die Box ist zu schmal" });
    expect(d).toBe("text");
    expect(d).not.toBe("nicht-mein");
  });

  it("s'il est là, le paquet de M3 se groupe par module et rien ne se perd", () => {
    const r = harmonieLesen(CHEMIN);
    if (!r.gelesen) return;               // pas encore poussé : rien à juger
    expect(r.kaputt, "des lignes du paquet ne sont pas du JSON lisible").toEqual([]);
    const comptees = r.module.reduce((n, m) => n + m.anzahl, 0) + r.ohneModul.length;
    expect(comptees).toBe(r.zeilen.length);
  });
});
