// ============================================================
//  V10 · LA GARDE DES MIGRATIONS (Wortlaut 184 — l'étage 1 des trois).
//
//  Décision de Wilfrid du 27.08 soir (« ok va y selon ton vorschlag ») :
//  la vérification des migrations vit à TROIS étages — la dérive en
//  continu (ICI, couloir C de la ronde, zéro token), le territoire
//  (chaque Revier éprouve le sien à l'écran), l'épreuve finale
//  (Wortlaut 183, complète, avant le reset final).
//
//  CE QUE CETTE GARDE MESURE, à chaque tour du couloir C (cadence
//  RONDE_C_TAKT_MIN de scripts/v10/moteur/logik.mjs — 30 min au
//  03.09.2026 ; la lire là plutôt que la figer ici), sans un token :
//   ① la LISTE : chaque migration du dépôt est appliquée en base
//     (supabase_migrations.schema_migrations), et la base ne porte
//     aucune migration inconnue du dépôt ;
//   ② l'EMPREINTE des droits effectifs : GRANTs par rôle, RLS et
//     policies (leurs expressions, pas seulement leurs noms), droits
//     d'exécution des fonctions — comparée à la référence versionnée
//     (docs/AUTOPILOT/V10/MIGRATIONS-REFERENZ.json).
//
//  L'INTELLIGENCE DE LA RÉFÉRENCE : une empreinte qui change PARCE QUE
//  de nouvelles migrations du dépôt ont été appliquées est une
//  ÉVOLUTION LÉGITIME — la garde re-pose la référence elle-même, en le
//  disant. Une empreinte qui change SANS migration nouvelle est une
//  DÉRIVE (un réglage changé à la console, un droit rouvert à la main) :
//  sortie rouge, la ronde dépose le constat, la série juge. La leçon
//  n371 en mécanisme : plus jamais neuf jours d'angle mort.
//  TROISIÈME CAS, appris le 03.09 d'une migration réelle : une migration
//  peut être appliquée SANS bouger l'empreinte (elle ne touche qu'un corps
//  de fonction et des lignes). La liste de la référence prend alors du
//  retard en silence — verdict REFERENZ_NACHTRAG : elle se rattrape, sans
//  rouge, pour qu'aucune migration déjà posée ne reste disponible demain
//  comme excuse à une vraie dérive.
//
//  OÙ EN EST LA GARDE (état du 03.09.2026 après les quatre migrations du
//  matin ; l'en-tête d'avant disait 54 et l'empreinte 6e27776a48da… — un
//  en-tête qui raconte un état disparu se met à jour, jamais ne s'efface) :
//   · le dépôt porte 57 migrations (54 cette nuit, 53 le 02.09 au soir).
//     Les QUATRE dernières ont été posées par le frère de cette garde,
//     scripts/v10/balayage/migration-anwenden.mjs (l'outil qui APPLIQUE une
//     migration nommée, né le 02.09 pour que plus aucun script jetable ne
//     touche la base) :
//       – 20260903031700_rolle_aus_drole_drei_profile (nuit du 02→03.09) :
//         la traduction drole → rolle rend enfin leur claim user_role aux
//         trois profils que le n°389 avait perdus (unterkunft,
//         fahrgemeinschaft, projektmanager) ;
//       – 20260903090000_q13_drei_profile_rechte (Q13) : les permissions
//         miroir de ces trois-là — unterkunft 0 → 3, fahrgemeinschaft
//         0 → 4, projektmanager 0 → 3, et jamais un euro de paie ;
//       – 20260903091000_q15_lohnsatz_select (Q15) : la permission
//         lohnsatz.select naît ; les taux nominatifs restent aux trois
//         rôles d'hier, l'Einsatzleitung garde les euros du suivi ;
//       – 20260903092000_renvoi26_kosten_zuordnung_manuell_text : la RPC
//         kosten_zuordnung_manuell attendait des uuid et recevait du texte
//         (« kp-1 », « Karlsruhe Gbf ») ; l'ancienne signature (uuid, uuid,
//         text) est déposée, la neuve (text, text, text) la remplace.
//   · la référence versionnée a été RE-POSÉE le 03.09 à 06:13:56 UTC avec
//     le motif REFERENZ_EVOLUTION — 552 GRANTs, 74 tables sous RLS, 128
//     policies, empreinte e1334423811b… — sur les quatre migrations
//     ci-dessus ; docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json
//     porte ce tour : 57 au dépôt, 57 en base, 0 fichier hors convention.
//   · CE QUI A FAIT BOUGER L'EMPREINTE CE MATIN — dit avec la prudence que
//     la mesure autorise. Le verdict est REFERENZ_EVOLUTION : l'empreinte a
//     changé ET quatre migrations nouvelles l'expliquent, donc la référence
//     s'est re-posée sans rougir, et c'est le bon comportement. MAIS la
//     lecture statique des quatre fichiers ne dit PAS laquelle a bougé quoi,
//     et il ne faut pas l'inventer : 090000 et 091000 n'écrivent que des
//     lignes de `role_permissions` — ni un GRANT, ni une RLS, ni une policy,
//     donc rien que ces quatre requêtes-là comptent ; 031700 et 091000 ne
//     font que REMPLACER un corps de fonction (même nom, même signature) ;
//     092000 dépose une signature (uuid,uuid,text) et en crée une autre
//     (text,text,text), mais la requête `funktionen` compare des `proname`,
//     pas des types — le nom, lui, ne change pas. Aucune des quatre n'a donc
//     de raison ÉVIDENTE de déplacer l'empreinte, et elle s'est déplacée.
//     Deux lectures possibles, et une seule requête les sépare : soit un
//     `grant execute` re-émis a rendu `darf` vrai là où il ne l'était pas,
//     soit quelque chose a bougé à la console entre le tour de 02:05 et
//     celui de 06:13 — ce qui serait exactement la DÉRIVE que cette garde
//     existe pour nommer, et qu'un REFERENZ_EVOLUTION vient d'absorber.
//     À TRANCHER PAR UNE MESURE, pas par un raisonnement : comparer les 552
//     GRANTs / 128 policies / lignes de `funktionen` de la référence
//     d'hier à celle d'aujourd'hui. C'est le seul point de cet en-tête qui
//     n'est pas prouvé au dépôt.
//   · CE QUE LA MIGRATION DE LA NUIT AVAIT APPRIS À CETTE GARDE, et qui
//     reste vrai. 20260903031700 a changé la base sans changer l'empreinte :
//     elle ne touche ni GRANT, ni RLS, ni policy, ni droit d'exécution —
//     seulement le CORPS d'une fonction et des lignes de profiles. Le
//     verdict GRUEN n'a donc rien re-posé, et la LISTE de la référence est
//     restée à 53 pendant que le dépôt en portait 54. Angle mort : la
//     prochaine dérive de console aurait été EXCUSÉE en « évolution
//     légitime » par cette migration-là, jamais inscrite à la référence.
//     D'où le verdict REFERENZ_NACHTRAG ci-dessous : empreinte stable +
//     migrations manquantes à la liste = la référence se rattrape, sans
//     rougir, et le dit. La leçon n371 tient par là aussi. (Ce matin le cas
//     ne s'est pas présenté : 092000 a fait bouger l'empreinte, et
//     REFERENZ_EVOLUTION a inscrit les quatre d'un coup.)
//   · la nuit du 02→03.09 puis ce matin, 45 puis 42 puis 15 agents ont
//     travaillé HORS de cette garde ; les SEULS écrits sous supabase/ sont
//     les migrations ci-dessus. Si l'empreinte des droits bouge sans
//     migration nouvelle, ce n'est donc toujours pas eux — c'est bien la
//     console, et c'est exactement ce que cette garde existe pour nommer.
//
//  Sortie : docs/AUTOPILOT/V10/MIGRATIONS-WACHE-LETZTER-LAUF.json
//  Exit 0 = rien à signaler (ou référence née / re-posée / rattrapée avec
//  son motif) ;
//  exit 1 = dérive, liste trouée, accès perdu, référence illisible ou
//  rapport non écrit — TOUT état où la garde ne garde pas est un fait à
//  juger, jamais un saut silencieux.
// ============================================================
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const REFERENZ_DATEI = join(repo, "docs", "AUTOPILOT", "V10", "MIGRATIONS-REFERENZ.json");
const RAPPORT_DATEI = join(repo, "docs", "AUTOPILOT", "V10", "MIGRATIONS-WACHE-LETZTER-LAUF.json");

// ---- décisions pures, testables à froid ----

/** Compare la liste du dépôt à celle de la base. */
export function vergleicheListen(depot, basis) {
  const d = new Set(depot), b = new Set(basis);
  return {
    fehltInBasis: depot.filter((v) => !b.has(v)),     // écrite, jamais appliquée
    fremdInBasis: basis.filter((v) => !d.has(v)),     // appliquée, inconnue du dépôt
  };
}

// ============================================================
//  12.09.2026 — LE REGISTRE DE MIGRATIONS N'EST PAS UNE PREUVE.
//
//  MESURÉ : la garde disait « 2 migrations du depot JAMAIS appliquees en
//  base », et l'une des deux — 20260911100000, le Prüfungsschein par fonction
//  — était en place EN PRODUCTION : ses cinq fonctions y répondent. La garde
//  ne lisait que `supabase_migrations.schema_migrations`, or l'outil de la
//  maison (`scripts/v10/tmp/_migration-anwenden.mjs`) exécute le SQL par la
//  porte d'API SANS rien inscrire dans ce registre. Toute migration posée par
//  lui y est invisible.
//
//  UN FAUX ROUGE COÛTE AUSSI CHER QU'UN FAUX VERT : il pousse à re-poser une
//  migration déjà là, ou à douter d'une garde qui a raison le jour suivant.
//
//  CE QUE LA GARDE FAIT MAINTENANT : pour chaque migration absente du
//  registre, elle lit le FICHIER, en extrait les objets qu'il pose (fonctions,
//  tables, colonnes, RLS), et demande à la base s'ils existent. Trois états au
//  lieu d'un : POSÉE HORS REGISTRE, JAMAIS POSÉE, PARTIELLE. Seules les deux
//  dernières sont un manque ; la première est une dette de registre, qui se
//  dit sans faire peur.
// ============================================================
/** Ce qu'un fichier de migration POSE, lu dans son texte. */
export function wirkungenAusSql(text) {
  const t = String(text || "").replace(new RegExp("--[^\n]*", "g"), " ");
  const uniq = (l) => [...new Set(l.filter(Boolean))];
  const prendre = (re, i = 1) => [...t.matchAll(re)].map((m) => (m[i] || "").replace(/^public\./i, "").replace(/"/g, "").toLowerCase());
  return {
    funktionen: uniq(prendre(/create\s+(?:or\s+replace\s+)?function\s+([\w."]+)\s*\(/gi)),
    tabellen: uniq(prendre(/create\s+table\s+(?:if\s+not\s+exists\s+)?([\w."]+)/gi)),
    rls: uniq(prendre(/alter\s+table\s+([\w."]+)\s+enable\s+row\s+level\s+security/gi)),
  };
}

/** L'état RÉEL d'une migration absente du registre, jugé par ses objets. */
export function wirkungStand(wirkungen, base) {
  const attendus = [];
  for (const f of wirkungen.funktionen) attendus.push({ art: "fonction", nom: f, da: base.funktionen.has(f) });
  for (const tb of wirkungen.tabellen) attendus.push({ art: "table", nom: tb, da: base.tabellen.has(tb) });
  for (const tb of wirkungen.rls) attendus.push({ art: "rls", nom: tb, da: base.rlsAn.has(tb) });
  if (!attendus.length) return { stand: "UNBEKANNT", attendus, grund: "le fichier ne pose ni fonction, ni table, ni RLS : son effet ne se lit pas ainsi" };
  const da = attendus.filter((x) => x.da).length;
  if (da === attendus.length) return { stand: "AUSSERHALB_REGISTER", attendus, grund: `ses ${da} objet(s) sont en base : posée hors registre` };
  if (da === 0) return { stand: "NIE_GESETZT", attendus, grund: `aucun de ses ${attendus.length} objet(s) n'est en base` };
  return { stand: "TEILWEISE", attendus, grund: `${da} objet(s) sur ${attendus.length} en base : application PARTIELLE, à examiner` };
}

/** Le verdict de la garde : rien / évolution légitime / dérive. */
export function wacheVerdikt({ referenz, listen, abdruck, depotListe, staende = null }) {
  const gruende = [];
  if (listen.fehltInBasis.length) {
    // 12.09.2026 : « absente du registre » n'est pas « absente de la base ».
    // Quand l'effet a ete mesure, il tranche ; sinon on garde l'ancien mot,
    // mais on dit qu'il porte sur le REGISTRE et non sur le schema.
    const par = (art) => (staende ? listen.fehltInBasis.filter((v) => (staende[v] || {}).stand === art) : []);
    const jamais = staende ? par("NIE_GESETZT") : listen.fehltInBasis;
    const partielles = par("TEILWEISE");
    const horsRegistre = par("AUSSERHALB_REGISTER");
    const inconnues = par("UNBEKANNT");
    if (jamais.length) gruende.push(`${jamais.length} migration(s) du depot JAMAIS posee(s) en base (mesure par leurs objets) : ${jamais.join(", ")}`);
    if (partielles.length) gruende.push(`${partielles.length} migration(s) PARTIELLEMENT posee(s) : ${partielles.join(", ")}`);
    if (inconnues.length) gruende.push(`${inconnues.length} migration(s) absente(s) du registre dont l'effet ne se lit pas (ni fonction, ni table, ni RLS) : ${inconnues.join(", ")}`);
    if (horsRegistre.length) gruende.push(`DETTE DE REGISTRE (pas un manque) : ${horsRegistre.length} migration(s) POSEE(S) HORS REGISTRE, leurs objets repondent en base : ${horsRegistre.join(", ")}`);
  }
  if (listen.fremdInBasis.length)
    gruende.push(`${listen.fremdInBasis.length} migration(s) en base INCONNUE(S) du depot : ${listen.fremdInBasis.join(", ")}`);
  if (!referenz) return { verdikt: "REFERENZ_NEU", gruende };
  // 03.09.2026 — une référence tronquée (écriture coupée, champ renommé) faisait
  // exploser `referenz.migrationen.includes` en TypeError : la garde mourait sur
  // une pile au lieu de rendre un verdict. Une référence illisible RENAÎT, et le
  // dit — sortie rouge, pour que personne ne prenne cette re-pose pour un vert.
  if (typeof referenz.abdruck !== "string" || !Array.isArray(referenz.migrationen)) {
    gruende.push("la reference versionnee est ILLISIBLE (abdruck ou migrationen manquant) : elle renait, ce tour ne garde rien");
    return { verdikt: "REFERENZ_NEU", gruende };
  }
  if (referenz.abdruck === abdruck) {
    if (gruende.length) return { verdikt: "ROT", gruende };
    // 03.09.2026 — MESURÉ SUR LA MIGRATION DE CETTE NUIT. 20260903031700
    // (rolle_aus_drole, les trois profils perdus) a été appliquée en
    // production à 04h : elle ne touche ni GRANT, ni RLS, ni policy, ni droit
    // d'exécution — l'empreinte n'a donc PAS bougé, le tour est sorti GRUEN et
    // la référence n'a rien re-posé. Sa LISTE est restée à 53 quand le dépôt
    // en portait 54. Conséquence : la prochaine empreinte qui change se serait
    // vue EXCUSER en « évolution légitime » par cette migration-là (elle est
    // « nouvelle » pour une liste périmée) — la dérive de console que cette
    // garde existe pour nommer serait passée pour un progrès. Une liste en
    // retard se rattrape donc tout de suite, et le dit ; ce n'est pas rouge :
    // rien n'a dérivé, seule la mémoire de la garde retardait.
    const nachzutragen = depotListe.filter((v) => !referenz.migrationen.includes(v));
    if (nachzutragen.length)
      return {
        verdikt: "REFERENZ_NACHTRAG",
        gruende: [`empreinte des droits INCHANGEE, mais ${nachzutragen.length} migration(s) appliquee(s) manquent a la LISTE de la reference : ${nachzutragen.join(", ")} — elle se rattrape, sinon la prochaine derive se ferait excuser par elles`],
      };
    return { verdikt: "GRUEN", gruende };
  }
  // L'empreinte a changé. Des migrations nouvelles depuis la référence ?
  const neue = depotListe.filter((v) => !referenz.migrationen.includes(v));
  if (neue.length && !gruende.length)
    return { verdikt: "REFERENZ_EVOLUTION", gruende: [`empreinte changee, expliquee par ${neue.length} migration(s) nouvelle(s) du depot : ${neue.join(", ")}`] };
  gruende.push("l'empreinte des droits a change SANS migration nouvelle du depot : DERIVE (reglage console, droit rouvert a la main ?)");
  return { verdikt: "ROT", gruende };
}

// ---- le monde : la base, le jeton, le dépôt ----

// 03.09.2026 — DEUX FAUTES DE CE PONT, corrigées ensemble.
//  ① `catch { return null; }` avalait TOUT : coffre vide, jeton d'une autre
//     forme, PowerShell introuvable, pont cassé — et la garde annonçait
//     toujours « jeton sbp_ absent du coffre Windows ». Un diagnostic faux
//     coûte plus cher qu'un diagnostic manquant. jeton-lesen.ps1 sort
//     maintenant des codes qui se distinguent (2 coffre vide, 3 jeton non
//     sbp_, 4 pont cassé) : on les NOMME.
//  ② execFileSync sans timeout : un powershell pendu tenait le couloir C
//     jusqu'à la hache des 15 min de la ronde, à chaque tour. Borné à 60 s —
//     lire une entrée du Credential Manager prend moins d'une seconde.
const JETON_GRUENDE = {
  2: "le coffre Windows ne porte aucune entree « Supabase CLI:supabase » (npx supabase login)",
  3: "l'entree du coffre existe mais ne porte pas un jeton sbp_ (npx supabase login pour la refaire)",
  4: "le pont jeton-lesen.ps1 n'a pas pu se compiler (Add-Type) — voir la ligne d'erreur ci-dessus",
};

function jetonLesen() {
  let brut;
  try {
    brut = execFileSync("powershell.exe",
      ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
      { encoding: "utf8", timeout: 60_000, windowsHide: true });
  } catch (e) {
    if (e.signal === "SIGTERM" || e.code === "ETIMEDOUT")
      return { jeton: null, grund: "le pont jeton-lesen.ps1 n'a pas repondu en 60 s (coffre verrouille, invite d'identite ?)" };
    return { jeton: null, grund: JETON_GRUENDE[e.status] || `le pont jeton-lesen.ps1 sort en erreur (exit ${e.status ?? "?"}) — ${e.message}` };
  }
  const j = String(brut).trim();
  if (!j.startsWith("sbp_"))
    return { jeton: null, grund: `le pont a rendu ${j.length} caractere(s) qui ne commencent pas par sbp_` };
  return { jeton: j, grund: null };
}

function refLesen() {
  let env;
  // 03.09.2026 — même faute que ci-dessus : « .env absent » et « .env présent
  // mais sans VITE_SUPABASE_URL » se disaient d'une seule voix.
  try { env = readFileSync(join(repo, ".env"), "utf8"); }
  catch (e) { return { ref: null, grund: `.env illisible a la racine du depot — ${e.code || e.message}` }; }
  const m = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  return m ? { ref: m[1], grund: null } : { ref: null, grund: "VITE_SUPABASE_URL ne se laisse pas lire dans .env" };
}

async function sql(jeton, ref, query) {
  // 03.09.2026 — fetch sans borne : une API muette laissait la garde attendre
  // sans fin (le couloir C ne rendait plus la main). 60 s ; ces cinq requêtes
  // de catalogue rendent en moins d'une seconde. Et le corps de la réponse
  // entre dans le message : « API 500 » tout seul n'a jamais rien réparé.
  let r;
  try {
    r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch (e) {
    throw new Error(`${e.name === "TimeoutError" ? "pas de reponse en 60 s" : e.message} sur la requete (${query.slice(0, 60)}...)`);
  }
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} sur la requete (${query.slice(0, 60)}...) : ${texte.slice(0, 200)}`);
  // La garde compte des lignes : si l'API rend autre chose qu'un tableau, le
  // `.map` d'après mourait en TypeError sans dire pourquoi.
  let lignes;
  try { lignes = JSON.parse(texte); }
  catch { throw new Error(`reponse illisible (non-JSON, ${texte.length} caracteres) sur la requete (${query.slice(0, 60)}...)`); }
  if (!Array.isArray(lignes)) throw new Error(`l'API n'a pas rendu un tableau de lignes sur la requete (${query.slice(0, 60)}...)`);
  return lignes;
}

// ---- le main ----
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // 03.09.2026 — la version se tirait par `replace(/_.*$/,"")`, ce qui rendait
  // le NOM ENTIER d'un fichier sans underscore et le glissait dans la
  // comparaison comme une fausse migration manquante. On prend la rune de tête
  // de chiffres, et un nom hors convention se NOMME au lieu de se déguiser.
  const dateien = readdirSync(join(repo, "supabase", "migrations")).filter((f) => f.endsWith(".sql"));
  const missgestaltet = dateien.filter((f) => !/^\d{14}_.+\.sql$/.test(f)).sort();
  const depotListe = dateien.map((f) => f.match(/^\d+/)?.[0] ?? f.replace(/\.sql$/, "")).sort();

  const { jeton, grund: jetonGrund } = jetonLesen();
  // 12.09.2026 — LA GARDE PEUT VISER L'AUTRE MONDE. Elle ne lisait que la base
  // de `.env`, c'est-a-dire la PRODUCTION. Or le chemin convenu est « staging
  // d'abord, production ensuite » : sans pouvoir interroger le staging, on ne
  // sait jamais ou en est la premiere moitie du chemin.
  const zielArg = process.argv.indexOf("--ziel");
  const ZIEL = zielArg >= 0 ? process.argv[zielArg + 1] : null;
  const { ref: refEnv, grund: refGrund } = refLesen();
  let ref = refEnv;
  // ET UNE SECONDE LEÇON, PAYÉE SUR-LE-CHAMP : viser un autre monde a REPOSÉ la
  // référence versionnée, qui suit la PRODUCTION. Une garde qui écrit sa
  // référence depuis une base qu'elle ne garde pas perd sa mémoire, et le
  // prochain tour trouverait « normale » une dérive de la production. Viser un
  // autre monde est donc une LECTURE : la référence n'est ni lue ni réécrite.
  if (ZIEL) {
    try {
      const { refs } = await import(new URL("../../../.codex_staging_sync/_verif/sql.mjs", import.meta.url).href);
      ref = refs[ZIEL] || null;
      if (!ref) { console.log(`GARDE MIGRATIONS: monde « ${ZIEL} » inconnu.`); process.exit(1); }
    } catch (e) { console.log(`GARDE MIGRATIONS: la porte SQL ne se lit pas — ${e.message}`); process.exit(1); }
  }
  if (!jeton || !ref) {
    console.log(`GARDE MIGRATIONS: ACCES PERDU — ${jetonGrund || refGrund}.`);
    console.log("La garde ne garde RIEN tant que l'acces manque : c'est un fait a juger, pas un saut silencieux.");
    process.exit(1);
  }

  let basisListe, grants, rls, policies, funktionen;
  try {
    basisListe = (await sql(jeton, ref, "select version from supabase_migrations.schema_migrations order by version"))
      .map((r) => String(r.version)).sort();
    grants = await sql(jeton, ref,
      "select grantee, table_name, privilege_type from information_schema.role_table_grants where table_schema='public' and grantee in ('anon','authenticated') order by 1,2,3");
    rls = await sql(jeton, ref,
      "select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' order by 1");
    policies = await sql(jeton, ref,
      "select tablename, policyname, cmd, roles::text as rollen, coalesce(qual,'') as qual, coalesce(with_check,'') as check_ from pg_policies where schemaname='public' order by 1,2");
    funktionen = await sql(jeton, ref,
      "select p.proname, r.rolname, has_function_privilege(r.rolname, p.oid, 'execute') as darf from pg_proc p join pg_namespace n on n.oid=p.pronamespace cross join pg_roles r where n.nspname='public' and r.rolname in ('anon','authenticated') order by 1,2");
  } catch (e) {
    console.log(`GARDE MIGRATIONS: la base ne repond pas — ${e.message}`);
    process.exit(1);
  }

  const stoff = JSON.stringify({ grants, rls, policies, funktionen });
  const abdruck = createHash("sha256").update(stoff).digest("hex");
  const listen = vergleicheListen(depotListe, basisListe);
  // 12.09.2026 — L'EFFET, POUR CHAQUE MIGRATION ABSENTE DU REGISTRE.
  const base = {
    funktionen: new Set((funktionen || []).map((r) => String(r.proname).toLowerCase())),
    tabellen: new Set((rls || []).map((r) => String(r.relname).toLowerCase())),
    rlsAn: new Set((rls || []).filter((r) => r.relrowsecurity).map((r) => String(r.relname).toLowerCase())),
  };
  const staende = {};
  for (const v of listen.fehltInBasis) {
    const datei = dateien.find((f) => f.startsWith(v));
    if (!datei) { staende[v] = { stand: "UNBEKANNT", grund: "aucun fichier du depot ne porte ce numero" }; continue; }
    try {
      staende[v] = wirkungStand(wirkungenAusSql(readFileSync(join(repo, "supabase", "migrations", datei), "utf8")), base);
    } catch (e) {
      staende[v] = { stand: "UNBEKANNT", grund: `fichier illisible : ${String(e.message).slice(0, 80)}` };
    }
  }
  // 03.09.2026 — un JSON.parse à nu sur la référence : un fichier tronqué par
  // une écriture coupée abattait la garde sur une pile. Une référence
  // impossible à relire est une référence ILLISIBLE (le verdict sait la
  // traiter), pas un plantage.
  let referenz = null;
  if (ZIEL) referenz = { abdruck, migrationen: depotListe, nurLesen: true };
  else if (existsSync(REFERENZ_DATEI)) {
    try { referenz = JSON.parse(readFileSync(REFERENZ_DATEI, "utf8")); }
    catch (e) { console.log(`GARDE MIGRATIONS: reference illisible sur le disque — ${e.message}`); referenz = {}; }
  }
  const v = wacheVerdikt({ referenz, listen, abdruck, depotListe, staende });

  // Les motifs nés APRÈS le verdict (nom de fichier hors convention, rapport
  // non écrit) rougissent le tour, mais ne doivent PAS transformer une
  // « évolution légitime » — dont le motif est bénin par construction — en
  // rouge : c'est ce drapeau, et non la longueur de gruende, qui décide.
  let rotNachtrag = false;
  if (missgestaltet.length) {
    v.gruende.push(`${missgestaltet.length} fichier(s) de supabase/migrations hors convention <14 chiffres>_<nom>.sql : ${missgestaltet.join(", ")}`);
    rotNachtrag = true;
    if (v.verdikt === "GRUEN") v.verdikt = "ROT"; // sinon le motif partait au rapport et le tour sortait vert quand même
  }

  const rapport = {
    joue_le: new Date().toISOString(), verdikt: v.verdikt, gruende: v.gruende,
    migrationen_depot: depotListe.length, migrationen_basis: basisListe.length,
    dateien_missgestaltet: missgestaltet,
    abdruck, grants: grants.length, rls: rls.length, policies: policies.length,
  };
  // 03.09.2026 — le rapport s'écrivait à nu : un docs/ absent ou en lecture
  // seule tuait la garde AVANT qu'elle ait dit son verdict, et le tour se
  // lisait comme un plantage muet. Le verdict se rend TOUJOURS ; l'échec
  // d'écriture devient lui-même un motif nommé.
  try {
    mkdirSync(dirname(RAPPORT_DATEI), { recursive: true });
    writeFileSync(RAPPORT_DATEI, JSON.stringify(rapport, null, 2));
  } catch (e) {
    console.log(`GARDE MIGRATIONS: rapport NON ECRIT (${RAPPORT_DATEI}) — ${e.message}`);
    v.gruende.push("le rapport du tour n'a pas pu s'ecrire : la garde a mesure, mais rien ne le prouve sur le disque");
    rotNachtrag = true;
    if (v.verdikt === "GRUEN") v.verdikt = "ROT";
  }

  // 03.09.2026 — REFERENZ_NACHTRAG rejoint les deux motifs qui RE-POSENT la
  // référence : sans cette ligne, le rattrapage se serait annoncé à chaque
  // tour sans jamais s'écrire (la liste périmée le rejouant sans fin).
  if (!ZIEL && (v.verdikt === "REFERENZ_NEU" || v.verdikt === "REFERENZ_EVOLUTION" || v.verdikt === "REFERENZ_NACHTRAG")) {
    // Une re-pose qui échoue et se tait ferait revivre la MÊME « évolution
    // légitime » à chaque tour, sans que rien ne bouge : rouge, et nommé.
    try {
      writeFileSync(REFERENZ_DATEI, JSON.stringify({
        posee_le: new Date().toISOString(), motif: v.verdikt,
        migrationen: depotListe, abdruck,
        detail: { grants: grants.length, rls: rls.length, policies: policies.length },
      }, null, 2));
    } catch (e) {
      console.log(`GARDE MIGRATIONS: ROUGE — la reference n'a PAS pu se re-poser (${e.message}).`);
      console.log("  sans elle, le meme verdict renaitra a chaque tour sans que rien n'ait bouge.");
      process.exit(1);
    }
    const WORT = {
      REFERENZ_NEU: "reference NEE",
      REFERENZ_EVOLUTION: "reference RE-POSEE (evolution legitime)",
      REFERENZ_NACHTRAG: "reference RATTRAPEE (empreinte stable, liste en retard)",
    };
    console.log(`GARDE MIGRATIONS: ${WORT[v.verdikt]} — ${depotListe.length} migrations, empreinte ${abdruck.slice(0, 12)}…`);
    for (const g of v.gruende) console.log("  " + g);
    process.exit((v.verdikt === "REFERENZ_NEU" && v.gruende.length) || rotNachtrag ? 1 : 0);
  }
  if (v.verdikt === "ROT") {
    console.log("GARDE MIGRATIONS: ROUGE.");
    for (const g of v.gruende) console.log("  " + g);
    process.exit(1);
  }
  console.log(`GARDE MIGRATIONS: vert — ${depotListe.length} migrations appliquees, empreinte des droits stable (${abdruck.slice(0, 12)}…).`);
}
