// ============================================================
//  LE BANC DU BALAYAGE DES RANGÉES FLEX — 01.10.2026 (Wortlaut 308).
//
//  le propriétaire : « il y a tellement d endroit dans l app avec le meme defaut...
//  c est deprimant ». La ligne de la capture est corrigée ; ce banc répond à
//  « tellement d endroits » : il ÉPINGLE la dette du jour, composant par
//  composant, et il ne la laisse que DESCENDRE.
//
//  CE QU'IL FAIT, et c'est le même contrat que le registre des portes :
//   ① il régénère le registre `src/diagnose/flex-zeilen.json` ;
//   ② il refuse qu'un composant empire — une fusion qui ajoute une rangée
//     sans plancher rougit, le jour même, au lieu de se découvrir sur le
//     téléphone de le propriétaire six mois plus tard ;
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
import { artefaktZiel } from "./_artefakt.js";
import { flexZeilen, pruefen, textArt } from "../../scripts/v10/gardes/flex-zeilen-sweep.mjs";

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

  it("une PHRASE et un CHAMP ne se rangent pas ensemble : ils ne se réparent pas pareil", () => {
    // Neuvième calibrage. Le texte d'un `title=`, d'un `placeholder=` ou d'un
    // `aria-label=` n'est pas le CONTENU de l'élément : un champ ne passe
    // jamais à la ligne, il tronque, et un pictogramme d'un caractère ne
    // s'écrase pas en phrase verticale. Les deux familles restent comptées.
    const phrases = neu.faelle.filter((f) => f.art === "ohne_boden");
    const felder = neu.faelle.filter((f) => f.art === "feld_ohne_boden");
    const ohneBelang = neu.faelle.filter((f) => f.art === "ohne_belang");
    expect(phrases.length + felder.length + ohneBelang.length,
      "les trois familles réunies ne font plus le compte")
      .toBe(neu.summe.ohneBoden + neu.summe.feldOhneBoden + neu.summe.ohneBelang);

    // LE SANS OBJET DIT POURQUOI IL EST SANS OBJET. Un cas rangé là sans son
    // motif reviendrait sous les yeux de la prochaine fenêtre comme une dette.
    for (const f of ohneBelang) {
      expect(f.urteil, "un cas sans objet qui ne dit pas pourquoi").toBeTruthy();
    }
    for (const f of felder) {
      expect(f.text, "un cas rangé en CHAMP sans texte dans un attribut")
        .toMatch(/(?:title|placeholder|aria-label|alt|data-l)\s*=/);
    }
    for (const f of phrases) {
      expect(f.text, "un cas rangé en PHRASE dont le texte n'est qu'un attribut")
        .not.toMatch(/^[^>]*(?:placeholder|aria-label)\s*=\s*\{?\s*tt\([^)]*\)\s*\}?\s*\/?>?$/);
    }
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
    for (const f of neu.faelle.filter((x) => /ohne_boden$|ohne_belang/.test(x.art))) {
      expect(f.reihe, "un cas sans sa rangée ne se corrige pas").toBeTruthy();
      expect(f.spalte).toBeTruthy();
      expect(f.zeile).toBeGreaterThan(0);
    }
  });

  it("chaque cas nomme son fichier, sa ligne et ce qui le rend possible", () => {
    for (const f of neu.faelle) {
      expect(f.datei).toMatch(/^src\//);
      expect(typeof f.zeile).toBe("number");
      expect(["ohne_boden", "feld_ohne_boden", "ohne_belang", "feste_breite"]).toContain(f.art);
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

  it("LE BALAYAGE PARESSEUX REND LES MÊMES CAS QUE L'EXHAUSTIF, à la ligne près", () => {
    // HUITIÈME CALIBRAGE, 01.10.2026. Le balayage mettait 148 secondes sur la
    // feuille fusionnée, trop pour la chaîne. Deux gaspillages ont été
    // retirés : trois résolutions là où une suffit, et une résolution lancée
    // avant de savoir si la ligne pouvait seulement devenir un cas.
    //
    // UN CALCUL QU'ON NE FAIT PAS PARCE QUE SON RÉSULTAT NE PEUT RIEN CHANGER
    // N'EST PAS UNE MESURE PERDUE — mais cela se PROUVE, sinon c'est une
    // promesse. Aucun cas ne doit apparaître ni se déplacer par rapport au
    // registre. Les disparitions, elles, sont permises : ce sont les
    // réparations.
    if (!alt || !Array.isArray(alt.faelle)) return;
    // L'IDENTITÉ D'UN CAS EST SON LIEU, pas son étiquette : le neuvième
    // calibrage range désormais les CHAMPS à part des PHRASES, et un même cas
    // peut donc changer de famille sans avoir bougé d'un caractère.
    //
    // ET SON LIEU N'EST PAS SON NUMÉRO DE LIGNE. Mesuré le 02.10 : ce témoin
    // a rougi sur le socle en annonçant deux cas « déplacés » qui n'avaient
    // pas bougé d'un caractère ; les autres fenêtres avaient simplement
    // ajouté des lignes PLUS HAUT dans `App.jsx`, et `8458` était devenu
    // `8493`. Un garde qui rougit à chaque fusion d'autrui est un garde qu'on
    // finit par ignorer, et c'est exactement le reproche que j'ai fait au
    // critère de l'agent le matin même.
    //
    // Le lieu est donc le FICHIER, la RANGÉE, la COLONNE et le TEXTE de la
    // ligne. Le texte survit à tout ajout au-dessus de lui, et il distingue
    // deux cas du même couple dans le même fichier. S'il change, la ligne a
    // changé en substance, et le garde a raison de le dire.
    const nom = (f) => `${f.datei}|${f.reihe}>${f.spalte}|${(f.text || "").trim()}`;
    const vorher = new Set(alt.faelle.map(nom));
    const neue = neu.faelle.filter((f) => !vorher.has(nom(f)))
      .map((f) => `${f.datei}:${f.zeile} ${f.reihe}>${f.spalte}`);
    expect(neue, "un cas apparaît ou change de rangée ; si c'est un calibrage, "
      + "régénérer le registre DANS le même commit et dire lesquels").toEqual([]);
  });

  it("le registre s'écrit, pour que la prochaine fusion ait un point de comparaison", () => {
    const AUS = artefaktZiel(REGISTRE);   // 28.10.2026 : fichier suivi seulement avec ERZEUGEN=1
    fs.mkdirSync(path.dirname(AUS), { recursive: true });
    fs.writeFileSync(AUS, JSON.stringify(neu, null, 1));
    const relu = JSON.parse(fs.readFileSync(AUS, "utf8"));
    expect(relu.summe).toEqual(neu.summe);
    expect(relu.quelle).toBe("scripts/v10/gardes/flex-zeilen-sweep.mjs");
  });
});

describe("le classement du texte, ligne par ligne", () => {
  // Neuvième calibrage, éprouvé sur les lignes RÉELLES qui l'ont provoqué.
  const cas = [
    ['<span className="wm-warn" title={tt("Hinweis: Zertifikat prüfen")}>⚠</span>', "ohne_belang"],
    ['<input className="inp nc-rueck-g" placeholder={tt("Grund (Pflicht)")}', "attribut"],
    ['<input className="inp ze-inp" type="time" aria-label={tt("Ist von")}', "attribut"],
    ['<button className="btn-dark" onClick={addB}>{I.plus}<span>{tt("Baustelle")}</span></button>', "inhalt"],
    ['<span className="sec-t">{tt("DATENCENTER")}</span>', "inhalt"],
    ['<div className="grow" />', null],
    // 02.10 : un libellé passé par une VARIABLE reste un libellé. Celui-ci
    // était rangé parmi les champs, parce que le seul `tt(` littéral est dans
    // l'attribut et que celui du contenu porte une variable.
    ['<div className="mainbar-t" data-anker="x" title={tt(label)}>{tt(label)}</div>', "inhalt"],
  ];

  it("une phrase, un attribut, un signe seul et rien du tout se distinguent", () => {
    for (const [zeile, attendu] of cas) {
      expect(textArt(zeile), zeile.slice(0, 60)).toBe(attendu);
    }
  });

  it("un pictogramme de deux unités UTF-16 reste UN signe", () => {
    // `"🗄".length` vaut 2 : compter les unités au lieu des points de code
    // ferait d'un pictogramme un contenu de deux caractères.
    expect(textArt('<span className="sec-n">🗄</span>')).toBe("ohne_belang");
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
