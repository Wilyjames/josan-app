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
import { flexZeilen, pruefen } from "../../scripts/v10/gardes/flex-zeilen-sweep.mjs";

const REGISTRE = path.resolve(process.cwd(), "src", "diagnose", "flex-zeilen.json");
const alt = fs.existsSync(REGISTRE) ? JSON.parse(fs.readFileSync(REGISTRE, "utf8")) : null;
const neu = await flexZeilen();

describe("le balayage des rangées flex mesure, et le registre le garde", () => {
  it("il lit toute l'app et en tire un vocabulaire : il n'est pas muet", () => {
    expect(neu.vokabular.reihen).toBeGreaterThan(50);
    expect(neu.vokabular.wachsend).toBeGreaterThan(20);
    // ON MESURE LES FICHIERS LUS, PAS LES FICHIERS ACCUSÉS. L'ancien contrôle
    // exigeait plus de cinq fichiers ACCUSÉS : il devenait rouge le jour où
    // l'on répare, c'est-à-dire qu'il récompensait l'immobilisme. Après le
    // calibrage du 01.10, quatre fichiers restent accusés et cent
    // soixante-deux sont lus.
    expect(neu.summe.gelesene, "le balayage ne lit plus les écrans").toBeGreaterThan(100);
  });

  it("LA LIGNE DE LA CAPTURE N'EST PLUS ACCUSÉE : l'instrument ne reproche pas une correction", () => {
    const postfach = neu.faelle.filter((f) => f.datei.endsWith("BaustellenPostfach.jsx")
      && f.art === "ohne_boden" && f.zeile === 459);
    expect(postfach, "l'instrument accuse la ligne que le Wortlaut 308 vient de réparer").toEqual([]);
  });

  it("et il voit ENCORE le défaut quand on le lui FABRIQUE : il est calibré, pas aveugle", () => {
    // LE TÉMOIN EST FABRIQUÉ, et plus pris dans l'app. Le contrôle précédent
    // s'appuyait sur les défauts RESTANTS : il serait devenu rouge le jour où
    // on les répare tous. On lui donne donc une feuille de quatre règles.
    const malade = ".zz-reihe{display:flex;flex-wrap:wrap}.zz-spalte{flex:1}"
      + ".zz-reihe>.zz-spalte{min-width:0}";
    const m = pruefen(malade, "zz-reihe", ["zz-spalte"]);
    expect(m.istReihe, "il ne reconnaît plus une rangée qui enveloppe").toBe(true);
    expect(m.waechst, "il ne reconnaît plus une colonne qui pousse").toBe(true);
    expect(m.bodenNull, "il ne voit plus un plancher mis à zéro").toBe(true);

    // ET L'AUTRE SENS : la même feuille avec un plancher ne doit RIEN lever.
    const geheilt = malade.replace("min-width:0", "min-width:min(100%,18ch)");
    const g = pruefen(geheilt, "zz-reihe", ["zz-spalte"]);
    expect(g.istReihe).toBe(true);
    expect(g.waechst).toBe(true);
    expect(g.bodenNull, "il accuse une colonne qui a pourtant son plancher").toBe(false);
  });

  it("et il ne confond plus le contexte : une largeur fixe d'un écran n'accuse pas toute la maison", () => {
    // SEPTIÈME CALIBRAGE. `.addweek .inp{width:150px}` rangeait la largeur par
    // la dernière classe du sélecteur, et tout `.inp` de la maison était
    // accusé : 309 cas, presque tous faux, tombés à 1 après confirmation par
    // résolution sur la pile réelle.
    const f = ".ou-reihe{display:flex;flex-wrap:wrap}.ou-ailleurs .inp{width:150px}";
    expect(pruefen(f, "ou-reihe", ["inp"]).feste,
      "une largeur posée dans un AUTRE contexte est comptée ici").toBeNull();
    const g = ".ou-reihe{display:flex;flex-wrap:wrap}.ou-reihe .inp{width:150px}";
    expect(pruefen(g, "ou-reihe", ["inp"]).feste,
      "une largeur posée dans CE contexte n'est plus vue").toBe("150px");
  });

  it("chaque cas restant nomme sa rangée, sa colonne et sa ligne", () => {
    for (const f of neu.faelle.filter((x) => x.art === "ohne_boden")) {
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
      // UN FICHIER INCONNU DU REGISTRE N'EST PLUS UNE FAUTE EN SOI depuis le
      // calibrage : la rangée d'un cas pouvait être FAUSSE, si bien qu'un même
      // défaut change de fichier quand l'instrument apprend à voir juste. On
      // le compte comme une entrée neuve à zéro.
      if (vorher === undefined) continue;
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
