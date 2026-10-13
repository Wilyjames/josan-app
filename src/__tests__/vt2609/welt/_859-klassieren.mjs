// ============================================================
//  13.10.2026 · LAUF 4 — LES 859 FAIL DU BANC AU REGISTRE DU GATE SWEEP, STRUCTURÉS.
//
//  Demande de la coordination : préparer le tas AVANT le rejeu, pour que personne ne le découvre à
//  froid. Pas le trancher : le structurer, comme les 407 — par corpus, par famille de cause, et en
//  nommant pour chaque famille l'INSTRUMENT qui la trancherait.
//
//  LES AFFIRMATIONS PORTENT LEUR TÊTE. Ce classement vaut pour `src/diagnose/gate-sweep.json` tel
//  qu'il est à la tête qu'on lui passe, et pour aucune autre : à ma tête de travail le même fichier
//  disait `fail 3 827` sans aucun `blockiert`, à la tête du socle il dit `fail 859` et `blockiert
//  2 825`. Le nombre n'est pas une propriété du tas, c'est une propriété du couple tas-tête.
//
//  LE CORPUS SE LIT DANS `quelle`, PAS DANS L'IDENTIFIANT. Le champ existe depuis le début et vaut
//  le suffixe de l'id ; découper l'id marche, est redondant et est plus fragile. On joint donc
//  chaque preuve à son geste du Drehbuch et on lit son `quelle`, et on VÉRIFIE au passage que les
//  deux disent la même chose au lieu de le supposer.
//
//  Usage : node src/__tests__/vt2609/welt/_859-klassieren.mjs <gate-sweep.json> <sortie.json>
// ============================================================
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const [, , quelleDatei, ziel] = process.argv;
const RACINE = new URL("../../../../", import.meta.url).pathname;
const gs = JSON.parse(readFileSync(quelleDatei, "utf8"));

// ---- LES PREUVES DU BANC, pour leur champ `geschrieben`. Une garde se regarde à son GESTE : une
// garde franchie laisse une ÉCRITURE. Sans ce relevé, le tas se lit sur des motifs seuls.
const BEWEIS = `${RACINE}docs/AUTOPILOT/VT2609/LAUF-4/`;
const zeilenCache = new Map();
function beweisLesen(datei, zeile) {
  if (!zeilenCache.has(datei)) {
    try { zeilenCache.set(datei, readFileSync(BEWEIS + datei, "utf8").split("\n")); }
    catch { zeilenCache.set(datei, null); }
  }
  const L = zeilenCache.get(datei);
  if (!L) return null;
  try { return JSON.parse(L[zeile - 1]); } catch { return null; }
}

// Les gestes du Drehbuch, pour leur champ `quelle`.
const D = `${RACINE}docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/`;
const geste = new Map();
for (const f of readdirSync(D).filter((x) => x.endsWith(".json"))) {
  const j = JSON.parse(readFileSync(D + f, "utf8"));
  for (const g of j.gesten || []) if (g.id) geste.set(g.id, g);
}

// LES FAMILLES, lues dans le motif que le BANC a écrit. Chacune dit ce qu'elle est et qui la tranche.
const FAMILLES = [
  // 13.10.2026, APRÈS CONTRE-ÉPREUVE · CETTE FAMILLE S'APPELAIT « garde absente » ET LE NOM ÉTAIT
  // FAUX. Elle compte les lignes où le banc obtient « ok » là où l'oracle attend « refus ». Ce
  // n'est PAS la même chose qu'une garde absente, et la contre-épreuve à la main des 46 lignes
  // (`_46-gegenprobe.mjs`) l'a montré sur les 46 : 34 n'écrivaient RIEN (pas d'écriture, donc
  // aucune garde franchie), 10 éprouvaient un droit que la garde ne lit pas (la carte `je` de
  // `torWache` donne à ces portes un droit NOMMÉ, différent du domaine). Une seule restait.
  // Le motif du banc est un SYMPTÔME ; le nom d'une famille ne doit pas affirmer la cause.
  { nom: "refus attendu, « ok » obtenu", instrument: "la contre-épreuve `_46-gegenprobe.mjs` : l'écriture mesurée (`geschrieben`), puis le droit que la garde lit vraiment",
    quoi: "le geste rend « ok » là où l'oracle attend un refus. La cause n'est PAS lue ici : il faut encore établir que le geste a ÉCRIT, et que le droit éprouvé est bien celui que la garde lit",
    re: /l'écriture[^.]*passe|passe encore|accepté sous|est accepté|n'est pas refusé|entre quand même/i },
  { nom: "témoin manquant", instrument: "une lecture du journal et de la cloche, puis le correctif de la trace",
    quoi: "la garde a mordu mais rien n'a été tracé : aucune entrée au journal, aucun avis parti. Ce n'est PAS une garde absente, c'est une trace absente",
    re: /aucune entrée|aucun avis|aucune ligne au journal|aucune cloche|rien au journal/i },
  { nom: "une autre garde a mordu d'abord", instrument: "l'ordre des gardes, chez le décideur d'ordre",
    quoi: "le registre affirme une garde et le banc obtient un AUTRE refus : la garde nommée n'a pas été atteinte",
    re: /affirmé, mais|refus après la clôture|mais le geste/i },
  { nom: "objet absent", instrument: "le montage du geste, chez le lot qui tient le corpus",
    quoi: "la première écriture est refusée parce que l'objet visé n'existe pas : le geste ne porte pas sa matière",
    re: /gibt es nicht|nicht gefunden|première écriture est refusée|existiert nicht/i },
  { nom: "double appel et idempotence", instrument: "une lecture du compteur d'effets, puis le correctif de la porte",
    quoi: "deux appels en vol n'égalent pas un appel, ou un geste rejoué écrit deux fois",
    re: /deux appels|n'égalent pas|rejoué|idempot/i },
];

const F = [];
for (const t of gs.tore || []) {
  for (const [nom, k] of Object.entries(t.kontrollen || {})) {
    if (((k.banc || {}).stand) !== "FAIL") continue;
    const b = (k.banc || {}).beweis || {};
    const g = geste.get(b.geste);
    const quelle = g ? (g.quelle || null) : null;
    const suffixe = String(b.geste || "").split("#")[1] || null;
    const motif = String(b.grund || "");
    const fam = FAMILLES.find((x) => x.re.test(motif));
    // L'ÉCRITURE MESURÉE, relue dans la preuve du banc et non dans le registre.
    const pr = beweisLesen(b.datei, b.zeile);
    const ctl = pr ? (pr.kontrollen || []).find((c) => c.kontrolle === nom && c.verdict === "FAIL") : null;
    const mes = ctl ? ctl.mesure : undefined;
    const geschrieben = mes && Array.isArray(mes.geschrieben) ? mes.geschrieben : null;
    const schrift = !pr ? "preuve introuvable"
      : !ctl ? "contrôle absent de la preuve"
      : (mes === null || mes === undefined) ? "sans champ mesure"
      : !Array.isArray(mes.geschrieben) ? "champ `geschrieben` absent"
      : mes.geschrieben.length === 0 ? "rien écrit"
      : "écriture mesurée";
    F.push({ porte: t.porte, modul: t.modul, datei: t.datei, zeile: t.zeile, controle: nom,
      schrift, geschrieben,
      registreStand: k.stand, registreGrund: k.grund || null,
      geste: b.geste || null, beweisDatei: b.datei || null, beweisZeile: b.zeile || null,
      quelle, suffixeId: suffixe, quelleStimmt: quelle !== null ? quelle === suffixe : null,
      motif, famille: fam ? fam.nom : "à nommer à la main" });
  }
}

const cpt = (f) => F.reduce((o, x) => { const v = f(x) ?? "(sans)"; o[v] = (o[v] || 0) + 1; return o; }, {});
const sortie = {
  _: "Les FAIL de la colonne banc du registre du Gate Sweep, structurés : par corpus (champ `quelle` du Drehbuch, pas par découpage d'identifiant), par famille de cause lue dans le motif que le BANC a écrit, et avec l'instrument qui trancherait chaque famille. Ce n'est pas un jugement : c'est une structure, pour que le tas ne soit pas découvert à froid.",
  tete: process.env.TETE || "(passer TETE=<sha>)",
  registre: { quelle: quelleDatei, erzeugtAm: gs.erzeugtAm, summeSpalten: gs.summeSpalten },
  anzahl: F.length,
  parCorpus: cpt((x) => x.quelle),
  parCorpusSelonId: cpt((x) => x.suffixeId),
  quelleGegenId: { gleich: F.filter((x) => x.quelleStimmt === true).length,
    verschieden: F.filter((x) => x.quelleStimmt === false).length,
    gesteNichtImDrehbuch: F.filter((x) => x.quelle === null).length },
  parFamille: cpt((x) => x.famille),
  // L'ÉCHELON QUI MANQUAIT AU PREMIER CLASSEMENT : combien de ces FAIL portent une écriture mesurée.
  parEcriture: cpt((x) => x.schrift),
  ecrituresMesurees: F.filter((x) => x.schrift === "écriture mesurée").length,
  parControle: cpt((x) => x.controle),
  parRegistreStand: cpt((x) => x.registreStand),
  familles: FAMILLES.map((x) => ({ nom: x.nom, quoi: x.quoi, instrument: x.instrument })),
  je: F,
};
writeFileSync(ziel, JSON.stringify(sortie, null, 1));
console.log("FAIL :", F.length);
console.log("par famille  :", JSON.stringify(sortie.parFamille));
console.log("par corpus   :", JSON.stringify(sortie.parCorpus));
console.log("quelle contre suffixe d'id :", JSON.stringify(sortie.quelleGegenId));
console.log("par stand du registre :", JSON.stringify(sortie.parRegistreStand));
console.log("par écriture mesurée  :", JSON.stringify(sortie.parEcriture));
console.log("écritures mesurées    :", sortie.ecrituresMesurees, "sur", F.length);
