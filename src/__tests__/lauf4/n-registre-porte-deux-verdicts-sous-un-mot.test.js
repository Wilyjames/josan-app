// ============================================================
//  LAUF 4 · LE REGISTRE PORTE DEUX VERDICTS SOUS UN MEME MOT
//  (25.10.2026 — LOI ㉖, nee de la lecture de travers du 24.10 au soir)
//
//  CE QUI S'EST PASSE. Deux fenetres — la pose et la coordination — ont lu
//  `src/diagnose/gate-sweep.json` et en ont tire deux conclusions opposees sur
//  la MEME cellule : `materialRepository.qrEinzelKategorieSetzen`, contrôle
//  IDEMPOTENCE, `stand:"gruen"` et `banc.stand:"FAIL"`. Chacune avait raison :
//  les deux champs ne mesurent pas la meme chose.
//
//    · `stand` (+ `zeile`, `beleg`) est la colonne CODE, calculee sur la
//      SOURCE DU JOUR par gruen()/rot()/ohne() — scripts/v10/gardes/gate-sweep.mjs:1086-1090 ;
//    · `banc.stand` / `ecran.stand` sont la colonne JOUEE, relue des fichiers
//      BEWEIS-BANC-<jour>.jsonl et BEWEIS-<jour>.jsonl, c'est-a-dire le verdict
//      d'une COURSE PASSEE — assemblage en deux temps a
//      scripts/v10/lauf4/register-spalten.mjs:1398-1404, SEITEN a la l.122.
//
//  Une regeneration ne les reconcilie pas : elle recalcule la colonne CODE et
//  RELIT les memes fichiers de preuve. Seul un REJEU du banc rafraichit la
//  colonne jouee.
//
//  CE BANC NE RENOMME RIEN — le generateur et son artefact sont a la pose, et
//  renommer un champ touche tous ses lecteurs : c'est un lot, avec sa chaine et
//  sa suite. Ce banc tient la DETTE ouverte et nommee, pour qu'elle ne se
//  reperde pas, et pour que le jour ou l'une des quatre choses bouge, quelqu'un
//  le sache :
//    ① les deux vocabulaires ne se chevauchent pas — c'est, tant que les deux
//      champs s'appellent `stand`, la SEULE chose qui permette de les distinguer ;
//    ② le detecteur de peremption est mort, et le banc le DIT au lieu de rendre
//      un zero : « un trou se montre comme un trou » (register-spalten.mjs:755-768) ;
//    ③ `gesteEmpreinte` ne regarde pas la source de la porte — mesure, pas
//      estimation : un verrou pose dans la porte ne perimerait aucune preuve ;
//    ④ tout verdict joue cite sa preuve : sans `datei`+`zeile`, la colonne
//      jouee serait une affirmation qu'on ne peut pas aller verifier.
//
//  AUCUN COMPTE DE L'ARTEFACT N'EST EPINGLE ICI. Le registre se regenere ; un
//  banc qui fixerait ses 89 contradictions rougirait a la prochaine pose sans
//  rien apprendre a personne. Ce qui est epingle, c'est ce qui doit rester VRAI
//  quelle que soit la generation.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import {
  RACINE, BEWEIS_ORDNER, SEITEN, DATEI_MUSTER, KONTROLLEN,
  PASS, FAIL, BLOCKED, OFFEN, gesteEmpreinte,
} from "../../../scripts/v10/lauf4/register-spalten.mjs";

const SWEEP = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
const CELLULES = SWEEP.tore.flatMap((t) => KONTROLLEN.map((k) => ({ porte: t.porte, kontrolle: k, c: t.kontrollen[k] })).filter((x) => x.c));

/** Le vocabulaire de la colonne CODE, tel que le generateur l'ecrit. */
const CODE_WORTE = ["gruen", "rot", "ohne"];
/** Le vocabulaire des colonnes JOUEES, tel que le registre les remplit. */
const SPIEL_WORTE = [PASS, FAIL, BLOCKED, OFFEN, "ohne Objekt"];

/** Les lignes de preuve d'un cote, telles que le disque les rend. */
function preuves(seite) {
  const dir = join(RACINE, BEWEIS_ORDNER);
  const muster = DATEI_MUSTER[seite];
  const raus = { dateien: 0, zeilen: 0, mitEmpreinte: 0, clefs: new Set() };
  if (!existsSync(dir)) return raus;
  for (const name of readdirSync(dir).sort()) {
    if (!muster.test(name)) continue;
    raus.dateien += 1;
    for (const l of readFileSync(join(dir, name), "utf8").split("\n")) {
      const t = l.trim();
      if (!t) continue;
      let z;
      try { z = JSON.parse(t); } catch { continue; }
      raus.zeilen += 1;
      for (const k of Object.keys(z)) raus.clefs.add(k);
      if (z.empreinte) raus.mitEmpreinte += 1;
    }
  }
  return raus;
}

describe("LAUF 4 · gate-sweep.json : deux verdicts sous un meme mot (LOI ㉖)", () => {
  it("① les deux vocabulaires ne se chevauchent JAMAIS : c'est tout ce qui distingue les deux `stand`", () => {
    const code = new Set();
    const spiel = new Set();
    for (const { c } of CELLULES) {
      if (c.stand !== undefined) code.add(c.stand);
      for (const s of SEITEN) if (c[s] && c[s].stand !== undefined) spiel.add(c[s].stand);
    }
    expect([...code].sort(), "la colonne CODE n'ecrit que gruen/rot/ohne").toEqual([...code].filter((x) => CODE_WORTE.includes(x)).sort());
    expect([...spiel].sort(), "les colonnes JOUEES n'ecrivent que PASS/FAIL/BLOCKED/nicht gespielt/ohne Objekt").toEqual([...spiel].filter((x) => SPIEL_WORTE.includes(x)).sort());
    const gemeinsam = [...code].filter((x) => spiel.has(x));
    expect(gemeinsam,
      "DEUX MESURES SOUS UN MEME MOT : tant que la cellule et sa sous-cellule s'appellent toutes deux « stand », "
      + "seule la difference de vocabulaire empeche un lecteur de prendre l'une pour l'autre. Un mot commun "
      + "rendrait la confusion indetectable a l'oeil. Le remede est de NOMMER (stand -> codeStand, ou "
      + "banc.stand -> banc.lauf), pas d'elargir ce banc.").toEqual([]);
  });

  it("② le detecteur de peremption est mort sur tout le corpus, et ce banc le DIT", () => {
    const bilan = SEITEN.map((s) => ({ seite: s, ...preuves(s) }));
    const zeilen = bilan.reduce((n, b) => n + b.zeilen, 0);
    const mit = bilan.reduce((n, b) => n + b.mitEmpreinte, 0);
    const resume = bilan.map((b) => `${b.seite} : ${b.dateien} fichier(s), ${b.zeilen} ligne(s), ${b.mitEmpreinte} avec une empreinte`).join(" | ");
    expect(zeilen, `le corpus de preuves est vide — il n'y a plus rien a dater (${resume})`).toBeGreaterThan(1000);
    // Le seul detecteur de peremption est `veraltet` (register-spalten.mjs:291) :
    //   !!z.empreinte && z.empreinte !== gesteEmpreinte(g)
    // Mesure du 25.10.2026 : banc 28 fichiers / 6 781 lignes / 0 empreinte ;
    // ecran 2 fichiers / 12 lignes / 0 empreinte. La clef `empreinte` n'est pas
    // meme dans les clefs du corpus. `!!z.empreinte` est donc faux partout : le
    // detecteur court-circuite, et AUCUNE preuve ne peut se dire perimee.
    //
    // CETTE CLAUSE NE CELEBRE PAS CE ZERO, ELLE LE TIENT A DECOUVERT. Elle
    // rougit le jour ou une partie seulement des lignes porte une empreinte :
    // alors le detecteur se reveille a moitie, et le lecteur devra verifier
    // qu'il MORD avant de croire ce qu'il dit. Un detecteur qui ne parle jamais
    // et un detecteur qui parle partout sont tous deux lisibles ; c'est l'entre-deux
    // qui mentirait.
    expect(mit === 0 || mit === zeilen,
      `PEREMPTION A MOITIE REVEILLEE : ${mit} ligne(s) sur ${zeilen} portent une empreinte (${resume}). `
      + "Relire `veraltet` (register-spalten.mjs:291) et verifier qu'il mord : jusqu'ici il ne pouvait pas parler. "
      + "Une empreinte qui n'est ecrite nulle part n'est pas une garde — ou la ligne de preuve la porte, ou le "
      + "detecteur s'en va et le registre DIT qu'il ne sait pas dater.").toBe(true);
    if (mit === 0) expect(bilan.every((b) => !b.clefs.has("empreinte")),
      "la clef `empreinte` existe dans le corpus mais aucune ligne ne la remplit : ce n'est plus une garde morte, "
      + "c'est une garde vide — a relire d'urgence.").toBe(true);
  });

  it("③ `gesteEmpreinte` ne regarde pas la source de la porte : un verrou pose dans la porte ne perime rien", () => {
    const geste = { id: "2026-11-26|gf|passage|x#kontrolle", tor: "materialRepository.qrEinzelKategorieSetzen",
      kontrollen: ["DOUBLE CLICK", "IDEMPOTENCE"], deckt: ["a", "b"] };
    const nu = gesteEmpreinte(geste);
    // Les TROIS seules choses qui la font bouger — mesurees, pas supposees.
    expect(gesteEmpreinte({ ...geste, tor: "materialRepository.andereTuer" }), "le tor compte").not.toBe(nu);
    expect(gesteEmpreinte({ ...geste, kontrollen: ["DOUBLE CLICK"] }), "les clefs de kontrollen comptent").not.toBe(nu);
    expect(gesteEmpreinte({ ...geste, deckt: ["a"] }), "deckt compte").not.toBe(nu);
    // Et tout le reste la laisse identique : l'acteur, le jour, le monde, l'id,
    // l'ordre des contrôles, l'ordre de deckt. La SOURCE de la porte n'y figure
    // meme pas comme candidat.
    for (const [champ, wert] of [["id", "autre"], ["akteur", "chefin"], ["tag", "2026-12-24"], ["welt", "w9"], ["quelle", "banc"]])
      expect(gesteEmpreinte({ ...geste, [champ]: wert }), `${champ} ne doit pas entrer dans l'empreinte`).toBe(nu);
    expect(gesteEmpreinte({ ...geste, kontrollen: ["IDEMPOTENCE", "DOUBLE CLICK"] }), "l'ordre des contrôles ne compte pas").toBe(nu);
    expect(gesteEmpreinte({ ...geste, deckt: ["b", "a"] }), "l'ordre de deckt ne compte pas").toBe(nu);
    // CONSEQUENCE, et c'est la mesure qui la porte : la garde que le lot GS①
    // a posee le 24.10 dans src/modules/material/repository.js:1775-1777 ne
    // change ni le tor, ni les clefs de kontrollen, ni deckt. L'empreinte du
    // geste serait restee la MEME. Meme nourri d'empreintes, `veraltet` ne
    // verrait pas une porte reparee. Dater une preuve par la DECLARATION de ce
    // qu'on a joue ne dit rien du CODE qu'on a joue.
  });

  it("④ tout verdict joue cite sa preuve : fichier et ligne, sans exception", () => {
    const sansCitation = [];
    let gespielt = 0;
    for (const { porte, kontrolle, c } of CELLULES)
      for (const s of SEITEN) {
        const b = c[s];
        if (!b || ![PASS, FAIL, BLOCKED].includes(b.stand)) continue;
        gespielt += 1;
        const bw = b.beweis || {};
        if (!bw.datei || !bw.zeile) sansCitation.push(`${porte} · ${kontrolle} · ${s} = ${b.stand}`);
      }
    expect(gespielt, "aucun verdict joue dans le registre : le corpus ou le registre est vide").toBeGreaterThan(1000);
    expect(sansCitation.slice(0, 12),
      `${sansCitation.length} verdict(s) joue(s) sur ${gespielt} ne citent pas la ligne de preuve qui les a produits. `
      + "Un verdict sans sa citation ne se verifie pas : c'est ce qui rendrait les contradictions entre les deux "
      + "colonnes illisibles au lieu de simplement surprenantes.").toEqual([]);
  });
});
