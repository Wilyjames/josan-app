// ============================================================
//  LE REGISTRE DE COUVERTURE DES 191 PAGES — le bloc BE du cahier, au banc.
//
//  POURQUOI CE FICHIER EXISTE (ordre de Wilfrid, 11.09.2026). Le bloc BE du
//  cahier V10 (docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md §16) dit : « Le
//  PDF entier devient un registre d'exigences. Chaque fonction identifiée
//  dans les 191 pages reçoit une ligne de coverage. Cette mécanique empêche
//  qu'une fonction disparaisse simplement parce qu'elle n'apparaît pas dans
//  la narration principale. » Ce registre n'existait nulle part : ni dans
//  src/, ni au banc, ni à l'écran — la sonde du master le constatait le
//  07.10 et rendait BLOCKED. Wilfrid a tranché : il doit EXISTER et se LIRE
//  À L'ÉCRAN, dans l'app, par le Master.
//
//  QUEL PDF. `docs/AUTOPILOT/V10/ABBILDUNG-JOSAN-COCKPIT-2026-09-05.pdf`
//  est le seul document du dépôt qui fasse exactement 191 pages (mesuré
//  page par page ; le cahier en fait 38, les quatorze manuels de l'Academy
//  vont de 5 à 60). Son jumeau HTML, généré le même jour, porte la
//  STRUCTURE : 469 blocs `<article class="fn" id="…">`, chacun avec son
//  titre de fonction et sa fiche en sept termes (Quand · Avant · Étapes ·
//  Ce que voit l'autre côté · Et ensuite · Bords · Sources). Ces 469 blocs
//  SONT les fonctions du bloc BE. Le HTML donne l'identité, l'ordre et la
//  matière ; le PDF donne la page (table préparée une fois par
//  scripts/v10/abbildung-seiten.mjs, et EXIGÉE complète ici).
//
//  CE QUE LA COLONNE « RESULT » VAUT, ET CE QU'ELLE NE VAUT PAS. Elle est
//  lue dans les registres de la campagne (docs/AUTOPILOT/VT2609/
//  BEWEIS-*.jsonl, 1 686 gestes joués à l'écran du staging). Un geste
//  couvre une fonction quand DEUX choses sont vraies à la fois : il est
//  posé sous le MÊME profil, et le texte du geste porte un mot-clef
//  DISCRIMINANT du titre de la fonction — discriminant deux fois : rare
//  parmi les 469 titres, et rare parmi les gestes de ce profil. Sans la
//  seconde condition, « Einsatzleitung » (présent dans presque tous les
//  textes de gestes du Mitarbeiter) aurait couvert 566 gestes d'un coup et
//  le taux aurait été une flatterie. Le rapprochement reste un
//  rapprochement de MOTS : il dit qu'un geste de la campagne a touché cette
//  fonction, jamais qu'il l'a épuisée.
//
//  LE FICHIER PRODUIT, `src/diagnose/seiten-abdeckung.json`, est ce que
//  l'écran Diagnose affiche. Rien n'est calculé dans le navigateur.
//
//  WORTLAUT 541 (11.10.2026, LAUF 4) — DEUX COLONNES DE PLUS, BANC ET ÉCRAN.
//  « le test doit retester le gate sweep et le seitenabdeckung mm a l ecran ».
//  La colonne « result » reste ce qu'elle est : l'histoire de la campagne de
//  septembre et du bloc BE, jusqu'au 08.10. Chaque fonction porte désormais
//  `banc` et `ecran` (PASS, FAIL ou « nicht gespielt », avec la preuve :
//  l'id du geste, le fichier et la ligne), lus par
//  scripts/v10/lauf4/register-spalten.mjs dans docs/AUTOPILOT/VT2609/LAUF-4/
//  SEULEMENT : une fonction verte au 08.10 mais pas rejouée dans le LAUF 4
//  est « nicht gespielt » à l'écran. Ses suites (Rückweg, mois clos, avis,
//  Verlauf) cessent d'être ce que le document attend : `folgen` les lit
//  dans les contrôles JOUÉS des portes que ses gestes appellent. Les
//  colonnes d'attente (rueckweg, monatLock, notification, verlauf) restent,
//  pour qu'on voie ce que le document promettait à côté de ce qui a été joué.
//  Et le dossier LAUF-4 est écarté du lecteur de la campagne : un
//  BEWEIS-BANC n'est pas une preuve d'écran, et une preuve du LAUF 4 ne
//  réécrit pas l'histoire.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  beweiseLaden, spaltenFuerFunktionen, gruenMitBeweis, SPALTEN_SEITEN, SEITEN, STAENDE, FOLGE_STAENDE, PASS, OFFEN, herkunftVon,
  FOLGEN, LAUF4_DIR, DATEI_MUSTER, beweisTraegtSeinGeste,
} from "../../scripts/v10/lauf4/register-spalten.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const HTML_PFAD = join(RACINE, "docs", "AUTOPILOT", "V10", "ABBILDUNG-JOSAN-COCKPIT-2026-09-05.html");
const KARTE_PFAD = join(RACINE, "src", "diagnose", "abbildung-seiten.json");
const BEWEIS_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609");
const ZIEL = join(RACINE, "src", "diagnose", "seiten-abdeckung.json");

/** Le préfixe de l'ancre EST le profil : le document a été écrit ainsi, et
 *  les quinze préfixes couvrent les 469 blocs sans reste. À droite, le nom
 *  que les registres de la campagne emploient. */
export const PROFIL_VON_ANKER = {
  mitarbeiter: "mitarbeiter", einsatzleiter: "einsatzleiter", chefin: "gf", teamleiter: "teamleiter",
  lohn: "lohn", verwaltung: "verwaltung", material: "material", fuhrpark: "fuhrpark",
  kraftstoff: "kraftstoff", unterkunft: "unterkunft", fg: "fahrgemeinschaft",
  statistiker: "statistiker", lnb: "lnb", pm: "projektmanager", master: "master",
};

// Les seuils du rapprochement, écrits ici pour être discutables.
const SELTEN_IN_TITELN = 6;      // un mot-clef porté par au plus 6 des 469 titres
const SELTEN_IN_GESTEN = 0.25;   // …et par au plus un quart des gestes de son profil

const norm = (s) => String(s || "").toLowerCase()
  .replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss")
  .replace(/[^a-z0-9]+/g, " ").trim();

const STOP = new Set(["dans", "pour", "avec", "sans", "cette", "celle", "leur", "tout", "tous", "toute",
  "depuis", "apres", "avant", "eine", "einen", "einem", "eines", "einer", "oder", "und", "der", "die",
  "das", "den", "dem", "des", "nicht", "kein", "keine", "seine", "ihre", "vom", "von", "zum", "zur",
  "auf", "aus", "bei", "ein", "ist", "sind", "wird", "werden", "kann", "koennen", "nach", "ueber",
  "profil", "plan", "liste", "ecran", "meine", "mein", "alle", "neue", "neuer", "neues"]);

const woerter = (t) => [...new Set(norm(t).split(" ").filter((w) => w.length >= 5 && !STOP.has(w)))];

const text = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/\s+/g, " ").trim();

// 08.10.2026 (lot H2) : couper par POINT DE CODE. Couper par unité UTF-16 tranchait un émoji en deux
// (« ☆\ud83d… », ligne 586 du témoin) : JSON.parse de Node le tolère, le greffon JSON de Vite le refuse
// (« unexpected end of hex escape ») et l'app entière ne se chargeait plus, App.jsx important le témoin.
const kurz = (s, n = 150) => { const z = Array.from(String(s)); return z.length > n ? z.slice(0, n - 1).join("") + "…" : String(s); };

/** Les 469 fiches du document : ancre, titre, profil, et les sept termes. */
export function fichenAusHtml(html) {
  const raus = [];
  const re = /<article class="fn" id="([^"]+)">\s*<h4>([\s\S]*?)<\/h4>([\s\S]*?)<\/article>/g;
  let m;
  while ((m = re.exec(html))) {
    const rumpf = m[3];
    const felder = {};
    const reDl = /<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g;
    let d;
    while ((d = reDl.exec(rumpf))) felder[text(d[1])] = text(d[2]);
    raus.push({
      anker: m[1],
      titel: text(m[2]),
      profil: PROFIL_VON_ANKER[m[1].split("-")[0]] || "unbekannt",
      felder,
      rumpf: text(rumpf),
    });
  }
  return raus;
}

/** Tous les fichiers `BEWEIS-*.jsonl` du dossier de la campagne, À QUELQUE
 *  PROFONDEUR QU'ILS SOIENT.
 *
 *  LE 11.09, PENDANT L'ÉCRITURE DE CE BANC, LES REGISTRES ONT DÉMÉNAGÉ : les
 *  quatorze journées sont passées de `docs/AUTOPILOT/VT2609/` à
 *  `PROBE/LAUF-1-2026-09-10/`, et un second lauf a commencé à déposer les
 *  siennes dans `PROBE/`. Un banc qui ne lirait qu'un seul dossier serait
 *  devenu aveugle sans un mot : il aurait rendu « 0 geste » et un taux de
 *  couverture de zéro, ce qui ressemble à une mesure et n'en est pas une.
 *  On descend donc l'arborescence. */
//  11.10.2026 · Wortlaut 541 — LE DOSSIER DU LAUF 4 N'EST PAS DE LA CAMPAGNE.
//  Il porte les preuves du banc (BEWEIS-BANC-<jour>.jsonl, que ce motif aurait
//  prises pour des gestes d'écran) et celles de l'écran du LAUF 4, qui ont
//  leurs propres colonnes. Les laisser entrer ici réécrirait l'histoire.
export const LAUF4_ORDNER = "LAUF-4";
export function registerDateien(dir, aus = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== LAUF4_ORDNER) registerDateien(p, aus); }
    else if (/^BEWEIS-.*\.jsonl$/.test(e.name)) aus.push(p);
  }
  return aus;
}

/** Tous les gestes joués, tous jours et tous laufs confondus.
 *
 *  UN GESTE REJOUÉ NE COMPTE QU'UNE FOIS, ET C'EST LE DERNIER QUI VAUT.
 *  Mesure du 11.09 : les registres portent 1 694 lignes pour 716 gestes ;
 *  384 identifiants reviennent deux fois et 251 d'entre eux avec des
 *  verdicts DIFFÉRENTS, presque toujours dans le même ordre (« BLOCKED »
 *  puis « PASS »). C'est la mécanique normale de la campagne : un geste
 *  refusé est instruit, puis rejoué. Garder la première ligne ferait
 *  disparaître trente-six fonctions de la colonne PASS pour un défaut réparé
 *  le jour même ; garder les deux compterait un geste deux fois.
 *
 *  ET « LE DERNIER » SE LIT À L'HORLOGE DE LA LIGNE, jamais à l'ordre des
 *  fichiers : depuis que les laufs ont chacun leur dossier, l'ordre
 *  alphabétique mettrait la répétition du 10.09 APRÈS le lauf qui la
 *  remplace. Chaque ligne porte son `zeit` ; c'est lui qui tranche. */
export function gestenLesen(dir) {
  const nachId = new Map();
  for (const p of registerDateien(dir).sort()) {
    for (const l of readFileSync(p, "utf8").split("\n")) {
      if (!l.trim()) continue;
      let o;
      try { o = JSON.parse(l); } catch { continue; }
      const alt = nachId.get(o.id);
      if (alt && String(alt.zeit || "") > String(o.zeit || "")) continue;
      nachId.set(o.id, {
        id: o.id, tag: o.tag, zeit: o.zeit || "", profil: o.profil_geste || o.profil, statut: o.statut,
        // Le motif que la RECETTE a écrit. On ne l'écrase jamais : c'est lui
        // qui dit pourquoi la mesure n'a pas pu se faire (Wortlaut 541, M6).
        grund: String(o.grund || ""),
        text: String(o.text || ""),
        // Les ancres que la recette a NOMMÉES en rendant son verdict.
        be: Array.isArray(o.be) ? o.be.filter(Boolean).map(String) : [],
        lu: o.lu || null,
        suchtext: norm([o.text, o.familie, o.rezept, JSON.stringify(o.ref || {}), JSON.stringify(o.params || {})].join(" ")),
      });
    }
  }
  return [...nachId.values()];
}

/** Une phrase courte de ce que l'écran a rendu — l'« Oracle » du bloc BE. */
function orakelVon(geste) {
  if (!geste || !geste.lu) return "";
  const s = JSON.stringify(geste.lu);
  const betrag = s.match(/-?\d+[.,]\d{2}\s*€/);
  if (betrag) return kurz(betrag[0] + " · " + geste.id, 120);
  return kurz(s.replace(/["{}[\]]/g, " ").replace(/\s+/g, " ").trim(), 120);
}

const JA_NEIN = (treffer) => (treffer ? "erwartet" : "nicht genannt");

// ------------------------------------------------------------
//  WORTLAUT 541 (12.10.2026, audit M6 du LAUF 4) — « L'APP A RÉPONDU FAUX »
//  N'EST PAS « JE N'AI PAS PU DEMANDER ».
//
//  Mesuré sur les quinze rouges de ce registre : HUIT ne sont pas des réponses
//  fausses de l'application. Ce sont des recettes qui ont rendu BLOCKED parce
//  que leur précondition n'était pas là — « aucune ligne U310 en Praesenz
//  offen dans la semaine affichée », « aucune pièce figée dans l'Akte de
//  VT2609-B01 ». La question n'a jamais été posée à l'app ; la compter comme
//  une réponse fausse accuse l'app de ce que le monde n'a pas semé, et cache
//  les sept rouges qui, eux, sont vrais.
//
//  BLOCKED devient donc un QUATRIÈME état, à côté de PASS, FAIL et « nicht
//  gespielt », et sort du compte du jouable comme la clause 500 le fait pour
//  le staging. Le motif reste celui que la recette a écrit, jamais réécrit
//  ici. Un BLOCKED SANS motif reste un rouge : une mesure qui ne dit pas
//  pourquoi elle n'a pas pu se faire ne prouve rien.
//
//  Un geste PASS l'emporte toujours (la fonction a bien répondu une fois), et
//  un seul vrai FAIL suffit à rougir : on ne gagne pas un état doux parce que
//  les autres gestes étaient bloqués.
// ------------------------------------------------------------
export const BLOCKED_RESULT = "BLOCKED";
export const istBlockiert = (g) => g && g.statut === "BLOCKED";
/** Le motif de la recette, pour une ligne que personne n'a pu mesurer. */
export const blockMotiv = (treffer) => {
  const mit = treffer.find((g) => istBlockiert(g) && String(g.grund || "").trim());
  return mit ? kurz(mit.grund, 200) : "";
};

/** Le verdict d'une ligne, la même règle pour les deux sources du registre. */
export function urteilVon(treffer) {
  if (!treffer.length) return "nicht gespielt";
  if (treffer.some((g) => g.statut === "PASS")) return "PASS";
  if (treffer.every(istBlockiert)) return blockMotiv(treffer) ? BLOCKED_RESULT : "FAIL";
  return "FAIL";
}

/** UNE LIGNE PAR FONCTION : le registre pèse dans le build (l'écran
 *  l'importe statiquement) et doit rester lisible dans un diff. */
function alsJson(o, tabellen) {
  const kopf = { ...o };
  for (const t of tabellen) delete kopf[t];
  const stuecke = Object.entries(kopf).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  for (const t of tabellen)
    stuecke.push(` ${JSON.stringify(t)}: [\n` + (o[t] || []).map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n ]");
  return "{\n" + stuecke.join(",\n") + "\n}\n";
}

// ------------------------------------------------------------
//  LE REGISTRE
// ------------------------------------------------------------
const HTML = readFileSync(HTML_PFAD, "utf8");
const FICHEN = fichenAusHtml(HTML);
const KARTE = existsSync(KARTE_PFAD) ? JSON.parse(readFileSync(KARTE_PFAD, "utf8")) : null;
const GESTEN = gestenLesen(BEWEIS_DIR);

const HAEUFIG = {};
for (const f of FICHEN) for (const w of woerter(f.titel)) HAEUFIG[w] = (HAEUFIG[w] || 0) + 1;
const GESTEN_PRO_PROFIL = {};
for (const g of GESTEN) (GESTEN_PRO_PROFIL[g.profil] = GESTEN_PRO_PROFIL[g.profil] || []).push(g);

/** Les mots-clefs qui distinguent VRAIMENT cette fonction, des deux côtés. */
export function schluesselWorte(fiche) {
  const pool = GESTEN_PRO_PROFIL[fiche.profil] || [];
  const deckel = Math.max(3, Math.round(pool.length * SELTEN_IN_GESTEN));
  return woerter(fiche.titel)
    .filter((w) => HAEUFIG[w] <= SELTEN_IN_TITELN)
    .filter((w) => {
      const n = pool.filter((g) => g.suchtext.includes(w)).length;
      return n > 0 && n <= deckel;
    });
}

/** Les gestes qui ont NOMMÉ cette fonction en rendant leur verdict.
 *
 *  LE CANAL D'IDENTITÉ (14.09.2026). Jusqu'ici une ligne se colorait par un
 *  rapprochement de MOTS entre le titre de la fiche et le texte du geste. Ce
 *  rapprochement rate deux fois, et les deux ratés se lisaient « nicht
 *  gespielt », c'est-à-dire comme une absence :
 *
 *  · « Leitstand › Anfragen › ✕ Ablehnen » porte quatre gestes PASS de la
 *    recette `rz-ks-ablehnen`, et se lisait grise : aucun mot de son titre
 *    n'est assez rare parmi les 469 pour servir de clef.
 *  · Douze titres du document n'ont AUCUN mot rare (« ADAC › ✎ Bearbeiten »,
 *    « Vorschläge › ✓ Bestätigen », « Unterkünfte › 🗑 Löschen »…). Ceux-là
 *    seraient restés gris même joués cent fois : le mot ne pouvait pas les
 *    atteindre.
 *
 *  Une recette sait ce qu'elle vient de jouer. Qu'elle le dise : le sixième
 *  argument de `gesteErgebnis` porte les ancres, le joueur les inscrit au
 *  registre, et la couverture se fait par identité. Le mot reste, derrière,
 *  pour les 796 gestes de la campagne écrits avant ce canal. */
const GESTEN_NACH_ANKER = new Map();
for (const g of GESTEN)
  for (const a of g.be || []) {
    if (!GESTEN_NACH_ANKER.has(a)) GESTEN_NACH_ANKER.set(a, []);
    GESTEN_NACH_ANKER.get(a).push(g);
  }

function zeileVon(fiche) {
  const pool = GESTEN_PRO_PROFIL[fiche.profil] || [];
  const kw = schluesselWorte(fiche);
  // L'identité d'abord, le mot ensuite : une ancre nommée par la recette ne
  // se discute pas, un mot partagé n'est qu'un indice.
  const nachAnker = GESTEN_NACH_ANKER.get(fiche.anker) || [];
  const treffer = nachAnker.length ? nachAnker : pool.filter((g) => kw.some((w) => g.suchtext.includes(w)));
  const kanal = nachAnker.length ? "anker" : (treffer.length ? "wort" : "");
  const bestanden = treffer.filter((g) => g.statut === "PASS");
  const result = urteilVon(treffer);
  const zeuge = bestanden[0] || treffer[0] || null;
  const etappen = fiche.felder["Étapes"] || fiche.felder["Etapes"] || "";
  return {
    // Les quatorze champs du bloc BE, dans l'ordre du cahier.
    pdf: KARTE && KARTE.funktionen[fiche.anker] ? KARTE.funktionen[fiche.anker] : null,
    profil: fiche.profil,
    funktion: fiche.titel,
    szenario: treffer.slice(0, 3).map((g) => g.id).join(" · ") + (treffer.length > 3 ? ` (+${treffer.length - 3})` : ""),
    input: kurz(etappen),
    upstream: kurz(fiche.felder["Quand"] || ""),
    downstream: kurz(fiche.felder["Et ensuite"] || fiche.felder["Ce que voit l'autre côté"] || ""),
    wrongRole: kurz(fiche.felder["Avant"] || ""),
    rueckweg: JA_NEIN(/(r[üu]ckweg|zur[üu]cknehm|r[üu]ckg[äa]ngig|stornier|l[öo]schen|widerruf|papierkorb|wiederherstell|aufheben|zur[üu]ckzieh)/i.test(fiche.rumpf)),
    monatLock: JA_NEIN(/(monat|geschlossen|gesperrt|abschluss|lohnmonat)/i.test(fiche.rumpf)),
    // Le cahier écrit « attendue / non attendue » ; l'écran de la maison
    // parle allemand (REZEPTE §4.7), et les quatre colonnes de la même
    // famille doivent dire oui et non du même mot.
    notification: /(cloche|meldung|benachrichtig|glocke|push|notif)/i.test(fiche.rumpf) ? "erwartet" : "nicht erwartet",
    verlauf: JA_NEIN(/(verlauf|trace|logereignis|aktion_label|journal)/i.test(fiche.rumpf)),
    orakel: orakelVon(zeuge),
    result,
    // Wortlaut 541 : pourquoi la mesure n'a pas pu se faire, dans les mots de la recette.
    ...(result === BLOCKED_RESULT ? { blockiert: { motif: blockMotiv(treffer) } } : {}),
    // Ce qui permet de relire le rapprochement au lieu de le croire.
    anker: fiche.anker,
    // Par quel canal cette ligne tient sa couleur : « anker » quand la recette
    // a nommé la fonction qu'elle jouait, « wort » quand un mot du titre s'est
    // retrouvé dans le texte d'un geste, vide quand rien ne l'a touchée. Un
    // lecteur doit pouvoir distinguer une preuve d'un indice.
    kanal,
    schluessel: kw,
    gesten: treffer.length,
  };
}

// ------------------------------------------------------------
//  30.09.2026 · P5 (clause 232) — LA SECONDE SOURCE ENTRE DANS LE COMPTE.
//
//  Le document du 05.09 est FIGÉ : ses 469 blocs sont ce qu'ils sont, et un
//  écran né le 29 ou le 30 septembre ne peut pas y entrer. Z4 a posé pour eux
//  une seconde source DÉCLARÉE (`src/diagnose/schirme-nach-abbildung.json`,
//  son banc `schirme-nach-abbildung.test.js`), qui vérifie que chaque ancre
//  citée est vraiment posée dans le fichier qu'elle nomme.
//
//  Jusqu'ici elle existait À CÔTÉ du compte : le registre disait 469
//  fonctions, et les quatorze écrans nés après n'y pesaient rien. Le total
//  annoncé était donc juste pour le document et faux pour l'application —
//  « 100 % du registre » aurait pu se dire en laissant quatorze écrans hors
//  du registre.
//
//  CE QUI N'EST PAS FAIT ICI. Ces lignes ne prennent AUCUN verdict : leur
//  `result` vaut « nicht gespielt » tant que le Gate Sweep n'a pas joué leurs
//  recettes sur le staging. C'est exactement ce que la clause 232 prévoit —
//  « les recettes se jouent ensuite sur le staging par le Gate Sweep ». Un
//  PASS écrit ici serait un PASS fabriqué.
//
//  Une recette de la seconde source = UNE fonction. C'est l'unité du
//  document (un bloc `article.fn` = un geste nommé), et c'est celle qu'un
//  joueur peut jouer.
// ------------------------------------------------------------
const ZWEITE_PFAD = join(RACINE, "src", "diagnose", "schirme-nach-abbildung.json");
const ZWEITE = existsSync(ZWEITE_PFAD) ? JSON.parse(readFileSync(ZWEITE_PFAD, "utf8")) : null;

/** Une ligne par RECETTE de la seconde source, au même format que les 469.
 *  Les colonnes que le document porte et qu'un écran neuf ne porte pas encore
 *  (la page du PDF, l'oracle) restent VIDES — jamais remplies au hasard. */
function zeilenAusZweiterQuelle(reg) {
  if (!reg || !Array.isArray(reg.schirme)) return [];
  const raus = [];
  for (const s of reg.schirme) {
    for (const r of s.rezepte || []) {
      const nachAnker = GESTEN_NACH_ANKER.get(r.id) || [];
      const bestanden = nachAnker.filter((g) => g.statut === "PASS");
      raus.push({
        // Pas de page : cet écran n'est pas dans le document des 191 pages,
        // et lui en inventer une serait un renvoi qui ne mène nulle part.
        pdf: null,
        profil: (s.profile && s.profile[0]) || "unbekannt",
        funktion: `${s.titel} › ${r.titel}`,
        szenario: nachAnker.slice(0, 3).map((g) => g.id).join(" · "),
        input: kurz((r.gesten || []).join(" · ")),
        upstream: kurz((s.tueren || []).map((t) => t.weg).join(" · ")),
        downstream: kurz((r.lesen || []).join(" · ")),
        wrongRole: kurz((s.profile || []).join(", ")),
        rueckweg: "nicht gemessen",
        monatLock: "nicht gemessen",
        notification: "nicht gemessen",
        verlauf: "nicht gemessen",
        orakel: orakelVon(bestanden[0] || nachAnker[0] || null),
        result: urteilVon(nachAnker),
        ...(urteilVon(nachAnker) === BLOCKED_RESULT ? { blockiert: { motif: blockMotiv(nachAnker) } } : {}),
        anker: r.id,
        kanal: nachAnker.length ? "anker" : "",
        schluessel: [],
        gesten: nachAnker.length,
        // Ce qui distingue ces lignes des 469 : leur source, en clair.
        quelle: "schirme-nach-abbildung",
        schirm: s.id,
        datei: s.datei,
      });
    }
  }
  return raus;
}

const ZEILEN_DOKUMENT = FICHEN.map(zeileVon);
const ZEILEN_NEU = zeilenAusZweiterQuelle(ZWEITE);
const ZEILEN = [...ZEILEN_DOKUMENT, ...ZEILEN_NEU];

// ------------------------------------------------------------
//  WORTLAUT 497 (08.10.2026) — « ok laisse ce qui ne peut pas se faire ».
//  Une fonction LAISSÉE n'est ni PASS ni FAIL : elle sort du compte du jouable,
//  avec sa clause et son motif, lus dans `src/diagnose/seiten-abdeckung-
//  ausgelassen.json`. Le témoin rend deux chiffres : le taux du jouable, et le
//  compte exact des laissées. Une ligne laissée qui devient PASS doit quitter la
//  liste (un garde le refuse), jamais être cachée sous « ausgelassen ».
// ------------------------------------------------------------
const AUSGELASSEN_PFAD = join(RACINE, "src", "diagnose", "seiten-abdeckung-ausgelassen.json");
const AUSGELASSEN = existsSync(AUSGELASSEN_PFAD) ? JSON.parse(readFileSync(AUSGELASSEN_PFAD, "utf8")) : { ausgelassen: [] };
export const AUSGELASSEN_RESULT = "ausgelassen (497)";
const AUSGELASSEN_JE_ANKER = new Map((AUSGELASSEN.ausgelassen || []).map((x) => [x.anker, x]));
const SCHON_PASS = [];
for (const z of ZEILEN) {
  const a = AUSGELASSEN_JE_ANKER.get(z.anker);
  if (!a) continue;
  if (z.result === "PASS") { SCHON_PASS.push(z.anker); continue; }
  z.result = AUSGELASSEN_RESULT;
  z.ausgelassen = { klausel: a.klausel, motif: a.motif };
}
// ------------------------------------------------------------
//  WORTLAUT 500 (08.10.2026, 10 h 56) — « Nn le seitenabdeckung ne pourra pas ette 100% puisqu il ya
//  le test qui a besoin des semi qui sont sur le stagin..donc ». Un troisième état hors PASS et FAIL :
//  « braucht Staging (500) ». Une recette dont la précondition vit dans les semis du staging (monde de
//  démo trop mince sans geste d'écran qui la pose, ou donnée qui n'existe que sur le staging) et ne se
//  rejoue pas honnêtement en local sort, comme une laissée, du compte du jouable en local ; elle porte la
//  clause 500 et son motif, lus dans `src/diagnose/seiten-abdeckung-staging.json`. Jamais en double avec
//  une laissée, jamais un PASS caché : une ligne devenue PASS doit quitter la liste (un garde le refuse).
// ------------------------------------------------------------
const STAGING_PFAD = join(RACINE, "src", "diagnose", "seiten-abdeckung-staging.json");
const STAGING = existsSync(STAGING_PFAD) ? JSON.parse(readFileSync(STAGING_PFAD, "utf8")) : { brauchtStaging: [] };
export const STAGING_RESULT = "braucht Staging (500)";
const STAGING_JE_ANKER = new Map((STAGING.brauchtStaging || []).map((x) => [x.anker, x]));
const STAGING_SCHON_PASS = [];
for (const z of ZEILEN) {
  const a = STAGING_JE_ANKER.get(z.anker);
  if (!a) continue;
  if (z.result === "PASS") { STAGING_SCHON_PASS.push(z.anker); continue; }
  if (z.result === AUSGELASSEN_RESULT) continue; // le garde 500 le refuse : jamais deux états
  z.result = STAGING_RESULT;
  z.brauchtStaging = { klausel: a.klausel, motif: a.motif };
}
// ------------------------------------------------------------
//  WORTLAUT 541 — LES COLONNES BANC ET ÉCRAN DU LAUF 4, ET LES SUITES JOUÉES.
//  Les portes viennent du registre du Gate Sweep (leur nom et leur nature,
//  lecture ou écriture) ; leurs contrôles joués sont relus ici, depuis les
//  mêmes preuves, pour ne pas dépendre de l'ordre où les deux bancs passent.
// ------------------------------------------------------------
const GATE_PFAD = join(RACINE, "src", "diagnose", "gate-sweep.json");
const GATE_TORE = existsSync(GATE_PFAD)
  ? JSON.parse(readFileSync(GATE_PFAD, "utf8")).tore.map((t) => ({ porte: t.porte, schreibend: t.schreibend }))
  : [];
const BEWEISE = beweiseLaden();
const LAUF4 = spaltenFuerFunktionen(ZEILEN, GATE_TORE, BEWEISE);

const SUMME = {
  funktionen: ZEILEN.length,
  // Les deux sources, nommées : 469 du document du 05.09, et ce que les
  // écrans nés après ajoutent. Le total ne se lit pas sans elles.
  ausDokument: ZEILEN_DOKUMENT.length,
  ausZweiterQuelle: ZEILEN_NEU.length,
  schirmeNachAbbildung: ZWEITE && Array.isArray(ZWEITE.schirme) ? ZWEITE.schirme.length : 0,
  pass: ZEILEN.filter((z) => z.result === "PASS").length,
  fail: ZEILEN.filter((z) => z.result === "FAIL").length,
  nichtGespielt: ZEILEN.filter((z) => z.result === "nicht gespielt").length,
  // Wortlaut 541 : les mesures que personne n'a pu faire, hors du jouable.
  blockiert: ZEILEN.filter((z) => z.result === BLOCKED_RESULT).length,
  ausgelassen: ZEILEN.filter((z) => z.result === AUSGELASSEN_RESULT).length,
  brauchtStaging: ZEILEN.filter((z) => z.result === STAGING_RESULT).length,
  gesten: GESTEN.length,
  seiten: KARTE ? KARTE.seiten : null,
  // Combien de lignes tiennent leur couleur d'une ancre nommée par la recette,
  // et combien la tiennent encore d'un mot partagé. La seconde colonne a
  // vocation à tomber à zéro : elle mesure ce qui reste d'indice dans un
  // registre qui doit ne porter que des preuves.
  durchAnker: ZEILEN.filter((z) => z.kanal === "anker").length,
  durchWort: ZEILEN.filter((z) => z.kanal === "wort").length,
};
SUMME.quote = SUMME.funktionen ? Math.round((SUMME.pass / SUMME.funktionen) * 1000) / 10 : 0;
SUMME.beruehrt = SUMME.funktionen ? Math.round(((SUMME.pass + SUMME.fail) / SUMME.funktionen) * 1000) / 10 : 0;
// Wortlaut 497 : le taux du JOUABLE (les laissées hors du dénominateur), arrondi vers le bas.
// Wortlaut 500 : le jouable EN LOCAL ôte aussi les recettes qui ont besoin des semis du staging.
SUMME.spielbar = SUMME.funktionen - SUMME.ausgelassen - SUMME.brauchtStaging - SUMME.blockiert;
SUMME.quoteSpielbar = SUMME.spielbar ? Math.floor((SUMME.pass / SUMME.spielbar) * 1000) / 10 : 0;

// ------------------------------------------------------------
//  ① LE DOCUMENT — il fait bien 191 pages, et chaque fonction a la sienne.
// ------------------------------------------------------------
describe("SEITEN-ABDECKUNG · le document des 191 pages", () => {
  it("le PDF nommé par le cahier fait 191 pages, et la table des pages existe", () => {
    expect(KARTE, "src/diagnose/abbildung-seiten.json manque — jouer scripts/v10/abbildung-seiten.mjs").toBeTruthy();
    expect(KARTE.seiten, "ce document ne fait pas 191 pages : ce n'est pas celui du cahier").toBe(191);
    expect(KARTE.pdf).toContain("ABBILDUNG-JOSAN-COCKPIT-2026-09-05.pdf");
  });

  it("les 469 fonctions du document sont lues, chacune avec son profil et sa fiche", () => {
    expect(FICHEN.length, "le HTML ne rend plus ses blocs `article.fn`").toBeGreaterThan(400);
    const ohneProfil = FICHEN.filter((f) => f.profil === "unbekannt").map((f) => f.anker);
    expect(ohneProfil, `ancres sans profil connu : ${ohneProfil.slice(0, 8).join(", ")}`).toEqual([]);
    const ohneFelder = FICHEN.filter((f) => !f.felder["Quand"] || !f.felder["Avant"]).map((f) => f.anker);
    expect(ohneFelder, `fiches incomplètes : ${ohneFelder.slice(0, 8).join(", ")}`).toEqual([]);
    // Les quinze profils du document sont ceux que la campagne joue.
    expect(new Set(FICHEN.map((f) => f.profil)).size).toBe(15);
  });

  it("GARDE — aucune fonction sans page : si le document bouge, la table se régénère", () => {
    // 30.09.2026 · P5 — CETTE GARDE NE JUGE QUE LE DOCUMENT. Les lignes de la
    // seconde source n'ont PAS de page, et c'est un fait, pas un manque : ces
    // écrans sont nés après l'Abbildung du 05.09. Leur inventer un numéro de
    // page serait un renvoi qui ne mène nulle part.
    const ohneSeite = ZEILEN_DOKUMENT.filter((z) => !z.pdf).map((z) => z.anker);
    expect(ohneSeite,
      `fonctions sans page : ${ohneSeite.slice(0, 8).join(", ")} — rejouer scripts/v10/abbildung-seiten.mjs`).toEqual([]);
    for (const z of ZEILEN_DOKUMENT) expect(z.pdf).toBeGreaterThanOrEqual(1);
    for (const z of ZEILEN_DOKUMENT) expect(z.pdf).toBeLessThanOrEqual(191);
    // …et l'inverse, pour que le partage des deux sources reste lisible :
    // AUCUNE ligne de la seconde source ne porte de page.
    expect(ZEILEN_NEU.filter((z) => z.pdf)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ① bis · LA SECONDE SOURCE — elle compte, et elle dit d'où elle vient.
//  30.09.2026 · P5, clause 232.
// ------------------------------------------------------------
describe("SEITEN-ABDECKUNG · la seconde source entre dans le compte", () => {
  it("le registre des écrans nés après l'Abbildung existe et porte des écrans", () => {
    expect(ZWEITE, "src/diagnose/schirme-nach-abbildung.json manque").toBeTruthy();
    expect(SUMME.schirmeNachAbbildung, "un registre vide n'est pas un registre").toBeGreaterThan(0);
    expect(SUMME.ausZweiterQuelle, "des écrans sans une seule recette ne se jouent pas").toBeGreaterThan(0);
  });

  it("le total est la SOMME des deux sources, et chacune se lit à part", () => {
    expect(SUMME.funktionen).toBe(SUMME.ausDokument + SUMME.ausZweiterQuelle);
    expect(SUMME.ausDokument, "le document du 05.09 porte 469 fonctions").toBe(FICHEN.length);
  });

  it("chaque ligne de la seconde source nomme son écran, son fichier et sa source", () => {
    for (const z of ZEILEN_NEU) {
      expect(z.quelle).toBe("schirme-nach-abbildung");
      expect(z.schirm, `${z.anker} sans écran`).toBeTruthy();
      expect(z.datei, `${z.anker} sans fichier`).toBeTruthy();
    }
  });

  it("aucun PASS n'est fabriqué : une recette non jouée reste « nicht gespielt »", () => {
    // Les recettes de ces écrans se JOUENT sur le staging, par le Gate Sweep,
    // et pas ici. Une ligne verte sans un geste serait un vert acheté.
    for (const z of ZEILEN_NEU) {
      if (z.result !== "nicht gespielt") expect(z.gesten).toBeGreaterThan(0);
      else { expect(z.gesten).toBe(0); expect(z.szenario).toBe(""); }
    }
  });

  it("les identifiants des deux sources ne se marchent pas dessus", () => {
    const ausDok = new Set(ZEILEN_DOKUMENT.map((z) => z.anker));
    const kollision = ZEILEN_NEU.filter((z) => ausDok.has(z.anker)).map((z) => z.anker);
    expect(kollision, `identifiants portés par les deux sources : ${kollision.join(", ")}`).toEqual([]);
    const alle = ZEILEN.map((z) => z.anker);
    expect(alle.length - new Set(alle).size, "deux lignes sous un seul identifiant").toBe(0);
  });
});

// ------------------------------------------------------------
//  ② LE RAPPROCHEMENT — il se prouve avant de se croire.
// ------------------------------------------------------------
describe("SEITEN-ABDECKUNG · ce que Result vaut", () => {
  it("les registres de la campagne sont lus, tous jours confondus, un verdict par geste", () => {
    expect(GESTEN.length, "aucun geste lu dans docs/AUTOPILOT/VT2609/BEWEIS-*.jsonl").toBeGreaterThan(600);
    expect(GESTEN.filter((g) => g.statut === "PASS").length).toBeGreaterThan(300);
    // Un geste rejoué ne compte qu'une fois : les identifiants sont uniques.
    expect(new Set(GESTEN.map((g) => g.id)).size).toBe(GESTEN.length);
  });

  it("SAIN — un mot-clef qui couvre presque tous les gestes d'un profil est ÉCARTÉ", () => {
    // Le cas mesuré : « einsatzleitung » est rare parmi les 469 titres, et
    // présent dans 566 textes de gestes du Mitarbeiter. Sans le second
    // filtre, une fonction se serait déclarée couverte par tout le monde.
    const pool = GESTEN_PRO_PROFIL["mitarbeiter"] || [];
    const trop = pool.filter((g) => g.suchtext.includes("einsatzleitung")).length;
    expect(trop, "le témoin de mesure a disparu des registres").toBeGreaterThan(pool.length * SELTEN_IN_GESTEN);
    const fiche = FICHEN.find((f) => /Einsatzleitung informieren/.test(f.titel));
    expect(fiche, "la fonction témoin n'existe plus dans le document").toBeTruthy();
    expect(schluesselWorte(fiche), "le mot trop courant n'est pas écarté").not.toContain("einsatzleitung");
  });

  it("SAIN — un PASS cite le geste qui le porte, et une fonction non jouée n'en cite aucun", () => {
    for (const z of ZEILEN) {
      if (z.result === "nicht gespielt") { expect(z.gesten).toBe(0); expect(z.szenario).toBe(""); }
      else expect(z.gesten, `${z.anker} se dit couverte sans un geste`).toBeGreaterThan(0);
    }
  });

  it("GARDE — une ancre nommée par une recette existe dans le document", () => {
    // Une recette qui nommerait une ancre inconnue (faute de frappe, ancre
    // renommée dans le document) peindrait un vert qui ne se rattache à
    // AUCUNE ligne de l'écran : le geste serait joué, la case resterait
    // grise, et rien ne le dirait. On le dit ici.
    // 01.10.2026 · Wortlaut 310 et Wortlaut 330 : DEUX sources déclarées. Les 469 fiches
    // du document, et les recettes des écrans nés après l'Abbildung
    // (`schirme-nach-abbildung.json`), que les sondes U nomment par leur
    // identifiant (« akte-r1 »). La garde ne connaissait que la première et
    // rejetait les 130 recettes des écrans neufs dès que leurs preuves ont été
    // rangées. Une ancre qui n'est dans AUCUNE des deux reste une invention.
    const zweite = ZWEITE ? ZWEITE.schirme.flatMap((s) => (s.rezepte || []).map((r) => r.id)) : [];
    const bekannt = new Set([...FICHEN.map((f) => f.anker), ...zweite]);
    const erfunden = [...GESTEN_NACH_ANKER.keys()].filter((a) => !bekannt.has(a));
    expect(erfunden, `ancres nommées par une recette et absentes du document : ${erfunden.slice(0, 8).join(", ")}`).toEqual([]);
  });

  it("SAIN — une ancre posée sur un geste se rapporte au PROFIL de la fonction", () => {
    // Le document range ses 469 fiches par profil. Une recette jouée sous
    // « lohn » qui nommerait une fonction du « fuhrpark » dirait qu'un rôle
    // a exercé le droit d'un autre : c'est soit une erreur d'ancre, soit un
    // défaut de droits — jamais une couverture.
    const falsch = [];
    for (const f of FICHEN)
      for (const g of GESTEN_NACH_ANKER.get(f.anker) || [])
        if (g.profil !== f.profil) falsch.push(`${f.anker} joué sous ${g.profil} (fiche : ${f.profil}) · ${g.id}`);
    expect(falsch, falsch.slice(0, 6).join(" | ")).toEqual([]);
  });

  it("le taux est rendu tel qu'il est, jamais arrondi vers le haut", () => {
    expect(SUMME.pass + SUMME.fail + SUMME.nichtGespielt + SUMME.ausgelassen + SUMME.brauchtStaging + SUMME.blockiert).toBe(SUMME.funktionen);
    expect(SUMME.quote).toBeGreaterThan(0);
    expect(SUMME.quote).toBeLessThanOrEqual(100);
    expect(SUMME.quoteSpielbar).toBeLessThanOrEqual(100);
  });

  it("GARDE 497 — une fonction laissée porte la clause 497 et son motif, existe, et n'est pas PASS", () => {
    const liste = AUSGELASSEN.ausgelassen || [];
    const ohne = liste.filter((x) => x.klausel !== "497" || !String(x.motif || "").trim()).map((x) => x.anker);
    expect(ohne, `laissée(s) sans clause 497 ou sans motif : ${ohne.join(", ")}`).toEqual([]);
    const bekannt = new Set(ZEILEN.map((z) => z.anker));
    const fremd = liste.filter((x) => !bekannt.has(x.anker)).map((x) => x.anker);
    expect(fremd, `laissée(s) qui ne sont pas des lignes du registre : ${fremd.join(", ")}`).toEqual([]);
    expect(SCHON_PASS, `déjà PASS, à retirer de la liste des laissées : ${SCHON_PASS.join(", ")}`).toEqual([]);
    const doppelt = liste.map((x) => x.anker).filter((a, i, l) => l.indexOf(a) !== i);
    expect(doppelt).toEqual([]);
    for (const z of ZEILEN.filter((x) => x.result === AUSGELASSEN_RESULT)) {
      expect(z.ausgelassen && z.ausgelassen.klausel).toBe("497");
      expect(String(z.ausgelassen.motif || "").length).toBeGreaterThan(10);
    }
  });

  it("GARDE 541 — un BLOCKED motivé n'est pas un rouge de l'app ; sans motif, il reste rouge", () => {
    // ① La règle, sur des témoins écrits ici : ce que chaque mélange doit rendre.
    const g = (statut, grund = "") => ({ statut, grund });
    expect(urteilVon([])).toBe("nicht gespielt");
    expect(urteilVon([g("PASS")])).toBe("PASS");
    expect(urteilVon([g("FAIL", "la liste affiche 3 au lieu de 4")])).toBe("FAIL");
    expect(urteilVon([g("BLOCKED", "aucune ligne U310 en Praesenz offen")]), "la question n'a pas été posée").toBe(BLOCKED_RESULT);
    expect(urteilVon([g("BLOCKED", "")]), "un BLOCKED sans motif ne prouve rien : il reste rouge").toBe("FAIL");
    expect(urteilVon([g("BLOCKED", "x"), g("BLOCKED", "")]), "un seul motif suffit à expliquer la famille").toBe(BLOCKED_RESULT);
    expect(urteilVon([g("BLOCKED", "x"), g("FAIL", "y")]), "un vrai rouge ne se cache pas derrière un bloqué").toBe("FAIL");
    expect(urteilVon([g("BLOCKED", "x"), g("PASS")]), "un PASS l'emporte : la fonction a répondu une fois").toBe("PASS");

    // ② Le registre : chaque ligne bloquée porte le motif de SA recette, jamais réécrit.
    const bloquees = ZEILEN.filter((z) => z.result === BLOCKED_RESULT);
    expect(bloquees.length, "le témoin de mesure : l'audit M6 en a relevé huit").toBeGreaterThan(0);
    for (const z of bloquees) {
      expect(z.blockiert && String(z.blockiert.motif || "").length,
        `${z.anker} se dit bloquée sans dire pourquoi`).toBeGreaterThan(10);
      expect(z.gesten, `${z.anker} se dit bloquée sans un geste`).toBeGreaterThan(0);
    }

    // ③ Le compte : elles sortent du jouable, comme les clauses 497 et 500.
    expect(SUMME.blockiert).toBe(bloquees.length);
    expect(SUMME.spielbar).toBe(SUMME.funktionen - SUMME.ausgelassen - SUMME.brauchtStaging - SUMME.blockiert);
    expect(SUMME.fail, "les rouges qui restent sont de vraies réponses fausses").toBeLessThan(15);

    // ④ Et aucune ligne bloquée n'est en même temps laissée ou « braucht Staging ».
    for (const z of bloquees) {
      expect(AUSGELASSEN_JE_ANKER.has(z.anker), `${z.anker} ne peut pas être laissée ET bloquée`).toBe(false);
      expect(STAGING_JE_ANKER.has(z.anker), `${z.anker} ne peut pas être « braucht Staging » ET bloquée`).toBe(false);
    }
  });

  it("GARDE 500 — une recette « braucht Staging » porte la clause 500 et son motif, existe, n'est ni PASS ni laissée, et n'est pas en double", () => {
    const liste = STAGING.brauchtStaging || [];
    const ohne = liste.filter((x) => x.klausel !== "500" || String(x.motif || "").trim().length <= 10).map((x) => x.anker);
    expect(ohne, `sans clause 500 ou sans motif : ${ohne.join(", ")}`).toEqual([]);
    const bekannt = new Set(ZEILEN.map((z) => z.anker));
    const fremd = liste.filter((x) => !bekannt.has(x.anker)).map((x) => x.anker);
    expect(fremd, `pas des lignes du registre : ${fremd.join(", ")}`).toEqual([]);
    expect(STAGING_SCHON_PASS, `déjà PASS, à retirer de la liste du staging : ${STAGING_SCHON_PASS.join(", ")}`).toEqual([]);
    const doppelt = liste.map((x) => x.anker).filter((a, i, l) => l.indexOf(a) !== i);
    expect(doppelt, `en double : ${doppelt.join(", ")}`).toEqual([]);
    const auchAusgelassen = liste.filter((x) => AUSGELASSEN_JE_ANKER.has(x.anker)).map((x) => x.anker);
    expect(auchAusgelassen, `à la fois laissée (497) et « braucht Staging » (500) : ${auchAusgelassen.join(", ")}`).toEqual([]);
    for (const z of ZEILEN.filter((x) => x.result === STAGING_RESULT)) {
      expect(z.brauchtStaging && z.brauchtStaging.klausel).toBe("500");
      expect(String(z.brauchtStaging.motif || "").length).toBeGreaterThan(10);
    }
  });
});

// ------------------------------------------------------------
//  ③ LE REGISTRE ÉCRIT — ce que l'écran du Master lira.
// ------------------------------------------------------------
describe("SEITEN-ABDECKUNG · le registre", () => {
  it("chaque ligne porte les quatorze champs du bloc BE", () => {
    const FELDER = ["pdf", "profil", "funktion", "szenario", "input", "upstream", "downstream",
      "wrongRole", "rueckweg", "monatLock", "notification", "verlauf", "orakel", "result"];
    for (const z of ZEILEN.slice(0, 40))
      for (const f of FELDER) expect(z, `${z.anker} sans le champ ${f}`).toHaveProperty(f);
    expect(Object.keys(ZEILEN[0]).length).toBeGreaterThanOrEqual(14);
  });

  it("le registre est écrit dans src/diagnose/seiten-abdeckung.json, pour l'écran du Master", () => {
    const neu = {
      erzeugtAm: new Date().toISOString(),
      quelle: "src/__tests__/seiten-abdeckung.test.js",
      cahier: "docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md §16, bloc BE",
      pdf: KARTE.pdf,
      // La règle se lit À L'ÉCRAN, sous les filtres : elle est donc écrite en
      // allemand comme tout libellé de la maison (REZEPTE §4.7).
      regel: `Schlüsselwort in höchstens ${SELTEN_IN_TITELN} der ${ZEILEN_DOKUMENT.length} Titel und in höchstens ${Math.round(SELTEN_IN_GESTEN * 100)} % der Gesten des Profils. Schirme nach der Abbildung (${SUMME.ausZweiterQuelle} Rezepte): Deckung nur über die von der Rezeptur genannte Ankerkennung.`,
      // Les deux sources, nommées dans le fichier que l'écran lit : un lecteur
      // doit pouvoir dire d'où vient chaque ligne sans lire ce banc.
      quellen: [
        { id: "abbildung-05-09", was: "le document des 191 pages", funktionen: SUMME.ausDokument },
        { id: "schirme-nach-abbildung", was: "les écrans nés après l'Abbildung",
          schirme: SUMME.schirmeNachAbbildung, funktionen: SUMME.ausZweiterQuelle },
      ],
      summe: SUMME,
      // Wortlaut 541 : ce que les colonnes du LAUF 4 veulent dire, ce qu'elles comptent, d'où elles viennent.
      spalten: SPALTEN_SEITEN,
      summeLauf4: LAUF4.summe,
      quellenLauf4: LAUF4.quellen,
      // 13.10.2026 — d'ou vient ce qu'on lit (meme bloc que le Gate Sweep) :
      // le lecteur, SON empreinte, la fenetre lue et ce qui a ete lu.
      herkunft: herkunftVon(BEWEISE),
      zeilen: LAUF4.zeilen,
    };
    const sansDatum = (o) => JSON.stringify({ ...o, erzeugtAm: null });
    const alt = existsSync(ZIEL) ? JSON.parse(readFileSync(ZIEL, "utf8")) : null;
    if (alt && sansDatum(alt) === sansDatum(neu)) return expect(alt.zeilen.length).toBe(ZEILEN.length);
    mkdirSync(dirname(ZIEL), { recursive: true });
    writeFileSync(ZIEL, alsJson(neu, ["zeilen"]), "utf8");
    expect(JSON.parse(readFileSync(ZIEL, "utf8")).zeilen.length).toBe(ZEILEN.length);
  });

  it("le témoin ne porte aucune moitié d'émoji : Vite refuse « \\ud83d » seul et l'app ne se charge plus", () => {
    const roh = readFileSync(ZIEL, "utf8");
    // Une moitié haute non suivie d'une moitié basse, écrite telle quelle ou en échappement.
    expect(/[\ud800-\udbff](?![\udc00-\udfff])/.test(roh)).toBe(false);
    expect(/\\ud[89ab][0-9a-f]{2}(?!\\ud[c-f][0-9a-f]{2})/i.test(roh)).toBe(false);
  });
});

// ------------------------------------------------------------
//  ④ WORTLAUT 541 — LE BANC ET L'ÉCRAN DU LAUF 4, FONCTION PAR FONCTION.
// ------------------------------------------------------------
describe("SEITEN-ABDECKUNG · les colonnes banc et écran du LAUF 4 (Wortlaut 541)", () => {
  it("chaque fonction porte banc et écran dans un état connu, et ses quatre suites des deux côtés", () => {
    const mauvais = [];
    for (const z of LAUF4.zeilen) {
      for (const s of SEITEN) if (!z[s] || !STAENDE.includes(z[s].stand)) mauvais.push(`${z.anker} · ${s}`);
      for (const f of Object.keys(FOLGEN)) for (const s of SEITEN)
        if (!z.folgen || !z.folgen[f] || !FOLGE_STAENDE.includes(z.folgen[f][s].stand)) mauvais.push(`${z.anker} · ${f} · ${s}`);
      if (!Array.isArray(z.tore)) mauvais.push(`${z.anker} · tore`);
    }
    expect(mauvais, mauvais.slice(0, 10).join(", ")).toEqual([]);
    expect(LAUF4.zeilen.length).toBe(ZEILEN.length);
    for (const s of SEITEN) {
      const n = LAUF4.summe[s];
      expect(n.pass + n.fail + n.nichtGespielt).toBe(ZEILEN.length);
    }
  });

  it("les colonnes de la campagne restent ce qu'elles étaient : result et les quatre attentes", () => {
    for (let i = 0; i < ZEILEN.length; i++) {
      const a = ZEILEN[i];
      const n = LAUF4.zeilen[i];
      expect(n.anker).toBe(a.anker);
      for (const f of ["result", "rueckweg", "monatLock", "notification", "verlauf", "szenario", "gesten"]) expect(n[f]).toEqual(a[f]);
    }
  });

  it("CLAUSE 541 — le lecteur de la campagne n'entre pas dans le dossier du LAUF 4", () => {
    const dateien = registerDateien(BEWEIS_DIR).map((p) => p.split(/[\\/]/));
    expect(dateien.filter((teile) => teile.includes(LAUF4_ORDNER)), "une preuve du LAUF 4 colorerait l'histoire").toEqual([]);
    expect(LAUF4_DIR.split(/[\\/]/).pop()).toBe(LAUF4_ORDNER);
  });

  it("CLAUSE 541 — une fonction PASS dans la campagne mais pas rejouée au LAUF 4 est « nicht gespielt » à l'écran", () => {
    const touche = new Set();
    for (const s of SEITEN) for (const z of BEWEISE[s].letzte) for (const d of z.deckt || []) touche.add(String(d).split("|").pop());
    for (const s of SEITEN) for (const z of BEWEISE[s].letzte) for (const a of z.be || []) touche.add(a);
    const alte = LAUF4.zeilen.filter((z) => z.result === "PASS" && !touche.has(z.anker));
    expect(alte.length, "le témoin : des fonctions vertes de la campagne").toBeGreaterThan(0);
    for (const z of alte) expect(z.ecran.stand, `${z.anker} vert en septembre, jamais rejoué`).toBe(OFFEN);
  });

  it("PHASE G — une couverture se compte PAR ANCRE, jamais par mot : le canal du mot est clos", () => {
    // 14.10.2026, K12 — LE REGISTRE A ATTEINT SA VOCATION, ON LA FERME. Le
    // calcul de `kanal` retombe sur un MOT PARTAGÉ quand aucune ancre de
    // recette ne nomme la fonction (l. 313 : `nachAnker.length ? … : pool
    // .filter(mot)`). Cette colonne « a vocation à tomber à zéro », dit le
    // registre lui-même ; elle y est : durchWort = 0, durchAnker = 765.
    //
    // Sans garde, une recette qui PERD son ancre glisserait en silence sur le
    // canal du mot, et la ligne resterait comptée couverte : le total ne
    // bougerait pas d'une unité, et le registre dirait « couvert » pour un
    // indice. Ce qui dérive est donc NOMMÉ, jamais avalé.
    const parMot = ZEILEN.filter((z) => z.kanal === "wort");
    expect(parMot.map((z) => z.anker), "ces lignes tiennent leur couleur d'un mot partagé, pas d'une ancre")
      .toEqual([]);
    expect(SUMME.durchWort).toBe(0);
    // Et le compte se recoupe : tout ce qui est touché l'est PAR UNE ANCRE.
    const beruehrt = ZEILEN.filter((z) => z.kanal !== "");
    expect(SUMME.durchAnker).toBe(beruehrt.length);
    expect(SUMME.durchAnker + ZEILEN.filter((z) => z.kanal === "").length).toBe(SUMME.funktionen);
  });

  it("un vert du banc ou de l'écran cite son geste, son fichier et sa ligne, et la ligne porte bien ce geste", () => {
    const faux = [];
    const pruefe = (wo, c, s) => {
      if (!c || c.stand !== PASS) return;
      if (!gruenMitBeweis(c)) { faux.push(`${wo} : vert sans preuve`); return; }
      if (!DATEI_MUSTER[s].test(c.beweis.datei)) faux.push(`${wo} : ${c.beweis.datei} n'est pas un fichier du côté ${s}`);
      // La MÊME vérification ; chaque fichier n'est lu qu'une fois, et non
      // une fois par cellule (register-spalten.mjs, bloc du 13.10).
      if (!beweisTraegtSeinGeste(c.beweis)) faux.push(`${wo} : ${c.beweis.datei}:${c.beweis.zeile} ne porte pas ${c.beweis.geste}`);
    };
    for (const z of LAUF4.zeilen) for (const s of SEITEN) {
      pruefe(`${z.anker} · ${s}`, z[s], s);
      for (const f of Object.keys(FOLGEN)) {
        const c = z.folgen[f][s];
        pruefe(`${z.anker} · ${f} · ${s}`, c, s);
        if (c.stand === PASS && !z.tore.includes(c.beweis.tor)) faux.push(`${z.anker} · ${f} · ${s} : la porte ${c.beweis.tor} n'est pas une porte de la fonction`);
      }
    }
    expect(faux, faux.slice(0, 10).join(" | ")).toEqual([]);
  });

  it("aucune ligne de preuve illisible ou d'un autre jour que son fichier, aucun contrôle sans porte", () => {
    for (const s of SEITEN) {
      const u = BEWEISE[s].unlesbar.map((x) => `${x.datei}:${x.zeile} ${x.fehler}`);
      expect(u, `${s} : ${u.slice(0, 6).join(" | ")}`).toEqual([]);
      expect(LAUF4.quellen[s].nichtZuordenbar, `${s} : des contrôles nommés sans porte`).toBe(0);
    }
  });

  it("aucune preuve du LAUF 4 ne nomme une ancre inconnue, et chaque porte nommée existe au Gate Sweep", () => {
    for (const s of SEITEN) expect(LAUF4.verwaist[s], LAUF4.verwaist[s].slice(0, 6).join(" | ")).toEqual([]);
    expect(GATE_TORE.length, "le registre du Gate Sweep est lu").toBeGreaterThan(400);
    // 12.10, à l'intégration des onze lots : 47 portes nommées par un geste
    // manquent au registre, pour DEUX causes distinctes, séparées dans la liste
    // signée TORE-AUSSER-REGISTER.json. 25 gestes nomment l'étage de l'écran
    // (un composant, un setter de App, le magasin brut) au lieu de la porte de
    // domaine, et c'est au lot qui les a écrits de les renommer. 22 sont de
    // vraies portes de domaine que la découverte du Gate Sweep n'atteint pas :
    // le registre de 661 portes est incomplet, constat de classe I. Une porte
    // hors registre qui n'est PAS signée rend ce banc rouge.
    const AUSSER = JSON.parse(readFileSync(join(LAUF4_DIR, "TORE-AUSSER-REGISTER.json"), "utf8"));
    for (const t of AUSSER.tore) expect(t.grund, `${t.tor} : une exclusion porte son motif`).toBeTruthy();
    const gezeichnet = new Set(AUSSER.tore.map((t) => t.tor));
    const neue = LAUF4.unbekannteTore.filter((t) => !gezeichnet.has(t));
    expect(neue, `porte nommée par un geste, absente du Gate Sweep ET non signée : ${neue.slice(0, 6).join(" | ")}`).toEqual([]);
  });

  it("tant que rien n'est joué, banc et écran valent « nicht gespielt », jamais vert", () => {
    for (const s of SEITEN) {
      if (BEWEISE[s].alle.length) continue;
      expect(LAUF4.summe[s].pass, `${s} : un vert sans une seule ligne de preuve`).toBe(0);
      expect(LAUF4.summe[s].nichtGespielt).toBe(ZEILEN.length);
      for (const z of LAUF4.zeilen) for (const f of Object.keys(FOLGEN)) expect(z.folgen[f][s].stand).not.toBe(PASS);
    }
  });
});
