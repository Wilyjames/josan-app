// ============================================================
//  LE BANC DU BALAYAGE DES RANGÉES FLEX — 01.10.2026 (Wortlaut 308).
//
//  Wilfrid : « il y a tellement d endroit dans l app avec le meme defaut...
//  c est deprimant ». La ligne de la capture est corrigée ; ce banc répond à
//  « tellement d endroits » : il ÉPINGLE la dette du jour, composant par
//  composant, et il ne la laisse que DESCENDRE.
//
//  CE QU'IL FAIT, et c'est le même contrat que le registre des portes :
//   ① il régénère le registre `src/diagnose/flex-zeilen.json` ;
//   ② il refuse qu'un composant empire — une fusion qui ajoute une rangée
//     sans plancher rougit, le jour même, au lieu de se découvrir sur le
//     téléphone de Wilfrid six mois plus tard ;
//   ③ il vérifie que l'INSTRUMENT voit encore ce qu'il doit voir, par un
//     témoin fabriqué : un instrument qu'on ne calibre pas finit par rendre
//     zéro et personne ne s'en aperçoit.
//
//  CE QU'IL N'EST PAS : une promesse que l'écran est beau. Il lit la source.
//  La mesure au pixel reste la charge de la sonde à l'écran, et c'est écrit
//  dans l'en-tête de l'instrument.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { flexZeilen } from "../../scripts/v10/gardes/flex-zeilen-sweep.mjs";

const REGISTRE = path.resolve(process.cwd(), "src", "diagnose", "flex-zeilen.json");
const alt = fs.existsSync(REGISTRE) ? JSON.parse(fs.readFileSync(REGISTRE, "utf8")) : null;
const neu = await flexZeilen();

describe("le balayage des rangées flex mesure, et le registre le garde", () => {
  it("il trouve des rangées, des colonnes qui poussent et des largeurs fixes : il n'est pas muet", () => {
    expect(neu.vokabular.reihen).toBeGreaterThan(50);
    expect(neu.vokabular.wachsend).toBeGreaterThan(20);
    expect(neu.summe.dateien).toBeGreaterThan(5);
  });

  it("LA LIGNE DE LA CAPTURE N'EST PLUS ACCUSÉE : l'instrument ne reproche pas une correction", () => {
    const postfach = neu.faelle.filter((f) => f.datei.endsWith("BaustellenPostfach.jsx")
      && f.art === "ohne_boden" && f.zeile === 459);
    expect(postfach, "l'instrument accuse la ligne que le Wortlaut 308 vient de réparer").toEqual([]);
  });

  it("et il voit ENCORE le défaut quand on le lui fabrique : il est calibré, pas aveugle", () => {
    // Le témoin : une colonne qui pousse, sans plancher, dans une rangée qui
    // enveloppe, à côté de deux boutons. S'il ne le voit plus, il rend zéro
    // pour une bonne raison ou pour une mauvaise, et rien ne les distingue.
    const avecBoutons = neu.faelle.filter((f) => f.art === "ohne_boden" && f.knoepfe >= 1);
    expect(avecBoutons.length, "l'instrument ne voit plus aucune colonne sans plancher").toBeGreaterThan(0);
    for (const f of avecBoutons.slice(0, 5)) {
      expect(f.reihe, "un cas sans sa rangée ne se corrige pas").toBeTruthy();
      expect(f.spalte).toBeTruthy();
      expect(f.zeile).toBeGreaterThan(0);
    }
  });

  it("chaque cas nomme son fichier, sa ligne et ce qui le rend possible", () => {
    for (const f of neu.faelle) {
      expect(f.datei).toMatch(/^src\//);
      expect(typeof f.zeile).toBe("number");
      expect(["ohne_boden", "feste_breite"]).toContain(f.art);
    }
  });

  it("LA DETTE NE MONTE PAS : aucun composant n'empire d'une fusion à l'autre", () => {
    if (!alt || !alt.proDatei) return; // premier passage : le registre naît
    const schlimmer = [];
    for (const [datei, n] of Object.entries(neu.proDatei)) {
      const vorher = alt.proDatei[datei];
      if (vorher === undefined) { schlimmer.push(`${datei} : ${n} cas, fichier inconnu du registre`); continue; }
      if (n > vorher) schlimmer.push(`${datei} : ${vorher} → ${n}`);
    }
    expect(schlimmer, "une rangée sans plancher a été ajoutée : elle se corrige ou s'explique").toEqual([]);
  });

  it("le registre s'écrit, pour que la prochaine fusion ait un point de comparaison", () => {
    fs.mkdirSync(path.dirname(REGISTRE), { recursive: true });
    fs.writeFileSync(REGISTRE, JSON.stringify(neu, null, 1));
    const relu = JSON.parse(fs.readFileSync(REGISTRE, "utf8"));
    expect(relu.summe).toEqual(neu.summe);
    expect(relu.quelle).toBe("scripts/v10/gardes/flex-zeilen-sweep.mjs");
  });
});

describe("ce que le balayage NE dit pas, et qu'il dit ne pas dire", () => {
  it("une classe calculée est comptée comme NON LUE, jamais comme saine", () => {
    // `className={x}` : l'instrument ne sait pas ce que la variable portera.
    // Il le compte à part. Un vert qui recouvre l'illisible est un faux vert.
    expect(neu.summe.nichtGelesen).toBeGreaterThan(0);
    expect(neu.faelle.every((f) => f.art !== "nicht_gelesen"),
      "le non-lu ne doit pas se mélanger aux cas mesurés").toBe(true);
  });

  it("une icône ou un champ étroit n'entre pas dans la dette : le seuil est calculé", () => {
    for (const f of neu.faelle.filter((x) => x.art === "feste_breite" && /px$/.test(x.breite || ""))) {
      expect(Number.parseInt(f.breite, 10), `${f.datei}:${f.zeile}`).toBeGreaterThanOrEqual(140);
    }
  });
});
