// ============================================================
//  LE CONDUCTEUR DE LA SEQUENCE FINALE DU BLOC BE (24.09.2026).
//
//  POURQUOI IL EXISTE. Ordre de Wilfrid du 24.09, 04 h 30 : « fais tout pour
//  avoir 100 % de Seitenabdeckung ». Une vingtaine de fonctions des 469 ne
//  se prouvent qu en detruisant le monde de la campagne VT2609 (restaurer,
//  vider le Verlauf, remettre les tableaux a zero, liberer le stockage des
//  LN, rouvrir septembre, basculer la Sperrregel de toute la maison...).
//  Wilfrid a leve le 23.09 l ordre du 13.09 (« ne pas effacer les donnees
//  de test ») pour UNE sequence, sur le staging SEULEMENT :
//
//      photo A  ->  gestes irreversibles ou destructeurs  ->  restauration de A
//
//  Les branches armees des lots sont ecrites et commitees (master-1..-4,
//  verwaltung-1/-2, et celles que d autres agents ajoutent). Ce qui manquait,
//  c est celui qui les joue dans le bon ordre, une a une, en relisant chaque
//  verdict, et qui ne quitte JAMAIS la fenetre sans avoir tente le retour.
//
//  CE QU IL FAIT, DANS CET ORDRE.
//   1. Il lit le plan : docs/AUTOPILOT/VT2609/BE-SCHLUSS.json (le squelette
//      master et verwaltung) plus les fragments des autres agents,
//      docs/AUTOPILOT/VT2609/BE-SCHLUSS.d/*.json. Il les FUSIONNE par regle
//      (`ordnen`) et les VALIDE (`planPruefen`, la meme fonction que le banc
//      v10.be-schluss) : une etape mal placee, une ancre inconnue, une
//      variable interdite, une adresse qui n est pas le staging, et rien ne
//      se joue.
//   2. `--liste` montre chaque etape, ses variables, et l EMPREINTE du plan.
//      Jouer exige `--ja-ich-will <empreinte>` : on ne joue que le plan
//      qu on a lu. Un fragment arrive entre la liste et le lancement change
//      l empreinte, et le conducteur refuse.
//   3. Il refuse de tourner si un autre jeu d ecran vit (be-treiben, be-lauf,
//      schirm.mjs, spielen.mjs, un autre be-schluss) ou si l hote n est pas
//      le staging, et il lit le build servi contre BE-BUILD.txt.
//   4. Il joue chaque etape par UN `be-lauf` separe
//      (`--profil X --anker Y --register-nur PASS,FAIL --ausgabe <fichier>`),
//      avec les variables de CETTE etape seulement : toute variable JOSAN_BE_*
//      heritee du shell est retiree, pour qu un armement oublie dans la
//      console n arme pas l etape d a cote. L hote est force au staging.
//   5. Apres chaque etape, il relit la ligne ecrite (`--ausgabe`, la ligne
//      entiere, `lu` compris) : un PASS depend de la relecture faite par la
//      recette, jamais d un code de sortie.
//   6. Il tient un journal : docs/AUTOPILOT/VT2609/BE-BEFUNDE/schluss-<date>.jsonl
//      (etape, commande, statut, grund), et l etat partage de la sequence
//      dans SEQUENZ-STAND.json (_master-gemeinsam.mjs : chemin et empreinte de
//      la photo A), sous la cle `schluss`.
//
//  LES TROIS REGLES QUI NE SE DISCUTENT PAS.
//   A. PAS DE PHOTO A, PAS DE SEQUENCE. Sans `lu.photo_a.sequenz_bereit ===
//      true`, un fichier d etat qui nomme la meme empreinte et
//      `photoAusStand({ fuerZerstoerung: true })`, on s arrete (code 4) :
//      rien n a ete touche.
//   B. UN FAIL DANS LA FENETRE ARRETE LA FENETRE (code 4), sauf `--weiter`.
//      Mais des qu une etape qui ecrit a ete lancee apres la photo A, on ne
//      sort JAMAIS sans avoir tente la restauration : elle est le retour. Elle
//      se joue apres un FAIL, apres une coupure, apres un autre jeu d ecran
//      surgi en route, et le journal le dit.
//   C. LA RESTAURATION SE JOUE DEUX FOIS, PUIS LE RETOUR. Le premier passage
//      rend A ; le second fait naitre un point de retour ↩ qui ramene a une
//      maison DEJA rendue a A, de sorte que « Letzte Wiederherstellung
//      rueckgaengig » se prouve sans ramener la maison detruite. Si le premier
//      echoue, le second en est la reprise et le retour n est pas joue. Si le
//      retour echoue, une restauration de A de plus repare. Si rien ne rend
//      A : ALARME (code 5), et la marche a suivre a la main.
//
//  CE QU IL NE FAIT PAS. Il ne juge aucune fonction : la recette decide PASS,
//  FAIL ou BLOCKED sur ce que l ecran RELIT. Il ne touche jamais la
//  production, ne tape aucun mot de passe, n ecrit aucune adresse dans le
//  depot (l adresse d une invitation vient du pupitre), et n assouplit
//  aucune garde : les variables qui en relachent une (plafond d age de la
//  photo, date de cloture de septembre, fichier de photo impose) sont
//  interdites au plan et retirees de l environnement.
//
//  CODES DE SORTIE
//    0  sequence complete, toutes les etapes PASS (un premier temps « spielen »
//       rendu BLOCKED compte quand son second temps « nachlesen » est PASS)
//    1  sequence complete et maison rendue, mais tout n est pas PASS
//    2  usage : plan invalide, empreinte absente ou perimee
//    3  refus avant d agir : autre jeu d ecran, hote, build, detection
//       impossible (ou, en cours de route, build change AVANT tout geste)
//    4  arret sur un FAIL (la restauration a ete jouee si la fenetre avait ecrit)
//    5  ALARME : la maison n est peut-etre pas rendue a la photo A
//
//  USAGE
//    node scripts/v10/kampagne/be-schluss.mjs --liste
//    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte>
//    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --weiter
//    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --nur-restauration
//    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --nur-nachlesen
//  Voir docs/AUTOPILOT/VT2609/BE-SCHLUSS.md.
// ============================================================
import { spawnSync } from "node:child_process";
import { readFileSync, appendFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { schonGespielt } from "./be-lauf.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");
const VT = join(REPO, "docs", "AUTOPILOT", "VT2609");
export const SCHLUSS_DATEI = join(VT, "BE-SCHLUSS.json");
export const FRAGMENT_ORDNER = join(VT, "BE-SCHLUSS.d");
const PLAN_DATEI = join(VT, "BE-PLAN.json");
const LOSE_DATEI = join(VT, "BE-LOSE.json");
const BUILD_DATEI = join(VT, "BE-BUILD.txt");
const BEFUNDE = join(VT, "BE-BEFUNDE");
/** docs/AUTOPILOT/local/ est ignore par git : les sorties de be-lauf y restent. */
const AUSGABE_ORDNER = join(REPO, "docs", "AUTOPILOT", "local", "schluss");
const BE_LAUF = join(ICI, "be-lauf.mjs");
const MASTER_GEMEINSAM = join(REPO, "scripts", "v10", "schirm", "proben", "be", "_master-gemeinsam.mjs");

// ------------------------------------------------------------
//  L HOTE : LE STAGING, ET LUI SEUL
// ------------------------------------------------------------
/** La meme adresse que be-treiben (URL) et _master-gemeinsam (STAGING_HOST) ;
 *  le lancement verifie que les deux s accordent avant de jouer. */
export const STAGING_URL = "https://josan-app-staging.josan-cockpit.workers.dev";
export const STAGING_HOST = new URL(STAGING_URL).host;

/** Chaque adresse http(s) qu un texte porte : son hote doit etre le staging. */
export function fremdeHosts(text) {
  const aus = [];
  const re = /https?:\/\/([^/\s"'`<>)]+)/gi;
  let m;
  while ((m = re.exec(String(text || "")))) {
    const host = m[1].toLowerCase().replace(/:\d+$/, "");
    if (host !== STAGING_HOST) aus.push(host);
  }
  return [...new Set(aus)];
}
/** Le domaine de la production (et ses sous-domaines), reconnu pour etre
 *  REFUSE : aucune etape du plan ne peut le nommer. */
const PRODUKTION = /josan-cockpit\.de(?![a-z0-9-])/i;
export const nenntProduktion = (text) => PRODUKTION.test(String(text || "")) || fremdeHosts(text).length > 0;

// ------------------------------------------------------------
//  LE PLAN IMPOSE DU MASTER
// ------------------------------------------------------------
export const PHOTO = "master-backup-herunterladen";
/** Les destructeurs du master, dans l ordre impose : la reouverture de
 *  septembre et son point de retour d abord (la reouverture exige que le
 *  panneau de septembre rende les chiffres de A : il faut le lire AVANT que
 *  les tableaux soient vides), le stockage, les chantiers orphelins (avant
 *  la remise a zero, qui viderait ce qu ils balaient), les tableaux, et le
 *  Verlauf en DERNIER (il porte la preuve des autres). */
export const ZERSTOERER = [
  "master-mois-reouvrir", "master-backup-mois-reouvert", "master-speicher-freigeben",
  "master-baustellen-waisen", "master-dashboards-zuruecksetzen", "master-protokolle-leeren",
];
export const RESTAURER = "master-backup-restaurer";
export const RUECKGAENGIG = "master-backup-rueckgaengig";
/** La restauration : deux passages, puis le retour. */
export const RESTAURATION = [RESTAURER, RESTAURER, RUECKGAENGIG];
export const KONTROLLE = ["master-lupe-datei"];
/** Les ancres que cette fenetre ne joue JAMAIS : la sortie d usine vide
 *  aussi ce que la photo ne rend pas (et rouvrirait septembre), le backfill
 *  SUPPRIME des lignes serveur que la photo du magasin ne porte pas. */
export const NIE_ANKER = ["master-werksreset", "master-backfill-tables"];
/** L armement exact de chaque etape fixe. Ni plus, ni moins. */
export const PFLICHT_ENV = {
  [PHOTO]: {},
  "master-mois-reouvrir": { JOSAN_BE_MONAT_OEFFNEN_SEPT: "1" },
  "master-backup-mois-reouvert": { JOSAN_BE_MONAT_RUECKGAENGIG: "1" },
  "master-speicher-freigeben": { JOSAN_BE_SPEICHER_FREIGEBEN: "1" },
  "master-baustellen-waisen": { JOSAN_BE_BAUSTELLEN_WAISEN: "1" },
  "master-dashboards-zuruecksetzen": { JOSAN_BE_DASHBOARDS_RESET: "1" },
  "master-protokolle-leeren": { JOSAN_BE_PROTOKOLLE_LEEREN: "1" },
  [RESTAURER]: { JOSAN_BE_BACKUP_WIEDERHERSTELLEN: "1" },
  [RUECKGAENGIG]: { JOSAN_BE_WIEDERHERSTELLUNG_RUECKGAENGIG: "1" },
  "master-lupe-datei": {},
};
/** Les variables qu aucune etape ne pose. Werksreset, backfill, v2-Rollen :
 *  jamais dans cette fenetre. JOSAN_V10_URL : l hote est force par le
 *  conducteur. Les quatre suivantes RELACHERAIENT une garde des lots master
 *  (photo imposee, dossier different d une etape a l autre, plafond d age,
 *  date de cloture) ; la demo globale est un objet du monde que la sequence
 *  n eteint pas. Une adresse (*_EMAIL) ne s ecrit jamais dans le depot. */
export const NIE_ENV = [
  "JOSAN_BE_WERKSRESET", "JOSAN_BE_BACKFILL", "JOSAN_BE_V2ROLLEN", "JOSAN_BE_MONAT_SCHLIESSEN",
  "JOSAN_V10_URL", "JOSAN_BE_BACKUP_DATEI", "JOSAN_BE_BACKUP_ORDNER", "JOSAN_BE_SICHERUNG_MAX_STUNDEN",
  "JOSAN_BE_SEPT_GESCHLOSSEN_AM", "JOSAN_BE_DEMO_AUS",
];
const ENV_NAME = /^JOSAN_(BE|V10)_[A-Z0-9_]+$/;
const PHASE_ENV = "JOSAN_V10_SCHLUSSSEQUENZ";
const ROLLEN = ["photo", "geste", "zerstoerer", "restauration", "nachlesen", "kontrolle"];
const FIX_ROLLE = new Map([[PHOTO, "photo"], ...ZERSTOERER.map((a) => [a, "zerstoerer"]),
  [RESTAURER, "restauration"], [RUECKGAENGIG, "restauration"], ...KONTROLLE.map((a) => [a, "kontrolle"])]);

// ------------------------------------------------------------
//  CE QU UNE ETAPE ECRIT : LE MAGASIN, OU AU DEHORS
// ------------------------------------------------------------
/** « magasin » : le magasin de la maison (state:*, file:*, plan:*, app:*),
 *  que la photo A porte et que la restauration rend. « hors » : ce qu aucune
 *  restauration ne reprend (un compte dans l Auth, un e-mail, le stockage
 *  local du navigateur). « rien » : une lecture. Chaque element de
 *  `schreibt` commence par « magasin », « hors-magasin », « rien », ou par
 *  une cle du magasin ; sinon « inconnu », et le plan est refuse. */
export function klasse(schreibt) {
  const liste = (Array.isArray(schreibt) ? schreibt : [schreibt])
    .map((s) => String(s == null ? "" : s).trim()).filter(Boolean);
  if (!liste.length) return "inconnu";
  const art = (s) => {
    const k = s.toLowerCase();
    if (/^hors-magasin\b/.test(k)) return "hors";
    if (/^magasin\b/.test(k) || /^(state|file|plan|app):/.test(k)) return "magasin";
    if (/^rien\b/.test(k)) return "rien";
    return "inconnu";
  };
  const arten = liste.map(art);
  if (arten.includes("inconnu")) return "inconnu";
  if (arten.includes("hors")) return "hors";
  if (arten.includes("magasin")) return "magasin";
  return "rien";
}

/** Le role d une etape. Le squelette le porte ; un fragment l omet : son
 *  etape est un « geste » de la fenetre, ou une « nachlesen » d apres la
 *  restauration, selon `vor`. */
export function rolleVon(s) {
  if (s && s.rolle) return s.rolle;
  return s && s.vor === "nachlesen" ? "nachlesen" : "geste";
}
const phaseVon = (s) => String((s && s.env && s.env[PHASE_ENV]) || "");
const schluessel = (s) => `${s.profil}:${s.anker}`;

// ------------------------------------------------------------
//  LECTURE ET FUSION
// ------------------------------------------------------------
/** Le squelette et les fragments, tels quels. Un fichier illisible est une
 *  ERREUR du plan, jamais un fichier ignore. */
export function schlussLesen({ datei = SCHLUSS_DATEI, ordner = FRAGMENT_ORDNER } = {}) {
  const fehler = [];
  let basis = [];
  try {
    const j = JSON.parse(readFileSync(datei, "utf8"));
    basis = Array.isArray(j) ? j : (j && j.schritte);
    if (!Array.isArray(basis)) { fehler.push(`${datei} : aucune liste « schritte »`); basis = []; }
  } catch (e) { fehler.push(`${datei} illisible : ${String((e && e.message) || e).slice(0, 160)}`); }
  const fragmente = [];
  if (existsSync(ordner)) {
    for (const name of readdirSync(ordner).filter((n) => n.endsWith(".json")).sort()) {
      try {
        const j = JSON.parse(readFileSync(join(ordner, name), "utf8"));
        const s = Array.isArray(j) ? j : (j && j.schritte);
        if (!Array.isArray(s)) { fehler.push(`fragment ${name} : aucune liste « schritte »`); continue; }
        fragmente.push({ name, schritte: s });
      } catch (e) { fehler.push(`fragment ${name} illisible : ${String((e && e.message) || e).slice(0, 160)}`); }
    }
  }
  return { basis, fragmente, fehler };
}

/** Squelette puis fragments (par nom de fichier), chaque etape marquee de sa source. */
export function zusammenfuehren(basis, fragmente = []) {
  return [
    ...(basis || []).map((s) => ({ ...s, quelle: "BE-SCHLUSS.json" })),
    ...fragmente.flatMap((f) => (f.schritte || []).map((s) => ({ ...s, quelle: `BE-SCHLUSS.d/${f.name}` }))),
  ];
}

/** Le contexte du plan : profil, page et lot de chaque ancre (BE-PLAN.json,
 *  BE-LOSE.json). Sans BE-LOSE, le lot vaut 0 : l ordre retombe sur la page. */
export function planKontext({ plan = PLAN_DATEI, lose = LOSE_DATEI } = {}) {
  const p = JSON.parse(readFileSync(plan, "utf8"));
  const profilVon = new Map(), pdfVon = new Map(), lotVon = new Map(), lotDatei = new Map();
  for (const z of p.zeilen || []) { profilVon.set(z.anker, z.profil); pdfVon.set(z.anker, Number(z.pdf) || 0); }
  if (existsSync(lose)) {
    for (const l of JSON.parse(readFileSync(lose, "utf8"))) {
      for (const a of l.anker || []) { lotVon.set(a.anker, Number(l.nr) || 0); lotDatei.set(a.anker, l.datei); }
    }
  }
  return { profilVon, pdfVon, lotVon, lotDatei };
}

/** LA REGLE DE FUSION, fonction pure. Rend les etapes dans l ordre ou elles
 *  se jouent :
 *   0 la photo A ;
 *   1 les gestes de la fenetre qui n ecrivent QUE dans le magasin (ou rien) ;
 *   2 les gestes qui ecrivent au dehors (irreversibles : si la fenetre
 *     s arrete sur un FAIL, ils n ont pas encore eu lieu) ;
 *   3 les destructeurs du master, dans l ordre de ZERSTOERER (ils viennent
 *     apres les gestes, qui ont besoin du monde entier) ;
 *   4 la restauration : restaurer, restaurer, rueckgaengig ;
 *   5 les relectures d apres restauration, dans l ordre de leur premier temps ;
 *   6 le controle final.
 *  Dans 1 et 2 : `rang` (defaut 0), puis lot par lot (profil dans l ordre de
 *  sa premiere apparition, numero de lot, page), puis l ordre d entree. */
export function ordnen(schritte, ktx = {}) {
  const pdfVon = ktx.pdfVon || new Map(), lotVon = ktx.lotVon || new Map();
  const stufe = (s) => {
    const r = rolleVon(s);
    if (r === "geste") return klasse(s.schreibt) === "hors" ? 2 : 1;
    return { photo: 0, zerstoerer: 3, restauration: 4, nachlesen: 5, kontrolle: 6 }[r] ?? 9;
  };
  const profilRang = new Map();
  for (const s of schritte) if (!profilRang.has(s.profil)) profilRang.set(s.profil, profilRang.size);
  const mit = schritte.map((s, i) => ({ s, i, st: stufe(s) }));
  const fenster = mit.filter((x) => x.st === 1 || x.st === 2).sort((a, b) => a.st - b.st
    || (Number(a.s.rang) || 0) - (Number(b.s.rang) || 0)
    || (profilRang.get(a.s.profil) - profilRang.get(b.s.profil))
    || ((lotVon.get(a.s.anker) || 0) - (lotVon.get(b.s.anker) || 0))
    || ((pdfVon.get(a.s.anker) || 0) - (pdfVon.get(b.s.anker) || 0))
    || a.i - b.i);
  const zer = mit.filter((x) => x.st === 3).sort((a, b) => ZERSTOERER.indexOf(a.s.anker) - ZERSTOERER.indexOf(b.s.anker) || a.i - b.i);
  const rest = mit.filter((x) => x.st === 4).sort((a, b) => (a.s.anker === RUECKGAENGIG) - (b.s.anker === RUECKGAENGIG) || a.i - b.i);
  const platz = new Map();
  fenster.forEach((x, k) => { if (!platz.has(schluessel(x.s))) platz.set(schluessel(x.s), k); });
  const nach = mit.filter((x) => x.st === 5).sort((a, b) => (platz.has(schluessel(a.s)) ? platz.get(schluessel(a.s)) : 1e9)
    - (platz.has(schluessel(b.s)) ? platz.get(schluessel(b.s)) : 1e9) || a.i - b.i);
  const kontrolle = mit.filter((x) => x.st === 6).sort((a, b) => KONTROLLE.indexOf(a.s.anker) - KONTROLLE.indexOf(b.s.anker) || a.i - b.i);
  const rest9 = mit.filter((x) => x.st === 9);
  return [...mit.filter((x) => x.st === 0), ...fenster, ...zer, ...rest, ...nach, ...kontrolle, ...rest9].map((x) => x.s);
}

// ------------------------------------------------------------
//  LA VALIDATION : la meme ici et au banc
// ------------------------------------------------------------
/** Rend la liste des fautes du plan ORDONNE (vide = jouable). `ktx.profilVon`
 *  (ancre -> profil, BE-PLAN.json) est obligatoire. */
export function planPruefen(schritte, ktx) {
  const f = [];
  const profilVon = (ktx && ktx.profilVon) || new Map();
  const wer = (s, i) => `etape ${i + 1} (${s && s.profil}:${s && s.anker}, ${(s && s.quelle) || "?"})`;
  if (!Array.isArray(schritte) || !schritte.length) return ["le plan est vide"];

  schritte.forEach((s, i) => {
    const w = wer(s, i);
    if (!s || typeof s !== "object") { f.push(`${w} : pas un objet`); return; }
    if (typeof s.profil !== "string" || typeof s.anker !== "string") { f.push(`${w} : profil et anker sont obligatoires`); return; }
    if (!profilVon.has(s.anker)) f.push(`${w} : ancre inconnue de BE-PLAN.json`);
    else if (profilVon.get(s.anker) !== s.profil) f.push(`${w} : l ancre appartient au profil « ${profilVon.get(s.anker)} » dans BE-PLAN.json`);
    if (NIE_ANKER.includes(s.anker)) f.push(`${w} : ${s.anker} ne se joue JAMAIS dans la fenetre de la sequence finale`);
    const r = rolleVon(s);
    if (!ROLLEN.includes(r)) f.push(`${w} : role « ${r} » inconnu (${ROLLEN.join(", ")})`);
    if (!["restauration", "nachlesen"].includes(s.vor)) f.push(`${w} : « vor » vaut « restauration » (avant la restauration) ou « nachlesen » (apres elle), pas « ${s.vor} »`);
    const vorSoll = ["nachlesen", "kontrolle"].includes(r) ? "nachlesen" : "restauration";
    if (s.vor && s.vor !== vorSoll) f.push(`${w} : un role « ${r} » se joue avec vor « ${vorSoll} »`);
    // Les roles fixes n appartiennent qu aux ancres fixes du master, et inversement.
    const fix = FIX_ROLLE.get(s.anker);
    if (fix && r !== fix) f.push(`${w} : ${s.anker} est une etape fixe de role « ${fix} », pas « ${r} »`);
    if (!fix && ["photo", "zerstoerer", "restauration", "kontrolle"].includes(r)) f.push(`${w} : le role « ${r} » est reserve aux etapes fixes du master (${[...FIX_ROLLE.keys()].join(", ")})`);
    if (String(s.warum || "").trim().length < 20) f.push(`${w} : « warum » doit dire pourquoi, en une phrase au moins`);
    if (klasse(s.schreibt) === "inconnu") f.push(`${w} : « schreibt » doit commencer par « magasin », « hors-magasin », « rien » ou une cle du magasin (state:, file:, plan:, app:)`);
    // Les variables.
    const env = s.env == null ? {} : s.env;
    if (typeof env !== "object" || Array.isArray(env)) f.push(`${w} : « env » est un objet { VARIABLE: "valeur" }`);
    else {
      for (const [k, v] of Object.entries(env)) {
        if (!ENV_NAME.test(k)) f.push(`${w} : variable « ${k} » hors du motif JOSAN_BE_* / JOSAN_V10_*`);
        if (NIE_ENV.includes(k)) f.push(`${w} : variable « ${k} » interdite au plan`);
        if (/_EMAIL$/.test(k)) f.push(`${w} : « ${k} » est une adresse : elle vient du pupitre (« pupitre »), jamais du depot`);
        if (typeof v !== "string") f.push(`${w} : ${k} doit etre une chaine`);
      }
      const ph = env[PHASE_ENV];
      if (ph != null && !["spielen", "nachlesen"].includes(ph)) f.push(`${w} : ${PHASE_ENV} vaut « spielen » ou « nachlesen »`);
      if (ph === "spielen" && r !== "geste") f.push(`${w} : ${PHASE_ENV}=spielen appartient a un geste de la fenetre`);
      if (ph === "nachlesen" && r !== "nachlesen") f.push(`${w} : ${PHASE_ENV}=nachlesen appartient a une relecture d apres restauration`);
      if (r === "nachlesen" && ph !== "nachlesen") f.push(`${w} : une relecture d apres restauration porte ${PHASE_ENV}=nachlesen`);
      if (r === "geste" && ph !== "spielen" && !Object.entries(env).some(([k, v]) => /^JOSAN_BE_/.test(k) && v === "1")) {
        f.push(`${w} : un geste de la fenetre qui n arme rien (ni ${PHASE_ENV}=spielen ni JOSAN_BE_*=1) n a rien a y faire`);
      }
      if (fix && PFLICHT_ENV[s.anker] && JSON.stringify(sortiert(env)) !== JSON.stringify(sortiert(PFLICHT_ENV[s.anker]))) {
        f.push(`${w} : l etape fixe porte exactement ${JSON.stringify(PFLICHT_ENV[s.anker])}, pas ${JSON.stringify(env)}`);
      }
    }
    for (const feld of ["pupitre", "pupitre_optional"]) {
      if (s[feld] == null) continue;
      if (!Array.isArray(s[feld])) { f.push(`${w} : « ${feld} » est une liste de noms de variables`); continue; }
      for (const k of s[feld]) {
        if (!ENV_NAME.test(String(k))) f.push(`${w} : ${feld} « ${k} » hors du motif JOSAN_BE_* / JOSAN_V10_*`);
        if (NIE_ENV.includes(k) || k === PHASE_ENV) f.push(`${w} : ${feld} « ${k} » interdit`);
      }
    }
    if (s.spieler != null && !/^[a-z0-9-]+$/.test(String(s.spieler))) f.push(`${w} : « spieler » est un nom de joueur (m01, chefin...)`);
    if (s.tag != null && !/^\d{4}-\d{2}-\d{2}$/.test(String(s.tag))) f.push(`${w} : « tag » est une date AAAA-MM-JJ`);
    if (s.uhr != null && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?([+-]\d{2}:\d{2}|Z)$/.test(String(s.uhr))) f.push(`${w} : « uhr » est une heure ISO avec fuseau`);
    for (const feld of ["cap_min", "rang"]) if (s[feld] != null && !(Number.isFinite(Number(s[feld])) && Number(s[feld]) >= 0)) f.push(`${w} : « ${feld} » est un nombre positif`);
    if (nenntProduktion(JSON.stringify(s))) f.push(`${w} : l etape nomme un hote qui n est pas le staging (${fremdeHosts(JSON.stringify(s)).join(", ") || "la production"})`);
  });

  // L ORDRE IMPOSE.
  const rollen = schritte.map((s) => rolleVon(s || {}));
  const idx = (pred) => schritte.map((s, i) => (pred(s, i) ? i : -1)).filter((i) => i >= 0);
  const photos = idx((s) => s && s.anker === PHOTO);
  if (photos.length !== 1 || photos[0] !== 0) f.push(`la photo A (${PHOTO}) est la PREMIERE etape, une seule fois`);
  const zer = idx((s) => s && ZERSTOERER.includes(s.anker));
  const zerAnker = zer.map((i) => schritte[i].anker);
  if (JSON.stringify(zerAnker) !== JSON.stringify(ZERSTOERER)) f.push(`les destructeurs du master sont exactement, dans cet ordre : ${ZERSTOERER.join(" > ")} (lu : ${zerAnker.join(" > ") || "aucun"})`);
  const rest = idx((s) => s && (s.anker === RESTAURER || s.anker === RUECKGAENGIG));
  const restAnker = rest.map((i) => schritte[i].anker);
  if (JSON.stringify(restAnker) !== JSON.stringify(RESTAURATION)) f.push(`la restauration est exactement ${RESTAURATION.join(" > ")} (lu : ${restAnker.join(" > ") || "aucune"})`);
  const kon = idx((s) => s && KONTROLLE.includes(s.anker));
  if (kon.length !== KONTROLLE.length || kon[kon.length - 1] !== schritte.length - 1) f.push(`le controle final (${KONTROLLE.join(", ")}) est la DERNIERE etape`);
  const reihe = { photo: 0, geste: 1, zerstoerer: 2, restauration: 3, nachlesen: 4, kontrolle: 5 };
  for (let i = 1; i < schritte.length; i++) {
    if ((reihe[rollen[i]] ?? 9) < (reihe[rollen[i - 1]] ?? 9)) {
      f.push(`etape ${i + 1} (${schluessel(schritte[i])}, ${rollen[i]}) vient apres une etape « ${rollen[i - 1]} » : l ordre est photo > gestes > destructeurs > restauration > relectures > controle`);
    }
  }
  // Les gestes : ceux qui n ecrivent que dans le magasin d abord.
  const gesten = idx((s) => rolleVon(s || {}) === "geste");
  let horsGesehen = false;
  for (const i of gesten) {
    const k = klasse(schritte[i].schreibt);
    if (k === "hors") horsGesehen = true;
    else if (horsGesehen) f.push(`etape ${i + 1} (${schluessel(schritte[i])}) n ecrit que dans le magasin mais vient apres un geste qui ecrit au dehors`);
  }
  // Doublons et paires.
  const gesehen = new Map();
  schritte.forEach((s, i) => {
    if (!s || s.anker === RESTAURER) return;
    const k = `${schluessel(s)}|${rolleVon(s)}|${phaseVon(s)}`;
    if (gesehen.has(k)) f.push(`etape ${i + 1} (${schluessel(s)}) double l etape ${gesehen.get(k) + 1}`);
    else gesehen.set(k, i);
  });
  schritte.forEach((s, i) => {
    if (rolleVon(s || {}) !== "nachlesen") return;
    const partner = schritte.findIndex((t) => t && rolleVon(t) === "geste" && schluessel(t) === schluessel(s) && phaseVon(t) === "spielen");
    if (partner < 0 || partner > i) f.push(`etape ${i + 1} (${schluessel(s)}) relit un premier temps qui n est pas joue avant elle (${PHASE_ENV}=spielen, meme profil et meme ancre)`);
  });
  return f;
}
const sortiert = (o) => Object.fromEntries(Object.entries(o || {}).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

/** L empreinte du plan ordonne : ce qui se joue, et avec quoi. */
export function fingerabdruck(schritte) {
  const kern = schritte.map((s) => ({ profil: s.profil, anker: s.anker, rolle: rolleVon(s), env: sortiert(s.env), vor: s.vor,
    pupitre: s.pupitre || [], pupitre_optional: s.pupitre_optional || [], spieler: s.spieler || null, tag: s.tag || null,
    uhr: s.uhr || null, cap_min: s.cap_min ?? null, nur_offen: !!s.nur_offen }));
  return createHash("sha256").update(JSON.stringify(kern)).digest("hex").slice(0, 12);
}

// ------------------------------------------------------------
//  UNE ETAPE : SA COMMANDE, SON ENVIRONNEMENT, SA LIGNE
// ------------------------------------------------------------
/** Les arguments de be-lauf pour une etape (seulement des drapeaux que
 *  be-lauf connait ; `--ohne-vorspiel` n existe que dans be-treiben). */
export function befehlFuer(s, ausgabe, beLauf = BE_LAUF) {
  const argv = [beLauf, "--profil", s.profil, "--anker", s.anker, "--register-nur", "PASS,FAIL", "--ausgabe", ausgabe];
  if (s.spieler) argv.push("--spieler", s.spieler);
  if (s.tag) argv.push("--tag", s.tag);
  if (s.uhr) argv.push("--uhr", s.uhr);
  return argv;
}

/** Les variables du pupitre qu une etape exige et qui manquent. */
export const fehlendePupitre = (s, basis = process.env) =>
  (s.pupitre || []).filter((k) => basis[k] == null || String(basis[k]).trim() === "");

/** L environnement d UNE etape. Du shell, on garde tout SAUF les armements
 *  (JOSAN_BE_*, hors JOSAN_BE_BACKUP_ORDNER qui doit valoir la meme chose a
 *  chaque etape), la phase de sequence et l hote ; puis les variables du
 *  pupitre que l etape nomme ; puis celles de l etape ; puis l hote, force. */
export function umgebungFuer(s, basis = process.env) {
  const env = {};
  for (const [k, v] of Object.entries(basis)) {
    if (/^JOSAN_BE_/i.test(k) && k.toUpperCase() !== "JOSAN_BE_BACKUP_ORDNER") continue;
    if (/^JOSAN_V10_(SCHLUSSSEQUENZ|URL)$/i.test(k)) continue;
    env[k] = v;
  }
  for (const k of [...(s.pupitre || []), ...(s.pupitre_optional || [])]) {
    if (basis[k] != null && String(basis[k]).trim() !== "") env[k] = String(basis[k]);
  }
  Object.assign(env, s.env || {});
  env.JOSAN_V10_URL = STAGING_URL;
  return env;
}

/** La commande telle que le journal la garde : les variables de l etape en
 *  clair, celles du pupitre MASQUEES (une adresse n entre pas au depot). */
export function befehlText(s, argv) {
  const vars = Object.entries(s.env || {}).map(([k, v]) => `${k}=${v}`);
  for (const k of [...(s.pupitre || []), ...(s.pupitre_optional || [])]) vars.push(`${k}=<pupitre>`);
  const rel = argv.slice(1).map((a) => (/[\s"]/.test(a) ? JSON.stringify(a) : a));
  return [...vars, "node scripts/v10/kampagne/be-lauf.mjs", ...rel].join(" ");
}

/** La ligne de verdict de l ancre dans la sortie de be-lauf, ou null. Une
 *  ligne plus vieille que le lancement n est pas le verdict de ce lancement. */
export function zeileAus(datei, anker, seitIso = null) {
  let arr;
  try { arr = JSON.parse(readFileSync(datei, "utf8")); } catch { return null; }
  if (!Array.isArray(arr)) return null;
  const z = arr.find((x) => x && ((x.ref && x.ref.anker) === anker || (Array.isArray(x.be) && x.be[0] === anker)));
  if (!z) return null;
  if (seitIso && String(z.zeit || "") < seitIso) return null;
  return z;
}

/** Ce que le conducteur fait d une ligne. PASS : on continue. BLOCKED : le
 *  geste n a pas eu lieu (ou attend son second temps), on continue. FAIL,
 *  « OHNE », ou aucune ligne : la fenetre s arrete (sauf --weiter). */
export function urteil(zeile) {
  if (!zeile) return { statut: "AUCUNE LIGNE", halt: true, grund: "be-lauf n a ecrit aucune ligne de verdict pour cette ancre (coupe au cap, jete avant d ecrire, ou sortie illisible)" };
  const st = String(zeile.statut || "");
  const grund = String(zeile.grund || "");
  if (st === "PASS") return { statut: "PASS", halt: false, grund };
  if (st === "BLOCKED") return { statut: "BLOCKED", halt: false, grund };
  if (st === "FAIL") return { statut: "FAIL", halt: true, grund };
  return { statut: st || "OHNE", halt: true, grund: grund || "la recette n a rendu aucun verdict" };
}

/** LA PHOTO A EST-ELLE LE FILET ? Trois temoins, et tous doivent dire oui :
 *  la ligne (PASS, `lu.photo_a.sequenz_bereit === true`, fichier d etat
 *  ecrit), le fichier d etat (meme empreinte, meme fichier, bereit, staging),
 *  et `photoAusStand({ fuerZerstoerung: true })` (empreinte recalculee sur le
 *  disque, fraicheur). */
export function photoUrteil(zeile, stand, filet) {
  const u = urteil(zeile);
  if (u.statut !== "PASS") return { ok: false, grund: `la photo A n est pas prise : ${u.statut}${u.grund ? ` : ${u.grund.slice(0, 400)}` : ""}` };
  const p = zeile.lu && zeile.lu.photo_a;
  if (!p) return { ok: false, grund: "PASS sans lu.photo_a : la ligne ne dit pas quelle photo a ete prise" };
  if (p.sequenz_bereit !== true) {
    return { ok: false, grund: `la photo A ne couvre pas la sequence (lu.photo_a.sequenz_bereit = ${JSON.stringify(p.sequenz_bereit)}) : ${p.sequenz_bereit_grund || "motif non ecrit"}` };
  }
  if (p.stand_geschrieben !== true) return { ok: false, grund: `le fichier d etat de la sequence n a pas ete ecrit : ${p.stand_fehler || "motif non ecrit"}` };
  if (!stand) return { ok: false, grund: "SEQUENZ-STAND.json ne se relit pas apres la photo" };
  if (stand.sha256 !== p.sha256 || stand.datei !== p.datei) {
    return { ok: false, grund: `le fichier d etat nomme ${String(stand.datei)} (${String(stand.sha256 || "").slice(0, 16)}…) et la ligne ${String(p.datei)} (${String(p.sha256 || "").slice(0, 16)}…) : ce n est pas la meme photo` };
  }
  if (stand.bereit !== true) return { ok: false, grund: `le fichier d etat dit la photo non prete : ${stand.bereit_grund || "motif non ecrit"}` };
  if (stand.host !== STAGING_HOST) return { ok: false, grund: `la photo a ete prise sur « ${stand.host} », pas sur le staging` };
  if (!filet || !filet.ok) return { ok: false, grund: `photoAusStand refuse la photo comme filet : ${(filet && filet.grund) || "?"}` };
  return { ok: true, datei: p.datei, sha: p.sha256 };
}

/** AVANT DE RESTAURER : la photo du fichier d etat est-elle ENCORE la photo A
 *  de cette sequence ? Une autre prise entre-temps (un geste qui aurait
 *  retelecharge) ferait restaurer la maison detruite. */
export function filetUrteil(stand, filet) {
  const a = stand && stand.schluss && stand.schluss.photo_sha;
  if (!a) return { ok: false, grund: "le fichier d etat ne porte pas l empreinte de la photo A de cette sequence (schluss.photo_sha)" };
  if (stand.sha256 !== a) {
    return { ok: false, grund: `le fichier d etat nomme une autre photo (${String(stand.sha256 || "").slice(0, 16)}…) que la photo A de la sequence (${String(a).slice(0, 16)}…) : la restaurer ne rendrait pas A` };
  }
  if (!filet || !filet.ok) return { ok: false, grund: (filet && filet.grund) || "la photo A ne se relit pas" };
  return { ok: true };
}

/** UNE SEQUENCE D AVANT EST-ELLE RESTEE OUVERTE ? Une fenetre qui a ecrit
 *  apres sa photo A et n a pas ete rendue (conducteur tue, alarme). Relancer
 *  la sequence entiere prendrait alors une NOUVELLE photo, celle de la maison
 *  detruite, et elle deviendrait le filet : on refuse, et on dit le chemin
 *  (--nur-restauration). Rend null quand rien ne reste ouvert. */
export function offeneSequenz(stand) {
  const s = stand && stand.schluss;
  if (!s || !s.beruehrt || s.restauriert) return null;
  return `la sequence ${s.lauf || "?"} a ecrit apres sa photo A (${s.erster_schritt || "?"}, ${s.beruehrt_am || "?"}) et la maison n a pas ete rendue`
    + `${s.alarm ? ` (alarme : ${s.alarm})` : ""}. D abord : node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will <empreinte> --nur-restauration`;
}

/** Le carnet qu un premier temps « spielen » laisse a son second temps
 *  (_verwaltung-gemeinsam.mjs#notizPfad, meme regle de nom). */
export const carnetPfad = (anker, repo = REPO) =>
  join(repo, "scripts", "v10", "tmp", `schluss-${String(anker).replace(/[^a-z0-9-]/gi, "_")}.json`);

// ------------------------------------------------------------
//  UN SEUL JEU D ECRAN
// ------------------------------------------------------------
const JEU = /(?:^|[\\/\s"'])(be-treiben|be-lauf|be-schluss|schirm|spielen)\.mjs(?=$|[\s"'])|kampagne[\\/](tag)\.mjs(?=$|[\s"'])/i;
/** Les autres jeux d ecran parmi `prozesse` ([{ pid, cmd }]), sans `eigene`. */
export function fremdeSpiele(prozesse, eigene = []) {
  const aus = [];
  for (const p of prozesse || []) {
    if (eigene.map(Number).includes(Number(p.pid))) continue;
    const m = JEU.exec(String(p.cmd || ""));
    if (m) aus.push({ pid: Number(p.pid), was: `${m[1] || m[2]}.mjs`, cmd: String(p.cmd).slice(0, 220) });
  }
  return aus;
}

/** Les processus node de la machine, ou null quand on ne sait pas les lire.
 *  TEMOIN POSITIF : la liste doit contenir ce processus-ci ; sinon la lecture
 *  ne voit pas tout (paquet MSIX, droits) et on ne conclut pas « personne ». */
export function prozesseLesen() {
  let liste;
  if (process.platform === "win32") {
    const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command",
      "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress"],
    { encoding: "utf8", timeout: 90000, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
    if (r.error || r.status !== 0) return null;
    let j;
    try { j = JSON.parse(String(r.stdout || "").trim() || "null"); } catch { return null; }
    liste = (Array.isArray(j) ? j : j ? [j] : []).map((x) => ({ pid: Number(x.ProcessId), cmd: String(x.CommandLine || "") }));
  } else {
    const r = spawnSync("ps", ["-eo", "pid=,args="], { encoding: "utf8", timeout: 30000, maxBuffer: 16 * 1024 * 1024 });
    if (r.error || r.status !== 0) return null;
    liste = String(r.stdout || "").split("\n").map((l) => /^\s*(\d+)\s+(.*)$/.exec(l)).filter(Boolean)
      .map((m) => ({ pid: Number(m[1]), cmd: m[2] }));
  }
  return liste.some((p) => p.pid === process.pid) ? liste : null;
}

// ------------------------------------------------------------
//  LE DEROULE, fonction a effets INJECTES (le banc les simule)
// ------------------------------------------------------------
/** io :
 *   spiele(s, { nr, zusatz }) -> { zeile, exit, dauer_s, abgeschnitten, befehl }
 *   fremde() -> [] | [..] | null          (null : on ne sait pas)
 *   warteAufRuhe() -> [] | [..] | null    (attend qu un autre jeu se termine)
 *   buildGleich() -> true | false | null  (le build servi est-il toujours celui du depart ?)
 *   standLesen() -> objet | null ; photoFilet({ fuerZerstoerung }) -> { ok, grund }
 *   standSchluss(patch, { neu })          (fusionne dans SEQUENZ-STAND.json > schluss ; neu : remplace)
 *   schonPass(s) -> bool                  (dernier verdict du registre PASS)
 *   pupitreFehlt(s) -> [noms]             (variables du pupitre absentes)
 *   log(ereignis)
 *  optionen : { weiter, modus: "voll" | "restauration" | "nachlesen", lauf }
 *  Rend { code, bilan, beruehrt, restauriert, abbruch, alarm }. */
export function sequenzSpielen(schritte, io, { weiter = false, modus = "voll", lauf = "?" } = {}) {
  const bilan = [];
  const photo = schritte.find((s) => rolleVon(s) === "photo");
  const fenster = schritte.filter((s) => ["geste", "zerstoerer"].includes(rolleVon(s)));
  const restaurer = schritte.filter((s) => s.anker === RESTAURER && rolleVon(s) === "restauration");
  const rueck = schritte.find((s) => s.anker === RUECKGAENGIG);
  const nach = schritte.filter((s) => ["nachlesen", "kontrolle"].includes(rolleVon(s)));
  const nrVon = new Map(schritte.map((s, i) => [s, i + 1]));
  let beruehrt = modus === "restauration", restauriert = modus === "nachlesen", abbruch = null, alarm = null;

  const spiel = (s, zusatz = null) => {
    const nr = nrVon.get(s);
    let r;
    try { r = io.spiele(s, { nr, zusatz }) || {}; }
    catch (x) { r = { zeile: null, befehl: null, fehler: String((x && x.message) || x).slice(0, 300) }; }
    const u = urteil(r.zeile);
    if (r.fehler) u.grund = `le lancement de be-lauf a jete : ${r.fehler}`;
    const e = { nr, schritt: schluessel(s), rolle: rolleVon(s), zusatz, statut: u.statut, halt: u.halt, grund: u.grund,
      befehl: r.befehl || null, exit: r.exit ?? null, dauer_s: r.dauer_s ?? null, abgeschnitten: !!r.abgeschnitten, zeile: r.zeile || null };
    bilan.push(e);
    io.log({ art: "schritt", lauf, nr, schritt: e.schritt, rolle: e.rolle, zusatz, commande: e.befehl, statut: e.statut,
      grund: e.grund.slice(0, 600), exit: e.exit, dauer_s: e.dauer_s, abgeschnitten: e.abgeschnitten });
    if (io.standSchluss && modus !== "nachlesen") io.standSchluss({ letzter_schritt: `${nr} ${e.schritt}${zusatz ? ` (${zusatz})` : ""} ${e.statut}` });
    return e;
  };
  const saute = (s, warum) => {
    const nr = nrVon.get(s);
    bilan.push({ nr, schritt: schluessel(s), rolle: rolleVon(s), statut: "SAUTE", halt: false, grund: warum });
    io.log({ art: "saute", lauf, nr, schritt: schluessel(s), rolle: rolleVon(s), statut: "SAUTE", grund: warum });
  };
  const fertig = (code, extra = {}) => ({ code, bilan, beruehrt, restauriert, abbruch, alarm, ...extra });

  // ---- 1. LA PHOTO A --------------------------------------------------
  if (modus === "voll") {
    const f0 = io.fremde();
    if (f0 === null || f0.length) {
      const grund = f0 === null ? "les processus de la machine ne se lisent pas (temoin positif absent) : on ne conclut pas qu aucun autre jeu d ecran ne tourne"
        : `un autre jeu d ecran vit : ${f0.map((p) => `${p.was} (pid ${p.pid})`).join(", ")}`;
      io.log({ art: "refus", lauf, grund });
      return fertig(3, { grund });
    }
    const e = spiel(photo);
    const u = photoUrteil(e.zeile, io.standLesen(), io.photoFilet({ fuerZerstoerung: true }));
    if (!u.ok) {
      abbruch = { nr: e.nr, schritt: e.schritt, grund: u.grund };
      io.log({ art: "abbruch", lauf, nr: e.nr, schritt: e.schritt, statut: e.statut, grund: `PAS DE PHOTO A, PAS DE SEQUENCE : ${u.grund}. Rien n a ete touche.` });
      return fertig(4);
    }
    // Une photo neuve, un etat de sequence NEUF : rien de la sequence d avant ne survit.
    io.standSchluss({ lauf, photo_sha: u.sha, photo_datei: u.datei, photo_am: new Date().toISOString(), beruehrt: false, restauriert: false }, { neu: true });
    io.log({ art: "photo", lauf, nr: e.nr, schritt: e.schritt, statut: "PASS", grund: `photo A prise et relue : ${u.datei} (${String(u.sha).slice(0, 16)}…)` });

    // ---- 2. LA FENETRE ------------------------------------------------
    for (const s of fenster) {
      if (!beruehrt) {
        const b = io.buildGleich();
        if (b !== true) {
          const grund = b === false ? "le build servi par le staging a change depuis le depart" : "le build servi ne se lit pas de facon concordante";
          io.log({ art: "refus", lauf, grund: `${grund} : rien n est touche ; relancer apres avoir fixe le build (be-treiben.mjs --build-festlegen)` });
          return fertig(3, { grund });
        }
      }
      let f = io.fremde();
      if (f === null || f.length) {
        if (!beruehrt) {
          const grund = f === null ? "les processus ne se lisent plus" : `un autre jeu d ecran est apparu : ${f.map((p) => `${p.was} (pid ${p.pid})`).join(", ")}`;
          io.log({ art: "refus", lauf, grund: `${grund} ; rien n a encore ete touche` });
          return fertig(3, { grund });
        }
        f = io.warteAufRuhe();
        if (f === null || f.length) {
          abbruch = { nr: nrVon.get(s), schritt: schluessel(s), grund: "un autre jeu d ecran ne s est pas termine : la fenetre s arrete ici" };
          io.log({ art: "abbruch", lauf, ...abbruch });
          break;
        }
      }
      const fehlt = io.pupitreFehlt(s);
      if (fehlt.length) { saute(s, `variable(s) du pupitre absente(s) : ${fehlt.join(", ")} (decision de Wilfrid) : etape non jouee`); continue; }
      if (s.nur_offen && io.schonPass(s)) { saute(s, "deja PASS au registre de son profil (« nur_offen ») : rien a prouver de plus"); continue; }
      if (klasse(s.schreibt) !== "rien" && !beruehrt) {
        beruehrt = true;
        io.standSchluss({ beruehrt: true, beruehrt_am: new Date().toISOString(), erster_schritt: schluessel(s) });
        io.log({ art: "fenetre", lauf, nr: nrVon.get(s), schritt: schluessel(s), grund: "premier geste qui ecrit apres la photo A : a partir d ici, toute sortie passe par la restauration" });
      }
      const e = spiel(s);
      if (e.halt && !weiter) {
        abbruch = { nr: e.nr, schritt: e.schritt, grund: `${e.statut} : ${e.grund.slice(0, 400)}` };
        io.log({ art: "abbruch", lauf, nr: e.nr, schritt: e.schritt, statut: e.statut,
          grund: `la fenetre s arrete sur ${e.statut}${beruehrt ? " ; la RESTAURATION va quand meme se jouer : elle est le retour" : " ; rien n avait ete ecrit"}` });
        break;
      }
    }
    if (!beruehrt) {
      io.log({ art: "ende", lauf, grund: "aucun geste n a ecrit apres la photo A : pas de restauration a jouer" });
      return fertig(abbruch ? 4 : bilanCode(bilan, schritte));
    }
  }

  // ---- 3. LA RESTAURATION : le retour, toujours ------------------------
  if (modus === "voll" || modus === "restauration") {
    io.log({ art: "restauration", lauf, grund: abbruch ? `restauration jouee MALGRE l arret sur ${abbruch.schritt} : elle est le retour` : "restauration de la photo A" });
    const filet = filetUrteil(io.standLesen(), io.photoFilet({ fuerZerstoerung: false }));
    if (!filet.ok) {
      alarm = `la photo A ne peut pas etre presentee : ${filet.grund}`;
      io.log({ art: "alarme", lauf, grund: alarm });
      io.standSchluss({ restauriert: false, alarm });
      return fertig(5);
    }
    const f = io.fremde();
    if (f === null || f.length) {
      const g = io.warteAufRuhe();
      if (g === null || g.length) io.log({ art: "warnung", lauf, grund: `un autre jeu d ecran vit encore (${g === null ? "lecture impossible" : g.map((p) => `${p.was} pid ${p.pid}`).join(", ")}) : la restauration se joue QUAND MEME, elle est le retour` });
    }
    const r1 = spiel(restaurer[0], "passage 1");
    const r2 = spiel(restaurer[1], r1.statut === "PASS" ? "passage 2" : "passage 2, reprise du premier");
    if (r2.statut === "PASS" && r1.statut === "PASS") {
      const rg = spiel(rueck);
      if (rg.statut === "PASS") restauriert = true;
      else {
        io.log({ art: "reparation", lauf, grund: `le retour a rendu ${rg.statut} : une restauration de A de plus, avant toute relecture` });
        const rep = spiel(restaurer[0], "reparation apres le retour");
        restauriert = rep.statut === "PASS";
      }
    } else if (r2.statut === "PASS") {
      restauriert = true;
      saute(rueck, "le premier passage n a pas rendu PASS : le retour ramenerait a la maison d apres ce passage incertain. La maison est rendue a A par le second ; le retour reste a prouver dans une autre sequence");
    } else {
      io.log({ art: "reparation", lauf, grund: `le second passage a rendu ${r2.statut} : une derniere restauration de A` });
      const rep = spiel(restaurer[0], "reparation");
      restauriert = rep.statut === "PASS";
      if (restauriert) saute(rueck, "la maison n a ete rendue que par la reparation : le retour ramenerait a une maison incertaine");
    }
    io.standSchluss({ restauriert, restauriert_am: restauriert ? new Date().toISOString() : null });
    if (!restauriert) {
      alarm = "AUCUNE restauration de la photo A n a rendu PASS : la maison n est peut-etre PAS rendue";
      io.log({ art: "alarme", lauf, grund: alarm });
      return fertig(5);
    }
    if (abbruch) {
      io.log({ art: "ende", lauf, grund: `maison rendue a la photo A ; la sequence s etait arretee sur ${abbruch.schritt} : les relectures ne sont pas jouees` });
      return fertig(4);
    }
    if (modus === "restauration") return fertig(bilanCode(bilan, schritte));
  }

  // ---- 4. LES RELECTURES, PUIS LE CONTROLE -----------------------------
  for (const s of nach) {
    // Un second temps ne se joue que si SON premier temps a ete joue dans ce
    // lauf : un carnet d une sequence d avant ne prouve rien de celle-ci.
    if (modus === "voll" && rolleVon(s) === "nachlesen"
      && !bilan.some((e) => e.rolle === "geste" && e.schritt === schluessel(s) && e.statut !== "SAUTE")) {
      saute(s, "son premier temps (spielen) n a pas ete joue dans ce lauf : rien a relire");
      continue;
    }
    const f = io.fremde();
    if (f === null || f.length) {
      const g = io.warteAufRuhe();
      if (g === null || g.length) { saute(s, "un autre jeu d ecran vit : relecture non jouee (la maison est rendue ; la rejouer par --nur-nachlesen)"); continue; }
    }
    spiel(s);
  }
  const code = bilanCode(bilan, schritte);
  io.log({ art: "ende", lauf, grund: code === 0 ? "sequence complete, tout PASS" : "sequence complete, maison rendue, mais tout n est pas PASS" });
  return fertig(code);
}

/** 0 si chaque etape jouee est PASS, 1 sinon. Un premier temps « spielen »
 *  rendu BLOCKED ne compte pas quand son second temps est PASS. */
export function bilanCode(bilan, schritte = []) {
  const nachPass = new Set(bilan.filter((e) => e.rolle === "nachlesen" && e.statut === "PASS").map((e) => e.schritt));
  const zweizeitig = new Set(schritte.filter((s) => rolleVon(s) === "nachlesen").map(schluessel));
  const offen = bilan.filter((e) => {
    if (e.statut === "PASS") return false;
    if (e.rolle === "geste" && e.statut === "BLOCKED" && zweizeitig.has(e.schritt) && nachPass.has(e.schritt)) return false;
    return true;
  });
  return offen.length ? 1 : 0;
}

// ------------------------------------------------------------
//  LE BUILD SERVI (copie de la regle de be-treiben.mjs#gedientesBuild :
//  trois lectures concordantes, espacees ; null quand elles divergent)
// ------------------------------------------------------------
function gedientesBuild({ lesungen = 3, pauseMs = 1500 } = {}) {
  const gesehen = [];
  for (let i = 0; i < lesungen; i++) {
    if (i) { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, pauseMs); } catch { /* attente */ } }
    const r = spawnSync("curl", ["-s", "--max-time", "25", STAGING_URL + "/"], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    const m = /\/assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(String(r.stdout || ""));
    gesehen.push(m ? m[1] : null);
  }
  return gesehen.every((x) => x && x === gesehen[0]) ? gesehen[0] : null;
}

/** La date de Berlin, AAAA-MM-JJ : le nom du journal. */
const berlinDatum = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const schlafen = (ms) => { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch { /* attente */ } };

// ============================================================
//  LA LIGNE DE COMMANDE
// ============================================================
if (process.argv[1] && /be-schluss\.mjs$/.test(process.argv[1])) {
  const argv = process.argv.slice(2);
  const drapeau = (n) => argv.includes(`--${n}`);
  const wert = (n) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : null; };
  const BEKANNT = ["liste", "ja-ich-will", "weiter", "nur-restauration", "nur-nachlesen"];
  const unbekannt = argv.filter((a) => a.startsWith("--") && !BEKANNT.includes(a.slice(2)));
  if (unbekannt.length) { console.error(`drapeau(x) inconnu(s) : ${unbekannt.join(" ")} (connus : ${BEKANNT.map((b) => "--" + b).join(" ")})`); process.exit(2); }
  const modus = drapeau("nur-restauration") ? "restauration" : drapeau("nur-nachlesen") ? "nachlesen" : "voll";
  if (drapeau("nur-restauration") && drapeau("nur-nachlesen")) { console.error("--nur-restauration et --nur-nachlesen s excluent"); process.exit(2); }

  // Le shell tel qu il est venu (les variables du PUPITRE s y lisent), puis
  // ce processus-ci nettoye : aucune variable qui relache une garde des lots
  // master n atteint _master-gemeinsam, importe plus bas.
  const SHELL = { ...process.env };
  const ignoriert = Object.keys(process.env).filter((k) => (/^JOSAN_BE_/i.test(k) && k.toUpperCase() !== "JOSAN_BE_BACKUP_ORDNER") || /^JOSAN_V10_SCHLUSSSEQUENZ$/i.test(k));
  for (const k of ignoriert) delete process.env[k];

  // ---- le plan ----
  const gelesen = schlussLesen();
  let ktx = null;
  const fehler = [...gelesen.fehler];
  try { ktx = planKontext(); } catch (e) { fehler.push(`BE-PLAN.json ou BE-LOSE.json illisible : ${String((e && e.message) || e).slice(0, 160)}`); }
  const schritte = ktx ? ordnen(zusammenfuehren(gelesen.basis, gelesen.fragmente), ktx) : [];
  if (ktx) fehler.push(...planPruefen(schritte, ktx));
  const fp = schritte.length ? fingerabdruck(schritte) : "(aucune)";

  const zeigen = () => {
    const teil = { photo: "FENETRE", geste: "FENETRE", zerstoerer: "FENETRE", restauration: "RESTAURATION", nachlesen: "RELECTURE APRES RESTAURATION", kontrolle: "RELECTURE APRES RESTAURATION" };
    console.log(`SEQUENCE FINALE DU BLOC BE · ${schritte.length} etape(s) · empreinte ${fp}`);
    console.log(`   hote force : ${STAGING_URL} (staging seulement)`);
    console.log(`   squelette : ${SCHLUSS_DATEI}`);
    console.log(`   fragments : ${gelesen.fragmente.length ? gelesen.fragmente.map((f) => `${f.name} (${f.schritte.length})`).join(", ") : `aucun (${FRAGMENT_ORDNER})`}`);
    if (ignoriert.length) console.log(`   variables du shell IGNOREES (chaque etape ne recoit que les siennes) : ${ignoriert.join(", ")}`);
    let dernierTeil = null;
    schritte.forEach((s, i) => {
      const r = rolleVon(s);
      if (teil[r] !== dernierTeil) { dernierTeil = teil[r]; console.log(`\n  ${dernierTeil}`); }
      const env = Object.entries(s.env || {}).map(([k, v]) => `${k}=${v}`).join(" ") || "(aucune variable)";
      const art = r === "geste" ? `geste·${klasse(s.schreibt)}` : r;
      console.log(`  ${String(i + 1).padStart(2)}  ${art.padEnd(14)} ${s.profil.padEnd(13)} ${s.anker.padEnd(36)} ${env}`);
      const zusatz = [];
      if (s.spieler) zusatz.push(`joueur ${s.spieler}`);
      if (s.uhr || s.tag) zusatz.push(`horloge ${s.uhr || s.tag}`);
      for (const k of s.pupitre || []) zusatz.push(`pupitre ${k} : ${SHELL[k] ? "pose" : "ABSENT, l etape sera sautee"}`);
      for (const k of s.pupitre_optional || []) zusatz.push(`pupitre (au choix) ${k} : ${SHELL[k] ? "pose" : "absent"}`);
      if (s.nur_offen) zusatz.push("sautee si deja PASS au registre");
      if (s.quelle !== "BE-SCHLUSS.json") zusatz.push(`source ${s.quelle}`);
      if (zusatz.length) console.log(`      ${zusatz.join(" · ")}`);
      console.log(`      pourquoi : ${String(s.warum || "").slice(0, 220)}${String(s.warum || "").length > 220 ? "…" : ""}`);
    });
    if (fehler.length) {
      console.log(`\n  LE PLAN N EST PAS JOUABLE (${fehler.length} faute(s)) :`);
      for (const x of fehler) console.log(`   ✗ ${x}`);
    } else {
      console.log(`\n  Pour jouer ce plan-ci, et lui seul :\n    node scripts/v10/kampagne/be-schluss.mjs --ja-ich-will ${fp}`);
    }
  };

  if (drapeau("liste")) { zeigen(); process.exit(fehler.length ? 2 : 0); }
  if (fehler.length) { zeigen(); console.error("\nRien n est joue : le plan a des fautes."); process.exit(2); }
  const ja = wert("ja-ich-will");
  if (!ja) {
    console.error("Cette sequence DETRUIT puis RESTAURE le monde du staging. Lire d abord le plan :");
    console.error("  node scripts/v10/kampagne/be-schluss.mjs --liste");
    console.error("puis relancer avec --ja-ich-will <empreinte> (l empreinte est imprimee a la fin de la liste).");
    process.exit(2);
  }
  if (ja !== fp) {
    console.error(`L empreinte donnee (${ja}) n est pas celle du plan d aujourd hui (${fp}) : le plan a change depuis la liste (un fragment arrive, le squelette modifie ?). Relire --liste.`);
    process.exit(2);
  }

  // ---- l hote ----
  const urlShell = SHELL.JOSAN_V10_URL;
  if (urlShell) {
    let host;
    try { host = new URL(urlShell).host; } catch { host = null; }
    if (host !== STAGING_HOST) {
      console.error(`JOSAN_V10_URL vaut « ${urlShell} » : ce n est pas le staging (${STAGING_HOST}). La sequence finale ne se joue QUE sur le staging. Rien n est joue.`);
      process.exit(3);
    }
  }
  const mg = await import(pathToFileURL(MASTER_GEMEINSAM).href);
  if (mg.STAGING_HOST !== STAGING_HOST) {
    console.error(`les gardes divergent : _master-gemeinsam dit ${mg.STAGING_HOST}, ce conducteur ${STAGING_HOST}. Rien n est joue.`);
    process.exit(3);
  }

  // ---- un seul jeu d ecran ----
  const fremde = () => { const p = prozesseLesen(); return p === null ? null : fremdeSpiele(p, [process.pid]); };
  const f0 = fremde();
  if (f0 === null) { console.error("Les processus de la machine ne se lisent pas (ce processus-ci n y figure pas) : on ne conclut pas qu aucun autre jeu d ecran ne tourne. Rien n est joue."); process.exit(3); }
  if (f0.length) {
    console.error("Un autre jeu d ecran vit ; un seul a la fois. Rien n est joue :");
    for (const p of f0) console.error(`   pid ${p.pid} · ${p.was} · ${p.cmd}`);
    process.exit(3);
  }
  const warteAufRuhe = () => {
    for (let i = 0; i < 90; i++) {   // 90 x 20 s = 30 min
      const f = fremde();
      if (f !== null && !f.length) return f;
      if (i % 9 === 0) console.log(`   … un autre jeu d ecran vit encore (${f === null ? "lecture impossible" : f.map((p) => `${p.was} pid ${p.pid}`).join(", ")}) : on attend (30 min au plus)`);
      schlafen(20000);
    }
    return fremde();
  };

  // ---- le build ----
  const erwartet = existsSync(BUILD_DATEI) ? readFileSync(BUILD_DATEI, "utf8").trim() : null;
  let gedient = null;
  if (modus === "voll") {
    if (!erwartet) { console.error(`aucun build attendu n est inscrit (${BUILD_DATEI}) : le fixer d abord (be-treiben.mjs --build-festlegen). Rien n est joue.`); process.exit(3); }
    gedient = gedientesBuild();
    if (gedient !== erwartet) {
      console.error(`LE STAGING NE SERT PAS LE BUILD ATTENDU : attendu ${erwartet}, servi ${gedient || "illisible (lectures discordantes)"}. Rien n est joue.`);
      process.exit(3);
    }
  }

  // ---- l etat partage ----
  const stand0 = mg.standLesen();
  const schluss0 = (stand0 && stand0.schluss) || {};
  if (modus === "voll") {
    const offen = offeneSequenz(stand0);
    if (offen) { console.error(`${offen}. Rien n est joue.`); process.exit(3); }
  }
  if (modus === "restauration") {
    if (!schluss0.beruehrt) { console.error(`SEQUENZ-STAND.json (${mg.STAND_DATEI}) ne dit pas qu une fenetre a ecrit apres une photo A (schluss.beruehrt) : il n y a rien a restaurer par ce chemin. Rien n est joue.`); process.exit(3); }
    if (schluss0.restauriert) { console.log(`SEQUENZ-STAND.json dit la maison deja rendue (${schluss0.restauriert_am || "?"}) : rien a faire.`); process.exit(0); }
  }
  if (modus === "nachlesen" && !schluss0.restauriert) {
    console.error(`SEQUENZ-STAND.json (${mg.STAND_DATEI}) ne dit pas la maison rendue (schluss.restauriert) : relire avant la restauration mesurerait un monde detruit. Rien n est joue.`);
    process.exit(3);
  }

  // ---- le journal ----
  mkdirSync(BEFUNDE, { recursive: true });
  mkdirSync(AUSGABE_ORDNER, { recursive: true });
  const JOURNAL = join(BEFUNDE, `schluss-${berlinDatum()}.jsonl`);
  const lauf = `${new Date().toISOString()}·${fp}`;
  const log = (e) => {
    const zeile = { zeit: new Date().toISOString(), ...e };
    try { appendFileSync(JOURNAL, JSON.stringify(zeile) + "\n", "utf8"); } catch (x) { console.error(`   [journal] ecriture impossible : ${String((x && x.message) || x).slice(0, 160)}`); }
    const kopf = e.art === "schritt" ? `   ${String(e.statut).padEnd(12)} ${e.nr}. ${e.schritt}${e.zusatz ? ` (${e.zusatz})` : ""}`
      : `── ${String(e.art).toUpperCase()}${e.schritt ? ` · ${e.schritt}` : ""}`;
    console.log(`${kopf}${e.grund ? `  ${e.art === "schritt" && e.statut === "PASS" ? "" : String(e.grund).slice(0, 400)}` : ""}`);
  };
  log({ art: "start", lauf, modus, empreinte: fp, build: gedient || erwartet, staging: STAGING_URL, stand_datei: mg.STAND_DATEI,
    etapes: schritte.map((s, i) => `${i + 1} ${rolleVon(s)} ${schluessel(s)}`), variables_ignorees: ignoriert,
    grund: `sequence finale ${modus === "voll" ? "complete" : modus === "restauration" ? "restauration seule" : "relectures seules"}, ${schritte.length} etape(s)` });

  // Les carnets d une sequence d avant ne servent pas de premier temps a celle-ci.
  if (modus === "voll") {
    for (const s of schritte.filter((x) => rolleVon(x) === "nachlesen")) {
      const c = carnetPfad(s.anker);
      if (existsSync(c)) { try { unlinkSync(c); log({ art: "carnet", lauf, schritt: schluessel(s), grund: `carnet d une sequence d avant retire : ${c}` }); } catch { /* il reste : le second temps le relira */ } }
    }
  }

  const io = {
    spiele: (s, { nr, zusatz }) => {
      const ausgabe = join(AUSGABE_ORDNER, `${String(nr).padStart(2, "0")}-${s.profil}-${s.anker}${zusatz ? "-" + zusatz.replace(/[^a-z0-9]+/gi, "-") : ""}.json`);
      try { unlinkSync(ausgabe); } catch { /* absent */ }
      const args = befehlFuer(s, ausgabe);
      const r0 = rolleVon(s);
      const capMin = s.cap_min != null ? Number(s.cap_min)
        : (r0 === "restauration" || s.anker === "master-backup-mois-reouvert") ? 0
          : r0 === "zerstoerer" ? 180 : r0 === "geste" ? 90 : 60;
      const befehl = befehlText(s, args);
      console.log(`\n══ ${nr}. ${schluessel(s)}${zusatz ? ` (${zusatz})` : ""} · ${rolleVon(s)} · ${capMin ? `cap ${capMin} min` : "sans cap (une restauration ne se coupe pas)"}\n   ${befehl}`);
      const seit = new Date().toISOString();
      const t0 = Date.now();
      const r = spawnSync(process.execPath, args, { cwd: REPO, env: umgebungFuer(s, SHELL), encoding: "utf8",
        timeout: capMin ? capMin * 60000 : undefined, maxBuffer: 64 * 1024 * 1024 });
      process.stdout.write(String(r.stdout || "").split("\n").map((l) => "   " + l).join("\n") + "\n");
      if (r.stderr && r.stderr.trim()) console.log("   [stderr] " + String(r.stderr).slice(0, 600).replace(/\n/g, "\n   "));
      const abgeschnitten = !!(r.error && (r.error.code === "ETIMEDOUT" || /timed? ?out/i.test(String(r.error.message || "")))) || r.signal === "SIGTERM";
      return { zeile: zeileAus(ausgabe, s.anker, seit), exit: r.status, dauer_s: Math.round((Date.now() - t0) / 1000), abgeschnitten, befehl };
    },
    fremde,
    warteAufRuhe,
    buildGleich: () => { const b = gedientesBuild(); return b === null ? null : b === erwartet; },
    standLesen: () => mg.standLesen(),
    photoFilet: (o) => mg.photoAusStand(o),
    standSchluss: (patch, { neu = false } = {}) => {
      try { const alt = mg.standLesen() || {}; mg.standSchreiben({ schluss: { ...(neu ? {} : (alt.schluss || {})), ...patch } }); }
      catch (e) { console.error(`   [etat] SEQUENZ-STAND.json non ecrit : ${String((e && e.message) || e).slice(0, 160)}`); }
    },
    schonPass: (s) => { const l = schonGespielt(s.profil).get(s.anker); return !!(l && l.statut === "PASS"); },
    pupitreFehlt: (s) => fehlendePupitre(s, SHELL),
    log,
  };

  const aus = sequenzSpielen(schritte, io, { weiter: drapeau("weiter"), modus, lauf });

  console.log("\n══ BILAN DE LA SEQUENCE ══");
  for (const e of aus.bilan) console.log(`   ${String(e.statut).padEnd(12)} ${String(e.nr).padStart(2)}. ${e.schritt}${e.zusatz ? ` (${e.zusatz})` : ""}${e.statut !== "PASS" && e.grund ? `  ${String(e.grund).slice(0, 200)}` : ""}`);
  console.log(`   journal : ${JOURNAL}`);
  if (aus.code === 5) {
    const st = mg.standLesen() || {};
    console.error(`\nALARME : ${aus.alarm}.`);
    console.error("A LA MAIN, sur le STAGING, sous le compte master : Diagnose › DATENSICHERUNG & WIEDERHERSTELLUNG › « ♻ Aus Datei wiederherstellen »,");
    console.error(`le fichier ${(st.schluss && st.schluss.photo_datei) || st.datei || "(voir SEQUENZ-STAND.json)"} (empreinte ${String((st.schluss && st.schluss.photo_sha) || st.sha256 || "?").slice(0, 16)}…), mot WIEDERHERSTELLEN.`);
    console.error("Ne PAS fermer un navigateur qui restaure encore : une page tuee en chemin laisse une maison a moitie rendue, sans bandeau.");
  } else if (aus.code === 4) {
    console.error(`\nARRET sur ${aus.abbruch ? aus.abbruch.schritt : "?"} : ${aus.abbruch ? aus.abbruch.grund : ""}${aus.restauriert ? " (maison rendue a la photo A)" : aus.beruehrt ? "" : " (rien n avait ete touche)"}`);
  }
  process.exit(aus.code);
}
