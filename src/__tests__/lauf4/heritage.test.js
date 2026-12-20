// ============================================================
//  LAUF 4 · L'HÉRITAGE DES TESTS PASSÉS (Wortlaut 543, tempéré par 546).
//
//  PROPRIÉTAIRE : lot K8 (l'héritage des tests passés), qui l'a conçu et a
//  choisi ses assertions. Posé au commit `d06491ad2`, « LAUF 4 K8 :
//  l'héritage des tests passés placé ». Un autre lot peut le tenir vert
//  entre deux trains et y toucher pour cela : il en est alors le GARDIEN
//  MÉCANIQUE, pas le propriétaire, et l'INTENTION des assertions reste à K8.
//  La distinction est écrite ici parce que le fichier ne la disait pas, et
//  qu'une propriété tacite a déjà coûté trois trains de collisions ailleurs.
//
//  CE QUE CE BANC LIT, puisque son titre nomme une idée et non des fichiers :
//    · docs/AUTOPILOT/VT2609/LAUF-4/HERITAGE-LAUF-4.json (le relevé) ;
//    · HERITAGE-INVARIANTS-LAUF-4.json et LECONS-ECRAN-LAUF-4.json ;
//    · docs/TEST-ULTIME/REGISTRE-DEFAUTS.md (les numéros de la série n) ;
//    · les bancs `n<NNN>-*.test.js` PRÉSENTS SUR LE DISQUE, et les .jsonl de
//      BEFUNDE que `quellen` nomme ;
//    · src/diagnose/gate-sweep.json et le code que les lignes citent.
//  Il n'écrit rien : c'est un juge, et tous ses comptes se mesurent sur le
//  disque à l'instant du jeu.
//
//  LA BORNE EST UNE DÉCISION, PAS UNE MESURE, et c'est le seul point par où
//  ce banc peut rester vert sur un périmètre faux. `quellen[n-baenke].max_n`
//  sépare les bancs de l'HÉRITAGE de ceux écrits PENDANT le lauf ; elle est
//  lue dans les données, et rien ailleurs ne la garde. La relever
//  reclasserait en « hérités » des correctifs de ce lauf sans qu'une seule
//  assertion rougisse. Qui la change doit dire d'où elle vient.
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §1 bis.
//  Wortlaut 543 : « apprend egalement de tout les test qui ont deja ete fait
//  dans l app ». Wortlaut 546 : « les test passé ne doivent pas trop
//  influencer puique le code a tellement evoluer ».
//
//  HERITAGE-LAUF-4.json porte une ligne par scénario passé et par défaut
//  passé : son geste, son rattachement à l'histoire ou à un élément de
//  l'inventaire, ou le motif écrit qui l'écarte. Ce banc garde quatre règles :
//    1. aucune ligne sans geste ni motif ;
//    2. aucun défaut consigné sans sa ligne (bancs n<NNN> sur disque, BEFUNDE) ;
//    3. chaque geste « regression » est conforme au schéma, se termine par
//       « #regression », ne renvoie (nach) qu'aux gestes du lot, et sert une ligne ;
//    4. le chemin de code qu'une ligne garde existe encore aujourd'hui
//       (le fichier, et le symbole relevé à la pose).
//  Il garde aussi HERITAGE-INVARIANTS-LAUF-4.json (chaque invariant jouable ou
//  périmé avec sa preuve) et LECONS-ECRAN-LAUF-4.json (chaque piège a son
//  contrôle).
//  12.10.2026 — CE FICHIER S'APPELAIT `INVARIANTS-LAUF-4.json`, à une lettre
//  de `INVARIANTEN-LAUF-4.json` (lot M7, les invariants du soir que le moteur
//  évalue). Deux documents voisins par le nom et différents par la nature — ici
//  l'héritage DÉCRIT, là le juge EXÉCUTÉ — se confondent à la lecture comme au
//  tri alphabétique. Renommé sur demande de Proprietaire, dans la famille de son
//  frère `HERITAGE-LAUF-4.json` et de ce banc.
//  Fenêtre : les 21 jours (26.11 au 16.12.2026) et les sept jours d'hiver
//  ciblés (décision de Proprietaire du 11.10.2026 au soir), lus dans le schéma.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, basename } from "node:path";
import { pruefeGeste, liesDrehbuch, imFenster, DREHBUCH_DIR, RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const LAUF4 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
const lies = (n) => JSON.parse(readFileSync(join(LAUF4, n), "utf8"));
const HERITAGE = lies("HERITAGE-LAUF-4.json");
const INVARIANTS = lies("HERITAGE-INVARIANTS-LAUF-4.json");
const LECONS = lies("LECONS-ECRAN-LAUF-4.json");

const ENTSCHEIDUNGEN = ["histoire", "element", "geste", "ecarte"];
const MOTIFS = ["perime", "doublon", "instrument", "monde", "question", "hors-app", "retire"];
// Les verdicts du contrôle dans le code. « defaut-a-jouer » est celui des
// constats que l'exécution a confirmés et que Proprietaire a décidé de traiter
// après le LAUF 4 : le test les JOUE, il ne les répare pas.
const VERDICTS = ["corrige", "present", "partiel", "disparu", "pas-un-defaut-de-l-app", "indecis", "defaut-a-jouer"];
// 12.10.2026 (cas ⑫) : le registre de la série n, lu pour que le numéro
// annoncé par un `korrektur` ne soit pas un numéro inventé.
const REGISTRE = readFileSync(join(RACINE, "docs", "TEST-ULTIME", "REGISTRE-DEFAUTS.md"), "utf8");

function regressionGesten() {
  const out = [];
  for (const datei of readdirSync(DREHBUCH_DIR).filter((n) => n.endsWith(".regression.json")).sort()) {
    const inhalt = JSON.parse(readFileSync(join(DREHBUCH_DIR, datei), "utf8"));
    for (const g of inhalt.gesten) out.push({ datei, g });
  }
  return out;
}

// Un dossier de lot daté `<nom>-MMJJ` créé APRÈS le relevé du 11.10.2026 ne
// peut pas porter de banc hérité : son préfixe `n<chiffre>-` y nomme le LOT
// (ex. `n1-reseau-1213/n1-…`, lot N1 du 13.12), pas un numéro de défaut.
const RELEVE_MMJJ = 1011;
const lotApresReleve = (nom) => { const m = nom.match(/-(\d{2})(\d{2})$/); return !!m && Number(m[1] + m[2]) > RELEVE_MMJJ && Number(m[1]) <= 12; };

// n°66 (C3 NP-1220) : un NOM de paie n'est jamais ouvert ni parcouru (exclu par le nom AVANT la lecture, compté dans chaque cas).
const PAIE_NOM = /lohn|AbwesenheitenView|vertretungQuelle|(^|\/)woche\.js$|maLohnSicht|lohnPruefung/i;
function nBaenkeAufDisk(dir = join(RACINE, "src"), acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules") continue;
    const p = join(dir, e.name);
    if (PAIE_NOM.test(p.slice(RACINE.length + 1))) continue;
    if (e.isDirectory() && lotApresReleve(e.name) && /^n\d+-/.test(e.name)) continue;
    if (e.isDirectory()) nBaenkeAufDisk(p, acc);
    else if (/^n\d+-.+\.test\.js$/.test(e.name)) acc.push(p.slice(RACINE.length + 1).split("\\").join("/"));
  }
  return acc;
}

function inventar() {
  const sa = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "seiten-abdeckung.json"), "utf8"));
  const gs = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
  const out = new Set(gs.tore.map((t) => `tor:${t.porte}`));
  for (const z of sa.zeilen) { out.add(`funktion:${z.szenario}`); for (const teil of String(z.szenario).split(" · ")) out.add(`funktion:${teil}`); }
  return out;
}

const jsonlZeilen = (rel) => readFileSync(join(RACINE, rel), "utf8").split("\n").filter((l) => l.trim()).length;

describe("LAUF 4 · héritage des tests passés (Wortlaut 543 et 546)", () => {
  const zeilen = HERITAGE.zeilen;
  const parId = new Map(zeilen.map((z) => [z.id, z]));

  it("① chaque ligne a un id unique, une sorte, une décision connue", () => {
    expect(zeilen.length).toBeGreaterThan(0);
    expect(parId.size).toBe(zeilen.length);
    for (const z of zeilen) {
      expect(["szenario", "defaut"], z.id).toContain(z.art);
      expect(ENTSCHEIDUNGEN, z.id).toContain(z.entscheidung);
      expect(typeof z.quelle === "string" && z.quelle.length > 0, `${z.id} : quelle`).toBe(true);
      expect(typeof z.titel === "string" && z.titel.length > 0, `${z.id} : titel`).toBe(true);
    }
  });

  it("② aucune ligne sans geste ni motif", () => {
    const geste = new Set(regressionGesten().map(({ g }) => g.id));
    for (const z of zeilen) {
      if (z.entscheidung === "ecarte") {
        expect(MOTIFS, `${z.id} : code du motif`).toContain(z.motif && z.motif.code);
        expect((z.motif.texte || "").length > 10, `${z.id} : le motif est écrit`).toBe(true);
        if (z.motif.code === "doublon") {
          const ziel = parId.get(z.motif.doublon_de);
          expect(ziel, `${z.id} : doublon de ${z.motif.doublon_de}, absent`).toBeTruthy();
          expect(ziel.entscheidung, `${z.id} : doublon d'une ligne elle-même écartée`).not.toBe("ecarte");
        }
        if (z.motif.code === "perime") expect((z.motif.preuve || "").length > 5, `${z.id} : périmé sans preuve`).toBe(true);
        continue;
      }
      expect(/^\d{4}-\d{2}-\d{2}$/.test(z.tag || "") && imFenster(z.tag), `${z.id} : jour ${z.tag} dans les 21 jours ou les jours d'hiver`).toBe(true);
      expect(typeof z.profil === "string" && z.profil.length > 0, `${z.id} : profil`).toBe(true);
      expect((z.pruefen || "").length > 5, `${z.id} : ce qu'on lit pour prouver`).toBe(true);
      expect(Array.isArray(z.code) && z.code.length > 0, `${z.id} : le chemin de code d'aujourd'hui`).toBe(true);
      if (z.entscheidung === "geste") expect(geste.has(z.geste), `${z.id} : geste ${z.geste} absent des fichiers regression`).toBe(true);
      if (z.entscheidung === "histoire") expect(/^DREHBUCH-14-TAGE\.json#\d{4}-\d{2}-\d{2}\/[a-z]+\/\d+$/.test(z.rattache || ""), `${z.id} : rattache ${z.rattache}`).toBe(true);
      if (z.entscheidung === "element") expect(/^(funktion|tor):/.test(z.rattache || ""), `${z.id} : rattache ${z.rattache}`).toBe(true);
    }
  });

  it("③ le rattachement à l'histoire vise une ligne qui existe dans le Drehbuch v3", () => {
    const d = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "DREHBUCH-14-TAGE.json"), "utf8"));
    const refs = new Set();
    for (const t of d.tage) for (const [p, arr] of Object.entries(t.profile)) arr.forEach((_, i) => refs.add(`DREHBUCH-14-TAGE.json#${t.datum}/${p}/${i}`));
    for (const z of zeilen.filter((x) => x.entscheidung === "histoire")) expect(refs.has(z.rattache), `${z.id} : ${z.rattache}`).toBe(true);
  });

  it("④ le rattachement à un élément vise une fonction ou une porte de l'inventaire", () => {
    const elemente = inventar();
    for (const z of zeilen.filter((x) => x.entscheidung === "element")) expect(elemente.has(z.rattache), `${z.id} : ${z.rattache}`).toBe(true);
  });

  it("⑤ aucun défaut consigné sans sa ligne, et les comptes se lisent dans les fichiers, jamais dans un chiffre écrit", () => {
    // Un banc qui garde un chiffre périmé mentirait deux fois : il dirait vrai
    // d'un fichier qui a changé, et il tairait ce qui est arrivé depuis. Tous
    // les comptes ci-dessous se mesurent donc sur le disque à l'instant du jeu.
    // `max_n` n'est pas un compte mais la BORNE du relevé : les bancs n<NNN>
    // écrits après lui appartiennent aux défauts trouvés PENDANT le lauf, pas
    // à l'héritage des tests passés. Le banc le prouve des deux côtés.
    const quelle = HERITAGE.quellen.find((q) => q.id === "n-baenke");
    const max = quelle.max_n;
    const bancAlle = new Set(zeilen.filter((z) => z.art === "defaut" && z.banc).map((z) => z.banc));
    const banc = new Set([...bancAlle].filter((b) => !PAIE_NOM.test(b)));
    expect(bancAlle.size - banc.size, "bancs de paie du relevé, exclus par le nom (limite déclarée, n°66)").toBe(29);
    const nVon = (p) => Number(basename(p).match(/^n(\d+)/)[1]);
    const disk = nBaenkeAufDisk();
    const geerbt = disk.filter((p) => nVon(p) <= max);
    const neuer = disk.filter((p) => nVon(p) > max);
    expect(geerbt.filter((p) => !banc.has(p)), "bancs n<NNN> du relevé sans ligne d'héritage").toEqual([]);
    expect(banc.size, `${quelle.datei} : une ligne par banc du relevé (${neuer.length} banc(s) écrit(s) depuis : ${neuer.map((p) => basename(p)).join(", ") || "aucun"})`).toBe(geerbt.length);
    expect(quelle.elemente - (bancAlle.size - banc.size), "le compte écrit dans quellen est celui du disque (+ les 29 bancs de paie exclus par le nom)").toBe(geerbt.length);
    for (const q of HERITAGE.quellen.filter((x) => x.art === "defaut" && x.jsonl)) {
      const n = zeilen.filter((z) => z.quelle === q.datei).length;
      const echt = jsonlZeilen(q.datei);
      expect(n, `${q.datei} : une ligne par constat du fichier (${echt} lignes aujourd'hui)`).toBe(echt);
      expect(q.elemente, `${q.datei} : le compte écrit dans quellen suit le fichier`).toBe(echt);
    }
  });

  it("⑥ chaque source de scénarios a sa ligne par élément, recomptée dans le document d'origine quand un motif le permet", () => {
    for (const q of HERITAGE.quellen.filter((x) => x.art === "szenario")) {
      const n = zeilen.filter((z) => z.quelle === q.datei).length;
      expect(n, q.datei).toBe(q.elemente);
      expect(existsSync(join(RACINE, q.datei)), `${q.datei} existe`).toBe(true);
      if (q.zaehlung) {
        const re = new RegExp(q.zaehlung.muster, "gm");
        const gezaehlt = (readFileSync(join(RACINE, q.datei), "utf8").match(re) || []).length + q.zaehlung.plus;
        expect(n, `${q.datei} : ${gezaehlt} éléments dans la source`).toBe(gezaehlt);
      } else expect((q.note || "").length > 10, `${q.datei} : le compte est expliqué`).toBe(true);
    }
  });

  it("⑦ les gestes « regression » : schéma, suffixe, nach interne, couverture réelle, et chacun sert une ligne", () => {
    const alle = regressionGesten();
    const elemente = inventar();
    const ids = new Set(alle.map(({ g }) => g.id));
    const benutzt = new Set(zeilen.filter((z) => z.entscheidung === "geste").map((z) => z.geste));
    // un geste qui ne porte aucune ligne doit être le préalable (nach) d'un geste qui en porte une
    for (const { g } of alle) if (benutzt.has(g.id)) for (const v of g.nach || []) benutzt.add(v);
    for (const { datei, g } of alle) {
      expect(pruefeGeste(g, datei), g.id).toEqual([]);
      expect(g.quelle).toBe("regression");
      expect(g.id.startsWith(`${g.tag}|`) && g.id.endsWith("#regression"), g.id).toBe(true);
      for (const v of g.nach || []) expect(ids.has(v), `${g.id} : nach ${v} hors du lot`).toBe(true);
      expect(benutzt.has(g.id), `${g.id} : aucun scénario ni défaut ne le porte, et il n'est le préalable d'aucun geste qui en porte`).toBe(true);
      for (const d of g.deckt) expect(elemente.has(d.split(" · ")[0]) || elemente.has(d), `${g.id} : ${d} absent de l'inventaire`).toBe(true);
    }
    const { fehler } = liesDrehbuch();
    expect(fehler.filter((f) => f.includes(".regression.json") || f.includes("#regression"))).toEqual([]);
  });

  it("⑧ le chemin de code gardé existe encore : le fichier, et le symbole relevé à la pose", () => {
    const fehlt = [];
    let symbolePaie = 0;
    for (const z of zeilen.filter((x) => x.entscheidung !== "ecarte")) {
      for (const c of z.code) {
        const datei = String(c).split(":")[0];
        if (!existsSync(join(RACINE, datei))) { fehlt.push(`${z.id} : ${datei}`); continue; }
      }
      for (const s of z.symbole || []) {
        if (PAIE_NOM.test(s.datei)) { symbolePaie++; continue; }
        const src = readFileSync(join(RACINE, s.datei), "utf8");
        if (!src.includes(s.symbol)) fehlt.push(`${z.id} : ${s.symbol} absent de ${s.datei}`);
      }
    }
    expect(fehlt).toEqual([]);
    expect(symbolePaie, "symboles dans un fichier de paie, exclus par le nom (limite déclarée, n°66)").toBe(101);
  });

  it("⑪ le champ kontrolle : un verdict connu, daté, prouvé, et une gravité seulement là où il y a un défaut", () => {
    // Ce champ est écrit par plusieurs mains (le contrôle du lot, et
    // l'intégration quand elle instruit un constat) : sa forme est gardée ici,
    // pour qu'un verdict neuf soit DÉCLARÉ et non glissé.
    let preuvesPaie = 0;
    for (const z of zeilen.filter((x) => x.kontrolle)) {
      const k = z.kontrolle;
      expect(VERDICTS, `${z.id} : verdict`).toContain(k.verdict);
      expect(/^\d{4}-\d{2}-\d{2}$/.test(k.am || ""), `${z.id} : kontrolle.am est une date`).toBe(true);
      expect((k.explication || "").length > 20, `${z.id} : kontrolle.explication`).toBe(true);
      const prouve = (k.preuve || []).length > 0 || (z.code || []).length > 0;
      expect(prouve, `${z.id} : ni preuve ni chemin de code`).toBe(true);
      for (const c of k.preuve || []) {
        const m = String(c).match(/^([\w./-]+):(\d+)/);
        if (m && PAIE_NOM.test(m[1])) { preuvesPaie++; continue; }   // n°66 : fichier de paie, jamais ouvert
        if (!m || !existsSync(join(RACINE, m[1]))) continue;      // une mesure de session, pas un fichier
        expect(readFileSync(join(RACINE, m[1]), "utf8").split("\n").length, `${z.id} : ${c}`).toBeGreaterThanOrEqual(+m[2]);
      }
      const defaut = ["present", "partiel", "defaut-a-jouer"].includes(k.verdict);
      if (k.gravite) expect(defaut, `${z.id} : une gravité sans défaut (${k.verdict})`).toBe(true);
      if (["present", "partiel"].includes(k.verdict)) {
        expect((k.gravite || "").length > 2, `${z.id} : un défaut présent nomme sa gravité`).toBe(true);
        expect((k.lire_a_l_ecran || "").length > 10, `${z.id} : un défaut présent dit ce qu'on lit à l'écran`).toBe(true);
      }
    }
    expect(preuvesPaie, "preuves dans un fichier de paie, exclues par le nom (limite déclarée, n°66)").toBe(6);
    const kontrolliert = zeilen.filter((x) => x.kontrolle).length;
    expect(HERITAGE.kontrolle.geprueft, "le compte du contrôle suit les lignes contrôlées").toBeLessThanOrEqual(kontrolliert);
  });

  it("⑫ le champ korrektur : un défaut corrigé dans l'app nomme son numéro, son banc, et ce qui a été fait", () => {
    // 12.10.2026 — Proprietaire a levé l'interdiction de toucher `src` pour les
    // défauts encore présents. Le verdict du 11.10 n'est PAS réécrit : il
    // reste le constat de ce jour-là. Ce champ-ci dit ce qui a été fait
    // depuis, et il est gardé comme le verdict : un correctif annoncé sans
    // banc, ou sur une ligne qui ne portait pas de défaut, est une faute.
    const korrigiert = zeilen.filter((z) => z.korrektur);
    expect(korrigiert.length, "au moins les quatorze du 12.10").toBeGreaterThanOrEqual(14);
    for (const z of korrigiert) {
      const k = z.korrektur;
      expect(/^\d{4}-\d{2}-\d{2}$/.test(k.am || ""), `${z.id} : korrektur.am est une date`).toBe(true);
      expect(/^n\d{3}$/.test(k.nummer || ""), `${z.id} : le numéro de la série n`).toBe(true);
      expect((k.was || "").length > 40, `${z.id} : korrektur.was dit ce qui a été fait`).toBe(true);
      // LE BANC EXISTE, et il porte bien ce numéro.
      expect(existsSync(join(RACINE, k.banc || "")), `${z.id} : banc ${k.banc}`).toBe(true);
      expect((k.banc || "").includes("/" + k.nummer + "-"), `${z.id} : le banc porte le numéro`).toBe(true);
      // On ne corrige que ce qui était constaté comme un défaut.
      expect(["present", "partiel", "defaut-a-jouer"],
        `${z.id} : un correctif sur une ligne sans défaut`).toContain((z.kontrolle || {}).verdict);
      // Le registre de la série n le connaît.
      expect(REGISTRE, `${z.id} : ${k.nummer} absent du registre des défauts`)
        .toContain("| " + k.nummer + " | ");
    }
    // Et le bloc de tête compte juste.
    const bloc = HERITAGE.kontrolle.korrekturen || {};
    expect(bloc.anzahl, "le compte écrit suit les lignes").toBe(korrigiert.length);
    for (const offen of bloc.offen || []) {
      const id = String(offen).split(" ")[0];
      const z = zeilen.find((x) => x.id === id);
      expect(z, `${id} : une ligne ouverte qui n'existe pas`).toBeTruthy();
      expect(z.korrektur, `${id} : annoncé ouvert ET corrigé`).toBeUndefined();
    }
    // 12.10.2026 · n°485 — CE QUI REMPLACE « LA LISTE OUVERTE N'EST PAS VIDE ».
    // Cette ligne exigeait `offen.length > 0`, c'est-à-dire qu'il RESTE quelque
    // chose : elle est devenue fausse le soir où le dernier défaut a été
    // corrigé (ordre de Proprietaire, « corrige les 3 défauts restants aussi »), et
    // elle ne gardait rien de ce qu'on voulait garder. Ce qu'on veut garder est
    // qu'AUCUN défaut constaté présent ne disparaisse en silence : chacun porte
    // son correctif, ou il est NOMMÉ comme laissé ouvert. Les `defaut-a-jouer`
    // sont hors de ce compte : ce sont des défauts POSÉS en gestes du drehbuch
    // pour la course, pas des défauts à corriger dans src.
    const genannt = new Set((bloc.offen || []).map((o) => String(o).split(" ")[0]));
    const stumm = zeilen
      .filter((z) => ["present", "partiel"].includes((z.kontrolle || {}).verdict))
      .filter((z) => !z.korrektur && !genannt.has(z.id))
      .map((z) => z.id);
    expect(stumm, "un défaut présent ni corrigé ni nommé ouvert").toEqual([]);
  });

  it("⑨ les invariants : chacun jouable chaque soir (formule, valeurs, lecteurs) ou périmé avec sa preuve", () => {
    const liste = INVARIANTS.invarianten;
    expect(liste.length).toBe(INVARIANTS.quelle.elemente);
    expect(new Set(liste.map((i) => i.id)).size).toBe(liste.length);
    for (const i of liste) {
      expect(["jouable", "perime"], i.id).toContain(i.etat);
      if (i.etat === "perime") { expect((i.preuve || "").length > 10, `${i.id} : preuve`).toBe(true); continue; }
      expect((i.formule || "").length > 5, `${i.id} : formule`).toBe(true);
      expect(Array.isArray(i.valeurs) && i.valeurs.length > 0, `${i.id} : valeurs`).toBe(true);
      expect(Array.isArray(i.lecteurs) && i.lecteurs.length > 0, `${i.id} : lecteurs`).toBe(true);
      expect(Array.isArray(i.code) && i.code.length > 0, `${i.id} : autorité dans le code d'aujourd'hui`).toBe(true);
      for (const c of i.code) expect(existsSync(join(RACINE, String(c).split(":")[0])), `${i.id} : ${c}`).toBe(true);
      expect((i.quand || "").length > 3, `${i.id} : quand`).toBe(true);
    }
  });

  it("⑩ les leçons de l'instrument : chaque piège a son contrôle, et dit s'il vaut pour Playwright", () => {
    const liste = LECONS.lecons;
    expect(liste.length).toBe(LECONS.quelle.elemente);
    expect(new Set(liste.map((l) => l.id)).size).toBe(liste.length);
    for (const l of liste) {
      expect(["oui", "en partie", "non"], l.id).toContain(l.vaut_pour_playwright);
      expect((l.motif_playwright || "").length > 5, `${l.id} : motif`).toBe(true);
      if (l.vaut_pour_playwright !== "non") expect((l.controle || "").length > 10, `${l.id} : contrôle`).toBe(true);
    }
  });
});
