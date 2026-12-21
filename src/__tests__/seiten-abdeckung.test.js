// ============================================================
//  LE REGISTRE DE COUVERTURE DES 191 PAGES — le bloc BE du cahier, au banc.
//
//  POURQUOI CE FICHIER EXISTE (ordre de Proprietaire, 11.09.2026). Le bloc BE du
//  cahier V10 (docs/AUTOPILOT/VT2609/CAHIER-V10-14-TAGE.md §16) dit : « Le
//  PDF entier devient un registre d'exigences. Chaque fonction identifiée
//  dans les 191 pages reçoit une ligne de coverage. Cette mécanique empêche
//  qu'une fonction disparaisse simplement parce qu'elle n'apparaît pas dans
//  la narration principale. » Ce registre n'existait nulle part : ni dans
//  src/, ni au banc, ni à l'écran — la sonde du master le constatait le
//  07.10 et rendait BLOCKED. Proprietaire a tranché : il doit EXISTER et se LIRE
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
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, existsSync, writeFileSync, mkdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { artefaktZiel, erzeugen } from "./_artefakt.js";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  beweiseLaden, spaltenFuerFunktionen, gruenMitBeweis, SPALTEN_SEITEN, SEITEN, STAENDE, FOLGE_STAENDE, PASS, OFFEN, herkunftVon,
  FOLGEN, LAUF4_DIR, DATEI_MUSTER, beweisTraegtSeinGeste, OHNE, WARUM_OFFEN, beweisZeile, idDerZeile, funktionsAnker,
} from "../../scripts/v10/lauf4/register-spalten.mjs";
// R3-58 : les vues que chaque profil Dispo porte vraiment. Le registre de la
// seconde source DECLARE des profils par ecran ; cette table dit si le profil
// peut y arriver. Les deux doivent se tenir, et c'est la maison qui tranche.
import { DISPO_ALLOW } from "../lib/roles.js";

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

// ============================================================
//  16.10.2026 · BUGS-947 · R3-59 et R2-60 — LE PROFIL « gf » N'EXISTE PAS
//  DANS roles.js, ET POURTANT IL NE DOIT PAS ETRE RENOMME.
//
//  Le constat est juste : `ROLLEN_DEF`, `DROLE_ORDER` et `DROLE_LABEL`
//  (src/lib/roles.js) ne connaissent AUCUN profil `gf` — la Geschaeftsfuehrung
//  s'y appelle `chefin`. Trente-trois lignes du registre portent pourtant
//  `profil: "gf"`.
//
//  MAIS LA CORRECTION PROPOSEE — « mapper gf sur chefin dans le registre » —
//  EST REFUSEE, et la mesure dit pourquoi : les registres de preuve de la
//  campagne emploient `gf`. Deux cent cinquante gestes portent
//  `profil: "gf"`, et TROIS portent `chefin`. Renommer la colonne du registre
//  orphelinerait donc les trente-trois lignes de leurs deux cent cinquante
//  preuves, et la couverture de la Geschaeftsfuehrung tomberait a presque
//  rien — en ayant l'air d'une correction.
//
//  CE QU'ON FAIT A LA PLACE : on DECLARE l'alias, et on le VERIFIE. Le
//  registre garde le mot de la campagne (`gf`, celui qui apparie), et chaque
//  ligne porte EN PLUS le nom de roles.js (`rolle: "chefin"`). Un lecteur
//  n'est plus induit en erreur, l'appariement tient, et la clause « chaque
//  profil du registre existe dans roles.js » fait rougir le banc si un
//  profil neuf apparait sans son alias. Un phantome declare et verifie n'est
//  plus un phantome.
// ============================================================
export const PROFIL_ZU_ROLLE = {
  // le mot de la campagne  →  le mot de src/lib/roles.js
  gf: "chefin",
  // les autres se nomment pareil des deux cotes ; ils sont listes pour que la
  // clause du banc les verifie un par un plutot que de les supposer.
  mitarbeiter: "mitarbeiter", einsatzleiter: "einsatzleiter", teamleiter: "teamleiter",
  lohn: "lohn", verwaltung: "verwaltung", material: "material", fuhrpark: "fuhrpark",
  kraftstoff: "kraftstoff", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft",
  statistiker: "statistiker", lnb: "lnb", projektmanager: "projektmanager",
  master: "master", qm: "qm", chefin: "chefin",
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
        // ============================================================
        //  16.10.2026 · BUGS-947 · JOSAN-V2-013 et -011 — DEUX CHOSES QUE LA
        //  PREUVE PORTAIT ET QUE CE REGISTRE JETAIT A LA LECTURE.
        //
        //  ① CE QUE LE GESTE A VERIFIE (`assertions`). L'ancre est
        //  AUTO-DECLAREE : c'est la recette elle-meme qui dit « ce verdict
        //  couvre akte-r1 », et la ligne devient verte sur ce mot. Rien ne
        //  demandait a cette recette d'avoir verifie quoi que ce soit. Mesure
        //  du 16.10 : 434 des 932 lignes PASS porteuses d'ancre ne portent
        //  AUCUNE assertion, et 266 des verts du registre ne tiennent qu'a
        //  des porteurs de ce genre. Un PASS qui n'a rien verifie est de la
        //  meme famille que H5 et H7 : un test qui ne peut pas echouer.
        //
        //  ② CONTRE QUEL CODE (`commit`). Mesure du 16.10 : aucune des 8 250
        //  lignes de preuve ne nomme un commit, un arbre ou une version. Une
        //  preuve qui ne dit pas ce qu'elle mesurait ne se reverifie pas ; le
        //  champ est lu ici pour que le jour ou le joueur le posera, le
        //  registre le compte sans rien changer d'autre.
        // ============================================================
        zusicherungen: Array.isArray(o.assertions) ? o.assertions.length : 0,
        commit: String(o.commit || o.stand || o.baum || "").trim() || null,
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

/** Le profil d'un geste, ramene au mot simple. Les releves ecrivent parfois
 *  « master · Administrator » ou « master (Administrator, profil-…) — Ansicht
 *  als … » : c'est le meme joueur, et seul le premier mot le nomme. */
const profilVonGeste = (g) => String((g && g.profil) || "").split(/[ ·(]/)[0].trim();

// ============================================================
//  16.10.2026 · BUGS-947 · JOSAN-V2-012 — LE CANAL « ANKER » NE REGARDAIT PAS
//  LE PROFIL, ET C'EST TOUT CE QUE CE REGISTRE MESURE.
//
//  Ce registre est une couverture PROFIL × ECRAN : chaque ligne demande « ce
//  profil-la peut-il faire cette chose-la ». Le canal du mot respectait le
//  profil (`GESTEN_PRO_PROFIL[fiche.profil]`) ; le canal de l'ancre, lui,
//  prenait TOUT geste ayant nomme l'ancre, quel que soit le profil qui l'a
//  joue. Et comme 765 des 767 lignes tiennent leur couleur de l'ancre, le
//  profil n'etait, en pratique, plus jamais verifie.
//
//  MESURE DU 16.10 : 548 des 2594 paires ancre/geste sont d'un AUTRE profil,
//  dont 309 PASS. L'exemple le plus clair est le pire : les fonctions
//  `akte-r*` sont des fonctions de l'EINSATZLEITUNG, et elles sont vertes
//  grace a des gestes joues en MASTER. Or le master a toutes les vues par
//  definition : sa reussite prouve que l'ECRAN marche, jamais que
//  l'Einsatzleitung y a droit. Un registre de droits valide par celui qui a
//  tous les droits ne mesure plus rien.
//
//  Le geste d'un autre profil n'est donc plus une preuve POUR CETTE LIGNE. Il
//  n'est pas jete : il est compte a part (`fremdesProfil`), parce qu'il reste
//  une preuve de l'ecran, et que la difference entre les deux est exactement
//  ce que ce registre doit dire.
// ============================================================
function gestenFuer(fiche) {
  const alle = GESTEN_NACH_ANKER.get(fiche.anker) || [];
  const eigen = [];
  const fremd = [];
  for (const g of alle) {
    const p = profilVonGeste(g);
    // un geste sans profil releve ne peut pas etre recuse : on ne lui prete
    // pas un profil qu'il ne porte pas, et on le compte a part.
    if (!p) { eigen.push(g); continue; }
    (p === fiche.profil ? eigen : fremd).push(g);
  }
  return { eigen, fremd };
}

function zeileVon(fiche) {
  const kw = schluesselWorte(fiche);
  // ============================================================
  //  BUGS-947 · R3-55 — LE REPLI PAR MOTS EST RETIRE.
  //
  //  Il tenait la couleur d'une ligne quand un MOT du titre se retrouvait
  //  dans le texte d'un geste. Un mot partage est un indice, jamais une
  //  preuve : deux fonctions du meme profil peuvent partager « Nachweis »
  //  sans etre la meme chose. La colonne `durchWort` existait pour le
  //  mesurer, et la note du banc disait qu'elle « a vocation a tomber a
  //  zero » ; elle y est (mesure : 0 lignes). On retire donc le repli
  //  lui-meme, pendant qu'il ne coute rien — un chemin mort qui rend des
  //  verts est un piege qui attend son premier titre mal nomme.
  //
  //  Les mots-clefs RESTENT calcules : ils voyagent dans la colonne
  //  `schluessel` pour que le lecteur voie sur quoi le rapprochement aurait
  //  pu se faire, et deux clauses du banc les mesurent encore.
  //
  //  BUGS-947 · JOSAN-V2-012 — et l'ancre respecte desormais le profil.
  // ============================================================
  const { eigen: nachAnker, fremd: fremdProfil } = gestenFuer(fiche);
  const treffer = nachAnker;
  const kanal = treffer.length ? "anker" : "";
  const bestanden = treffer.filter((g) => g.statut === "PASS");
  const result = urteilVon(treffer);
  // ============================================================
  //  JOSAN-V2-012, suite — LE GESTE D'UN AUTRE PROFIL NE PORTE PLUS LE
  //  VERDICT, MAIS IL RESTE VISIBLE DANS LA LIGNE.
  //
  //  Le jeter de la colonne `szenario` perdrait deux choses : la trace du
  //  geste qui a bel et bien touche cet ecran, et les renvois des bancs
  //  voisins, qui nomment une fonction par la chaine exacte de son
  //  `szenario` (src/__tests__/lauf4/liens.test.js, woche3.test.js —
  //  `FUNKTIONEN = new Set(zeilen.map((z) => z.szenario))`). Une ligne qui
  //  perd son scenario orphelinerait donc le drehbuch qui la cite.
  //
  //  La ligne CITE donc tous les gestes qui ont nomme son ancre, et COMPTE
  //  (`gesten`) ceux de son propre profil. Quand les deux divergent, c'est
  //  `fremdesProfil` qui l'explique, et le verdict dit « nicht gespielt »
  //  sans effacer la preuve de l'ecran.
  // ============================================================
  const alleGesten = [...treffer, ...fremdProfil];
  const zeuge = bestanden[0] || treffer[0] || alleGesten[0] || null;
  const etappen = fiche.felder["Étapes"] || fiche.felder["Etapes"] || "";
  return {
    // Les quatorze champs du bloc BE, dans l'ordre du cahier.
    pdf: KARTE && KARTE.funktionen[fiche.anker] ? KARTE.funktionen[fiche.anker] : null,
    profil: fiche.profil,
    funktion: fiche.titel,
    szenario: alleGesten.slice(0, 3).map((g) => g.id).join(" · ") + (alleGesten.length > 3 ? ` (+${alleGesten.length - 3})` : ""),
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
    // R3-59 : le nom que roles.js emploie, a cote du mot de la campagne.
    rolle: PROFIL_ZU_ROLLE[fiche.profil] || null,
    // JOSAN-V2-012 : les gestes qui ont nomme cette ancre mais ont ete joues
    // par un AUTRE profil. Ils prouvent l'ecran, pas le droit de ce profil.
    fremdesProfil: fremdProfil.length,
    fremdeProfile: [...new Set(fremdProfil.map(profilVonGeste))].sort(),
    // Pour une ligne du document, le profil est UNIQUE (le prefixe de
    // l'ancre) : le drapeau dit donc si un geste de CE profil a passe.
    profileDeklariert: [fiche.profil],
    profilGespielt: [...new Set(bestanden.map(profilVonGeste).filter(Boolean))].sort(),
    profilBelegt: bestanden.some((g) => {
      const pg = profilVonGeste(g);
      return !pg || pg === fiche.profil;
    }),
    // JOSAN-V2-013 : ce que les porteurs de ce vert ont VERIFIE. Zero =
    // l'ancre auto-declaree est toute la preuve.
    zusicherungen: bestanden.reduce((a, g) => a + (g.zusicherungen || 0), 0),
    selbstErklaert: result === "PASS" && bestanden.length > 0
      && bestanden.every((g) => !g.zusicherungen),
    // JOSAN-V2-011 : contre quel code ce vert a-t-il ete joue ?
    gegenCommit: [...new Set(bestanden.map((g) => g.commit).filter(Boolean))],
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
    // ============================================================
    //  16.10.2026 · BUGS-947 · JOSAN-V2-012 — L'ATTRIBUTION DE PROFIL DE LA
    //  SECONDE SOURCE EST FAUSSE, ET LA MESURE LE MONTRE EN UNE LIGNE.
    //
    //  Un ecran de la seconde source DECLARE un ENSEMBLE de profils
    //  (`s.profile`) : l'ecran `akte` en declare six — einsatzleiter,
    //  teamleiter, lnb, verwaltung, chefin, master. Quarante-sept des
    //  cinquante-trois ecrans en declarent plusieurs. La ligne, elle, ne
    //  gardait que le PREMIER (`s.profile[0]`), et prenait pour preuve
    //  N'IMPORTE QUEL geste ayant nomme la recette, joue par n'importe qui.
    //
    //  Resultat mesure : les onze recettes `akte-r*` sont vertes au nom de
    //  l'EINSATZLEITUNG grace a des gestes joues en MASTER. Le master a
    //  toutes les vues par definition : sa reussite prouve que l'ecran
    //  marche, jamais que l'Einsatzleitung y a droit. Dans un registre de
    //  couverture PROFIL × ECRAN, c'est la seule chose qu'il ne faut pas
    //  confondre.
    //
    //  CE QU'ON CORRIGE SANS REFAIRE LA CAMPAGNE : la ligne dit desormais la
    //  verite sur ce qu'elle mesure. Elle porte l'ENSEMBLE declare
    //  (`profileDeklariert`), les profils qui ont REELLEMENT joue
    //  (`profilGespielt`), et le drapeau qui tranche — `profilBelegt` : le
    //  profil que la colonne nomme a-t-il, lui, joue cette recette ? Un
    //  geste joue par un profil que l'ecran ne declare PAS n'est plus une
    //  preuve du tout (`fremdesProfil`).
    // ============================================================
    const erlaubteProfile = new Set((s.profile || []).map((x) => String(x || "").trim()).filter(Boolean));
    for (const r of s.rezepte || []) {
      const alle = GESTEN_NACH_ANKER.get(r.id) || [];
      const fremdProfil = alle.filter((g) => {
        const pg = profilVonGeste(g);
        return pg && erlaubteProfile.size > 0 && !erlaubteProfile.has(pg);
      });
      const nachAnker = alle.filter((g) => !fremdProfil.includes(g));
      const bestanden = nachAnker.filter((g) => g.statut === "PASS");
      const gespielt = [...new Set(nachAnker.filter((g) => g.statut === "PASS")
        .map(profilVonGeste).filter(Boolean))].sort();
      const genannt = (s.profile && s.profile[0]) || "unbekannt";
      raus.push({
        // Pas de page : cet écran n'est pas dans le document des 191 pages,
        // et lui en inventer une serait un renvoi qui ne mène nulle part.
        pdf: null,
        profil: (s.profile && s.profile[0]) || "unbekannt",
        funktion: `${s.titel} › ${r.titel}`,
        // JOSAN-V2-012, suite : la ligne CITE tous les gestes qui ont nomme
        // son ancre et COMPTE ceux de ses profils declares (voir zeileVon).
        szenario: alle.slice(0, 3).map((g) => g.id).join(" · "),
        input: kurz((r.gesten || []).join(" · ")),
        upstream: kurz((s.tueren || []).map((t) => t.weg).join(" · ")),
        downstream: kurz((r.lesen || []).join(" · ")),
        wrongRole: kurz((s.profile || []).join(", ")),
        rueckweg: "nicht gemessen",
        monatLock: "nicht gemessen",
        notification: "nicht gemessen",
        verlauf: "nicht gemessen",
        orakel: orakelVon(bestanden[0] || nachAnker[0] || alle[0] || null),
        result: urteilVon(nachAnker),
        ...(urteilVon(nachAnker) === BLOCKED_RESULT ? { blockiert: { motif: blockMotiv(nachAnker) } } : {}),
        anker: r.id,
        kanal: nachAnker.length ? "anker" : "",
        schluessel: [],
        gesten: nachAnker.length,
        // JOSAN-V2-012 — ce que la ligne mesure VRAIMENT, en clair.
        rolle: PROFIL_ZU_ROLLE[genannt] || null,
        profileDeklariert: [...erlaubteProfile].sort(),
        profilGespielt: gespielt,
        // Le profil que la colonne nomme a-t-il lui-meme joue cette recette ?
        // Non = la ligne est verte pour l'ECRAN, pas pour CE profil.
        profilBelegt: gespielt.includes(genannt),
        // JOSAN-V2-013 et -011, memes colonnes que la premiere source.
        zusicherungen: bestanden.reduce((a, g) => a + (g.zusicherungen || 0), 0),
        selbstErklaert: urteilVon(nachAnker) === "PASS" && bestanden.length > 0
          && bestanden.every((g) => !g.zusicherungen),
        gegenCommit: [...new Set(bestanden.map((g) => g.commit).filter(Boolean))],
        fremdesProfil: fremdProfil.length,
        fremdeProfile: [...new Set(fremdProfil.map(profilVonGeste))].sort(),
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

// ============================================================
//  16.10.2026 · BUGS-947 · L15 — « UN VERDICT MESURE CITE SON GESTE », DIT EN
//  UNE SEULE PLACE, ET SANS CONFONDRE DEUX CHOSES QUI NE SONT PAS LA MEME.
//
//  Les deux clauses « aucun PASS n'est fabrique » et « SAIN — un PASS cite le
//  geste qui le porte » disaient : « result != nicht gespielt => au moins un
//  geste ». Elles tenaient par accident. Une ligne 497 (laissee) ou 500
//  (braucht Staging) ne tient PAS sa couleur d'une mesure : elle porte une
//  DECLARATION, avec sa clause et son motif, posee precisement parce que la
//  recette ne se joue pas ici. Exiger d'elle un geste, c'est exiger la preuve
//  de ce qu'on vient de declarer injouable — et la mesure du 16.10 le montre :
//  les quatre recettes `mad-r*` ne portaient qu'un geste BLOCKED joue en
//  MASTER sur un ecran du MITARBEITER, c'est-a-dire rien du tout, et la clause
//  s'en contentait.
//
//  LA CLAUSE N'EST PAS AFFAIBLIE, ELLE EST DEPLACEE AU BON ENDROIT :
//   - un verdict MESURE (PASS, FAIL, BLOCKED) exige toujours un geste — c'est
//     la fabrication de vert qu'on interdit, et elle reste interdite ;
//   - « nicht gespielt » exige zero geste et aucun scenario cite ;
//   - une DECLARATION (497, 500) exige sa clause et son motif, et, quand elle
//     ne porte aucun geste, un scenario vide : elle ne cite pas ce qu'elle
//     n'a pas. Un geste qui existe et qui a echoue reste visible dans son
//     compte.
//  Aucun seuil ne bouge ici, et aucun vert n'est achete : le filtre de profil
//  qui a reveille le cas ENLEVE des verts, il n'en ajoute aucun.
// ============================================================
const GEMESSENE_URTEILE = new Set(["PASS", "FAIL", BLOCKED_RESULT]);

function gesteOderNichts(z) {
  if (z.result === "nicht gespielt") {
    expect(z.gesten, `${z.anker} dit « nicht gespielt » en citant des gestes`).toBe(0);
    // Un scenario cite sans un seul geste compte ne peut etre qu'un geste
    // d'un AUTRE profil (JOSAN-V2-012) : la ligne garde la trace de ce qui a
    // touche l'ecran, et dit par qui. Sans geste etranger, elle ne cite rien.
    if (z.szenario) expect(z.fremdesProfil,
      `${z.anker} dit « nicht gespielt » en citant un scenario qui n'est pas d'un autre profil`).toBeGreaterThan(0);
    else expect(z.szenario).toBe("");
    return;
  }
  if (GEMESSENE_URTEILE.has(z.result)) {
    expect(z.gesten, `${z.anker} se dit couverte sans un geste`).toBeGreaterThan(0);
    return;
  }
  // Une DECLARATION : sa clause et son motif, ou ce n'est pas une declaration.
  const d = z.result === AUSGELASSEN_RESULT ? z.ausgelassen : z.brauchtStaging;
  expect(z.result, `${z.anker} porte un verdict inconnu`).toBe(
    z.result === AUSGELASSEN_RESULT ? AUSGELASSEN_RESULT : STAGING_RESULT);
  expect(d && d.klausel, `${z.anker} est declaree sans sa clause`).toBeTruthy();
  expect(d && d.motif, `${z.anker} est declaree sans son motif`).toBeTruthy();
  // Meme regle que pour « nicht gespielt » : sans un geste compte, le seul
  // scenario qu'une ligne puisse citer est celui d'un autre profil.
  if (!z.gesten && z.szenario) expect(z.fremdesProfil,
    `${z.anker} ne porte aucun geste et cite un scenario qui n'est pas d'un autre profil`).toBeGreaterThan(0);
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

// ============================================================
//  16.10.2026 · BUGS-947 · R3-58 — UN PROFIL DECLARE SUR UN ECRAN QU'AUCUNE
//  DE SES PORTES N'OUVRE.
//
//  La seconde source declare, par ecran, les profils concernes
//  (`s.profile`) et les chemins qui y menent (`s.tueren[].sicht`). Rien ne
//  vérifiait que la VUE du chemin soit ouverte a ce profil-la dans
//  `DISPO_ALLOW` (src/lib/roles.js), qui est la table de la maison. Mesure du
//  16.10 : DIX paires ecran x profil n'ont aucune porte ouverte, et trois
//  noms de vue (`gf`, `kalender`, `dateien`) n'existent chez AUCUN profil.
//  Une ligne de couverture pour un profil qui ne peut pas ouvrir l'ecran ne
//  mesure rien du tout, verte ou rouge.
//
//  TROIS EXEMPTIONS, chacune verifiee, et c'est leur declaration qui ramene
//  le compte de 94 a 10 — le chiffre que l'audit annonce :
//   - la vue `*` : le chrome de navigation (menue, mobbar, nav-*, navigation)
//     est la pour tout le monde par construction ;
//   - les vues `ma`, `heute`, `sakra` : l'application du Mitarbeiter a son
//     propre routage, que DISPO_ALLOW ne gouverne pas ;
//   - le profil `mitarbeiter` : il n'est pas un profil Dispo, et son absence
//     de DISPO_ALLOW est voulue.
//
//  LA CORRECTION DES NOMS N'EST PAS ICI : elle touche
//  `src/diagnose/schirme-nach-abbildung.json` et son banc, et un registre ne
//  se repeint pas a la main. Ce banc-ci MESURE, ecrit le chiffre, et ne
//  laisse plus une paire neuve passer en silence.
// ============================================================
const MA_SICHTEN = new Set(["ma", "heute", "sakra"]);
const SICHT_ALIAS = { gf: "chefin" };
/** Les paires ecran x profil declarees qu'aucune porte declaree n'ouvre. */
function unerreichbareProfile(reg) {
  const aus = [];
  for (const s of (reg && reg.schirme) || []) {
    const tueren = (s.tueren || []).filter((x) => x.sicht);
    if (!tueren.length) continue;
    if (tueren.some((x) => x.sicht === "*")) continue;
    if (tueren.every((x) => MA_SICHTEN.has(x.sicht))) continue;
    for (const pr of s.profile || []) {
      const allow = DISPO_ALLOW[SICHT_ALIAS[pr] || pr];
      if (!allow) continue;
      if (!tueren.some((x) => allow.includes(x.sicht)))
        aus.push(`${s.id} · ${pr} (portes: ${tueren.map((x) => x.sicht).join("/")})`);
    }
  }
  return aus.sort();
}
const UNERREICHBAR = unerreichbareProfile(ZWEITE);
/** Les dix paires connues au 16.10.2026. La clause demande un SOUS-ENSEMBLE :
 *  une paire corrigee laisse le banc vert, une paire NEUVE le fait rougir. */
const UNERREICHBAR_BEKANNT = [
  "bericht-eingang · chefin (portes: gf)",
  "bericht-eingang · master (portes: gf)",
  "bericht-eingang · teamleiter (portes: gf)",
  "bericht-leser · teamleiter (portes: berichte)",
  "buero-kalender · chefin (portes: kalender)",
  "buero-kalender · lohn (portes: kalender)",
  "buero-kalender · master (portes: kalender)",
  "ln-postfach · einsatzleiter (portes: ln/dateien)",
  "ln-postfach · verwaltung (portes: ln/dateien)",
  "lnw-vorbereitung · verwaltung (portes: ln)",
];

// ============================================================
//  16.10.2026 · BUGS-947 · JOSAN-V2-010 — UN REGISTRE QUI NE DIT PAS L'AGE DE
//  SES PREUVES NE PEUT PAS ETRE DIT PERIME NI A JOUR.
//
//  Le constat : « registre seiten-abdeckung perime (34 commits) ». Il est
//  juste, et sa cause n'est pas qu'on ait oublie de rejouer ce banc — ce banc
//  REECRIT son registre a chaque passage, et le fait des que son contenu
//  differe. Sa cause est qu'aucun chiffre du registre ne disait de quand
//  datent les preuves qui le colorent : `erzeugtAm` dit quand le FICHIER a
//  ete ecrit, ce qui est tout autre chose, et `herkunft` ne parle que du
//  dossier LAUF-4.
//
//  CE BLOC DIT L'AGE DU COTE CAMPAGNE : combien de fichiers de preuve, combien
//  de gestes, et le jour du DERNIER geste lu. Un lecteur voit alors
//  immediatement si « 90,5 % » parle d'hier ou de l'automne.
//
//  CE QU'IL NE PEUT PAS DIRE, et c'est le fond du constat : contre quel CODE
//  ces gestes ont ete joues. Aucune ligne de preuve ne porte de commit
//  (JOSAN-V2-011) ; tant que le joueur ne le posera pas, « perime de 34
//  commits » restera un fait de git, jamais un fait que ce registre peut
//  constater lui-meme.
// ============================================================
const HERKUNFT_KAMPAGNE = (() => {
  const dateien = registerDateien(BEWEIS_DIR);
  const zeiten = GESTEN.map((g) => String(g.zeit || "")).filter(Boolean).sort();
  const tage = [...new Set(GESTEN.map((g) => String(g.tag || "")).filter(Boolean))].sort();
  return {
    ordner: "docs/AUTOPILOT/VT2609 (hors LAUF-4)",
    dateien: dateien.length,
    gesten: GESTEN.length,
    ersterTag: tage[0] || null,
    letzterTag: tage[tage.length - 1] || null,
    letzteZeit: zeiten[zeiten.length - 1] || null,
    ohneCommit: GESTEN.filter((g) => !g.commit).length,
  };
})();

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
  // ============================================================
  //  16.10.2026 · BUGS-947 · JOSAN-V2-012 — LE CHIFFRE QUI MANQUAIT AU HAUT
  //  DU REGISTRE : COMBIEN DE VERTS LE PROFIL NOMME A-T-IL LUI-MEME JOUES ?
  //
  //  `quote` repond a « cette fonction marche-t-elle ». Ce registre est
  //  pourtant une couverture PROFIL x ECRAN, et il porte son taux comme s'il
  //  repondait a « ce profil-la y a-t-il droit ». Les deux chiffres ne sont
  //  pas le meme, et la mesure du 16.10 dit de combien : sur les 246 lignes
  //  vertes de la seconde source, DEUX CENTS nomment un profil qui n'a jamais
  //  joue la recette — les onze `akte-r*` sont vertes au nom de
  //  l'EINSATZLEITUNG sur des gestes joues en MASTER, et le master a toutes
  //  les vues par definition.
  //
  //  ON NE REPEINT PAS CES DEUX CENTS LIGNES EN ROUGE : la fonction marche,
  //  c'est mesure, et refaire la campagne profil par profil n'est pas le
  //  travail de ce correctif. On ECRIT LE SECOND CHIFFRE a cote du premier,
  //  pour qu'aucun lecteur ne prenne plus l'un pour l'autre. Un taux qui ne
  //  dit pas ce qu'il mesure est pire qu'un taux bas.
  // ============================================================
  profilBelegt: ZEILEN.filter((z) => z.result === "PASS" && z.profilBelegt).length,
  profilUnbelegt: ZEILEN.filter((z) => z.result === "PASS" && !z.profilBelegt).length,
  fremdeProfilPaare: ZEILEN.reduce((a, z) => a + (z.fremdesProfil || 0), 0),
  // ============================================================
  //  16.10.2026 · BUGS-947 · JOSAN-V2-005, -011, -013 — LES TROIS CHIFFRES
  //  QUI DISENT CE QUE 90 % VALENT, ET QUI N'ETAIENT NULLE PART.
  //
  //  Le registre declarait deja son EPOQUE : « la campagne de septembre et du
  //  bloc BE (jusqu'au 08.10.2026) : l'histoire, pas le LAUF 4 » (bloc
  //  `spalten`). Mais il ne CROISAIT pas les deux, et le lecteur du haut du
  //  fichier voyait un seul chiffre. Mesure du 16.10 :
  //   - `passOhneLauf4` : 473 des verts n'ont AUCUN PASS au LAUF 4, ni au
  //     banc ni a l'ecran. Ils reposent sur une campagne plus vieille que le
  //     code qu'ils decrivent ;
  //   - `passBancFail` : 296 des verts sont CONTREDITS par le banc du LAUF 4.
  //     Deux mesures opposees sur la meme ligne, et c'est la plus ancienne
  //     qui donnait la couleur ;
  //   - `passOhneZusicherung` : 266 des verts ne tiennent qu'a des gestes qui
  //     n'ont verifie RIEN (JOSAN-V2-013) ;
  //   - `gestenOhneCommit` : 1 606 des 1 606 gestes lus ne nomment pas le code
  //     contre lequel ils ont ete joues (JOSAN-V2-011).
  //
  //  AUCUNE LIGNE N'EST REPEINTE PAR CES QUATRE CHIFFRES, et c'est voulu :
  //  rejouer la campagne n'est pas un correctif de registre. Ce qui change,
  //  c'est qu'on ne peut plus lire « 90,5 % » sans lire a cote combien de ces
  //  verts personne n'a revus depuis.
  // ============================================================
  passOhneLauf4: 0, passBancFail: 0, passOhneZusicherung: 0, gestenOhneCommit: 0,
  // R3-58 : les paires ecran x profil qu'aucune porte declaree n'ouvre.
  profilUnerreichbar: UNERREICHBAR.length,
  // R3-57 : de combien le document et le code se contredisent sur les quatre
  // suites. `erwartungWidersprochen` : la fiche dit « nicht erwartet » et le
  // contrôle est PASSE au banc. `erwartungOhneObjekt` : la fiche dit
  // « erwartet » et les portes de la fonction n'ont aucun objet de ce genre.
  erwartungWidersprochen: 0, erwartungOhneObjekt: 0,
};
{
  const erwartet = (v) => /erwartet/.test(String(v)) && !/nicht/.test(String(v));
  let wider = 0, ohne = 0;
  for (const z of LAUF4.zeilen)
    for (const f of Object.keys(FOLGEN)) {
      const stand = z.folgen && z.folgen[f] && z.folgen[f].banc ? z.folgen[f].banc.stand : null;
      if (!erwartet(z[f]) && stand === PASS) wider++;
      if (erwartet(z[f]) && stand === OHNE) ohne++;
    }
  SUMME.erwartungWidersprochen = wider;
  SUMME.erwartungOhneObjekt = ohne;
}
SUMME.passOhneLauf4 = LAUF4.zeilen.filter((z) => z.result === "PASS"
  && !SEITEN.some((s) => z[s] && z[s].stand === PASS)).length;
SUMME.passBancFail = LAUF4.zeilen.filter((z) => z.result === "PASS"
  && z.banc && z.banc.stand === "FAIL").length;
SUMME.passOhneZusicherung = ZEILEN.filter((z) => z.selbstErklaert).length;
SUMME.gestenOhneCommit = GESTEN.filter((g) => !g.commit).length;
SUMME.quote = SUMME.funktionen ? Math.round((SUMME.pass / SUMME.funktionen) * 1000) / 10 : 0;
SUMME.beruehrt = SUMME.funktionen ? Math.round(((SUMME.pass + SUMME.fail) / SUMME.funktionen) * 1000) / 10 : 0;
// Wortlaut 497 : le taux du JOUABLE (les laissées hors du dénominateur), arrondi vers le bas.
// Wortlaut 500 : le jouable EN LOCAL ôte aussi les recettes qui ont besoin des semis du staging.
SUMME.spielbar = SUMME.funktionen - SUMME.ausgelassen - SUMME.brauchtStaging - SUMME.blockiert;
SUMME.quoteSpielbar = SUMME.spielbar ? Math.floor((SUMME.pass / SUMME.spielbar) * 1000) / 10 : 0;
// JOSAN-V2-012 : le taux des verts que le profil NOMME a lui-meme joues. Il est
// plus bas que `quote`, et c'est lui qui repond a « ce profil a-t-il droit ».
SUMME.quoteProfil = SUMME.funktionen ? Math.floor((SUMME.profilBelegt / SUMME.funktionen) * 1000) / 10 : 0;
// JOSAN-V2-005 : le taux des verts qu'une mesure du LAUF 4 confirme. C'est le
// plus bas des trois, et c'est le seul qui parle du code d'aujourd'hui.
SUMME.quoteLauf4 = SUMME.funktionen
  ? Math.floor(((SUMME.pass - SUMME.passOhneLauf4) / SUMME.funktionen) * 1000) / 10 : 0;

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
    for (const z of ZEILEN_NEU) gesteOderNichts(z);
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
    for (const z of ZEILEN) gesteOderNichts(z);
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

  // ============================================================
  //  16.10.2026 · BUGS-947 · JOSAN-V2-012 — LA SECONDE SOURCE A ENFIN SA
  //  CLAUSE DE PROFIL, ET LE REGISTRE PORTE LES DEUX TAUX.
  //
  //  La clause « une ancre posee sur un geste se rapporte au PROFIL de la
  //  fonction » ne regarde que les 469 fiches du document — elle y est verte,
  //  et c'est pour cela que le trou ne se voyait pas : les 298 lignes de la
  //  seconde source n'avaient AUCUNE clause de profil, et 765 des 767 lignes
  //  tiennent leur couleur du canal de l'ancre.
  // ============================================================
  it("SAIN — la seconde source ne se peint pas avec le geste d'un profil qu'elle ne declare pas", () => {
    // ① LA REGLE : un geste joue sous un profil que l'ecran ne declare PAS
    //    n'est pas une preuve de cette ligne. La mesure du 16.10 en trouve
    //    huit, toutes des sondes U jouees en MASTER sur un ecran du seul
    //    MITARBEITER (`ma-dokument`, `sakra-mappe`). Elles ne sont pas jetees
    //    — elles prouvent que l'ecran marche — mais elles ne peignent plus la
    //    ligne du Mitarbeiter en vert. Trois lignes `sm-r*` passent ainsi de
    //    PASS a « nicht gespielt », et le taux de la maison descend de 90,9 a
    //    90,5 : c'est la verite qui descend, pas la couverture.
    const gestrichen = ZEILEN_NEU.filter((z) => z.fremdesProfil > 0 && z.result === "PASS")
      .map((z) => `${z.anker} (declare ${z.profileDeklariert.join("/")}) vert sous ${z.fremdeProfile.join("/")}`);
    expect(gestrichen, `verts portes par un profil non declare : ${gestrichen.slice(0, 6).join(" | ")}`).toEqual([]);
    // ② ET ELLES SONT NOMMEES. Un geste ecarte en silence serait un chiffre
    //    perdu : chaque ligne dit combien et par qui, et la somme les compte.
    //    Ces huit sondes doivent se rejouer SOUS UN COMPTE MITARBEITER sur le
    //    staging ; aucun banc local ne peut le faire, et aucune main ne doit
    //    reecrire un registre de preuve pour le faire croire.
    for (const z of ZEILEN_NEU.filter((x) => x.fremdesProfil > 0)) {
      expect(z.fremdeProfile.length, `${z.anker} ecarte un geste sans nommer son profil`).toBeGreaterThan(0);
      for (const f of z.fremdeProfile)
        expect(z.profileDeklariert, `${z.anker} ecarte ${f}, qui est pourtant declare`).not.toContain(f);
    }
    expect(SUMME.fremdeProfilPaare, "les paires ecartees ne sont pas au registre")
      .toBe(ZEILEN.reduce((a, z) => a + (z.fremdesProfil || 0), 0));
  });

  // ============================================================
  //  16.10.2026 · BUGS-947 · JOSAN-V2-005, -011, -013 — LES QUATRE CHIFFRES
  //  SE RECOMPTENT, ET AUCUN NE SE POSE A LA MAIN.
  //
  //  Un chiffre ecrit dans un registre sans clause qui le recompte est un
  //  chiffre qu'une main peut poser. Celle-ci les reprend tous depuis les
  //  lignes, et verifie l'ORDRE des trois taux : « la fonction marche » est
  //  toujours le plus haut, « ce profil-la y a droit » vient apres, et « une
  //  mesure du LAUF 4 le confirme » ferme la marche. Un registre ou cet ordre
  //  s'inverserait aurait un taux faux quelque part.
  // ============================================================
  it("CHIFFRE 005 — ce que 90 % valent : combien de ces verts le LAUF 4 a-t-il revus, et combien contredit-il", () => {
    expect(SUMME.passOhneLauf4, "les verts sans aucun PASS du LAUF 4 ne se recomptent pas").toBe(
      LAUF4.zeilen.filter((z) => z.result === "PASS" && !SEITEN.some((s) => z[s] && z[s].stand === PASS)).length);
    expect(SUMME.passBancFail, "les verts que le banc contredit ne se recomptent pas").toBe(
      LAUF4.zeilen.filter((z) => z.result === "PASS" && z.banc && z.banc.stand === "FAIL").length);
    // Le croisement est le constat, et il est ecrit : un vert que le banc
    // contredit reste vert dans la colonne `result` (c'est l'histoire, dit le
    // bloc `spalten`), mais il n'est plus comptabilise comme confirme.
    expect(SUMME.passOhneLauf4 + (SUMME.pass - SUMME.passOhneLauf4)).toBe(SUMME.pass);
    expect(SUMME.quoteLauf4, "le taux confirme par le LAUF 4 ne peut pas depasser celui des fonctions")
      .toBeLessThanOrEqual(SUMME.quote);
    // Et le registre DIT de quelle epoque vient `result`, sinon les deux
    // chiffres se liraient comme une seule mesure.
    expect(String(SPALTEN_SEITEN.result || ""), "la colonne result ne declare plus son epoque").toMatch(/08\.10\.2026/);
  });

  it("JOSAN-V2-010 — le registre dit l'age des preuves qui le colorent, et ce chiffre se recompte", () => {
    const h = HERKUNFT_KAMPAGNE;
    expect(h.dateien, "aucun fichier de preuve de la campagne lu").toBe(registerDateien(BEWEIS_DIR).length);
    expect(h.gesten).toBe(GESTEN.length);
    expect(h.ersterTag, "le premier jour de la campagne n'est pas lu").toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(h.letzterTag, "le dernier jour de la campagne n'est pas lu").toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(h.letzterTag >= h.ersterTag).toBe(true);
    // Le dossier du LAUF 4 n'entre pas dans ce compte : c'est la meme regle
    // que la clause 541, et elle se verifie ici aussi.
    expect(registerDateien(BEWEIS_DIR).some((x) => x.includes(LAUF4_ORDNER))).toBe(false);
    expect(h.ohneCommit).toBe(SUMME.gestenOhneCommit);
    // Que le registre ECRIT porte ce bloc est verifie la ou il s'ecrit
    // (describe ③) : ce banc-ci passe avant, et lirait le fichier d'hier.
  });

  it("R3-57 — les quatre colonnes de suite sont une ATTENTE du document, et leur desaccord avec le code est compte", () => {
    // ① le registre DIT ce que ces colonnes sont. Sans cette phrase, « nicht
    //    erwartet » se lit comme « mesure : pas de cloche », ce qu'elle n'est
    //    pas : c'est « le mot cloche n'est pas dans la prose de la fiche ».
    expect(String(SPALTEN_SEITEN.erwartungen || ""), "le registre ne dit pas d'ou viennent les quatre attentes")
      .toMatch(/prose|motif de texte/);
    expect(String(SPALTEN_SEITEN.erwartungen || "")).toMatch(/jamais une mesure/);
    // ② les deux desaccords se recomptent depuis les lignes.
    const erwartet = (v) => /erwartet/.test(String(v)) && !/nicht/.test(String(v));
    let wider = 0, ohne = 0;
    for (const z of LAUF4.zeilen)
      for (const f of Object.keys(FOLGEN)) {
        const stand = z.folgen && z.folgen[f] && z.folgen[f].banc ? z.folgen[f].banc.stand : null;
        if (!erwartet(z[f]) && stand === PASS) wider++;
        if (erwartet(z[f]) && stand === OHNE) ohne++;
      }
    expect(SUMME.erwartungWidersprochen).toBe(wider);
    expect(SUMME.erwartungOhneObjekt).toBe(ohne);
    // ③ le temoin : le desaccord EXISTE. Un jour ou il tomberait a zero, ce
    //    serait une nouvelle a verifier (le motif a-t-il cesse de trouver ?),
    //    pas un silence : la clause le dira en rougissant.
    expect(SUMME.erwartungWidersprochen,
      "plus aucun desaccord document/code : le motif de texte ne trouve plus rien").toBeGreaterThan(0);
  });

  it("R3-58 — un profil declare sur un ecran qu'aucune de ses portes n'ouvre est nomme, et il n'en nait pas de nouveau", () => {
    // ① le compte du haut se recompte depuis le registre de la seconde source.
    expect(SUMME.profilUnerreichbar).toBe(UNERREICHBAR.length);
    // ② les dix connues sont nommees ici ; une paire NEUVE fait rougir.
    //    Une paire corrigee dans schirme-nach-abbildung.json laisse vert :
    //    la liste ne peut que rester ou maigrir, jamais grossir en silence.
    const neue = UNERREICHBAR.filter((x) => !UNERREICHBAR_BEKANNT.includes(x));
    expect(neue, `paires ecran x profil neuves, sans porte ouverte : ${neue.join(" | ")}`).toEqual([]);
    // ③ et le temoin de la mesure : les trois exemptions ne doivent pas
    //    avaler la mesure entiere. `menue` (vue « * ») sort, `bericht-eingang`
    //    reste — si les deux sortaient, la clause ne mesurerait plus rien.
    expect(UNERREICHBAR.some((x) => x.startsWith("bericht-eingang")),
      "la paire temoin a disparu : la regle ou le registre a change").toBe(true);
    expect(UNERREICHBAR.some((x) => x.startsWith("menue ")),
      "le chrome de navigation n'est plus exempte").toBe(false);
    // ④ trois noms de vue n'existent chez AUCUN profil : ce ne sont pas des
    //    droits manquants, ce sont des noms faux, et ils se corrigent dans
    //    schirme-nach-abbildung.json (hors de ce banc).
    const alleSichten = new Set(Object.values(DISPO_ALLOW).flat());
    const phantome = [...new Set(((ZWEITE && ZWEITE.schirme) || [])
      .flatMap((s) => (s.tueren || []).map((x) => x.sicht))
      .filter((v) => v && v !== "*" && !MA_SICHTEN.has(v) && !alleSichten.has(v)))].sort();
    expect(phantome, `vues nommees par une porte et inconnues de tout profil : ${phantome.join(", ")}`)
      .toEqual(["dateien", "gf", "kalender"]);
  });

  it("CHIFFRE 013 — un vert qui ne tient qu'a une ancre auto-declaree est compte comme tel", () => {
    // ① la colonne ne peut pas se contredire : « auto-declare » veut dire
    //    « aucun porteur n'a verifie quoi que ce soit », et rien d'autre.
    const luege = ZEILEN.filter((z) => z.selbstErklaert && z.zusicherungen > 0).map((z) => z.anker);
    expect(luege, `verts dits auto-declares qui portent pourtant des assertions : ${luege.slice(0, 6).join(", ")}`).toEqual([]);
    const andersherum = ZEILEN.filter((z) => z.result === "PASS" && !z.selbstErklaert && z.zusicherungen === 0)
      .filter((z) => z.gesten > 0).map((z) => z.anker);
    expect(andersherum, `verts sans une assertion et non comptes : ${andersherum.slice(0, 6).join(", ")}`).toEqual([]);
    // ② et le compte du haut se recompte depuis les lignes.
    expect(SUMME.passOhneZusicherung).toBe(ZEILEN.filter((z) => z.selbstErklaert).length);
    // ③ le temoin de la mesure : la campagne EN PORTE, de ces verts-la. Si ce
    //    compte tombait a zero, ce serait une bonne nouvelle a verifier, pas
    //    un silence a garder — la clause le dirait.
    expect(SUMME.passOhneZusicherung, "aucun vert auto-declare : le canal des assertions a change de forme")
      .toBeGreaterThan(0);
  });

  it("CHIFFRE 011 — une preuve qui ne nomme pas le code qu'elle mesurait est comptee", () => {
    // Mesure du 16.10 : AUCUNE des 8 250 lignes de preuve de la campagne ne
    // porte de commit, d'arbre ni de version. Le registre le dit en un
    // chiffre au lieu de le laisser deviner. Le jour ou le joueur posera le
    // champ (scripts/v10/schirm/proben/_vt2609-kampagne.mjs · gesteErgebnis),
    // ce compte baissera tout seul : c'est la seule facon honnete de le
    // faire baisser, et une main sur ce fichier ne peut pas le simuler.
    expect(SUMME.gestenOhneCommit).toBe(GESTEN.filter((g) => !g.commit).length);
    expect(SUMME.gestenOhneCommit).toBeLessThanOrEqual(SUMME.gesten);
    // Un vert qui NOMME un commit doit le porter dans sa ligne : sans cela,
    // le chiffre du haut et les lignes diraient deux choses.
    const stumm = ZEILEN.filter((z) => z.result === "PASS" && !Array.isArray(z.gegenCommit)).map((z) => z.anker);
    expect(stumm, `verts sans colonne de commit : ${stumm.slice(0, 6).join(", ")}`).toEqual([]);
  });

  it("CHIFFRE — « la fonction marche » et « ce profil y a droit » sont deux taux, et les deux sont ecrits", () => {
    // ① la colonne ne se contredit pas : belegt veut dire que le profil
    //    NOMME figure parmi ceux qui ont joue, et rien d'autre.
    const luege = ZEILEN.filter((z) => z.profilBelegt !== undefined
      && z.profilBelegt !== (z.profilGespielt || []).includes(z.profil)).map((z) => z.anker);
    expect(luege, `profilBelegt contredit profilGespielt : ${luege.slice(0, 6).join(", ")}`).toEqual([]);
    // ② les deux chiffres sont au registre, recomptables, et le second est le
    //    plus bas : un vert joue par un autre profil ne compte pas deux fois.
    expect(SUMME.profilBelegt + SUMME.profilUnbelegt, "le compte des verts ne se retrouve pas").toBe(SUMME.pass);
    expect(SUMME.quoteProfil, "le taux par profil ne peut pas depasser le taux des fonctions").toBeLessThanOrEqual(SUMME.quote);
    // ③ et la dette est NOMMEE : chaque vert qui n'est pas porte par son
    //    propre profil dit qui l'a joue a sa place. Sans ce nom, la ligne
    //    serait un vert anonyme, c'est-a-dire le defaut lui-meme.
    const stumm = ZEILEN.filter((z) => z.result === "PASS" && z.profilBelegt === false
      && (z.profilGespielt || []).length === 0).map((z) => z.anker);
    expect(stumm, `verts sans aucun profil joue : ${stumm.slice(0, 6).join(", ")}`).toEqual([]);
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

  // ============================================================
  //  16.10.2026 · BUGS-947 · R3-56 — « ELLE NE PEUT PAS SE FAIRE » SE VERIFIE
  //  AUSSI DANS LE DOSSIER QUE LE LECTEUR DE LA CAMPAGNE IGNORE.
  //
  //  Les deux gardes 497 et 500 refusent deja une declaration posee sur une
  //  ligne DEJA VERTE (`SCHON_PASS`, `STAGING_SCHON_PASS`). Mais elles
  //  regardent `result`, qui vient du lecteur de la campagne, et ce lecteur
  //  EXCLUT volontairement le dossier LAUF-4 (clause 541 : « une preuve du
  //  LAUF 4 ne colore pas l'histoire »). Une recette declaree injouable et
  //  pourtant JOUEE ET PASSEE au LAUF 4 passait donc entre les deux.
  //
  //  C'est exactement la verification que le constat demande : « que le banc
  //  verifie, pour chaque laissee, qu'elle ne peut vraiment pas se faire ».
  //  Mesure du 16.10 : ZERO des 11 laissees et ZERO des 42 « braucht
  //  Staging » ne porte de PASS au LAUF 4 — les deux listes sont donc
  //  honnetes au regard de TOUTES les preuves du depot, et plus seulement de
  //  celles que leur propre lecteur veut bien voir.
  // ============================================================
  it("GARDE 497/500 — une recette declaree injouable n'a pas de PASS, pas meme au LAUF 4", () => {
    const l4 = new Set();
    for (const s of SEITEN)
      for (const z of BEWEISE[s].letzte)
        if (z.stand === PASS) for (const a of z.be || []) l4.add(String(a));
    // Le temoin de la mesure : le dossier du LAUF 4 porte bien des PASS
    // ancres, sinon cette garde serait verte parce qu'elle ne lit rien.
    expect(l4.size, "aucun PASS ancre au LAUF 4 : la garde ne mesurerait rien").toBeGreaterThan(0);
    const aus = (AUSGELASSEN.ausgelassen || []).filter((x) => l4.has(x.anker)).map((x) => x.anker);
    expect(aus, `laissee(s) 497 pourtant PASS au LAUF 4 : ${aus.join(", ")}`).toEqual([]);
    const st = (STAGING.brauchtStaging || []).filter((x) => l4.has(x.anker)).map((x) => x.anker);
    expect(st, `« braucht Staging » pourtant PASS au LAUF 4 : ${st.join(", ")}`).toEqual([]);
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
      // 07.11.2026 (K12) : pourquoi chaque « nicht gespielt » ne l'est pas, par motif dérivé.
      summeWarumLauf4: LAUF4.summeWarum,
      quellenLauf4: LAUF4.quellen,
      // 13.10.2026 — d'ou vient ce qu'on lit (meme bloc que le Gate Sweep) :
      // le lecteur, SON empreinte, la fenetre lue et ce qui a ete lu.
      herkunft: herkunftVon(BEWEISE),
      // JOSAN-V2-010 : l'age des preuves du COTE CAMPAGNE, celles qui donnent
      // la colonne `result` et donc le taux du haut.
      herkunftKampagne: HERKUNFT_KAMPAGNE,
      zeilen: LAUF4.zeilen,
    };
    const sansDatum = (o) => JSON.stringify({ ...o, erzeugtAm: null });
    const alt = existsSync(ZIEL) ? JSON.parse(readFileSync(ZIEL, "utf8")) : null;
    if (alt && sansDatum(alt) === sansDatum(neu)) return expect(alt.zeilen.length).toBe(ZEILEN.length);
    const AUS = artefaktZiel(ZIEL);   // 28.10.2026 : fichier suivi seulement avec ERZEUGEN=1
    mkdirSync(dirname(AUS), { recursive: true });
    writeFileSync(AUS, alsJson(neu, ["zeilen"]), "utf8");
    const nachher = JSON.parse(readFileSync(AUS, "utf8"));
    expect(nachher.zeilen.length).toBe(ZEILEN.length);
    // JOSAN-V2-010 : l'age des preuves est DANS le fichier, pas seulement
    // dans ce banc — l'ecran et le lecteur n'ont que le fichier.
    expect(nachher.herkunftKampagne, "le registre ecrit ne dit pas l'age de ses preuves").toBeTruthy();
    expect(nachher.herkunftKampagne.letzterTag).toBe(HERKUNFT_KAMPAGNE.letzterTag);
    expect(nachher.herkunftKampagne.ohneCommit).toBe(SUMME.gestenOhneCommit);
    // 07.11.2026 (verdict C.rel-k12, mutants M8b et M9) — LE FICHIER QUE
    // L'ÉCRAN LIT EST LA DÉRIVATION, OU CE BANC EST ROUGE. Avant, un fichier
    // suivi qui différait écrivait son double sous /tmp et restait vert : un
    // vert peint à la main, ou un registre en retard sur ses preuves (mesuré
    // ce jour : 2 fichiers d'écran lus sur 6), passait sans bruit.
    if (!erzeugen()) {
      expect(alt, "src/diagnose/seiten-abdeckung.json manque : ERZEUGEN=1").toBeTruthy();
      expect(sansDatum(alt) === sansDatum(neu),
        "le registre suivi n'est plus la dérivation de ses preuves (main ou retard) : régénérer par ERZEUGEN=1, jamais retoucher").toBe(true);
    }
  });

  it("le témoin ne porte aucune moitié d'émoji : Vite refuse « \\ud83d » seul et l'app ne se charge plus", () => {
    const roh = readFileSync(existsSync(artefaktZiel(ZIEL)) ? artefaktZiel(ZIEL) : ZIEL, "utf8");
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
    for (const z of alte) expect(z.ecran.stand, `${z.anker} vert en septembre, jamais rejoué`).toBe(OFFEN);
    // 06.11.2026 — LE TÉMOIN NE DÉPEND PLUS DES DONNÉES. Depuis les ancres du
    // train 21, les 694 fonctions PASS de la campagne sont TOUTES rejouées au
    // LAUF 4 : `alte` est vide et la boucle ci-dessus ne vérifie plus rien.
    // La règle se prouve donc sur un cas construit : une fonction PASS dont on
    // retire toutes les preuves du LAUF 4 doit tomber à « nicht gespielt ».
    const zeuge = LAUF4.zeilen.find((z) => z.result === "PASS" && touche.has(z.anker));
    expect(zeuge, "le témoin : une fonction verte de la campagne, rejouée au LAUF 4").toBeTruthy();
    const ohne = (liste) => (liste || []).filter((d) => String(d).split("|").pop() !== zeuge.anker);
    const ohneZeuge = Object.fromEntries(SEITEN.map((s) => [s, { ...BEWEISE[s], letzte: BEWEISE[s].letzte.map((z) => ({ ...z, deckt: ohne(z.deckt), be: ohne(z.be) })) }]));
    const nachher = spaltenFuerFunktionen(ZEILEN, GATE_TORE, ohneZeuge).zeilen.find((z) => z.anker === zeuge.anker);
    expect(nachher.result, "toujours vert en septembre").toBe("PASS");
    expect(nachher.ecran.stand, `${zeuge.anker} vert en septembre, ses preuves LAUF 4 retirées`).toBe(OFFEN);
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

  it("GARDE §11 — aucun « nicht gespielt » muet : chaque cellule porte son motif, DÉRIVÉ et revérifié ici", () => {
    // 07.11.2026 (K12, train 24) — mesuré sur 39f14f7cc : 199 cellules banc et
    // 468 écran sans un mot. Le §11 veut un registre sans trou NON MOTIVÉ.
    // Chaque motif se revérifie contre la donnée, jamais contre lui-même.
    const parId = new Map(BEWEISE.drehbuch.map((g) => [g.id, g]));
    const tragen = (g, a) => (g.deckt || []).some((d) => String(d).startsWith("funktion:") && String(d).split("|").pop().trim() === a);
    const mauvais = [];
    for (const s of SEITEN) {
      const tage = new Set(BEWEISE[s].dateien.map((n) => n.match(/(\d{4}-\d{2}-\d{2})\.jsonl$/)[1]));
      const zaehler = {};
      const frischJe = new Set();
      for (const l of BEWEISE[s].letzte) if (!l.veraltet) for (const a of funktionsAnker(l)) frischJe.add(a);
      for (const z of LAUF4.zeilen) {
        const c = z[s];
        if (c.stand !== OFFEN) { if (c.warum) mauvais.push(`${z.anker} · ${s} : motif sur un état ${c.stand}`); continue; }
        const w = c.warum;
        if (!w || !WARUM_OFFEN.includes(w.art)) { mauvais.push(`${z.anker} · ${s} : sans motif connu`); continue; }
        zaehler[w.art] = (zaehler[w.art] || 0) + 1;
        if (w.art === "nicht spielbar") {
          const roh = beweisZeile(w.beweis.datei, w.beweis.zeile);
          if (idDerZeile(roh) !== w.beweis.geste) mauvais.push(`${z.anker} · ${s} : la ligne citée ne porte pas le geste`);
          if (!w.grund) mauvais.push(`${z.anker} · ${s} : non jouable sans phrase`);
        }
        if (w.art !== "nicht spielbar" && frischJe.has(z.anker))
          mauvais.push(`${z.anker} · ${s} : « ${w.art} » alors qu'une ligne fraîche la nomme`);
        if (w.art === "nicht spielbar" && !frischJe.has(z.anker))
          mauvais.push(`${z.anker} · ${s} : « nicht spielbar » sans ligne fraîche qui la nomme`);
        if (w.art === "kein Geste" && BEWEISE.drehbuch.some((g) => tragen(g, z.anker)))
          mauvais.push(`${z.anker} · ${s} : « kein Geste » alors qu'un geste la porte`);
        if (w.art === "wartet") {
          if (w.tage.some((t) => tage.has(t))) mauvais.push(`${z.anker} · ${s} : « wartet » alors qu'un de ses jours est joué`);
          if (s === "ecran" && w.phase !== "F") mauvais.push(`${z.anker} : à l'écran, l'attente est celle de la phase F`);
        }
        if (w.art === "ohne Zeile") {
          // Un « sans ligne » sans geste ni jour joué serait un « wartet » déguisé.
          if (!(w.gesten > 0) || !w.beispiele.length) mauvais.push(`${z.anker} · ${s} : « ohne Zeile » sans aucun geste nommé`);
          if (!w.tage.length || !w.tage.every((t) => tage.has(t))) mauvais.push(`${z.anker} · ${s} : « ohne Zeile » cite un jour non joué`);
          for (const id of w.beispiele) {
            if (!parId.has(id)) mauvais.push(`${z.anker} · ${s} : geste cité ${id} absent du Drehbuch`);
            if (BEWEISE[s].letzte.some((l) => l.id === id && !l.veraltet)) mauvais.push(`${z.anker} · ${s} : ${id} a pourtant une ligne`);
          }
        }
      }
      expect(LAUF4.summeWarum[s], `${s} : le compte des motifs ne recompte pas`).toEqual(zaehler);
    }
    expect(mauvais, mauvais.slice(0, 10).join(" | ")).toEqual([]);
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
