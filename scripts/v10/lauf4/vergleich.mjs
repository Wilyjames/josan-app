// ============================================================
//  LAUF 4 · LE COMPARATEUR (Wortlaut 540, concept §4.3).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §4.3.
//  Pour chaque geste d'un jour, il met côte à côte trois témoins :
//    · l'ORACLE  : `erwartet` du geste (ergebnis, motif, werte) et, quand une
//                  valeur cite `orakel`, le nombre lu à ce chemin dans le
//                  fichier d'oracle (src/__tests__/vt2609/welt/orakel.json
//                  par défaut, ou celui que le lot de l'oracle désigne) ;
//    · le BANC   : la ligne du geste dans BEWEIS-BANC-<jour>.jsonl, écrite
//                  par le joueur du banc (scripts/v10/lauf4/banc/) ;
//    · l'ÉCRAN   : la ligne du geste dans BEWEIS-<jour>.jsonl, au format du
//                  LAUF 2 (docs/AUTOPILOT/VT2609/PROBE/LAUF-2-2026-09-11/ :
//                  id, statut PASS|FAIL|BLOCKED|OHNE|FREI, grund, lu,
//                  assertions…), plus ce que le joueur d'écran du LAUF 4 y
//                  ajoute quand il le sait : `ergebnis` (ok|refus de l'action
//                  à l'écran), `basis` ({ ergebnis } de l'essai par la base
//                  avec la session du profil), `werte` ([{ was, wert }]) et
//                  `ursache` (session|ecran|couche|outil|monde).
//  Il classe chaque geste PASS, A, B, C, I ou M (tableau du §4.3) et écrit
//  VERGLEICH-<jour>.json. Un geste qu'un des deux joueurs n'a pas encore
//  joué n'est pas classé : il reste OFFEN, avec le côté qui manque. Un
//  OFFEN n'est jamais un PASS.
//
//  L'ORACLE NE SE CORRIGE JAMAIS pour faire passer un geste (§4.3) : ce
//  module ne lit l'oracle qu'en lecture et n'écrit que VERGLEICH-<jour>.json.
//  Pur : ni app, ni réseau, ni base.
//
//  Usage :
//    node scripts/v10/lauf4/vergleich.mjs --tag 2026-11-26
//         [--drehbuch <dossier>] [--banc <fichier>] [--ecran <fichier>]
//         [--orakel <fichier>] [--aus <dossier>]
//  Sortie 0 si aucun geste n'est en A, B, C, I ou M ; 1 sinon ; 2 si une
//  entrée manque ou est illisible.
// ============================================================
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { liesDrehbuch, RACINE, DREHBUCH_DIR } from "./geste-schema.mjs";

export const LAUF4_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const ORAKEL_STANDARD = join(RACINE, "src", "__tests__", "vt2609", "welt", "orakel.json");

/** Les classes du §4.3, dans l'ordre où le comparateur les cherche. */
export const KLASSEN = Object.freeze({
  PASS: "Oracle, banc et écran égaux",
  A: "La logique : le banc diffère de l'oracle (moteur de l'app, ou monde qui ne porte pas ce que l'oracle croit)",
  B: "L'affichage ou le chemin des tables : le banc égale l'oracle, l'écran lit autre chose",
  C: "Le serveur : refusé au banc et accepté par la base, ou accepté au banc et refusé par la base",
  K: "Le contrôle seul : l'issue et les valeurs sont conformes à l'oracle, et SEUL un contrôle du Gate Sweep tombe",
  I: "L'outil : la recette n'a pas pu lire, cause nommée",
  M: "Le monde : il ne porte pas l'objet du geste",
});
/** Les états qui ne sont pas une classe : un témoin manque encore. */
export const OFFEN = "OFFEN";

/** Les statuts d'écran du LAUF 2 qui disent « la recette n'a pas pu lire ». */
const ECRAN_OUTIL = new Set(["BLOCKED", "OHNE", "FREI"]);
const URSACHE_OUTIL = new Set(["session", "ecran", "couche", "outil"]);

// ------------------------------------------------------------
//  Les valeurs : « 300,00 € », « 1.943,72 », 300, « 5,5 h » se comparent.
// ------------------------------------------------------------
/** Un nombre lu dans une valeur d'écran ou de banc, ou null si ce n'en est pas un. */
export function alsZahl(w) {
  if (typeof w === "number") return Number.isFinite(w) ? w : null;
  if (typeof w !== "string") return null;
  const s = w.trim().replace(/−|–|—/g, "-").replace(/\s|€|EUR|h$|Std\.?$/gi, "");
  if (!/^[+-]?[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
  // Format allemand (1.943,72) d'abord, puis le point décimal (1943.72).
  const de = /,\d{1,2}$/.test(s) || /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s);
  const n = Number(de ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

const norm = (w) => String(w == null ? "" : w).normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();

/** Deux valeurs disent-elles la même chose ? Les nombres au centime, le reste au mot près. */
export function wertGleich(a, b) {
  if (a == null || b == null) return a == null && b == null;
  const x = alsZahl(a); const y = alsZahl(b);
  if (x !== null && y !== null) return Math.round(x * 100) === Math.round(y * 100);
  if (typeof a === "object" || typeof b === "object") return JSON.stringify(a) === JSON.stringify(b);
  return norm(a) === norm(b);
}

// ------------------------------------------------------------
//  UNE CITATION D'ORACLE NOMME SON DOCUMENT, PUIS SON CHEMIN (12.10.2026)
// ------------------------------------------------------------
//  Le Drehbuch cite une valeur attendue par « orakel.json#lohnJeMonat.2026-11 » :
//  le DOCUMENT avant le `#`, le CHEMIN après. Le comparateur passait la
//  citation entière à `pfadLesen`, qui découpe sur [./] : il cherchait donc
//  `orakel.orakel` et ne trouvait rien, puis écrivait « l'oracle ne porte pas
//  le chemin », une classe A qui accusait l'oracle d'un manque dont il
//  n'était pas coupable. Mesure du 12.10 (K3 l'a vue ligne à ligne, et je l'ai
//  refaite) : `pfadLesen(orakel, "orakel.json#lohnJeMonat.2026-11")` rend
//  `{ gefunden: false }`, et `pfadLesen(orakel, "lohnJeMonat.2026-11")` rend
//  `{ gefunden: true, wert: 43605.48 }`, le soll exact. Trente-deux lignes
//  tombaient là.
//
//  LA PRUDENCE QUI MANQUE À UN SIMPLE « COUPE AVANT LE # » : sur les 65
//  citations du Drehbuch, 64 nomment `orakel.json` mais UNE nomme
//  `src/diagnose/gate-sweep.json`. Couper aveuglément ferait lire
//  « summe.rot » DANS l'oracle, qui ne le porte pas, et l'accuserait de
//  nouveau. On lit donc le document, et on ne cherche dans l'oracle que ce
//  qui s'y réfère ; une citation vers un autre document laisse l'attendu à la
//  valeur ÉCRITE du geste, et le dit.
// ------------------------------------------------------------
const ORAKEL_DOKUMENT = /(^|\/)orakel\.json$/;
/** Le document et le chemin d'une citation ; `imOrakel` dit lequel. */
export function zitatLesen(zitat) {
  const t = String(zitat || "").trim();
  if (!t) return { dokument: null, pfad: null, imOrakel: false };
  const i = t.indexOf("#");
  if (i < 0) return { dokument: null, pfad: t, imOrakel: true };
  const dokument = t.slice(0, i).trim();
  const pfad = t.slice(i + 1).trim();
  return { dokument: dokument || null, pfad: pfad || null,
    imOrakel: !dokument || ORAKEL_DOKUMENT.test(dokument) };
}

/** Lit `a.b.c` (ou `a/b/c`, ou `a[0]`) dans un objet ; rend { gefunden, wert }. */
export function pfadLesen(obj, pfad) {
  const teile = String(pfad || "").replace(/\[(\d+)\]/g, ".$1").split(/[./]/).filter(Boolean);
  let o = obj;
  for (const t of teile) {
    // Le chemin propre de l'objet seulement : « constructor » n'est pas une valeur d'oracle.
    if (o == null || typeof o !== "object" || !Object.prototype.hasOwnProperty.call(o, t)) return { gefunden: false, wert: undefined };
    o = o[t];
  }
  return { gefunden: teile.length > 0, wert: o };
}

// ------------------------------------------------------------
//  Les entrées
// ------------------------------------------------------------
/** Une ligne JSON par geste ; rend { zeilen: Map(id → ligne), fehler }. La
 *  dernière ligne d'un même id gagne : un jour rejoué réécrit son geste. */
export function liesJsonl(datei) {
  const zeilen = new Map();
  const fehler = [];
  if (!datei || !existsSync(datei)) return { zeilen, fehler, fehlt: true };
  readFileSync(datei, "utf8").split(/\r?\n/).forEach((l, i) => {
    if (!l.trim()) return;
    try {
      const z = JSON.parse(l);
      if (!z || !z.id) fehler.push(`${datei}:${i + 1} : ligne sans id`);
      else zeilen.set(String(z.id), z);
    } catch (e) { fehler.push(`${datei}:${i + 1} : JSON illisible (${e.message})`); }
  });
  return { zeilen, fehler, fehlt: false };
}

// ------------------------------------------------------------
//  Le jugement d'un geste
// ------------------------------------------------------------
/** Les valeurs attendues, avec ce que l'oracle dit à leur chemin. */
function orakelWerte(geste, orakel) {
  const out = [];
  for (const w of (geste.erwartet && geste.erwartet.werte) || []) {
    const e = { was: w.was, wert: w.wert !== undefined ? w.wert : null, orakel: w.orakel || null };
    const z = zitatLesen(w.orakel);
    e.orakelDokument = z.dokument;
    if (z.pfad && orakel && z.imOrakel) {
      const r = pfadLesen(orakel, z.pfad);
      e.orakelGefunden = r.gefunden;
      e.orakelWert = r.gefunden ? r.wert : null;
    }
    // L'attendu : l'oracle quand il est cité et trouvé, sinon la valeur écrite.
    e.soll = e.orakelGefunden ? e.orakelWert : e.wert;
    out.push(e);
  }
  return out;
}

const wertVon = (liste, was) => {
  const t = (liste || []).find((x) => x && norm(x.was) === norm(was));
  return t ? { gefunden: true, wert: t.wert !== undefined ? t.wert : t.gelesen,
    // Le joueur marque `fuerEcran` une valeur qu'il n'a RIEN à chiffrer : le
    // geste ne nomme pas l'écran qui la montre, ou cet écran n'a aucun
    // magasin. Ce n'est pas une valeur lue et fausse, c'est une valeur PAS
    // ENCORE MESURÉE, et la classe de ce qui attend un témoin est OFFEN.
    fuerEcran: t.fuerEcran === true }
    : { gefunden: false, wert: undefined, fuerEcran: false };
};

/** Le refus vu par l'écran : la base d'abord (l'essai qui tranche, §4.2), puis l'action. */
function ecranErgebnis(e) {
  if (e.basis && e.basis.ergebnis) return { ergebnis: e.basis.ergebnis, durch: "basis" };
  if (e.ergebnis) return { ergebnis: e.ergebnis, durch: "ecran" };
  return { ergebnis: null, durch: null };
}

/**
 * Classe un geste. `banc` et `ecran` sont les lignes des deux BEWEIS (ou
 * undefined), `orakel` l'objet d'oracle (ou null).
 * Rend { id, klasse | null, stand, motif, banc, ecran, orakel }.
 */
export function vergleicheGeste(geste, banc, ecran, orakel, schirme = null) {
  const id = geste.id;
  const soll = (geste.erwartet && geste.erwartet.ergebnis) || null;
  const werte = orakelWerte(geste, orakel);
  const r = (klasse, motif, extra = {}) => ({
    id, klasse, stand: klasse || OFFEN, motif,
    banc: banc ? { verdict: banc.verdict, ergebnis: banc.ergebnis && banc.ergebnis.erhalten, motif: banc.motif || null } : null,
    ecran: ecran ? { statut: ecran.statut, ergebnis: ecranErgebnis(ecran).ergebnis, grund: ecran.grund || null } : null,
    orakel: { ergebnis: soll, werte },
    ...extra,
  });

  // ① LE BANC D'ABORD : aucun geste ne se juge à l'écran avant d'avoir été joué au banc (§8).
  if (!banc) return r(null, "pas de ligne au banc : le geste n'a pas été joué au banc", { fehlt: "banc" });
  // Une ligne de banc sans verdict (tronquée, d'un autre outil) n'est jamais un oui.
  if (!banc.verdict) return r("I", "la ligne du banc n'a pas de verdict : témoin illisible");
  if (banc.verdict === "MONDE") return r("M", `le monde ne porte pas l'objet du geste : ${banc.motif || "objet absent"}`);
  if (banc.verdict === "NICHT_SPIELBAR")
    return r(null, `le banc ne sait pas jouer ce geste : ${banc.motif || "sans motif"}`, { fehlt: "banc" });
  // Le joueur du banc lui-même a cassé (porte introuvable, appel impossible) :
  // c'est l'outil, du côté du banc, jamais l'app ni l'oracle.
  if (banc.verdict === "FEHLER") return r("I", `l'outil du banc n'a pas pu jouer le geste : ${banc.motif || "sans motif"}`);

  // ② LE BANC CONTRE L'ORACLE : l'issue, puis chaque valeur citée.
  const bancIst = banc.ergebnis && banc.ergebnis.erhalten;
  if (soll && bancIst && soll !== bancIst)
    return r("A", `l'oracle attend « ${soll} », le banc obtient « ${bancIst} »${banc.ergebnis.motif ? ` (${banc.ergebnis.motif})` : ""}`);
  // ============================================================
  //  UNE VALEUR QUE LE BANC N'AVAIT RIEN À CHIFFRER N'EST PAS UN ÉCART
  //  (12.10.2026, mesure de K3 sur les 28 VERGLEICH)
  //
  //  Mes deux outils se contredisaient. Le joueur écrit, sur la ligne de
  //  preuve, `fuerEcran: true` quand le geste cite une valeur sans nommer
  //  l'écran qui la montre (ou quand cet écran n'a aucun magasin) : il dit
  //  « je n'ai rien à chiffrer ici, cette valeur se relit à l'écran », et le
  //  geste reste PASS. Le comparateur, lui, lisait `wert: null` et prononçait
  //  une classe A : « la logique, le banc diffère de l'oracle ». 1 307 lignes
  //  des 28 jours accusaient ainsi une divergence là où AUCUNE valeur n'avait
  //  été lue. K3 l'a établi en relisant les 28 fichiers : zéro ligne où
  //  l'oracle et le banc portent tous DEUX une valeur, et différente.
  //
  //  La classe de ce qui attend un témoin est OFFEN, et c'est écrit dans ma
  //  propre table (`KLASSEN`). Une valeur marquée `fuerEcran` laisse donc le
  //  geste OUVERT jusqu'à ce que l'écran parle, et le motif nomme les valeurs
  //  en attente pour que la phase F sache quoi mesurer.
  // ============================================================
  const fuerEcran = [];
  for (const w of werte) {
    if (w.orakel && w.orakelGefunden === false) return r("A", `l'oracle ne porte pas le chemin « ${zitatLesen(w.orakel).pfad} » cité par « ${w.was} » (${w.orakel})`);
    if (w.soll == null) continue;
    const b = wertVon(banc.werte, w.was);
    if (b.gefunden && b.fuerEcran) { fuerEcran.push(w.was); continue; }
    if (!b.gefunden) return r("A", `le banc n'a pas lu « ${w.was} »`);
    if (!wertGleich(b.wert, w.soll)) return r("A", `« ${w.was} » : oracle ${JSON.stringify(w.soll)}, banc ${JSON.stringify(b.wert)}`);
  }
  // ------------------------------------------------------------
  //  ON CONSULTE L'ÉCRAN AVANT DE CONCLURE (13.10.2026)
  // ------------------------------------------------------------
  //  Défaut de MON fichier, mesuré par K9 en donnant une vraie ligne de banc au
  //  vrai comparateur : ce retour-ci précédait l'étape ③, donc une valeur
  //  marquée `fuerEcran` rendait OFFEN **avant** de regarder la colonne écran.
  //  Trois colonnes différentes — vide, `fuerEcran`, et portant une VALEUR LUE
  //  — donnaient toutes les trois OFFEN. 2 551 gestes portent une valeur
  //  `fuerEcran`, dont 705 où le banc est PASS : ces 705 seraient restés OFFEN
  //  quelle que soit la preuve d'écran produite, et personne n'aurait su si
  //  c'était la preuve qui manquait ou le juge qui ne la lisait pas.
  //
  //  C'est la même faute que je corrigeais ailleurs toute la nuit : DÉCIDER
  //  AVANT DE REGARDER. La règle « ce qui attend un témoin est OFFEN » reste
  //  juste ; ce qui était faux, c'est de ne pas voir que le témoin était là.
  //
  //  Ce que l'écran rapporte est donc jugé, et seul ce qu'il ne rapporte PAS
  //  laisse le geste ouvert. Rien n'est accordé sans lecture : une valeur que
  //  l'écran montre et que l'oracle démentirait est un écart d'AFFICHAGE (B),
  //  parce que le banc n'avait rien à chiffrer et que c'est bien l'écran qui a
  //  lu.
  const nochOffen = [];
  for (const was of fuerEcran) {
    const s = wertVon(ecran && ecran.werte, was);
    if (!s.gefunden) { nochOffen.push(was); continue; }
    const w = werte.find((x) => norm(x.was) === norm(was));
    if (w && w.soll != null && !wertGleich(s.wert, w.soll))
      return r("B", `« ${was} » : l'écran montre ${JSON.stringify(s.wert)}, l'oracle attend ${JSON.stringify(w.soll)} (le banc n'avait rien à chiffrer)`);
  }
  if (nochOffen.length && banc.verdict === "PASS")
    return r(null, `le banc n'a rien à chiffrer pour ${nochOffen.map((x) => `« ${x} »`).join(", ")} : ces valeurs se relisent à l'écran`,
      { fehlt: "ecran", fuerEcran: nochOffen });
  if (banc.verdict && banc.verdict !== "PASS") {
    // ------------------------------------------------------------
    //  LA CLASSE K · LE CONTRÔLE SEUL (14.10.2026, décision du POSEUR)
    // ------------------------------------------------------------
    //  Ma ligne BLOQUÉ demandait : les échecs de contrôle sortent-ils de la
    //  classe A, ou l'énoncé de la porte 1 change-t-il ? Réponse : l'énoncé NE
    //  CHANGE PAS, ce sont les gestes qui sortent. Mesure qui l'a motivée, sur
    //  ma passe des 28 jours : 641 des 2 579 classe A sont des gestes dont
    //  l'ISSUE et les VALEURS sont conformes à l'oracle, et que SEUL un
    //  contrôle fait basculer. Tant qu'ils comptaient en A, « aucune classe A »
    //  voulait dire « aucun défaut d'app », ce qu'aucun lot ne peut livrer en
    //  jouant des gestes.
    //
    //  K N'EST PAS UN PARDON. Un contrôle qui tombe sur des valeurs justes est
    //  soit un défaut du contrôle, soit un défaut que l'oracle ne voit pas.
    //  C'est un TRAVAIL, tranché par M4 et par personne d'autre ici. K se
    //  publie À CÔTÉ de A, jamais fondue dans un total, et le geste garde le
    //  NOM du contrôle qui l'a fait basculer : remplacer un fourre-tout par un
    //  fourre-tout anonyme ne vaudrait pas la peine de le déplacer.
    //
    //  LE PARTAGE SE LIT SUR LA LIGNE DU BANC, et il est strict — tout ce qui
    //  n'est pas explicitement « un contrôle, et rien d'autre » reste en A :
    //    · l'issue DIVERGE de l'oracle               → A
    //    · l'issue est un refus au MAUVAIS motif     → A
    //    · une RELECTURE de valeur échoue            → A
    //    · aucun contrôle en échec                   → A
    const e = banc.ergebnis || {};
    const mot = String(banc.motif || "");
    const tombes = (banc.kontrollen || []).filter((k) => k && k.verdict === "FAIL").map((k) => k.kontrolle);
    const issueJuste = e.erhalten != null && e.erhalten === e.erwartet;
    const motifDuRefus = /^refus attendu pour/.test(mot);
    const relecture = /^relecture en échec/.test(mot);
    if (issueJuste && !motifDuRefus && !relecture && tombes.length)
      return r("K", `l'issue et les valeurs sont conformes, et seul le contrôle tombe : ${tombes.join(", ")}`,
        { kontrollen: tombes });
    return r("A", `le banc juge le geste ${banc.verdict} : ${banc.motif || "sans motif"}`);
  }

  // ③ L'ÉCRAN.
  if (!ecran) {
    const b = schirmBeleg(geste, schirme);
    if (b) return r(null, b.ankerFait
      ? `l'écran « ${b.schirm} » est prouvé ouvert et son ancre « ${b.anker} » est jouée (${b.dossier}) : il manque la LECTURE de la valeur à cet écran`
      : `l'écran « ${b.schirm} » est prouvé ouvert (${b.dossier}) : il manque la lecture de la valeur à cet écran`,
    { fehlt: "ecran", schirmBeleg: b });
    return r(null, "pas de ligne à l'écran : le geste n'a pas encore été joué à l'écran", { fehlt: "ecran" });
  }
  const ursache = ecran.ursache ? String(ecran.ursache).toLowerCase() : null;
  if (ursache === "monde") return r("M", `l'écran ne trouve pas l'objet dans le monde : ${ecran.grund || ""}`.trim());
  if (ECRAN_OUTIL.has(ecran.statut) || (ursache && URSACHE_OUTIL.has(ursache)))
    return r("I", `la recette n'a pas pu lire (${ecran.statut}${ursache ? `, cause ${ursache}` : ""}) : ${ecran.grund || "cause non nommée"}`);

  // ④ LE SERVEUR : le même geste tranché autrement par la base.
  const ee = ecranErgebnis(ecran);
  if (bancIst === "refus" && ee.ergebnis === "ok")
    return r("C", `refusé au banc, accepté à l'écran${ee.durch === "basis" ? " par la base" : ""} : le serveur laisse passer`);
  if (bancIst === "ok" && ee.ergebnis === "refus")
    return r("C", `accepté au banc, refusé à l'écran${ee.durch === "basis" ? " par la base" : ""} : le serveur refuse à tort`);

  // ⑤ L'AFFICHAGE : les valeurs que les deux ont lues.
  for (const w of werte) {
    const s = wertVon(ecran.werte, w.was);
    if (!s.gefunden) continue;
    const b = wertVon(banc.werte, w.was);
    const ref = b.gefunden ? b.wert : w.soll;
    if (ref != null && !wertGleich(s.wert, ref))
      return r("B", `« ${w.was} » : banc ${JSON.stringify(ref)}, écran ${JSON.stringify(s.wert)}`);
  }
  if (ecran.statut === "FAIL") return r("B", `l'écran ne relit pas ce que le banc a relu : ${ecran.grund || "sans motif"}`);
  if (ecran.statut !== "PASS") return r("I", `statut d'écran inconnu « ${ecran.statut} »`);
  return r("PASS", "oracle, banc et écran égaux");
}

/** Le jour entier : rend l'objet VERGLEICH (sans l'écrire). */
// ------------------------------------------------------------
//  LES DOSSIERS P3, SOURCE DE LA COLONNE ÉCRAN (13.10.2026)
// ------------------------------------------------------------
//  La coordination demande de brancher `DOSSIERS/P3-*.json` sur la colonne
//  ÉCRAN, et de CHIFFRER ce que ça libère. Voici la mesure, faite avant
//  d'écrire la plomberie, parce qu'elle décide de ce que la plomberie peut
//  honnêtement faire.
//
//  CE QUE LES DOSSIERS PORTENT : 42 écrans sur trois dossiers
//  (einsatzleiter 20, master 16, portail 6), dont 21 avec
//  `ouverture.mesuree_a_l_ecran: true`. Chaque écran porte des PAS
//  (`preuve[].pas[]`) avec `anker`, `present`, `balise`, `fait`, et parfois
//  `hors_mesure`. 18 pas sont `fait: true`.
//
//  CE QU'ILS NE PORTENT PAS : aucune VALEUR relue. Pas un champ, dans aucun
//  des 42 écrans, ne dit ce qu'on a lu à l'écran. `forme` vaut
//  « OUVERT_PAR_LE_PAS », `nouvelles` nomme l'écran apparu. Ils prouvent la
//  JOIGNABILITÉ d'un écran et la présence de ses ancres, pas la lecture d'un
//  chiffre.
//
//  CE QUE ÇA LIBÈRE, MESURÉ : 35 des 42 noms d'écran sont aussi nommés par des
//  gestes, et 96 gestes nomment dans leur `lesen` un écran prouvé OUVERT.
//  Mais sur les 18 pas `fait: true`, ZÉRO porte une ancre qu'un geste nomme :
//  leurs ancres sont celles du harnais (`phasec.voile`, `wochenplan.karte`),
//  pas les ancres de valeur des gestes. Donc le branchement libère ZÉRO PASS,
//  et c'est le chiffre demandé.
//
//  POURQUOI JE N'EN LIBÈRE PAS QUAND MÊME 96. Accorder PASS parce qu'un écran
//  s'ouvre, sans que personne n'ait lu la valeur, fabriquerait exactement les
//  verts que j'ai passé la nuit à retirer (587 lignes marquées `fuerEcran`, et
//  22 gestes verts le 26.11 parce qu'un refus attendu tombait pour la mauvaise
//  raison). Un écran joignable n'est pas une valeur relue.
//
//  CE QUE LA PLOMBERIE FAIT DONC, ET C'EST UTILE : elle rend l'OFFEN
//  INSTRUCTIF. Pour ces 96 gestes, le motif ne dit plus « le geste n'a pas
//  encore été joué à l'écran » mais nomme le dossier et l'écran prouvé ouvert,
//  et dit ce qui manque encore : la lecture de la valeur à cet écran. Et le
//  jour où un dossier portera un pas `fait` à l'ancre d'un geste, ou une
//  valeur relue, le tuyau est déjà en place pour le voir.
const DOSSIERS_DIR = join(LAUF4_DIR, "DOSSIERS");

/** Les écrans que les dossiers P3 prouvent : id → { dossier, profil, ouvert,
 *  ancres: Set des ancres dont un pas est `fait` }. */
export function dossiersP3Lesen(dir = DOSSIERS_DIR) {
  const out = new Map();
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).filter((x) => /^P3-.*\.json$/.test(x))) {
    let d = null;
    try { d = JSON.parse(readFileSync(join(dir, f), "utf8")); } catch { continue; }
    const profil = (d.porte_3 || {}).profil || null;
    for (const s of d.schirme || []) {
      if (!s || !s.id) continue;
      const o = s.ouverture || {};
      const ancres = new Set();
      for (const pr of o.preuve || []) for (const pas of pr.pas || []) if (pas && pas.fait && pas.anker) ancres.add(pas.anker);
      const schon = out.get(s.id);
      // Un même écran peut être prouvé par deux dossiers : la preuve s'ajoute.
      if (schon) { schon.ouvert = schon.ouvert || !!o.mesuree_a_l_ecran; for (const a of ancres) schon.ancres.add(a); }
      else out.set(s.id, { dossier: f, profil, ouvert: !!o.mesuree_a_l_ecran, ancres });
    }
  }
  return out;
}

/** Ce que les dossiers disent des relectures d'un geste : l'écran prouvé
 *  ouvert, et l'ancre dont un pas est fait s'il y en a une. */
function schirmBeleg(geste, schirme) {
  if (!schirme || !schirme.size) return null;
  for (const l of (geste && geste.lesen) || []) {
    const e = l && l.schirm && schirme.get(l.schirm);
    if (!e || !e.ouvert) continue;
    return { schirm: l.schirm, anker: l.anker || null, dossier: e.dossier,
      ankerFait: !!(l.anker && e.ancres.has(l.anker)) };
  }
  return null;
}

export function vergleicheTag({ tag, gesten, banc, ecran, orakel, quellen = {} }) {
  const eigene = gesten.filter((g) => g && g.tag === tag)
    .sort((a, b) => (a.uhr < b.uhr ? -1 : a.uhr > b.uhr ? 1 : 0));
  const schirme = dossiersP3Lesen();
  const zeilen = eigene.map((g) => vergleicheGeste(g, banc.get(g.id), ecran.get(g.id), orakel, schirme));
  // K est PRÉ-INITIALISÉE comme les autres : une classe qui n'apparaît que
  // lorsqu'elle est non nulle se lirait « absente » les jours où elle vaut
  // zéro, et c'est la première loi de cette campagne (l'absence de la FORME
  // prise pour l'absence de la CHOSE). Chaque jour publie donc K, fût-elle à 0.
  const summe = { PASS: 0, A: 0, B: 0, C: 0, K: 0, I: 0, M: 0, OFFEN: 0 };
  for (const z of zeilen) summe[z.stand] = (summe[z.stand] || 0) + 1;
  const ids = new Set(eigene.map((g) => g.id));
  const fremd = [...banc.keys(), ...ecran.keys()].filter((id) => !ids.has(id) && String(id).startsWith(tag + "|"));
  return {
    tag, erzeugt: new Date().toISOString(), quellen,
    klassen: KLASSEN, summe,
    // K COMPTE DANS CE QUI RESTE À FAIRE. Sortir les 641 de la classe A n'est
    // pas les absoudre : un contrôle qui tombe sur des valeurs justes est soit
    // un défaut du contrôle, soit un défaut que l'oracle ne voit pas. M4
    // tranche ; en attendant, c'est du travail, et le compte le dit.
    offen: summe.A + summe.B + summe.C + summe.K + summe.I + summe.M,
    ohneGeste: [...new Set(fremd)].sort(),
    gesten: zeilen,
  };
}

// ------------------------------------------------------------
//  La ligne de commande
// ------------------------------------------------------------
function argumente(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) if (argv[i].startsWith("--")) a[argv[i].slice(2)] = argv[i + 1], i++;
  return a;
}

// ------------------------------------------------------------
//  PAR QUOI CE FICHIER A-T-IL ÉTÉ ÉCRIT ? (13.10.2026)
// ------------------------------------------------------------
//  Demande de la coordination, et elle ne coûte qu'une phrase, donc je la pose.
//  Elle naît d'un vrai dégât : K3 a trouvé 24 des 28 comparaisons identiques à
//  l'octet près à un comptage de plusieurs trains plus tôt, alors que le
//  comparateur lui-même avait changé de 89 lignes. Elle a failli signer un
//  classement rendu par une version ANTÉRIEURE du juge. Relire un rouge sur la
//  tête du moment ne suffit donc pas : il faut savoir par quelle tête ce qu'on
//  relit a été PRODUIT. Quatre fenêtres ont perdu une nuit sur cette question.
//
//  Le fichier porte donc sa provenance : la tête du dépôt au moment de
//  l'écriture, l'empreinte du comparateur qui a jugé (son propre fichier, pour
//  que deux juges différents sur la même tête se distinguent), et l'heure. Si
//  git n'est pas là, le champ le DIT au lieu de mentir.
//  CORRECTION DU 13.10, ET C'EST MON PROPRE CHAMP QUI ÉTAIT FAUTIF. K3 a LU
//  cette provenance au lieu de la croire, et y a trouvé `sauber: false` : donc
//  le commit seul ne reproduisait pas les vingt-huit fichiers. Le champ n'avait
//  pas menti, mais il MESURAIT LA MAUVAISE CHOSE. Une chaîne de jours ÉCRIT ses
//  preuves dans l'arbre de travail : au moment où le juge écrit son fichier,
//  l'arbre porte forcément les preuves que la course vient de produire, donc
//  `sauber` ne pouvait JAMAIS être vrai pendant une course, et un champ qui est
//  toujours faux ne renseigne personne.
//
//  Ce qu'un relecteur veut savoir est : « puis-je reproduire ce fichier ? », et
//  cela ne dépend pas des artefacts que la course écrit, mais des fichiers qui
//  DÉTERMINENT le résultat : le juge, le banc, le code de l'app, le Drehbuch,
//  l'oracle. La provenance distingue donc les deux, et NOMME ce qui n'était pas
//  propre, parce qu'un booléen ne dit pas quoi aller committer.
const ERZEUGT = /^docs\/AUTOPILOT\/VT2609\/LAUF-4\/(?:BEWEIS|SCHNAPPSCHUSS|VERGLEICH)-|^docs\/AUTOPILOT\/VT2609\/LAUF-4\/RAPPORTS\//;

function herkunftStempel() {
  const lauf = (c) => { try { return execFileSync("git", c, { cwd: RACINE, encoding: "utf8" }); } catch { return null; } };
  const kopf = (lauf(["rev-parse", "HEAD"]) || "").trim() || null;
  const stand = lauf(["status", "--porcelain"]);
  let richter = null;
  try { richter = createHash("sha256").update(readFileSync(fileURLToPath(import.meta.url))).digest("hex").slice(0, 12); }
  catch { richter = null; }
  // Les lignes de `git status --porcelain` : « XY chemin », le chemin après la
  // troisième colonne (un renommage porte « ancien -> neuf », on garde le neuf).
  const unrein = stand === null ? null : stand.split("\n").map((l) => l.slice(3).trim())
    .filter(Boolean).map((x) => (x.includes(" -> ") ? x.split(" -> ")[1] : x)).map((x) => x.replace(/^"|"$/g, ""));
  const quellenUnrein = unrein === null ? null : unrein.filter((f) => !ERZEUGT.test(f));
  return {
    kopf: kopf || "inconnu (git muet dans cet arbre)",
    kopfKurz: kopf ? kopf.slice(0, 9) : null,
    // CE QUI COMPTE : les fichiers qui déterminent le résultat sont-ils tous
    // committés ? Les preuves que la course écrit ne comptent pas, par
    // construction elles ne peuvent pas l'être encore.
    quellenSauber: quellenUnrein === null ? null : quellenUnrein.length === 0,
    quellenUnrein: quellenUnrein === null ? null : quellenUnrein.slice(0, 20),
    // Et l'arbre entier, pour qui veut la mesure brute : pendant une course
    // elle est fausse, et c'est normal.
    arbeitsbaumSauber: unrein === null ? null : unrein.length === 0,
    richter: richter ? `vergleich.mjs:${richter}` : "inconnu",
    geschrieben: new Date().toISOString(),
  };
}

export function vergleichLaufen(opt) {
  const tag = opt.tag;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(tag || ""))) throw new Error("--tag AAAA-MM-JJ est obligatoire");
  const dreh = opt.drehbuch || DREHBUCH_DIR;
  const aus = opt.aus || LAUF4_DIR;
  const bancDatei = opt.banc || join(LAUF4_DIR, `BEWEIS-BANC-${tag}.jsonl`);
  const ecranDatei = opt.ecran || join(LAUF4_DIR, `BEWEIS-${tag}.jsonl`);
  const orakelDatei = opt.orakel || ORAKEL_STANDARD;
  const { gesten, fehler } = liesDrehbuch(dreh);
  if (fehler.length) throw new Error(`Drehbuch non conforme (${fehler.length} faute(s)) : ${fehler.slice(0, 3).join(" ; ")}`);
  const banc = liesJsonl(bancDatei);
  const ecran = liesJsonl(ecranDatei);
  const lese = [...banc.fehler, ...ecran.fehler];
  if (lese.length) throw new Error(lese.join(" ; "));
  const orakel = existsSync(orakelDatei) ? JSON.parse(readFileSync(orakelDatei, "utf8")) : null;
  const rel = (p) => relative(RACINE, p);
  const v = vergleicheTag({
    tag, gesten, banc: banc.zeilen, ecran: ecran.zeilen, orakel,
    quellen: {
      drehbuch: rel(dreh), banc: banc.fehlt ? null : rel(bancDatei),
      ecran: ecran.fehlt ? null : rel(ecranDatei), orakel: orakel ? rel(orakelDatei) : null,
    },
  });
  mkdirSync(aus, { recursive: true });
  const datei = join(aus, `VERGLEICH-${tag}.json`);
  // La provenance en TÊTE du fichier : c'est la première chose qu'un relecteur
  // doit pouvoir lire, avant de croire un seul de ses chiffres.
  writeFileSync(datei, JSON.stringify({ herkunft: herkunftStempel(), ...v }, null, 2) + "\n");
  return { v, datei };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const { v, datei } = vergleichLaufen(argumente(process.argv.slice(2)));
    const s = v.summe;
    console.log(`LAUF 4 · vergleich ${v.tag} : ${v.gesten.length} gestes · PASS ${s.PASS} · A ${s.A} · B ${s.B} · C ${s.C} · K ${s.K} · I ${s.I} · M ${s.M} · OFFEN ${s.OFFEN} → ${relative(RACINE, datei)}`);
    for (const z of v.gesten.filter((x) => x.klasse && x.klasse !== "PASS")) console.log(`  ${z.klasse}  ${z.id} : ${z.motif}`);
    process.exit(v.offen ? 1 : 0);
  } catch (e) {
    console.error(`LAUF 4 · vergleich : ${e.message}`);
    process.exit(2);
  }
}
// Le dossier de ce module, pour les bancs qui le cherchent.
export const VERGLEICH_DIR = dirname(fileURLToPath(import.meta.url));
