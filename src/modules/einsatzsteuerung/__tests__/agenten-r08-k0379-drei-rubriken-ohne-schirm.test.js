// ============================================================
//  AGENT R08 — LES TROIS RUBRIQUES QUE K-0379 LAISSAIT SANS PREUVE.
//
//  CE QUI A FAIT NAITRE CE BANC. Le 29.08, neuf rubriques R08 sont sorties de
//  la file en `art:'bericht'` — donc comptees VERTES — alors que leur propre
//  texte avouait n'avoir jamais ete jouee a l'ecran : la machine etait sous le
//  seuil de prudence K-0183 et le worker, avec raison, n'a lance aucun Chrome.
//  K-0379 a depose le fait et pose la question au juge, verbatim :
//    « Si le juge estime qu'une lecture de code suffisait pour telle rubrique,
//      qu'il le dise et le trace : ce sera une decision, pas un oubli. »
//  Six ticks de MESURE ont ensuite re-mesure la memoire et remis le dossier de
//  cote — c'etait leur role, la decision n'etait pas la leur.
//
//  LA DECISION, TRACEE ICI. Sur les sept rubriques restantes, TROIS enoncent un
//  fait dont l'ecran n'est pas le juge naturel : elles parlent de ce que le code
//  CONTIENT ou NE CONTIENT PAS. Pour celles-la un ecran est plus FAIBLE qu'une
//  lecture — il montre qu'on n'a pas rencontre de chemin d'ecriture, jamais
//  qu'il n'en existe aucun. Ce banc les prouve donc structurellement, et
//  surtout il les prouve A CHAQUE FOIS : une lecture de code se perime au
//  commit suivant, un banc non.
//    · A1  (K-0354) « le Mitarbeiter LIT son plan et ne l'ecrit jamais »
//    · A12 (K-0301) « la porte juge a la date de la SCHICHT, jamais aujourd'hui »
//    · A8  (K-0273) « le sperrText existe en six langues »
//
//  LES QUATRE AUTRES RESTENT DUES A L'ECRAN, et ce banc ne les touche pas :
//  A4/K-0318 (la dedup de notification tient dans un Set porte par un useRef —
//  un remontage le vide, et cela ne se voit qu'en courant), A7/K-0336 (la
//  convergence par le filet 15 s : une affaire de temps reel), A3/K-0345 (le
//  cycle de vie d'une Schicht) et clause28/K-0358 (« un message doit
//  apparaitre » — une apparition se constate).
//
//  RIEN N'EST AFFIRME DE MEMOIRE : les bornes des fonctions sont retrouvees a
//  la lecture, jamais des numeros de ligne en dur — ceux du 29.08 avaient deja
//  bouge de 380 lignes quand ce banc a ete ecrit.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8").split(/\r?\n/);

/** Les bornes d'une fonction de haut niveau, retrouvees a la lecture. */
function corpsDe(nom) {
  const estEntete = (l) => /^\s*function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(l);
  const debut = APP.findIndex((l) => {
    const m = estEntete(l);
    return m && m[1] === nom;
  });
  expect(debut, `fonction ${nom} introuvable dans App.jsx`).toBeGreaterThan(-1);
  let fin = APP.length;
  for (let i = debut + 1; i < APP.length; i++) if (estEntete(APP[i])) { fin = i; break; }
  return { debut, fin, lignes: APP.slice(debut, fin) };
}

describe("R08 · A1 (K-0354) — le Mitarbeiter lit son plan, il ne l'ecrit jamais", () => {
  it("MA ne nomme `updateWeek` que pour le passer au materiel, sous `nurLesen`", () => {
    const { lignes } = corpsDe("MA");
    const vues = lignes
      .map((l, i) => ({ l, i }))
      .filter(({ l }) => /updateWeek/.test(l));
    // Deux mentions et pas une de plus : la signature qui le RECOIT, et l'unique
    // transmission au sous-panneau materiel. Aucun appel dans le corps propre.
    expect(vues).toHaveLength(2);
    expect(vues[0].i, "la 1re mention doit etre la signature").toBe(0);
    expect(vues[1].l).toMatch(/MaterialMaBereich|updateWeek=\{updateWeek\}/);
    expect(vues[1].l, "la transmission doit rester bridee par nurLesen").toMatch(/nurLesen=\{nurLesen\}/);
    // Et jamais un appel : `updateWeek(` n'apparait nulle part dans MA.
    expect(lignes.slice(1).some((l) => /updateWeek\s*\(/.test(l))).toBe(false);
  });

  it("MaPlan ne porte aucun chemin d'ecriture", () => {
    const { lignes } = corpsDe("MaPlan");
    for (const interdit of ["updateWeek", "writeWeek", "planungRepository", "setData"]) {
      const fautes = lignes.filter((l) => l.includes(interdit));
      expect(fautes, `MaPlan ne doit pas connaitre ${interdit}`).toEqual([]);
    }
  });
});

describe("R08 · A12 (K-0301) — la porte juge a la date de la Schicht, jamais aujourd'hui", () => {
  const ASSISTENT = readFileSync("src/lib/planungsAssistent.js", "utf8");

  it("les chemins d'ecriture du Wochenplan datent par `dayDate(week.monday, …)`", () => {
    const portes = APP.filter((l) => /\btuer:\s*\(ma/.test(l));
    // Les deux portes d'App.jsx : la saisie d'une cellule, et « Team vom Vortag ».
    expect(portes.length).toBeGreaterThanOrEqual(2);
    for (const l of portes) {
      expect(l, "la date vient du jour reel de la cellule").toMatch(/dayDate\(\s*week\.monday\s*,/);
      expect(l, "aucune porte ne doit dater a aujourd'hui").not.toMatch(/new Date\(\s*\)/);
    }
  });

  it("le Planungs-Assistent date lui aussi a la Schicht", () => {
    expect(ASSISTENT).toMatch(/const\s+datum\s*=\s*week\s*&&\s*week\.monday\s*\?\s*dayDate\(\s*week\.monday\s*,\s*tag\s*\)/);
  });
});

describe("R08 · A8 (K-0273) — le sperrText existe en six langues", () => {
  const LANGUES = ["fr", "en", "tr", "pl", "ro"]; // + `de`, langue SOURCE des clefs.
  // Les motifs sont lus la ou la porte les EMET, jamais recopies de memoire :
  // le 03.09 le motif de disponibilite s'ecrit « nicht verfügbar », avec son
  // trema — c'est cette forme-la, et pas sa transcription, qui doit etre traduite.
  const MOTIFS = ["Kein Mitarbeiter mit diesem Namen", "Krank", "Urlaub genehmigt",
    "in Schulung", "nicht verfügbar", "Dokument"];

  const I18N = readFileSync("src/i18n.auto.js", "utf8").split(/\r?\n/);
  const debuts = [];
  I18N.forEach((l, i) => {
    const m = /^\s{2}"([a-z]{2})"\s*:\s*\{/.exec(l);
    if (m && LANGUES.includes(m[1]) && !debuts.some(([n]) => n === m[1])) debuts.push([m[1], i]);
  });
  const langueDe = (i) => {
    let cur = null;
    for (const [n, d] of debuts) if (d <= i) cur = n;
    return cur;
  };

  it("les cinq blocs de langue existent dans le fichier genere", () => {
    expect(debuts.map(([n]) => n).sort()).toEqual([...LANGUES].sort());
  });

  it.each(MOTIFS)("« %s » est traduit dans les cinq langues non-allemandes", (motif) => {
    const vues = new Set();
    I18N.forEach((l, i) => {
      if (l.trimStart().startsWith(JSON.stringify(motif) + ":")) vues.add(langueDe(i));
    });
    expect([...vues].filter(Boolean).sort()).toEqual([...LANGUES].sort());
  });

  it("aucun site d'appel de `sperrText` ne se contente de l'identite par defaut", () => {
    const sites = [
      ...APP.map((l, i) => ({ f: "App.jsx", i, l })),
      ...readFileSync("src/modules/einsatzsteuerung/logic.js", "utf8")
        .split(/\r?\n/).map((l, i) => ({ f: "logic.js", i, l })),
    ].filter(({ l }) => /\bsperrText\(/.test(l)
      && !/export const sperrText/.test(l) && !/^\s*\*/.test(l));
    expect(sites.length).toBeGreaterThanOrEqual(9);
    for (const { f, i, l } of sites) {
      expect(l, `${f}:${i + 1} doit passer tt a sperrText`).toMatch(/sperrText\([^)]*,\s*tt\b/);
    }
  });
});
