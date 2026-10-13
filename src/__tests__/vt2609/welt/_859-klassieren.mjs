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
const FAMILLES_DURSPRUNG = 5; // les cinq familles d'origine, pour la preuve d'ordre ci-dessous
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

  // ============================================================
  //  13.10.2026 · LES CINQ FAMILLES AJOUTÉES APRÈS AVOIR LU LES 142 « À NOMMER À LA MAIN ».
  //
  //  Elles sont posées À LA FIN, et c'est la seule place sûre : la recherche est au PREMIER motif
  //  qui correspond, donc une famille ajoutée ici ne peut prendre que des lignes qu'aucune autre ne
  //  prenait. L'instrument le VÉRIFIE au lieu de le supposer (`ordreSicher` plus bas) : les
  //  effectifs des familles d'avant doivent être inchangés, sinon il refuse de rendre un chiffre.
  //
  //  DEUX DE CES CINQ NE DEMANDENT AUCUN INSTRUMENT NEUF : elles sont des instances de causes déjà
  //  nommées ailleurs dans la campagne, et c'est leur intérêt principal. Les y envoyer vide la
  //  famille « à nommer à la main » sans rien inventer.
  // ============================================================

  // 1. Le verrou du mois n'a pas été atteint parce que le MONTAGE DU GESTE a été refusé d'abord.
  //    C'est mot pour mot la famille « le refus juge l'ENTRÉE et non la règle » des 407 (238
  //    lignes), vue par l'autre bout : là le refus attendu n'était pas venu, ici le refus est venu
  //    mais ce n'est pas celui du verrou. Même cause, même correctif, même propriétaire.
  { nom: "le verrou du mois jamais atteint : l'entrée refuse d'abord",
    instrument: "le montage du geste, chez le lot qui tient le corpus — AUCUN instrument neuf, c'est la famille « le refus juge l'entrée » des 407",
    quoi: "la sonde du mois clos obtient un refus, mais pour un champ obligatoire ou un objet absent : le geste ne porte pas sa matière, donc le verrou n'a jamais été interrogé",
    // « (ohne Rolle) » À LA FIN D'UN REFUS DE DROIT APPARTIENT ICI, PAS À LA FAMILLE DES DROITS.
    // Vérifié à la main sur les 17 que la famille suivante prenait d'abord : trois d'entre elles
    // disent « (ohne Rolle) », c'est à dire que l'argument `rolle` n'a PAS été passé. La porte n'a
    // donc jamais jugé un droit, elle a refusé un appel incomplet. C'est le défaut que j'ai commis
    // quatre fois moi même dans ce lot, et le confondre avec un droit trop étroit enverrait le lot
    // chercher une matrice de droits là où il manque un argument.
    re: /^refus, mais pas pour le mois clos\s*:\s*(.*(ist Pflicht|fehlt|nicht im Papierkorb|nicht entfernt|Unbekannter Status|muss positiv|gibt es (keine|kein)|Cannot destructure|ohne (Schicht|ihn)|liegt nicht|ist nicht (freigegeben|akzeptiert|geschlossen)|kein Verfall|Keine offene Differenz|Erst entfernen))|^refus(é|e)? au bon acteur[^:]*:.*\(ohne Rolle\)/i },

  // 2. La sonde du BON acteur est refusée, parce que la porte lit un droit PLUS ÉTROIT que le
  //    domaine (« Nur die Materialverwaltung darf… », « Nur der Fuhrpark darf… ») ou un domaine
  //    autre que celui que la sonde a déduit. C'est la même cause que les dix lignes de la contre
  //    épreuve des 46 : le droit que la garde lit n'est pas celui que le banc a éprouvé.
  { nom: "le bon acteur n'est pas le bon : la porte lit un droit plus étroit",
    instrument: "la carte `je` de `torWache` et les contrôles de rôle en corps de fonction — AUCUN instrument neuf, c'est la cause des dix lignes de `_46-gegenprobe.mjs`",
    quoi: "l'acteur que la sonde tient pour légitime est refusé. DEUX mécanismes distincts, même propriétaire et même correctif (l'attendu de la sonde) : soit la porte exige un rôle NOMMÉ plus étroit que le domaine (« Nur die Materialverwaltung darf… »), soit la sonde a déduit le MAUVAIS domaine (`distanzRepository.setzen` est dans « Einsatztabelle », pas dans « Unterkunft »). Ce qui dit « (ohne Rolle) » n'est PAS ici : c'est un argument manquant, donc la famille de l'entrée",
    re: /^refus(é|e)? au bon acteur|^refus, mais pas pour le mois clos\s*:\s*(Nur (die|der|das)|Keine Berechtigung)/i },

  // 3. LE CHEMIN DE RETOUR NE REND PAS L'ÉTAT D'AVANT. Ces lignes portent un DIFF d'état mesuré :
  //    par la règle de l'écriture (une garde se regarde à son geste), ce sont les mieux étayées du
  //    tas. Famille substantielle et neuve.
  { nom: "le retour ne rend pas l'état d'avant",
    instrument: "une lecture du diff d'état que la ligne porte déjà, puis le correctif du RÜCKWEG de la porte",
    quoi: "le geste de retour (@rueckweg) laisse l'état différent de ce qu'il était avant l'aller. DEUX PRÉCISIONS VÉRIFIÉES À LA MAIN : la preuve est dans le MOTIF, qui porte le diff clef par clef, et non dans `geschrieben`, que ce contrôle ne remplit pas ; et la porte de la LIGNE est l'ALLER tandis que la porte nommée dans le motif est le RETOUR, donc le correctif ne se pose pas forcément sur la fonction que la ligne nomme",
    re: /ne remet pas l'état d'avant/i },

  // 4. Une RELECTURE d'écran a échoué. Ce n'est pas une question de garde : c'est la moitié LECTURE
  //    du banc, et elle se tranche à l'écran, pas au dépôt.
  { nom: "relecture d'écran en échec",
    instrument: "l'écran nommé par l'ancre, chez le lot qui tient l'écran",
    quoi: "la valeur attendue n'est pas retrouvée à la relecture de l'écran : aucune garde n'est en cause, c'est la moitié lecture du banc",
    re: /^relecture en échec/i },

  // 5. LE MOT SEUL DIFFÈRE, ou le témoin a parlé quand il ne devait pas. Reste volontairement
  //    étroite : elle ne prend que ce qui nomme explicitement le journal ou l'avis.
  { nom: "le témoin a parlé quand il ne devait pas",
    instrument: "une lecture du journal et de la cloche, puis le correctif de la trace",
    quoi: "un refus a tout de même fait partir un avis, ou le motif attendu n'est pas celui que le journal porte",
    re: /n'est pas au journal|a fait partir un avis/i },
];

const F = [];
for (const t of gs.tore || []) {
  for (const [nom, k] of Object.entries(t.kontrollen || {})) {
    if (((k.banc || {}).stand) !== "FAIL") continue;
    const b = (k.banc || {}).beweis || {};
    const g = geste.get(b.geste);
    const quelle = g ? (g.quelle || null) : null;
    const suffixe = String(b.geste || "").split("#")[1] || null;
    const motifRegistre = String(b.grund || "");
    // L'ÉCRITURE MESURÉE, relue dans la preuve du banc et non dans le registre.
    const pr = beweisLesen(b.datei, b.zeile);
    // ============================================================
    //  13.10.2026 · LE REGISTRE EST D'UNE AUTRE GÉNÉRATION QUE LES PREUVES, et il a fallu le
    //  mesurer pour le savoir. Le pointeur `datei:zeile` est JUSTE (vérifié : sur les 859, l'`id`
    //  de la ligne pointée est bien le geste que le registre nomme), mais le CONTENU de cette ligne
    //  a changé depuis que le registre a été bâti : 155 lignes sur 859 portent dans le registre un
    //  motif que la preuve ne dit plus, dont 19 où la preuve ne dit même plus FAIL.
    //
    //  CE CLASSEMENT LIT DONC LE MOTIF DE LA PREUVE, et non celui du registre. Le registre est
    //  gardé à côté (`motifRegistre`) pour que l'écart se voie, et l'écart est COMPTÉ dans la
    //  sortie. Classer sur le motif du registre, comme le faisait ce même instrument ce matin,
    //  c'est ranger 155 lignes d'après un symptôme périmé.
    // ============================================================
    const ctlJe = pr ? (pr.kontrollen || []).find((c) => c.kontrolle === nom) : null;
    const standPreuve = ctlJe ? ctlJe.verdict : (pr ? pr.verdict : null);
    const motifPreuve = ctlJe ? String(ctlJe.motif || "") : (pr ? String(pr.motif || "") : "");
    const ctl = ctlJe && ctlJe.verdict === "FAIL" ? ctlJe : null;
    // Le motif qui CLASSE est celui de la preuve ; à défaut de preuve lisible, celui du registre.
    const motif = pr ? motifPreuve : motifRegistre;
    const fam = FAMILLES.find((x) => x.re.test(motif));
    const famRegistre = FAMILLES.find((x) => x.re.test(motifRegistre));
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
      motif, famille: fam ? fam.nom : "à nommer à la main",
      motifRegistre, familleSelonRegistre: famRegistre ? famRegistre.nom : "à nommer à la main",
      standPreuve, registreStimmt: motifRegistre === motifPreuve,
      istNochFAIL: standPreuve === "FAIL" });
  }
}

// ============================================================
//  LA PREUVE D'ORDRE, et non la promesse d'ordre. On reclasse chaque ligne avec les CINQ familles
//  d'origine seules : toute ligne qu'elles nommaient doit porter le MÊME nom dans le classement
//  complet. Si une famille ajoutée en a volé une, l'instrument le dit et ne rend pas de chiffre.
//  Aucun effectif n'est écrit en dur : la preuve se refait à chaque exécution, sur le tas du jour.
// ============================================================
const ALT = FAMILLES.slice(0, FAMILLES_DURSPRUNG);
const gestohlen = F.filter((x) => {
  const a = ALT.find((y) => y.re.test(x.motif));
  return a && a.nom !== x.famille;
});
if (gestohlen.length) {
  console.error(`ORDRE ROMPU : ${gestohlen.length} ligne(s) qu'une famille d'origine nommait sont parties ailleurs.`);
  for (const g of gestohlen.slice(0, 5)) console.error(`   ${g.porte} [${g.controle}] → ${g.famille}`);
  process.exit(2);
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
  // ============================================================
  //  COMBIEN DE GESTES, ET NON COMBIEN DE LIGNES. Mesuré, pas supposé : une ligne du registre est
  //  une case porte-contrôle, pas un résultat de banc. Quand la preuve du banc ne porte AUCUNE
  //  liste de contrôles (l'appel principal du geste a échoué tout net), le registre estampille le
  //  verdict GLOBAL du geste sur CHAQUE case de contrôle de cette porte. Une ligne de cet ensemble
  //  n'est donc pas une mesure du contrôle qu'elle nomme : qui corrigerait « IDEMPOTENCE » sur une
  //  telle porte poursuivrait un contrôle que le banc n'a jamais joué sur elle.
  // ============================================================
  // ============================================================
  //  L'ÉCART DE GÉNÉRATION ENTRE LE REGISTRE ET LES PREUVES, chiffré. Ce n'est pas une remarque de
  //  prudence : c'est la mesure de combien de lignes le registre décrit d'après un état périmé du
  //  banc, et de combien d'entre elles ne sont même plus des échecs.
  // ============================================================
  registreGegenProbe: {
    gleich: F.filter((x) => x.registreStimmt).length,
    verschieden: F.filter((x) => !x.registreStimmt).length,
    nichtMehrFAIL: F.filter((x) => x.standPreuve !== "FAIL").length,
    standDerProbe: F.reduce((o, x) => { const v = x.standPreuve ?? "(sans)"; o[v] = (o[v] || 0) + 1; return o; }, {}),
    familleGeaendert: F.filter((x) => x.famille !== x.familleSelonRegistre).length,
    nichtMehrFAILje: F.filter((x) => x.standPreuve !== "FAIL").map((x) => ({ porte: x.porte,
      controle: x.controle, standPreuve: x.standPreuve, geste: x.geste,
      motifRegistre: x.motifRegistre, motifPreuve: x.motif })),
  },
  gesteUndZeilen: (() => {
    const g = {};
    for (const x of F) (g[x.geste] = g[x.geste] || []).push(x);
    const gross = Object.entries(g).filter(([, v]) => v.length >= 10)
      .sort((a, b) => b[1].length - a[1].length);
    const verteilung = {};
    for (const v of Object.values(g)) verteilung[v.length] = (verteilung[v.length] || 0) + 1;
    return {
      zeilen: F.length,
      gesten: Object.keys(g).length,
      verteilung,
      ohneKontrolleInDerProbe: F.filter((x) => x.schrift === "contrôle absent de la preuve").length,
      davonAufDenGrossen: gross.reduce((n, [, v]) => n + v.length, 0),
      diePaarGrossen: gross.map(([geste, v]) => ({ geste, zeilen: v.length, porte: v[0].porte,
        quelle: `${v[0].datei}:${v[0].zeile}`, motif: v[0].motif,
        kontrollen: v.map((z) => z.controle),
        alleOhneKontrolleInDerProbe: v.every((z) => z.schrift === "contrôle absent de la preuve") })),
    };
  })(),
  ordreBewiesen: `aucune des ${FAMILLES.length - FAMILLES_DURSPRUNG} familles ajoutées n'a pris une ligne que les ${FAMILLES_DURSPRUNG} familles d'origine nommaient : vérifié ligne par ligne à cette exécution, pas supposé`,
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
const G = sortie.gesteUndZeilen;
console.log("gestes distincts      :", G.gesten, "pour", G.zeilen, "lignes · répartition", JSON.stringify(G.verteilung));
console.log("sans contrôle en preuve:", G.ohneKontrolleInDerProbe, "dont", G.davonAufDenGrossen,
  "sur les", G.diePaarGrossen.length, "gestes qui portent dix lignes ou plus");
const R = sortie.registreGegenProbe;
console.log("");
console.log("ÉCART DE GÉNÉRATION registre contre preuve :");
console.log("   motif identique       :", R.gleich);
console.log("   motif DIFFÉRENT       :", R.verschieden);
console.log("   la preuve ne dit plus FAIL :", R.nichtMehrFAIL, "·", JSON.stringify(R.standDerProbe));
console.log("   familles qui CHANGENT si l'on classe sur la preuve :", R.familleGeaendert);
