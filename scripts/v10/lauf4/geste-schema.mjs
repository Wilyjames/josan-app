// ============================================================
//  LAUF 4 · LE GESTE, ÉCRIT UNE SEULE FOIS (Wortlaut 539 et 540).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3 et §3 bis.
//  Un geste est une donnée, jamais une phrase à interpréter : le joueur du
//  banc (code de l'app, MEM, horloge pilotée) et le joueur de l'écran
//  (Playwright, staging) lisent LE MÊME geste. Ce module dit sa forme et la
//  vérifie ; il ne joue rien, n'écrit rien, ne touche ni réseau ni base.
//
//  OÙ VIVENT LES GESTES. Un fichier par jour ET par source, pour que les
//  lots qui écrivent en parallèle ne touchent jamais le même fichier :
//    docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/<AAAA-MM-JJ>.<quelle>.json
//  où <quelle> est l'une de QUELLEN ci-dessous. Le joueur réunit les fichiers
//  d'un jour et les ordonne par `uhr`, puis par `nach`.
//
//  Usage : node scripts/v10/lauf4/geste-schema.mjs [dossier]
//  Sortie 0 si tout est conforme, 1 sinon (chaque faute nommée).
// ============================================================
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const DREHBUCH_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "drehbuch");

/** La fenêtre : trois semaines, du jeudi 26.11 au mercredi 16.12.2026 (clause 542). */
export const FENSTER = Object.freeze({ von: "2026-11-26", bis: "2026-12-16", j0: "2026-11-25" });

/**
 * Les jours d'hiver ciblés, après les 21 jours (décision de le propriétaire du 11.10.2026
 * au soir, après la clause 546 : « 21 jours avec les jours d'hiver ciblés »).
 * Ils ne jouent que ce qui n'arrive jamais avant le 16.12 : Noël et ses Feiertage
 * (le 26.12 tombe un samedi), la fin de l'année, la reprise et le changement
 * d'année (report d'Urlaub, conditions datées du 01.01), la clôture de décembre
 * au troisième jour ouvré comme celle de novembre le 03.12, et une correction
 * après cette seconde clôture. Les jours entre deux ne sont pas joués.
 */
export const WINTERTAGE = Object.freeze([
  "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-04", "2027-01-06", "2027-01-07",
]);

/** Un jour appartient au test : dans les 21 jours, ou l'un des jours d'hiver ciblés. */
export const imFenster = (tag) => (tag >= FENSTER.von && tag <= FENSTER.bis) || WINTERTAGE.includes(tag);

/** Les sources d'un fichier de jour ; chacune appartient à UN lot. */
export const QUELLEN = Object.freeze([
  "v3",          // conversion des 1 164 gestes en prose du Drehbuch v3 (jours 1 à 14)
  "woche3",      // la troisième semaine, écrite en données (jours 15 à 21, T15 à T17)
  "stoerung",    // la perturbation transversale du jour (§3 bis, point 4)
  "kontrolle",   // les essais du Gate Sweep (§5), engendrés depuis gate-sweep.json
  "regression",  // les défauts et scénarios des tests passés (§1 bis)
  "deckung",     // les éléments que rien d'autre ne couvre (deckung-plan version 4)
]);

/** Les seize profils du Drehbuch v3, plus le compte de chaque Mitarbeiter. */
export const PROFILE = Object.freeze([
  "master", "gf", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "material",
  "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb",
  "projektmanager", "qm", "mitarbeiter",
]);

/** Les onze contrôles du Gate Sweep, tels que gate-sweep.json les nomme. */
export const KONTROLLEN = Object.freeze([
  "GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH", "MISSING REASON",
  "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION", "RÜCKWEG",
]);

/** Les préfixes d'élément de l'inventaire (APP-STRUKTUR-LAUF-3.json) et des liens. */
export const DECKT_ARTEN = Object.freeze([
  "funktion", "tor", "ansicht", "ma-tab", "schirm-p5", "komponente", "klausel", "kontrolle", "lien", "kette",
]);

const DATUM = /^\d{4}-\d{2}-\d{2}$/;
const UHR = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/**
 * La forme d'un geste. Champs obligatoires : id, tag, uhr, akteur, quelle, text,
 * erwartet, deckt. Les autres le deviennent selon le cas (voir pruefeGeste).
 *
 * {
 *   id:        "2026-11-26|mitarbeiter|schicht-bestaetigen|M03"   unique sur les 21 jours
 *   tag:       "2026-11-26"
 *   uhr:       "2026-11-26T05:40"            heure de l'horloge du test (Berlin)
 *   akteur:    { profil: "mitarbeiter", konto: "p-vt2609-m03" }
 *   quelle:    "v3"                          l'une de QUELLEN
 *   herkunft:  "DREHBUCH-14-TAGE.json#2026-11-26/mitarbeiter/0"   d'où vient le geste
 *   tor:       "bestaetigungRepository.antwort" | null   la porte du bouton ; null = lecture
 *   eingabe:   { ... }                       les valeurs saisies
 *   erwartet:  { ergebnis: "ok" | "refus", motif?: "…", werte?: [{ was, wert, orakel? }] }
 *   lesen:     [{ profil, schirm, anker, wert?, zustand?, voletAnker? (une chaîne) }]   les lecteurs, dans les autres modules
 *   kontrollen:[ "GOOD ACTOR", … ]           les contrôles du Gate Sweep que ce passage prouve
 *   deckt:     [ "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen", "tor:…" ]
 *   rezept:    { familie: "…", anker: [ "…" ] }   la recette d'écran, si l'exécuteur générique ne suffit pas
 *   nach:      [ "<id d'un geste antérieur>" ]
 *   kette:     "T1",  glied: 2
 *   liens:     [ "<id d'un lien de LIENS-LAUF-4.json>" ]
 *   banc:      { spielbar: true } | { spielbar: false, motif: "…" }
 *   ecran:     { spielbar: true } | { spielbar: false, motif: "…" }
 *   text:      "M03 confirme sa Schicht du jour"
 * }
 */
export function pruefeGeste(g, ort = "") {
  const f = [];
  const nenne = (m) => f.push(`${ort}${g && g.id ? ` [${g.id}]` : ""} : ${m}`);
  if (!g || typeof g !== "object") { nenne("le geste n'est pas un objet"); return f; }
  for (const k of ["id", "tag", "uhr", "akteur", "quelle", "text", "erwartet", "deckt"])
    if (g[k] === undefined || g[k] === null || g[k] === "") nenne(`champ obligatoire absent : ${k}`);
  if (g.tag && (!DATUM.test(g.tag) || !imFenster(g.tag)))
    nenne(`tag hors de la fenêtre ${FENSTER.von} à ${FENSTER.bis} et des jours d'hiver ciblés : ${g.tag}`);
  if (g.uhr && (!UHR.test(g.uhr) || !g.uhr.startsWith(g.tag || "?")))
    nenne(`uhr doit être « AAAA-MM-JJTHH:MM » du même jour que tag : ${g.uhr}`);
  if (g.id && g.tag && !String(g.id).startsWith(g.tag + "|")) nenne("l'id commence par le tag et une barre");
  if (g.akteur && !PROFILE.includes(g.akteur.profil)) nenne(`profil inconnu : ${g.akteur && g.akteur.profil}`);
  if (g.akteur && !g.akteur.konto) nenne("akteur.konto absent : le compte qui joue doit être nommé");
  if (g.quelle && !QUELLEN.includes(g.quelle)) nenne(`quelle inconnue : ${g.quelle}`);
  if (g.erwartet) {
    if (!["ok", "refus", "still"].includes(g.erwartet.ergebnis)) nenne("erwartet.ergebnis vaut « ok », « refus » ou « still » (porte silencieuse, R3.3 P2 : sautée sans le droit, rien écrit — Inhaber 28.10.2026)");
    if (g.erwartet.ergebnis === "refus" && !g.erwartet.motif) nenne("un refus attendu nomme son motif (refus = motif obligatoire)");
  }
  if (g.tor === undefined) nenne("tor absent : la porte appelée, ou null pour une lecture");
  if (g.tor === null && !(Array.isArray(g.lesen) && g.lesen.length)) nenne("une lecture (tor null) a au moins un lecteur dans lesen");
  if (!Array.isArray(g.deckt) || !g.deckt.length) nenne("deckt est une liste non vide");
  else for (const d of g.deckt) {
    const art = String(d).split(":")[0];
    if (!DECKT_ARTEN.includes(art)) nenne(`élément couvert de sorte inconnue : ${d}`);
  }
  // Relevé de K11 (second point) : un objet à la place d'une liste levait une
  // TypeError au lieu d'une faute nommée — le schéma plantait sans juger.
  if (g.kontrollen !== undefined && !Array.isArray(g.kontrollen))
    nenne(`kontrollen est une liste ; reçu : ${JSON.stringify(g.kontrollen)}`);
  else for (const k of g.kontrollen || []) if (!KONTROLLEN.includes(k)) nenne(`contrôle inconnu : ${k}`);
  if (g.lesen !== undefined && !Array.isArray(g.lesen))
    nenne(`lesen est une liste de lecteurs ; reçu : ${JSON.stringify(g.lesen)}`);
  else for (const l of g.lesen || []) {
    if (!l || !l.profil || !l.schirm || !l.anker) nenne("chaque lecteur nomme profil, schirm et anker");
    else if (!PROFILE.includes(l.profil)) nenne(`profil de lecteur inconnu : ${l.profil}`);
    // UNE ancre de volet, en chaîne : tout le code la lit ainsi (leseplan.mjs,
    // probe.mjs, seite.mjs voletOeffnen). Un tableau s'y emboîtait ou posait
    // une ancre « a,b » (défaut de 2cf0791dc) ; les ancres suivantes viennent
    // de la porte de l'écran (p5.mjs), pas du lecteur.
    if (l && l.voletAnker !== undefined && (typeof l.voletAnker !== "string" || !l.voletAnker.trim()))
      nenne(`lesen[].voletAnker est UNE ancre en chaîne non vide ; reçu : ${JSON.stringify(l.voletAnker)} (${l.schirm})`);
  }
  if (g.nach !== undefined && !Array.isArray(g.nach))
    nenne(`nach est une liste d'ids ; reçu : ${JSON.stringify(g.nach)}`);
  if (g.kette && !/^T([1-9]|1[0-7])$/.test(g.kette)) nenne(`chaîne inconnue : ${g.kette} (T1 à T17)`);
  if (g.kette && !(Number.isInteger(g.glied) && g.glied > 0)) nenne("glied est un entier positif quand kette est posé");
  for (const seite of ["banc", "ecran"]) {
    if (g[seite] === undefined) continue;
    const s = g[seite];
    // Relevé de K11 : « ecran: false » et « spielbar: "false" » passaient tous
    // deux, et le geste se jouait alors des deux côtés. Une face est un objet,
    // et spielbar y est un vrai booléen : la chaîne « false » est vraie en JS.
    if (s === null || typeof s !== "object" || Array.isArray(s))
      nenne(`${seite} est un objet { spielbar, motif } ; reçu : ${JSON.stringify(s)}`);
    else if (typeof s.spielbar !== "boolean")
      nenne(`${seite}.spielbar est un booléen, pas ${typeof s.spielbar} (${JSON.stringify(s.spielbar)})`);
    else if (s.spielbar === false && !s.motif) nenne(`${seite} : un geste non jouable porte son motif`);
  }
  return f;
}

/** Lit tous les fichiers de jour d'un dossier ; rend { gesten, fehler }. */
export function liesDrehbuch(dir = DREHBUCH_DIR) {
  const fehler = [];
  const gesten = [];
  if (!existsSync(dir)) return { gesten, fehler: [`dossier absent : ${dir}`] };
  for (const datei of readdirSync(dir).filter((n) => n.endsWith(".json")).sort()) {
    const m = datei.match(/^(\d{4}-\d{2}-\d{2})\.([a-z0-9]+)\.json$/);
    if (!m) { fehler.push(`${datei} : nom attendu <AAAA-MM-JJ>.<quelle>.json`); continue; }
    if (!QUELLEN.includes(m[2])) { fehler.push(`${datei} : quelle inconnue « ${m[2]} »`); continue; }
    let inhalt;
    try { inhalt = JSON.parse(readFileSync(join(dir, datei), "utf8")); }
    catch (e) { fehler.push(`${datei} : JSON illisible (${e.message})`); continue; }
    if (!inhalt || inhalt.tag !== m[1] || !Array.isArray(inhalt.gesten)) {
      fehler.push(`${datei} : forme attendue { "tag": "${m[1]}", "quelle": "${m[2]}", "gesten": [ … ] }`);
      continue;
    }
    inhalt.gesten.forEach((g, i) => {
      fehler.push(...pruefeGeste(g, `${datei}#${i}`));
      if (g && g.tag && g.tag !== m[1]) fehler.push(`${datei}#${i} : tag ${g.tag} dans le fichier du ${m[1]}`);
      if (g && g.quelle && g.quelle !== m[2]) fehler.push(`${datei}#${i} : quelle ${g.quelle} dans un fichier « ${m[2]} »`);
      gesten.push(g);
    });
  }
  const ids = new Map();
  for (const g of gesten) if (g && g.id) ids.set(g.id, (ids.get(g.id) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) fehler.push(`id en double (${n} fois) : ${id}`);
  const parId = new Map(gesten.filter((g) => g && g.id).map((g) => [g.id, g]));
  for (const g of gesten) for (const v of (g && Array.isArray(g.nach) && g.nach) || []) {
    const vor = parId.get(v);
    if (!vor) fehler.push(`[${g.id}] nach renvoie à un geste absent : ${v}`);
    else if (vor.uhr > g.uhr) fehler.push(`[${g.id}] nach renvoie à un geste plus tardif : ${v}`);
  }
  return { gesten, fehler };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { gesten, fehler } = liesDrehbuch(process.argv[2] || DREHBUCH_DIR);
  for (const x of fehler) console.error(x);
  console.log(`LAUF 4 · geste-schema : ${gesten.length} gestes lus, ${fehler.length} faute(s).`);
  process.exit(fehler.length ? 1 : 0);
}
