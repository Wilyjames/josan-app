// ============================================================
//  D2 · LAUF 4 — LE ZÉRO DÉCLARÉ ET SON ABSENCE
//
//  E1 m'a demandé de classer `state:nachweis` (13 clefs `mXX|2026-11` là où
//  le registre du personnel en porte 120). J'ai mesuré la cause : le jeu de
//  données déclare `azkVormonat["2026-11"] = 0` pour m04 et m11, et le semis
//  `src/__tests__/vt2609/welt/welt.js:371` fait `if (!wert) continue;` — un
//  ZÉRO DÉCLARÉ devient donc une ABSENCE.
//
//  J'ai nommé ce `!wert` un défaut (du banc, pas de l'app) ET J'AI LAISSÉ SA
//  CONSÉQUENCE NON MESURÉE. C'est la faute que ce banc répare :
//
//    UN DÉFAUT DONT JE N'AI PAS MESURÉ LA CONSÉQUENCE EST UN DÉFAUT DONT JE NE
//    CONNAIS PAS LA TAILLE — ET LA TAILLE EST CE QUI DÉCIDE S'IL EST À
//    QUELQU'UN. LA LAISSER OUVERTE, C'EST LA LAISSER GROSSIR TOUTE SEULE DANS
//    LA TÊTE DE CELUI QUI ME LIT.
//
//  Les deux faits que ce banc établit, chacun par un relevé et non par une
//  lecture de prose :
//   ① l'app NE confond PAS un zéro mémorisé avec une absence — le zéro
//     mémorisé ARRÊTE la chaîne (`NachweisTab.jsx:112-116` et :133 en mots,
//     `azkVormonatAuto` en acte) ;
//   ② et pourtant, DANS CE JEU DE DONNÉES, l'absence rend elle aussi ZÉRO —
//     parce que les douze mois que la chaîne remonte sont vides. La
//     conséquence chiffrée du `!wert` est donc NULLE ici, et je le dis plutôt
//     que de laisser mon défaut peser plus que sa taille.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { azkVormonatAuto, azkMerkKey } from "../../modules/lohn/nachweis.js";

// La racine se nomme par l'URL du module, jamais par `__dirname` : ce banc est
// un module ES, et `__dirname` n'y existe pas (eslint `no-undef` le dit).
const lire = (rel) => JSON.parse(readFileSync(new URL(`../../../${rel}`, import.meta.url), "utf8"));

const DATENSATZ = "src/__tests__/vt2609/welt/datensatz.json";
const SNAPSHOT = "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-25.json";
const MONAT = "2026-11";

describe("D2 · le zéro déclaré et son absence", () => {
  it("① LE JEU DE DONNÉES DÉCLARE UN ZÉRO POUR m04 ET m11, ET POUR EUX SEULS", () => {
    const d = lire(DATENSATZ);
    const zero = d.mitarbeiter.filter((m) => (m.azkVormonat || {})[MONAT] === 0).map((m) => m.id);
    const nonZero = d.mitarbeiter.filter((m) => !!(m.azkVormonat || {})[MONAT]).map((m) => m.id);
    expect(zero, "les deux zéros déclarés").toEqual(["m04", "m11"]);
    expect(nonZero.length, "les treize autres, négatifs compris").toBe(13);
    // Le détail qui interdit de lire « absent » comme « rien de déclaré » :
    // trois des treize sont NÉGATIFS, donc le jeu de données sait écrire un
    // AZK qui n'est pas un crédit — le zéro n'est pas un trou de saisie.
    const negatifs = d.mitarbeiter.filter((m) => (m.azkVormonat || {})[MONAT] < 0).map((m) => m.id);
    expect(negatifs, "les AZK négatifs déclarés").toEqual(["m02", "m06", "m09", "m13"]);
  });

  it("② LE SEMIS LES PERD : 13 CLEFS POSÉES, ET LA POPULATION EST 120, PAS 15", () => {
    const snap = lire(SNAPSHOT);
    const mem = snap.zustand.mem;
    const clefs = Object.keys(mem["state:nachweis"]);
    expect(clefs.length, "treize clefs posées").toBe(13);
    expect(clefs).not.toContain(`m04|${MONAT}`);
    expect(clefs).not.toContain(`m11|${MONAT}`);
    // LA BORNE : « 13 sur 15 » serait le paragraphe. La population est le
    // registre du personnel entier.
    const fichen = mem["app:stammdaten"].mitarbeiter;
    expect(fichen.length, "le registre du personnel").toBe(120);
    const avec = new Set(clefs.map((k) => k.split("|")[0]));
    const sans = fichen.filter((m) => !avec.has(m.id));
    expect(sans.length, "les fiches SANS entrée — 107, pas 2").toBe(107);
  });

  it("③ LE SEMIS PERD AUSSI LA PROVENANCE DU ZÉRO — C'EST LA SEULE CHOSE QU'IL PERD VRAIMENT", () => {
    const n = lire(SNAPSHOT).zustand.mem["state:nachweis"];
    const formes = new Set(Object.values(n).map((v) => Object.keys(v).sort().join(",")));
    expect([...formes], "les treize portent tous leur auteur").toEqual(["autor,azkVormonat,datum,grund"]);
    const auteurs = new Set(Object.values(n).map((v) => v.autor));
    expect(auteurs.size).toBe(1);
    expect([...auteurs][0]).toBe("VT2609 Lohn · Sabine Krug");
    // m04 et m11 n'ont donc PAS un zéro sans auteur : ils n'ont pas de zéro.
    // Si un classement J0 demande « qui a repris cet AZK ? », treize
    // répondent et deux n'ont rien à répondre.
    expect(n[`m04|${MONAT}`], "m04 n'a aucune ligne").toBeUndefined();
  });

  it("④ UN ZÉRO MÉMORISÉ ARRÊTE LA CHAÎNE — l'app ne confond pas les deux", () => {
    const sd = { mitarbeiter: [{ id: "mZ", name: "Zéro Déclaré" }] };
    const merk = { [azkMerkKey("mZ", MONAT, null)]: { azkVormonat: 0, autor: "Lohnbüro" } };
    // Le relevé unique dont ce banc tire ses trois propriétés.
    const avec = azkVormonatAuto({ monat: MONAT, name: "Zéro Déclaré", sd, einsaetze: [], merk, maId: "mZ" });
    expect(avec, "le zéro mémorisé est rendu tel quel").toBe(0);
    // Et la preuve que c'est bien LA PRÉSENCE DE LA CLEF qui décide, pas sa
    // valeur : un 7 mémorisé sort par la même porte, sans calcul.
    const sept = azkVormonatAuto({ monat: MONAT, name: "Zéro Déclaré", sd, einsaetze: [],
      merk: { [azkMerkKey("mZ", MONAT, null)]: { azkVormonat: 7 } }, maId: "mZ" });
    expect(sept, "la clef présente court-circuite la remontée").toBe(7);
  });

  it("⑤ ET DANS CE JEU DE DONNÉES L'ABSENCE REND AUSSI ZÉRO : LA CONSÉQUENCE DU `!wert` EST NULLE", () => {
    // La situation EXACTE de m04 : aucune clef `merk`, et aucun Einsatz dans
    // les mois d'avant — le snapshot ne porte qu'UN plan de semaine.
    const mem = lire(SNAPSHOT).zustand.mem;
    const plans = Object.keys(mem).filter((k) => k.startsWith("plan:week:"));
    expect(plans, "un seul plan de semaine, en novembre").toEqual(["plan:week:23.11-29.11.26"]);
    const sd = { mitarbeiter: [{ id: "m04", name: "Oliver Grant" }] };
    const sans = azkVormonatAuto({ monat: MONAT, name: "Oliver Grant", sd, einsaetze: [], merk: {}, maId: "m04" });
    expect(sans, "douze mois vides laissent passer zéro, immobile (n°227)").toBe(0);
    // DONC : le `!wert` du semis ne déplace AUCUN chiffre ici. Mon défaut
    // avait la forme d'un défaut et la taille de rien. Ce qui reste vrai est
    // au ③ : la provenance, pas le montant.
  });

  it("⑥ LE PIÈGE RESTE LATENT, ET SE MESURE : AVEC DES MOIS TENUS, L'ABSENCE CESSE DE VALOIR ZÉRO", () => {
    // Ce qu'il faudrait pour que le `!wert` coûte un chiffre : un homme qui
    // porte des heures AVANT le mois déclaré. Alors le zéro déclaré et
    // l'absence divergent — et c'est l'absence qui gagne, en silence.
    const sd = { mitarbeiter: [{ id: "mX", name: "Avec Histoire" }] };
    const merkAvant = { [azkMerkKey("mX", "2026-09", null)]: { azkVormonat: 11 } };
    const absent = azkVormonatAuto({ monat: MONAT, name: "Avec Histoire", sd, einsaetze: [], merk: merkAvant, maId: "mX" });
    const declare = azkVormonatAuto({ monat: MONAT, name: "Avec Histoire", sd, einsaetze: [],
      merk: { ...merkAvant, [azkMerkKey("mX", MONAT, null)]: { azkVormonat: 0 } }, maId: "mX" });
    expect(declare, "le zéro déclaré vaut zéro").toBe(0);
    expect(absent, "l'absence, elle, remonte le solde d'avant").toBe(11);
    expect(absent).not.toBe(declare);
    // La divergence EXISTE donc dans l'app, et elle est de 11 heures ici.
    // Elle ne mord pas sur CE snapshot parce qu'il n'a pas de passé — pas
    // parce que la porte serait indulgente.
  });
});
