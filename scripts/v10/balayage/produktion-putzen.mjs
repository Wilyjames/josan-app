// ============================================================
//  V10 · BALAYAGE — NETTOYER DEUX SALETÉS LAISSÉES EN PRODUCTION
//  PAR LES INSTRUMENTS DE LA MAISON (03.09.2026).
//
//  Ce fichier ne corrige AUCUNE règle de l'application : le code est déjà
//  réparé aux deux endroits. Il ne touche que les DONNÉES que les campagnes
//  ont laissées derrière elles, et qu'aucun écran ne sait retirer.
//
//  ──────────────────────────────────────────────────────────────
//  SALETÉ ① — LES SEMAINES HORS CALENDRIER DE `plan:index`
//
//  Mesuré le 29.08 en production (docs/AUTOPILOT/V10/
//  R08-N412-PLAN-INDEX-DERAPE-2078.json) : `plan:index` porte, à la suite de
//  quatre semaines d'août 2026 et de quatre semaines de 2027, une file de
//  tags qui ne désignent aucune semaine de travail —
//    14.08-20.08.28 · 11.08-17.08.36 · 10.08-16.08.76 ·
//    26.07-01.08.77 · 02.08-08.08.77 ·
//    26.12-01.01.78 · 02.01-08.01.78 · 30.01-05.02.78
//  et tout ce que les ticks suivants ont pu poser au-delà (règle « année du
//  lundi > 2030 », qui rattrape 27.02-05.03.78 et ses semblables sans qu'il
//  faille réécrire la liste à chaque fois).
//
//  D'OÙ ELLES VIENNENT, établi le 29.08 (R08-K0102-N412-HERKUNFT.json) :
//  ce ne sont PAS des créations d'utilisateur. Les quatre premières sont les
//  « horizons » du test d'acceptation de la v6 (+2 ans, +10 ans, +50 ans,
//  docs/FINAL-ACCEPTANCE-REPORT.md l.559-566) ; les quatre dernières ont été
//  créées par des ticks v10 datés (K-0102 : 26.12-01.01.78 et 02.01-08.01.78 ;
//  K-0201 : 30.01-05.02.78 et 27.02-05.03.78). Toutes VIDES, aucune ne porte
//  un Mitarbeiter ni une Baustelle réelle.
//
//  CE QUE LE DÉFAUT n°412 A DÉJÀ RÉGLÉ, ET CE QU'IL N'A PAS PU RÉGLER :
//  `zukunftAnker` (src/lib/dates.js) empêche désormais ces tags d'ANCRER les
//  semaines proposées — l'écran ne propose plus 2078. Mais les tags restent
//  dans l'index, et chaque démarrage relit une clé `plan:week:<tag>` VIDE
//  par tag : un aller-retour réseau par tag, pour rien, à chaque ouverture,
//  pour tout le monde. Aucun écran de l'application ne supprime une semaine
//  entière (seule la cascade Baustelle/Schicht existe) : sans cet outil,
//  ces tags sont là pour toujours.
//
//  ──────────────────────────────────────────────────────────────
//  SALETÉ ② — K-1444 : UN TAUX HORAIRE « 1 » QU'AUCUNE MAIN N'A POSÉ
//
//  Registre KONSTATE.jsonl, K-1444 (02.09, 17:31) : deux sondes de la ronde
//  se contredisent avec la production sur la MÊME cellule.
//    · lohn-funktionen-katalog attend « P-R01-GERING36 : aucun taux explicite
//      sur aucun des 13 codes (témoin d'héritage pur) » et lit
//      ["","1","","","","","","","","","","",""] ;
//    · lohn-bord-taux-virgule attend « SOL RENDU : la cellule est revenue à
//      l'héritage pur (vide) après le test » et lit valeur="1".
//  Le deuxième code du catalogue est `150 SA` : c'est celui que la sonde du
//  bord écrit, et c'est celui qui n'a pas été rendu. Une sonde a écrit sur un
//  champ réel et n'a pas rendu le sol (doctrine du semis, Wortlaut 174+175).
//
//  POURQUOI PERSONNE NE L'A EFFACÉ : c'est de la PAIE (`state:lohnsaetze`),
//  et la doctrine de la maison réserve l'argent à le propriétaire. C'est aussi
//  pourquoi cet outil ne touche QUE des porteurs `P-*` (les semis de
//  campagne, sol à rendre) et REFUSE tout nom qui n'en est pas un : aucun
//  euro d'une personne réelle ne peut passer par ici, même sur une faute de
//  frappe de l'opérateur.
//
//  ──────────────────────────────────────────────────────────────
//  CE QU'IL FAIT, ET RIEN D'AUTRE
//    1. DEUX TEMPS. Sans `--anwenden`, il n'écrit RIEN : il lit, il montre,
//       il s'arrête. `--pruefen` est le défaut, et le rester même si
//       l'opérateur ne passe aucun drapeau est délibéré (leçon des scripts
//       jetables : un outil de production dont le défaut écrit est un piège).
//    2. IL NE SUPPRIME JAMAIS UNE SEMAINE QUI PORTE QUELQUE CHOSE. Le tri se
//       fait sur le CONTENU relu, pas sur le nom du tag : un horaire, un
//       client, une Anr, une ligne de personne, un titre de Kasten, une
//       ligne de matériel — un seul signe de vie et le tag est REFUSÉ,
//       gardé dans l'index, sa clé laissée intacte, et le refus est imprimé.
//    3. IL NE RETIRE QUE CE QU'IL A NOMMÉ D'AVANCE. Un tag qui n'est ni dans
//       la liste mesurée ni au-delà de 2030 n'est pas candidat, quoi qu'il
//       arrive.
//    4. IL N'IMPRIME JAMAIS UN SECRET : ni le jeton, ni la clé, ni le contenu
//       d'une semaine — des tags, des nombres, et le seul chiffre de paie que
//       K-1444 nomme déjà en clair dans le registre.
//    5. IL LAISSE UNE TRACE (garde n°158). Toute écriture ajoute son entrée à
//       `state:eventlog`, dans la forme exacte de `logEreignis`
//       (src/lib/verlauf.js l.113-163) : id, ts, domaene, aktion, akteur,
//       rolle, vorher/nachher, ref, details, demo. Un acte durable en
//       production sans trace n'existe pas.
//    6. IL ÉCRIT SOUS COMPARE-AND-SWAP. Même contrat que le client
//       (src/supabase.js `storage.set`, migration 20260806000000) :
//       `where key = … and version = <la version lue>`, puis `version + 1`.
//       Si quelqu'un a écrit entre la lecture et l'écriture, ZÉRO ligne est
//       touchée, l'outil s'arrête et le dit — jamais un écrasement muet.
//    7. IL RÉTABLIT L'ORDRE QUI NE PEUT PAS CASSER : l'index D'ABORD (le tag
//       cesse d'être relu au démarrage), les clés vides ENSUITE. Si la
//       seconde moitié échoue, il reste des clés que plus personne ne lit —
//       inerte. Dans l'autre ordre, l'index aurait pointé vers des clés
//       absentes.
//
//  Même chemin d'accès que la garde et que `migration-anwenden.mjs` : jeton
//  sbp_ du coffre Windows par `jeton-lesen.ps1`, référence du projet lue dans
//  `.env`, SQL par l'API de gestion Supabase. Tous les chemins sont ABSOLUS,
//  dérivés de `import.meta.url` (leçon K-0997).
//
//  Usage : node scripts/v10/balayage/produktion-putzen.mjs [--pruefen]
//          node scripts/v10/balayage/produktion-putzen.mjs --anwenden
//          [--nur=wochen] ou [--nur=lohn] pour ne jouer qu'une des deux moitiés.
// ============================================================
import { historischGesperrt } from "../../lib/historisch.mjs";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

// ------------------------------------------------------------
//  CE QUI EST NOMMÉ D'AVANCE
// ------------------------------------------------------------

/** Les huit tags mesurés en production le 29.08 (R08-N412-…-2078.json,
 *  champ `plan_index_integral`). Écrits en dur parce qu'ils ont été LUS,
 *  pas devinés : la règle d'année ci-dessous n'en rattrape que sept. */
export const BENANNTE_TAGS = [
  "14.08-20.08.28", "11.08-17.08.36", "10.08-16.08.76",
  "26.07-01.08.77", "02.08-08.08.77",
  "26.12-01.01.78", "02.01-08.01.78", "30.01-05.02.78",
];

/** Au-delà de cette année, une semaine n'est plus une semaine de travail :
 *  c'est un artefact. 2030 laisse quatre ans de planification au-delà du
 *  03.09.2026 — largement au-delà de tout usage, très en-deçà de 2036. */
export const JAHR_MAX = 2030;

/** Le témoin de K-1444 et le seul champ que le constat nomme. */
export const LOHN_ZEUGE = "P-R01-GERING36";
export const LOHN_FELD = "150 SA";

const APP_STATE = "public.app_state";
const PLAN_INDEX = "plan:index";
const EVENTLOG_KEY = "state:eventlog";
const EVENTLOG_MAX = 500;      // src/lib/verlauf.js — la fenêtre vive
const LOHNSAETZE_KEY = "state:lohnsaetze";
const STAMMDATEN_KEY = "app:stammdaten";

// ------------------------------------------------------------
//  LES RÈGLES PURES (aucune I/O — c'est par elles que l'outil se juge)
// ------------------------------------------------------------

/** COPIE VERBATIM de `montagVonWeekTag`, src/lib/dates.js (défaut n°191).
 *  Recopiée et non importée : `dates.js` tire `../i18n.js`, c'est-à-dire le
 *  graphe du navigateur, dans un script node. Le piège qu'elle porte est la
 *  seule raison de son existence : sur « 26.12-01.01.78 » l'année du tag est
 *  celle du DIMANCHE — le lundi, lui, est en 2077. Relue le 03.09.2026. */
export function montagVonWeekTag(tag) {
  const m = /^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2})$/.exec(String(tag || "").trim());
  if (!m) return null;
  const tagMo = Number(m[1]), monMo = Number(m[2]), monSo = Number(m[4]), jahrSo = 2000 + Number(m[5]);
  const jahrMo = monMo > monSo ? jahrSo - 1 : jahrSo;
  const d = new Date(jahrMo, monMo - 1, tagMo);
  return isNaN(d) || d.getMonth() !== monMo - 1 ? null : d;
}

/** L'année du LUNDI de la semaine, ou null si le tag n'en est pas un. */
export function jahrVonWeekTag(tag) {
  const d = montagVonWeekTag(tag);
  return d ? d.getFullYear() : null;
}

/** Candidat au retrait ? Nommé d'avance, OU au-delà de JAHR_MAX. Un tag
 *  illisible n'est JAMAIS candidat : on ne retire pas ce qu'on ne comprend
 *  pas — il part au rapport, sous les yeux de l'opérateur. */
export function tagAusserKalender(tag, { jahrMax = JAHR_MAX, benannt = BENANNTE_TAGS } = {}) {
  const t = String(tag || "").trim();
  if (benannt.includes(t)) return true;
  const j = jahrVonWeekTag(t);
  return j != null && j > jahrMax;
}

const clean = (v) => String(v == null ? "" : v).trim();

/** Une semaine porte-t-elle quelque chose ? Lue sur la forme PACKÉE, celle
 *  que le magasin stocke (`packWeek`, src/lib/woche.js l.206) :
 *    b.t = titres du Kasten · b.d[j] = [uhrzeit, kunde, anr, …]
 *    b.p[ligne][j] = [funktion, gemeldet, abgerechnet, auto, …] · b.m = matériel
 *  PLUS STRICTE que `blockHatEinsatz` de la maison : celle-ci ignore les
 *  titres et le matériel parce qu'elle répond à « y a-t-il un Einsatz ? ».
 *  La question ici est autre — « peut-on effacer sans rien perdre ? » — et
 *  le moindre signe de vie doit répondre non.
 *  Rend { leer, grund, blocks, spuren }. */
export function wocheIstLeer(rohwert) {
  const roh = rohwert == null ? "" : String(rohwert);
  if (!roh.trim()) return { leer: true, grund: "cle vide (0 octet)", blocks: 0, spuren: [] };
  let w;
  try { w = JSON.parse(roh); }
  catch { return { leer: false, grund: "valeur ILLISIBLE (pas du JSON) — jamais effacee", blocks: 0, spuren: ["illisible"] }; }
  // 03.09.2026 — ce test s'arrêtait à `typeof w === "object"` : un `[1,2,3]`
  // (ou tout JSON valide d'une AUTRE forme) passait, `w.blocks` valait
  // `undefined`, et la clé était déclarée VIDE — donc effaçable. Une semaine
  // se reconnaît à son tableau `blocks` (packWeek, src/lib/woche.js l.206) :
  // ce qui n'en a pas n'est pas une semaine, et ne s'efface pas d'ici.
  if (!w || typeof w !== "object" || Array.isArray(w) || !Array.isArray(w.blocks))
    return { leer: false, grund: "valeur d'une forme inconnue (pas une semaine packWeek) — jamais effacee", blocks: 0, spuren: ["forme inconnue"] };
  const blocks = w.blocks;
  const spuren = [];
  for (const b of blocks) {
    if (!b || typeof b !== "object") { spuren.push("bloc d'une forme inconnue"); continue; }
    if (clean(b.a)) spuren.push("adresse");
    if (clean(b.rn)) spuren.push("numero de facture");
    if ((b.t || []).some((x) => clean(x))) spuren.push("titre de Kasten");
    if ((b.d || []).some((D) => Array.isArray(D) && (clean(D[0]) || clean(D[1]) || clean(D[2]) || clean(D[6]))))
      spuren.push("jour occupe (horaire/client/Anr/statut)");
    if ((b.p || []).some((r) => Array.isArray(r) && r.some((x) => Array.isArray(x) && x.some((v) => clean(v)))))
      spuren.push("ligne de personne");
    if ((b.m || []).some((m) => Array.isArray(m) && m.some((v) => clean(v))))
      spuren.push("ligne de materiel");
  }
  if (spuren.length) return { leer: false, grund: `PORTEUSE : ${[...new Set(spuren)].join(", ")}`, blocks: blocks.length, spuren: [...new Set(spuren)] };
  return { leer: true, grund: blocks.length ? `${blocks.length} Kasten, tous sans aucune trace` : "aucun Kasten", blocks: blocks.length, spuren: [] };
}

/** Le plan du nettoyage des semaines, à partir de ce qui a été LU.
 *  `index`  : le tableau de tags de plan:index (tel quel).
 *  `wochen` : Map/objet tag → valeur brute de plan:week:<tag> (undefined = clé absente).
 *  Rend { neuerIndex, entfernen, verweigert, unberuehrt, unlesbarerIndex }. */
export function wochenPlan({ index, wochen = {} }) {
  if (!Array.isArray(index)) return { neuerIndex: null, entfernen: [], verweigert: [], unberuehrt: [], unlesbarerIndex: true };
  const entfernen = [];       // { tag, schluesselDa, grund }
  const verweigert = [];      // { tag, grund } — restent dans l'index
  const unberuehrt = [];      // les tags légitimes
  for (const tag of index) {
    if (!tagAusserKalender(tag)) { unberuehrt.push(tag); continue; }
    const da = Object.prototype.hasOwnProperty.call(wochen, tag);
    const urteil = da ? wocheIstLeer(wochen[tag]) : { leer: true, grund: "aucune cle plan:week (deja absente)", blocks: 0, spuren: [] };
    if (urteil.leer) entfernen.push({ tag, schluesselDa: da, grund: urteil.grund, blocks: urteil.blocks });
    else verweigert.push({ tag, grund: urteil.grund, blocks: urteil.blocks, spuren: urteil.spuren });
  }
  const weg = new Set(entfernen.map((e) => e.tag));
  return { neuerIndex: index.filter((t) => !weg.has(t)), entfernen, verweigert, unberuehrt, unlesbarerIndex: false };
}

/** Le plan du nettoyage de K-1444. Refuse tout porteur qui n'est pas un
 *  semis `P-*` : l'argent d'une personne réelle ne passe pas par ici.
 *  Rend { maId, gefunden, neueLoehne, verweigert }. */
export function lohnPlan({ lohnsaetze, stammdaten, name = LOHN_ZEUGE, feld = LOHN_FELD }) {
  if (!/^P-/.test(String(name || "")))
    return { maId: null, gefunden: [], neueLoehne: null, verweigert: `« ${name} » n'est pas un semis P-* — cet outil ne touche a la paie d'aucune personne reelle` };
  const mas = (stammdaten && Array.isArray(stammdaten.mitarbeiter)) ? stammdaten.mitarbeiter : [];
  const ma = mas.find((m) => m && clean(m.name) === clean(name));
  if (!ma || !ma.id) return { maId: null, gefunden: [], neueLoehne: null, verweigert: `aucun Mitarbeiter nomme « ${name} » dans ${STAMMDATEN_KEY}` };
  const loehne = (lohnsaetze && lohnsaetze.loehne && typeof lohnsaetze.loehne === "object") ? lohnsaetze.loehne : null;
  if (!loehne) return { maId: ma.id, gefunden: [], neueLoehne: null, verweigert: `${LOHNSAETZE_KEY} ne porte aucune table \`loehne\`` };
  const L = loehne[ma.id];
  if (!L || typeof L !== "object") return { maId: ma.id, gefunden: [], neueLoehne: null, verweigert: null };
  const gefunden = [];
  const neuL = { ...L };
  // On ne retire QUE le champ nommé par K-1444. `std` (le Grundlohn) et
  // `zusaetze` (le barème individuel) restent : les sondes du catalogue
  // POSENT un Grundlohn avant de juger l'héritage — l'effacer casserait
  // l'écran au lieu de le rendre.
  if (Object.prototype.hasOwnProperty.call(neuL, feld) && clean(neuL[feld]) !== "") {
    gefunden.push({ feld, wert: neuL[feld] });
    delete neuL[feld];
  }
  return { maId: ma.id, gefunden, neueLoehne: gefunden.length ? { ...loehne, [ma.id]: neuL } : null, verweigert: null };
}

/** Une entrée du Verlauf, dans la forme EXACTE de `logEreignis`
 *  (src/lib/verlauf.js l.113-163). `akteur` reste « System » — c'est ce que
 *  cette fonction met quand personne n'est en session — et `rolle` nomme
 *  l'outil plutôt qu'un rôle de l'app : mentir sur le rôle serait pire que
 *  n'en avoir pas. */
export function verlaufEintrag({ aktion, ref, details, vorher = null, nachher = null, grund = null, jetzt = new Date(), id = null }) {
  return {
    id: id || `putzen-${jetzt.getTime()}-${Math.random().toString(36).slice(2, 10)}`,
    ts: jetzt.toISOString(),
    domaene: "app",
    aktion,
    akteur: "System",
    rolle: "V10 · produktion-putzen",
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

/** Le SQL d'une chaîne, sans jamais coller une apostrophe dans une requête. */
export function sqlText(s) { return `'${String(s == null ? "" : s).replace(/'/g, "''")}'`; }

// ------------------------------------------------------------
//  LES PORTES (I/O) — même chemin que migration-anwenden.mjs
// ------------------------------------------------------------
function jetonLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
function refLesen() {
  const m = readFileSync(join(repo, ".env"), "utf8")
    .match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (!m) throw new Error("reference du projet introuvable dans .env");
  return m[1];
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
  catch { throw new Error(`reponse illisible de l'API (non-JSON, ${texte.length} caracteres)`); }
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
    throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base — quelqu'un a ecrit entre-temps. RIEN n'a ete change par cette etape ; relancer --pruefen puis --anwenden.`);
}

const jsonOderNull = (s) => { try { return JSON.parse(s); } catch { return null; } };

// ------------------------------------------------------------
//  LE COURS DE L'OUTIL
// ------------------------------------------------------------
export function drapeauLesen(argv) {
  const a = argv.slice(2);
  const anwenden = a.includes("--anwenden");
  const nurArg = a.find((x) => x.startsWith("--nur="));
  const nur = nurArg ? nurArg.slice("--nur=".length) : "beides";
  if (!["beides", "wochen", "lohn"].includes(nur)) throw new Error(`--nur= accepte « wochen », « lohn » ou rien (lu : « ${nur} »)`);
  return { anwenden, nur };
}

async function spurLegen(jeton, ref, eintrag) {
  const log = await schluesselLesen(jeton, ref, EVENTLOG_KEY);
  if (!log) { console.log(`ATTENTION — ${EVENTLOG_KEY} est ABSENTE de la base : la trace n'a pas pu etre posee (garde n158).`); return false; }
  const liste = jsonOderNull(log.value);
  const { neu, ueberlauf } = eventlogAnhaengen(Array.isArray(liste) ? liste : [], eintrag);
  if (ueberlauf.length) {
    // Le journal ne jette rien en douce (verlauf.js, décision des 245) : ce
    // qui sort de la fenêtre vive est NOMMÉ ici plutôt qu'archivé à la main
    // depuis un script — l'archivage est le métier de l'app, pas le nôtre.
    console.log(`NOTE : ${ueberlauf.length} entree(s) sortiraient de la fenetre vive de ${EVENTLOG_KEY} ; l'outil NE les archive pas.`);
  }
  await schluesselSchreiben(jeton, ref, EVENTLOG_KEY, JSON.stringify(neu), log.version);
  console.log(`TRACE posee au Verlauf : « ${eintrag.aktion} » (${EVENTLOG_KEY}).`);
  return true;
}

async function wochenTeil(jeton, ref, anwenden) {
  console.log("\n── ① SEMAINES HORS CALENDRIER (plan:index) ──");
  const idx = await schluesselLesen(jeton, ref, PLAN_INDEX);
  if (!idx) { console.log(`${PLAN_INDEX} est ABSENTE de la base — rien a faire.`); return; }
  const index = jsonOderNull(idx.value);
  if (!Array.isArray(index)) { console.log(`${PLAN_INDEX} n'est pas une liste de tags — RIEN n'est touche.`); return; }
  console.log(`${PLAN_INDEX} : ${index.length} tag(s), version ${idx.version}.`);

  const kandidaten = index.filter((t) => tagAusserKalender(t));
  if (!kandidaten.length) { console.log("aucun tag hors calendrier — l'index est propre."); return; }

  // On ne relit QUE les candidats : aucune semaine légitime n'est même lue.
  const liste = kandidaten.map((t) => sqlText("plan:week:" + t)).join(", ");
  const zeilen = await sql(jeton, ref, `select key, coalesce(length(value), 0) as laenge, value from ${APP_STATE} where key in (${liste})`);
  const wochen = {};
  for (const z of (Array.isArray(zeilen) ? zeilen : [])) wochen[String(z.key).replace(/^plan:week:/, "")] = z.value;

  const plan = wochenPlan({ index, wochen });
  for (const e of plan.entfernen) console.log(`  RETIRER  ${e.tag}  (${e.grund}${e.schluesselDa ? "" : " · aucune cle a supprimer"})`);
  for (const v of plan.verweigert) console.log(`  GARDER   ${v.tag}  REFUS — ${v.grund}`);
  console.log(`bilan : ${plan.entfernen.length} tag(s) a retirer, ${plan.verweigert.length} refus, ${plan.unberuehrt.length} tag(s) legitimes intacts.`);
  if (!plan.entfernen.length) return;
  if (!anwenden) { console.log("--pruefen : RIEN n'a ete ecrit."); return; }

  // L'index D'ABORD : dès qu'il est écrit, plus aucun démarrage ne relit ces clés.
  await schluesselSchreiben(jeton, ref, PLAN_INDEX, JSON.stringify(plan.neuerIndex), idx.version);
  console.log(`${PLAN_INDEX} REECRITE : ${index.length} → ${plan.neuerIndex.length} tags.`);
  await spurLegen(jeton, ref, verlaufEintrag({
    aktion: "plan_index_bereinigt", ref: PLAN_INDEX,
    grund: "n412 / K-0263 — artefacts de campagne hors calendrier, tous vides",
    vorher: index.length, nachher: plan.neuerIndex.length,
    details: { entfernt: plan.entfernen.map((e) => e.tag), verweigert: plan.verweigert.map((v) => v.tag) },
  }));

  // Les clés vides ENSUITE. Chacune est re-vérifiée par la base elle-même :
  // le `and coalesce(length(value),0) = 0` n'efface une clé que si elle est
  // TOUJOURS vide au moment du delete — une semaine remplie entre la lecture
  // et l'écriture survit à cet outil.
  const zuLoeschen = plan.entfernen.filter((e) => e.schluesselDa && e.blocks === 0);
  if (!zuLoeschen.length) { console.log("aucune cle plan:week a supprimer."); return; }
  const namen = zuLoeschen.map((e) => sqlText("plan:week:" + e.tag)).join(", ");
  const weg = await sql(jeton, ref,
    `delete from ${APP_STATE} where key in (${namen}) and coalesce(length(value), 0) = 0 returning key`);
  const anzahl = Array.isArray(weg) ? weg.length : 0;
  console.log(`cles plan:week supprimees : ${anzahl} / ${zuLoeschen.length}${anzahl < zuLoeschen.length ? " — les autres ne sont PLUS vides et ont ete laissees" : ""}.`);
  await spurLegen(jeton, ref, verlaufEintrag({
    aktion: "plan_wochen_leerschluessel_entfernt", ref: PLAN_INDEX,
    grund: "cles plan:week vides des tags hors calendrier",
    vorher: zuLoeschen.length, nachher: anzahl,
    details: { tags: zuLoeschen.map((e) => e.tag) },
  }));
}

async function lohnTeil(jeton, ref, anwenden) {
  console.log("\n── ② K-1444 · LE TAUX « 1 » DU TEMOIN (state:lohnsaetze) ──");
  const ls = await schluesselLesen(jeton, ref, LOHNSAETZE_KEY);
  if (!ls) { console.log(`${LOHNSAETZE_KEY} est ABSENTE de la base — rien a faire.`); return; }
  const sdRoh = await schluesselLesen(jeton, ref, STAMMDATEN_KEY);
  const lohnsaetze = jsonOderNull(ls.value);
  const stammdaten = sdRoh ? jsonOderNull(sdRoh.value) : null;
  if (!lohnsaetze || !stammdaten) { console.log("une des deux cles est illisible — RIEN n'est touche."); return; }

  const plan = lohnPlan({ lohnsaetze, stammdaten });
  if (plan.verweigert) { console.log(`  REFUS — ${plan.verweigert}`); return; }
  if (!plan.gefunden.length) { console.log(`  ${LOHN_ZEUGE} : aucun taux explicite — le sol est deja rendu, rien a faire.`); return; }
  for (const g of plan.gefunden) console.log(`  RETIRER  ${LOHN_ZEUGE} · code « ${g.feld} » = ${JSON.stringify(g.wert)} (aucune main humaine ne l'a pose — K-1444)`);
  if (!anwenden) { console.log("--pruefen : RIEN n'a ete ecrit."); return; }

  const neu = { ...lohnsaetze, loehne: plan.neueLoehne };
  await schluesselSchreiben(jeton, ref, LOHNSAETZE_KEY, JSON.stringify(neu), ls.version);
  console.log(`${LOHNSAETZE_KEY} REECRITE : le taux du temoin est retire.`);
  await spurLegen(jeton, ref, verlaufEintrag({
    aktion: "lohnsatz_rueckstand_entfernt", ref: LOHNSAETZE_KEY,
    grund: "K-1444 — residu d'une sonde qui n'a pas rendu le sol (semis P-*)",
    vorher: plan.gefunden[0].wert, nachher: "",
    details: { mitarbeiter: LOHN_ZEUGE, felder: plan.gefunden.map((g) => g.feld) },
  }));
}

const main = async () => {
  const { anwenden, nur } = drapeauLesen(process.argv);
  const jeton = jetonLesen();
  const ref = refLesen();
  console.log(`projet ${ref.slice(0, 4)}… · mode ${anwenden ? "--ANWENDEN (la base sera ECRITE)" : "--pruefen (aucune ecriture)"} · portee ${nur}`);
  if (nur !== "lohn") await wochenTeil(jeton, ref, anwenden);
  if (nur !== "wochen") await lohnTeil(jeton, ref, anwenden);
  console.log(anwenden ? "\nFINI." : "\nFINI — deux temps : relancer avec --anwenden pour ecrire.");
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  historischGesperrt("produktion-putzen");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
  main().catch((e) => { console.log(`ROUGE · ${e.message}`); process.exit(1); });
}
