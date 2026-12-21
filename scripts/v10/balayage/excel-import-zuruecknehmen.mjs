// ============================================================
//  V10 · BALAYAGE — SUPPRIMER LES DEUX SEMAINES IMPORTÉES PAR EXCEL
//  EN PRODUCTION LE 16.09.2026.
//
//  Le 16.09 à 22 h 26 (20:26:04 UTC), Proprietaire a importé dans la production
//  le classeur « Josan-Baukasten-KW37-KW38.xlsx » : deux feuilles, KW37
//  (07.09-13.09.26) et KW38 (14.09-20.09.26). Son ordre, répété le 17.09 :
//  « supprimer les deux semaines à la production ».
//
//  CE QUE L'IMPORT A ÉCRIT (src/legacy/App.jsx `loadFile`, LU en base) :
//    · plan:week:07.09-13.09.26  REMPLACÉE  (39 Kasten, 113 lignes, 174 cellules)
//    · plan:week:14.09-20.09.26  REMPLACÉE  (19 Kasten, 36 lignes, 91 cellules)
//    · app:stammdaten.imports    + { name, ts: 2026-09-16T20:26:04.389Z, n: 2 }
//    · toutes les autres semaines et le blob ont été RÉÉCRITS à l'identique
//      (persistAll écrit tout) — rien à y défaire.
//  Aucune cellule des deux semaines ne porte d'identifiant Mitarbeiter
//  (`maId`, index 4 d'une cellule packWeek) : c'est la signature d'une
//  semaine venue d'Excel et jamais touchée par l'écran (parseWorkbook ne pose
//  pas d'identifiant ; l'écran, si). Le classeur n'avait pas de feuille
//  Stammdaten : les 77 Mitarbeiter sont intacts (aucun doublon de nom, aucun
//  identifiant nouveau — mesuré avant d'écrire cet outil).
//
//  CE QUE L'OUTIL FAIT (le défaut, l'ordre de Proprietaire) :
//    · les deux semaines redeviennent VIDES — `{tag, monday, blocks: []}`,
//      la forme exacte des seize autres semaines vides de l'index. Les tags
//      RESTENT dans plan:index, comme après « Gesamte Einsatzplanung
//      entfernen » (App.jsx `clearWeeks` écrit lui aussi blocks:[]) ;
//    · l'entrée du classeur sort de app:stammdaten.imports ;
//    · les rattachements d'une semaine VIDÉE partent avec elle, comme la
//      cascade de la maison le ferait avec ses Kasten (src/lib/
//      baustelleCascade.js l.820-829) : state:erinner / state:wa (clés
//      « <tag>_… ») et state:warueck (par `tag` SEULEMENT — jamais par nom de
//      Baustelle, « Lohr Am Main » vit aussi dans 31.08-06.09.26). Le 16.09 :
//      cinq retours WhatsApp d'essai et un rappel du 14.09, tous sur 07.09.
//  Il ne touche NI state:eventlog (la chronique reste, l'acte y est AJOUTÉ),
//  NI state:material, NI la semaine 31.08-06.09.26.
//
//  CE QUE 07.09 PORTAIT AVANT L'IMPORT, ET L'OPTION QUI LE REND :
//  24 Kasten (88 lignes) du classeur du 14.09 — tmp/artifact_work/output/
//  JOSAN_Einsatzplanung_DB_Import.xlsx, bâti depuis le vrai « Einsatzplanung
//  Dispo 2026 » pour le dossier DB. L'import l'a remplacé ; aucune photo
//  n'existait. Sous `--wiederaufbau`, l'outil RECONSTRUIT 07.09 depuis cette
//  feuille avec le parseur de l'app (parseWorkbook, puis
//  packWeek(unpackWeek(packWeek)) comme loadFile et writeWeek), et n'y touche
//  qu'après avoir relu de la même façon le TÉMOIN 31.08-06.09.26, en base
//  depuis le 14.09 et jamais touché, ÉGAL au caractère près à la base — sinon
//  le parseur ne rend plus ce qu'il rendait le 14.09, et l'outil REFUSE. Une
//  semaine reconstruite garde ses rattachements.
//
//  LES GARDES :
//    · deux temps : sans --anwenden, rien n'est écrit ;
//    · --welt=prod|staging obligatoire pour écrire — jamais de monde par défaut ;
//    · REFUS si le monde n'est plus celui mesuré : entrée d'import absente,
//      semaine déjà vide, une seule cellule avec `maId` (quelqu'un a travaillé
//      dans l'app depuis), tag hors index, témoin qui diverge ;
//    · PHOTO AVANT ÉCRITURE : `backup:excel-import-rueckbau:<ts>` porte la
//      valeur ET la version de chaque clé réécrite, insérée puis RELUE dans
//      la base avant la première écriture ;
//    · compare-and-swap sur chaque clé (contrat de src/supabase.js `set`) ;
//    · trace au Verlauf, forme exacte de logEreignis (src/lib/verlauf.js) ;
//    · retour : --welt=<monde> --wiederherstellen=<ts>.
//
//  Usage :
//    node scripts/v10/balayage/excel-import-zuruecknehmen.mjs                       (lecture, prod)
//    node scripts/v10/balayage/excel-import-zuruecknehmen.mjs --welt=staging          (lecture, staging)
//    node scripts/v10/balayage/excel-import-zuruecknehmen.mjs --welt=prod --anwenden
//    node scripts/v10/balayage/excel-import-zuruecknehmen.mjs --welt=prod --anwenden --wiederaufbau
//    node scripts/v10/balayage/excel-import-zuruecknehmen.mjs --welt=prod --wiederherstellen=<ts>
//
//  Même chemin d'accès que produktion-putzen.mjs : jeton sbp_ du coffre
//  Windows par jeton-lesen.ps1, référence du projet lue dans .env, SQL par
//  l'API de gestion Supabase. Chemins ABSOLUS dérivés de import.meta.url.
//  Le parseur de l'app tire i18n.js, qui laisse un minuteur vivant : le
//  processus se termine donc par un exit explicite.
// ============================================================
import { historischGesperrt } from "../../lib/historisch.mjs";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { planTabellenSchreiben } from "../../dispo/plan-tabellen.mjs";   // R3.4 : les semaines rejoignent aussi les tables

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

// ------------------------------------------------------------
//  CE QUI EST NOMMÉ D'AVANCE (lu en production le 16.09.2026, 22 h 40)
// ------------------------------------------------------------
export const IMPORT_NAME = "Josan-Baukasten-KW37-KW38.xlsx";
export const IMPORT_TS = "2026-09-16T20:26:04.389Z";
/** Les deux semaines de l'import — vidées par défaut. */
export const TAGS = ["07.09-13.09.26", "14.09-20.09.26"];
/** Sous --wiederaufbau : la semaine qui revient depuis le classeur du 14.09. */
export const WIEDERAUFBAU_OPTION = ["07.09-13.09.26"];
/** Le classeur du 14.09, resté dans le dépôt : d'où 07.09 revient et où le témoin se relit. */
export const QUELLE_DATEI = join(repo, "tmp", "artifact_work", "output", "JOSAN_Einsatzplanung_DB_Import.xlsx");
/** Le témoin : même classeur, même parseur, en base depuis le 14.09, jamais touché. */
export const ZEUGE = "31.08-06.09.26";

const APP_STATE = "public.app_state";
export const PLAN_INDEX = "plan:index";
export const STAMMDATEN_KEY = "app:stammdaten";
export const EVENTLOG_KEY = "state:eventlog";
const EVENTLOG_MAX = 500;            // src/lib/verlauf.js — la fenêtre vive
export const SIDECAR_MAP_KEYS = ["state:erinner", "state:wa"];   // objets, clés « <tag>_… »
export const WARUECK_KEY = "state:warueck";                      // liste, champ `tag`
export const PHOTO_PREFIX = "backup:excel-import-rueckbau:";
const WERKZEUG = "Werkzeug · excel-import-zuruecknehmen";

const NL = String.fromCharCode(10);
const clean = (v) => String(v == null ? "" : v).trim();
const jsonOderNull = (s) => { try { return JSON.parse(s); } catch { return null; } };
/** Le SQL d'une chaîne, sans jamais coller une apostrophe dans une requête. */
export function sqlText(s) { return "'" + String(s == null ? "" : s).split("'").join("''") + "'"; }

// ------------------------------------------------------------
//  LES RÈGLES PURES (aucune I/O — c'est par elles que l'outil se juge)
// ------------------------------------------------------------

/** La signature d'une semaine telle que le magasin la stocke (packWeek,
 *  src/lib/woche.js l.209) : Kasten, lignes de personne, cellules nommées,
 *  et combien de ces cellules portent un identifiant Mitarbeiter (index 4).
 *  L'import Excel n'en pose jamais ; l'écran, toujours. */
export function wochenSignatur(rohwert) {
  const w = jsonOderNull(rohwert == null ? "" : String(rohwert));
  if (!w || typeof w !== "object" || Array.isArray(w) || !Array.isArray(w.blocks))
    return { lesbar: false, kaesten: 0, zeilen: 0, zellen: 0, mitId: 0, tag: null, monday: null };
  let zeilen = 0, zellen = 0, mitId = 0;
  for (const b of w.blocks) {
    for (const r of ((b && b.p) || [])) {
      if (!Array.isArray(r)) continue;
      zeilen++;
      for (const x of r) {
        if (!Array.isArray(x) || !clean(x[1])) continue;
        zellen++;
        if (x.length >= 6 && clean(x[4])) mitId++;
      }
    }
  }
  return { lesbar: true, kaesten: w.blocks.length, zeilen, zellen, mitId,
    tag: w.tag == null ? null : w.tag, monday: w.monday == null ? null : w.monday };
}

/** Le plan du retrait, à partir de ce qui a été LU.
 *  `index`        : le tableau de plan:index ;
 *  `wochen`       : objet tag → valeur brute de plan:week:<tag> (undefined = absente) ;
 *  `stammdaten`   : app:stammdaten déjà parsé ;
 *  `sidecars`     : objet clé → valeur parsée (null = clé absente) pour SIDECAR_MAP_KEYS ;
 *  `warueck`      : state:warueck parsé (null = absente) ;
 *  `leeren`       : les tags à VIDER (défaut : les deux semaines de l'import) ;
 *  `wiederaufbau` : les tags à RECONSTRUIRE depuis `ausDatei` (défaut : aucun) ;
 *  `ausDatei`     : objet tag → semaine PACKÉE (objet JS) relue du classeur du 14.09,
 *                   pour les tags de `wiederaufbau` ET pour le témoin `zeuge`.
 *  Rend { verweigert: [motifs], schreiben: { clé → nouvelle valeur JS }, bericht }.
 *  Un seul refus et `schreiben` est VIDE : on ne répare pas la moitié. */
export function rueckbauPlan({ index, wochen = {}, stammdaten, sidecars = {}, warueck = null, ausDatei = {},
  leeren = TAGS, wiederaufbau = [], zeuge = ZEUGE,
  importName = IMPORT_NAME, importTs = IMPORT_TS } = {}) {
  const verweigert = [];
  const schreiben = {};
  const tags = [...wiederaufbau, ...leeren];
  // 17.09.2026 : le premier passage (23 h 47 la veille, lancé par Proprietaire) a
  // reconstruit 07.09 et vidé 14.09 ; son ordre du matin — « supprime
  // définitivement ces deux semaines » — demande un SECOND passage. Ce qui est
  // déjà fait n'est donc plus un refus mais une NOTE (`hinweise`) ; l'outil ne
  // refuse que s'il ne reste RIEN à écrire.
  const bericht = { wochen: [], imports: null, sidecars: {}, warueck: 0, zeuge: null, hinweise: [] };

  if (!Array.isArray(index)) verweigert.push(`${PLAN_INDEX} n'est pas une liste de tags`);

  // ⓪ le témoin — seulement quand on reconstruit : le parseur rend-il encore,
  //    au caractère près, ce qu'il a rendu le 14.09 ?
  if (zeuge && wiederaufbau.length) {
    const inBasis = wochen[zeuge];
    const relu = ausDatei[zeuge];
    if (inBasis === undefined || inBasis === null) verweigert.push(`témoin plan:week:${zeuge} absent de la base`);
    else if (!relu) verweigert.push(`témoin ${zeuge} absent du classeur relu`);
    else {
      const gleich = String(inBasis) === JSON.stringify(relu);
      bericht.zeuge = { tag: zeuge, gleich, basis: String(inBasis).length, datei: JSON.stringify(relu).length };
      if (!gleich) verweigert.push(`témoin ${zeuge} : la relecture du classeur (${JSON.stringify(relu).length} caractères) ne rend pas la base (${String(inBasis).length}) — le parseur a changé depuis le 14.09, rien ne sera reconstruit`);
    }
  }

  // ① les semaines — vidées ou reconstruites, jamais retirées de l'index
  for (const tag of tags) {
    if (Array.isArray(index) && !index.includes(tag)) verweigert.push(`${tag} n'est pas dans ${PLAN_INDEX}`);
    const roh = wochen[tag];
    if (roh === undefined || roh === null) { verweigert.push(`plan:week:${tag} est absente de la base`); continue; }
    const s = wochenSignatur(roh);
    if (!s.lesbar) { verweigert.push(`plan:week:${tag} n'est pas une semaine packWeek lisible`); continue; }
    if (s.tag !== tag) verweigert.push(`plan:week:${tag} porte le tag « ${s.tag} » au lieu de « ${tag} »`);
    if (!s.kaesten && !wiederaufbau.includes(tag)) { bericht.hinweise.push(`plan:week:${tag} est déjà vide — rien à y retirer`); continue; }
    if (s.mitId) verweigert.push(`plan:week:${tag} : ${s.mitId} cellule(s) portent un identifiant Mitarbeiter — quelqu'un a travaillé dans l'app depuis l'import ; cet outil ne retire QUE des semaines venues d'Excel`);
    const eintrag = { tag, ...s, geste: wiederaufbau.includes(tag) ? "wiederaufbau" : "leeren", neu: null };
    if (wiederaufbau.includes(tag)) {
      const w = ausDatei[tag];
      const ns = w ? wochenSignatur(JSON.stringify(w)) : null;
      if (!w || !ns || !ns.lesbar) verweigert.push(`${tag} : rien de lisible à reconstruire depuis le classeur`);
      else if (ns.tag !== tag) verweigert.push(`${tag} : la feuille relue porte le tag « ${ns.tag} »`);
      else if (!ns.kaesten) verweigert.push(`${tag} : la feuille relue est vide — on ne remplace pas une semaine par rien sous couvert de reconstruction`);
      else if (ns.mitId) verweigert.push(`${tag} : la feuille relue porte des identifiants — ce n'est pas un classeur Excel`);
      else { eintrag.neu = { kaesten: ns.kaesten, zeilen: ns.zeilen, zellen: ns.zellen, monday: ns.monday }; schreiben[`plan:week:${tag}`] = w; }
    } else {
      schreiben[`plan:week:${tag}`] = { tag, monday: s.monday, blocks: [] };
    }
    bericht.wochen.push(eintrag);
  }

  // ② l'entrée d'import — exactement une, au nom ET à l'heure mesurés
  if (!stammdaten || typeof stammdaten !== "object" || Array.isArray(stammdaten)) verweigert.push(`${STAMMDATEN_KEY} illisible`);
  else {
    const imports = Array.isArray(stammdaten.imports) ? stammdaten.imports : [];
    const treffer = imports.filter((x) => x && x.name === importName && x.ts === importTs);
    if (treffer.length === 0) bericht.hinweise.push(`${STAMMDATEN_KEY}.imports ne porte plus « ${importName} » — déjà retirée`);
    else if (treffer.length > 1) verweigert.push(`${STAMMDATEN_KEY}.imports porte ${treffer.length} entrées « ${importName} » du ${importTs} — une seule attendue`);
    else {
      bericht.imports = treffer[0];
      schreiben[STAMMDATEN_KEY] = { ...stammdaten, imports: imports.filter((x) => x !== treffer[0]) };
    }
  }

  // ③ rappels et envois « <tag>_… » — SEULEMENT pour les semaines vidées
  //    (baustelleCascade.js l.820-824) ; une semaine reconstruite garde les siens.
  for (const [key, wert] of Object.entries(sidecars)) {
    if (wert === null || wert === undefined) { bericht.sidecars[key] = []; continue; }
    if (typeof wert !== "object" || Array.isArray(wert)) { verweigert.push(`${key} n'est pas un objet clé → valeur`); continue; }
    const weg = Object.keys(wert).filter((k) => leeren.some((tag) => k.startsWith(tag + "_") || k.startsWith(tag + "#")));   // L1 · 30.11 (constat M9 B6bis a) : « <tag>#<maId> » (state:wa, HF B6bis) part avec la semaine
    bericht.sidecars[key] = weg;
    if (weg.length) schreiben[key] = Object.fromEntries(Object.entries(wert).filter(([k]) => !weg.includes(k)));
  }

  // ④ retours WhatsApp des semaines vidées (baustelleCascade.js l.825-829) —
  //    par TAG seulement, jamais par nom de Baustelle.
  if (warueck !== null && warueck !== undefined) {
    if (!Array.isArray(warueck)) verweigert.push(`${WARUECK_KEY} n'est pas une liste`);
    else {
      const bleibt = warueck.filter((r) => !leeren.includes(clean(r && r.tag)));
      bericht.warueck = warueck.length - bleibt.length;
      if (bericht.warueck) schreiben[WARUECK_KEY] = bleibt;
    }
  }

  if (!verweigert.length && !Object.keys(schreiben).length)
    verweigert.push("rien à écrire : les deux semaines sont déjà vides et l'entrée d'import déjà retirée");
  return { verweigert, schreiben: verweigert.length ? {} : schreiben, bericht };
}

/** La photo posée AVANT la première écriture : valeur brute ET version de
 *  chaque clé que l'outil va réécrire. `gelesen` : clé → { value, version }. */
export function photoBauen({ jetzt = new Date(), welt, grund, schluessel, gelesen, tags = TAGS }) {
  const s = {};
  for (const key of schluessel) {
    const g = gelesen[key];
    if (!g) throw new Error(`photo impossible : ${key} n'a pas été lue`);
    s[key] = { value: g.value, version: g.version };
  }
  return { am: jetzt.toISOString(), welt, grund, werkzeug: WERKZEUG, tags, schluessel: s };
}

/** Une entrée du Verlauf, dans la forme EXACTE de `logEreignis`
 *  (src/lib/verlauf.js). L'acteur est Proprietaire : c'est son ordre ; `rolle`
 *  nomme l'outil plutôt qu'un rôle de l'app. */
export function verlaufEintrag({ aktion, ref, details, vorher = null, nachher = null, grund = null, jetzt = new Date(), id = null }) {
  return {
    id: id || `rueckbau-${jetzt.getTime()}-${Math.random().toString(36).slice(2, 10)}`,
    ts: jetzt.toISOString(),
    domaene: "plan",
    aktion,
    akteur: "Proprietaire",
    rolle: WERKZEUG,
    ...(vorher != null || nachher != null ? { vorher, nachher } : {}),
    ...(grund ? { grund } : {}),
    ref, details, demo: false,
  };
}

/** La fenêtre vive du journal, comme `logEreignis` la tient : les 500
 *  dernières. Ce qui déborde revient à l'appelant — il ne se jette pas. */
export function eventlogAnhaengen(log, eintrag, max = EVENTLOG_MAX) {
  const alle = [...(Array.isArray(log) ? log : []), eintrag];
  const neu = alle.slice(-max);
  return { neu, ueberlauf: alle.slice(0, alle.length - neu.length) };
}

/** Un tag de semaine « jj.mm-jj.mm.aa », et rien d'autre : ce qui ne se lit
 *  pas ainsi ne désigne aucune semaine et ne s'efface pas d'ici. */
const TAG_FORM = /^[0-9]{2}[.][0-9]{2}-[0-9]{2}[.][0-9]{2}[.][0-9]{2}$/;
export function drapeauLesen(argv) {
  const a = argv.slice(2);
  const anwenden = a.includes("--anwenden");
  const wiederaufbau = a.includes("--wiederaufbau");
  const wert = (name) => { const x = a.find((y) => y.startsWith(name + "=")); return x ? x.slice(name.length + 1) : null; };
  const welt = wert("--welt");
  const wiederherstellen = wert("--wiederherstellen");
  // 17.09.2026 : « il y a encore la semaine du 31.08 » — la semaine de l'import
  // du 14.09. L'outil vise par défaut les deux semaines du 16.09 ; --tags et
  // --import-name/--import-ts le font viser une autre semaine et son entrée.
  const tagsArg = wert("--tags");
  const tags = tagsArg == null ? null : tagsArg.split(",").map((t) => t.trim()).filter(Boolean);
  if (tags && (!tags.length || tags.some((t) => !TAG_FORM.test(t)))) throw new Error(`--tags= attend des tags « jj.mm-jj.mm.aa » séparés par des virgules (lu : « ${tagsArg} »)`);
  const importName = wert("--import-name");
  const importTs = wert("--import-ts");
  if ((importName == null) !== (importTs == null)) throw new Error("--import-name et --import-ts vont ensemble : l'entrée d'import se nomme par son fichier ET son heure");
  if (welt != null && !["prod", "staging"].includes(welt)) throw new Error(`--welt= accepte « prod » ou « staging » (lu : « ${welt} »)`);
  if ((anwenden || wiederherstellen) && !welt) throw new Error("--anwenden et --wiederherstellen exigent --welt=prod ou --welt=staging — aucun monde par défaut");
  if (anwenden && wiederherstellen) throw new Error("--anwenden et --wiederherstellen ne se cumulent pas");
  if (wiederaufbau && tags) throw new Error("--wiederaufbau ne vaut que pour les deux semaines du 16.09 (pas avec --tags)");
  return { anwenden, welt: welt || "prod", wiederherstellen, wiederaufbau, tags, importName, importTs };
}

// ------------------------------------------------------------
//  LES PORTES (I/O) — même chemin que produktion-putzen.mjs
// ------------------------------------------------------------
function jetonLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
function refLesen(welt) {
  const env = readFileSync(join(repo, ".env"), "utf8");
  const wert = (name) => {
    const l = env.split(NL).map((x) => x.trim()).find((x) => x.startsWith(name + "="));
    if (!l) return null;
    const i = l.indexOf("https://"); if (i < 0) return null;
    const s = l.slice(i + 8); const j = s.indexOf(".supabase.co");
    return j > 0 ? s.slice(0, j) : null;
  };
  const prod = wert("VITE_SUPABASE_URL_PRODUKTION") || wert("VITE_SUPABASE_URL");
  const staging = wert("VITE_SUPABASE_URL_STAGING");
  if (welt === "staging") { if (!staging) throw new Error(".env : VITE_SUPABASE_URL_STAGING absente"); return staging; }
  if (!prod) throw new Error(".env : référence de la production introuvable");
  if (staging && staging === prod) throw new Error(".env : production et staging pointent la même base");
  return prod;
}
async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(120_000),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${texte.slice(0, 300)}`);
  try { return JSON.parse(texte); }
  catch { throw new Error(`réponse illisible de l'API (non-JSON, ${texte.length} caractères)`); }
}
/** Une clé de app_state, telle que le client la lit : { value, version } ou null. */
async function schluesselLesen(jeton, ref, key) {
  const l = await sql(jeton, ref, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`);
  if (!Array.isArray(l)) throw new Error(`lecture de ${key} illisible : l'API n'a pas rendu de lignes`);
  return l.length ? { value: l[0].value, version: l[0].version } : null;
}
/** L'écriture conditionnelle du client (compare-and-swap). Lève sur collision. */
async function schluesselSchreiben(jeton, ref, key, value, version) {
  const l = await sql(jeton, ref,
    `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1)
    throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base — quelqu'un a écrit entre-temps. L'outil s'arrête ici ; relire (sans drapeau) puis relancer, ou revenir à la photo par --wiederherstellen.`);
}
/** Une clé NEUVE (la photo) : l'insert échoue si elle existe déjà. */
async function schluesselAnlegen(jeton, ref, key, value) {
  const l = await sql(jeton, ref,
    `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(value)}, 1, now()) returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`la clé ${key} n'a pas pu être créée`);
}

async function spurLegen(jeton, ref, eintrag) {
  const log = await schluesselLesen(jeton, ref, EVENTLOG_KEY);
  if (!log) { console.log(`ATTENTION — ${EVENTLOG_KEY} est ABSENTE de la base : la trace n'a pas pu être posée (garde n°158).`); return false; }
  const liste = jsonOderNull(log.value);
  const { neu, ueberlauf } = eventlogAnhaengen(Array.isArray(liste) ? liste : [], eintrag);
  if (ueberlauf.length) console.log(`NOTE : ${ueberlauf.length} entrée(s) sortiraient de la fenêtre vive de ${EVENTLOG_KEY} ; l'outil NE les archive pas.`);
  await schluesselSchreiben(jeton, ref, EVENTLOG_KEY, JSON.stringify(neu), log.version);
  console.log(`TRACE posée au Verlauf : « ${eintrag.aktion} » (${EVENTLOG_KEY}).`);
  return true;
}

/** Le classeur du 14.09 relu par le parseur de l'app, puis mis en forme
 *  EXACTEMENT comme loadFile → persistAll → writeWeek l'ont stocké :
 *  packWeek(unpackWeek(packWeek(semaine))). Le parseur tire i18n.js, qui
 *  attend un navigateur : on lui tend le strict minimum. */
async function ausDateiLesen(datei, tags) {
  const g = globalThis;
  if (typeof g.window === "undefined") g.window = { addEventListener() {}, location: { href: "http://josan.local/" }, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  if (typeof g.localStorage === "undefined") g.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
  if (typeof g.document === "undefined") g.document = { documentElement: { lang: "de", setAttribute() {} }, addEventListener() {} };
  const excel = await import(pathToFileURL(join(repo, "src", "lib", "excel.js")).href);
  const woche = await import(pathToFileURL(join(repo, "src", "lib", "woche.js")).href);
  const wb = excel.leseWorkbook(readFileSync(datei));
  const p = excel.parseWorkbook(wb);
  const out = {};
  for (const w of p.weeks) if (tags.includes(w.tag)) out[w.tag] = woche.packWeek(woche.unpackWeek(woche.packWeek(w)));
  return { ausDatei: out, blaetter: p.weeks.map((w) => w.tag) };
}

// ------------------------------------------------------------
//  LE COURS DE L'OUTIL
// ------------------------------------------------------------
async function lesen(jeton, ref, { wiederaufbau, tags = TAGS }) {
  const gelesen = {};
  const merken = (key, z) => { gelesen[key] = z; return z; };
  const idx = merken(PLAN_INDEX, await schluesselLesen(jeton, ref, PLAN_INDEX));
  const alleTags = wiederaufbau.length ? [...tags, ZEUGE] : tags;
  const liste = alleTags.map((t) => sqlText("plan:week:" + t)).join(", ");
  const zeilen = await sql(jeton, ref, `select key, value, version from ${APP_STATE} where key in (${liste})`);
  const wochen = {};
  for (const z of (Array.isArray(zeilen) ? zeilen : [])) { merken(z.key, { value: z.value, version: z.version }); wochen[String(z.key).slice("plan:week:".length)] = z.value; }
  const sd = merken(STAMMDATEN_KEY, await schluesselLesen(jeton, ref, STAMMDATEN_KEY));
  const sidecars = {};
  for (const k of SIDECAR_MAP_KEYS) { const z = merken(k, await schluesselLesen(jeton, ref, k)); sidecars[k] = z ? jsonOderNull(z.value) : null; }
  const wr = merken(WARUECK_KEY, await schluesselLesen(jeton, ref, WARUECK_KEY));
  let ausDatei = {};
  if (wiederaufbau.length) {
    const r = await ausDateiLesen(QUELLE_DATEI, [...wiederaufbau, ZEUGE]);
    ausDatei = r.ausDatei;
    console.log(`classeur du 14.09 relu : feuilles ${r.blaetter.join(" · ")}`);
  }
  return {
    gelesen,
    index: idx ? jsonOderNull(idx.value) : null,
    wochen,
    stammdaten: sd ? jsonOderNull(sd.value) : null,
    sidecars,
    warueck: wr ? jsonOderNull(wr.value) : null,
    ausDatei,
  };
}

function berichtDrucken(plan, importName = IMPORT_NAME) {
  console.log(NL + "── CE QUI SERAIT ÉCRIT ──");
  if (plan.bericht.zeuge) console.log(`  témoin ${plan.bericht.zeuge.tag} : relecture ${plan.bericht.zeuge.gleich ? "IDENTIQUE" : "DIFFÉRENTE"} à la base (${plan.bericht.zeuge.basis} caractères)`);
  for (const w of plan.bericht.wochen) {
    const vorher = `${w.kaesten} Kasten, ${w.zeilen} lignes, ${w.zellen} cellules nommées, ${w.mitId} avec identifiant`;
    if (w.geste === "wiederaufbau") console.log(`  plan:week:${w.tag}  →  RECONSTRUITE depuis le classeur du 14.09 : ${w.neu ? `${w.neu.kaesten} Kasten, ${w.neu.zeilen} lignes, ${w.neu.zellen} cellules` : "?"}   (avant : ${vorher})`);
    else console.log(`  plan:week:${w.tag}  →  VIDE   (avant : ${vorher})`);
  }
  console.log(`  ${STAMMDATEN_KEY}.imports  →  sans « ${importName} »` + (plan.bericht.imports ? ` (ts ${plan.bericht.imports.ts}, n=${plan.bericht.imports.n})` : ""));
  for (const [k, weg] of Object.entries(plan.bericht.sidecars))
    console.log(`  ${k}  →  ${weg.length ? weg.length + " clé(s) retirée(s) : " + weg.join(" · ") : "rien à retirer"}`);
  console.log(`  ${WARUECK_KEY}  →  ${plan.bericht.warueck} retour(s) WhatsApp retiré(s)`);
  for (const h of plan.bericht.hinweise) console.log(`  NOTE : ${h}`);
  if (plan.verweigert.length) {
    console.log(NL + "REFUS — le monde n'est plus celui mesuré, RIEN ne sera écrit :");
    for (const v of plan.verweigert) console.log("  ✗ " + v);
  }
}

async function anwendenLauf(jeton, ref, welt, gelesen, plan, { tags = TAGS, importName = IMPORT_NAME, importTs = IMPORT_TS } = {}) {
  const jetzt = new Date();
  const stempel = jetzt.toISOString().split(":").join("-").split(".").join("-");
  const photoKey = PHOTO_PREFIX + stempel;
  const schluessel = Object.keys(plan.schreiben);
  const photo = photoBauen({ jetzt, welt, grund: `Import Excel « ${importName} » du ${importTs} repris sur ordre de Proprietaire (16./17.09.2026)`, schluessel, gelesen, tags });
  const photoText = JSON.stringify(photo);
  await schluesselAnlegen(jeton, ref, photoKey, photoText);
  const relu = await schluesselLesen(jeton, ref, photoKey);
  if (!relu || relu.value !== photoText) throw new Error(`la photo ${photoKey} relue ne correspond pas à ce qui a été écrit — RIEN d'autre n'est touché`);
  console.log(`PHOTO posée et relue : ${photoKey} (${schluessel.length} clés, ${photoText.length} caractères).`);

  // L'ordre : les semaines d'abord (ce que l'écran montre), le blob ensuite,
  // les rattachements en dernier. Une collision arrête tout ; la photo rend.
  const reihenfolge = [...tags.map((t) => "plan:week:" + t), STAMMDATEN_KEY, ...SIDECAR_MAP_KEYS, WARUECK_KEY].filter((k) => schluessel.includes(k));
  for (const key of reihenfolge) {
    const g = gelesen[key];
    await schluesselSchreiben(jeton, ref, key, JSON.stringify(plan.schreiben[key]), g.version);
    console.log(`  ÉCRIT  ${key}  (version ${g.version} → ${g.version + 1})`);
    if (key.startsWith("plan:week:")) await tabellenNachziehen(jeton, ref, key.slice(10), plan.schreiben[key]);
  }
  const rekonstruiert = plan.bericht.wochen.filter((w) => w.geste === "wiederaufbau").map((w) => w.tag);
  await spurLegen(jeton, ref, verlaufEintrag({
    aktion: "excel_import_zurueckgenommen", ref: importName, jetzt,
    grund: `Ordre de Proprietaire, 16./17.09.2026 : la ou les semaines importées par Excel (${tags.join(", ")}) sont supprimées`
      + (rekonstruiert.length ? ` ; ${rekonstruiert.join(", ")} revient du classeur du 14.09` : ""),
    vorher: plan.bericht.wochen.reduce((n, w) => n + w.kaesten, 0),
    nachher: plan.bericht.wochen.reduce((n, w) => n + (w.neu ? w.neu.kaesten : 0), 0),
    details: { tags, datei: importName, wochen: plan.bericht.wochen.map((w) => ({ tag: w.tag, geste: w.geste, vorher: { kaesten: w.kaesten, zeilen: w.zeilen }, nachher: w.neu ? { kaesten: w.neu.kaesten, zeilen: w.neu.zeilen } : { kaesten: 0, zeilen: 0 } })),
      imports: plan.bericht.imports, erinner: plan.bericht.sidecars, warueck: plan.bericht.warueck, zeuge: plan.bericht.zeuge, photo: photoKey },
  }));
  console.log(NL + `FAIT sur ${welt === "prod" ? "production" : "staging"}. Retour : --welt=${welt} --wiederherstellen=${stempel}`);
}

/** R3.4 — la semaine aussi dans les tables (plan-tabellen.mjs) ; un échec se DIT, le KV reste écrit. */
async function tabellenNachziehen(jeton, ref, tag, gepackt) {
  try {
    const r = await planTabellenSchreiben((_w, q) => sql(jeton, ref, q), null, tag, gepackt);
    console.log(r.ok ? `  TABLES ${tag}  écrites (plan_woche_schreiben)` : `  ATTENTION tables ${tag} NON écrites (${r.code}) — le KV l'est`);
  } catch (e) { console.log(`  ATTENTION tables ${tag} NON écrites (${e && e.message ? e.message : e}) — le KV l'est`); }
}

async function wiederherstellenLauf(jeton, ref, welt, stempel) {
  const photoKey = PHOTO_PREFIX + stempel;
  const p = await schluesselLesen(jeton, ref, photoKey);
  if (!p) throw new Error(`aucune photo ${photoKey} dans cette base`);
  const photo = jsonOderNull(p.value);
  if (!photo || !photo.schluessel) throw new Error(`la photo ${photoKey} est illisible`);
  if (photo.welt && photo.welt !== welt) throw new Error(`la photo ${photoKey} vient de « ${photo.welt} », pas de « ${welt} »`);
  const zurueck = [];
  for (const [key, alt] of Object.entries(photo.schluessel)) {
    const jetzt = await schluesselLesen(jeton, ref, key);
    if (jetzt) await schluesselSchreiben(jeton, ref, key, alt.value, jetzt.version);
    else await schluesselAnlegen(jeton, ref, key, alt.value);
    if (key.startsWith("plan:week:")) await tabellenNachziehen(jeton, ref, key.slice(10), jsonOderNull(alt.value));
    zurueck.push(key);
    console.log(`  RÉTABLIE  ${key}  (valeur de la photo, ${String(alt.value).length} caractères)`);
  }
  await spurLegen(jeton, ref, verlaufEintrag({
    aktion: "excel_import_rueckbau_zurueckgenommen", ref: IMPORT_NAME,
    grund: `retour à la photo ${photoKey}`, details: { photo: photoKey, schluessel: zurueck },
  }));
  console.log(NL + `FAIT : ${zurueck.length} clé(s) rétablie(s) depuis ${photoKey}.`);
}

const main = async () => {
  const flags = drapeauLesen(process.argv);
  const { anwenden, welt, wiederherstellen, wiederaufbau } = flags;
  const tags = flags.tags || TAGS;
  const importName = flags.importName || IMPORT_NAME;
  const importTs = flags.importTs || IMPORT_TS;
  const jeton = jetonLesen();
  const ref = refLesen(welt);
  const aufbauTags = wiederaufbau ? WIEDERAUFBAU_OPTION : [];
  const leerTags = tags.filter((t) => !aufbauTags.includes(t));
  console.log(`monde ${welt} · projet ${ref.slice(0, 4)}… · mode ${wiederherstellen ? "--WIEDERHERSTELLEN" : anwenden ? "--ANWENDEN (la base sera ÉCRITE)" : "lecture (aucune écriture)"} · geste : ${leerTags.join(" + ")} vidée(s)${aufbauTags.length ? ", " + aufbauTags.join(" + ") + " reconstruite(s) depuis le classeur du 14.09" : ""} · entrée d'import : « ${importName} » du ${importTs}`);
  if (wiederherstellen) { await wiederherstellenLauf(jeton, ref, welt, wiederherstellen); return 0; }
  const gemessen = await lesen(jeton, ref, { wiederaufbau: aufbauTags, tags });
  const plan = rueckbauPlan({ ...gemessen, leeren: leerTags, wiederaufbau: aufbauTags, importName, importTs });
  berichtDrucken(plan, importName);
  if (plan.verweigert.length) return 1;
  if (!anwenden) { console.log(NL + "Lecture seule : RIEN n'a été écrit. Relancer avec --welt=" + welt + " --anwenden pour écrire."); return 0; }
  await anwendenLauf(jeton, ref, welt, gemessen.gelesen, plan, { tags, importName, importTs });
  return 0;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  historischGesperrt("excel-import-zuruecknehmen");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
  // i18n.js (tiré par le parseur) laisse un minuteur vivant : on sort explicitement.
  main().then((code) => process.exit(code), (e) => { console.log(`ROUGE · ${e.message}`); process.exit(1); });
}
