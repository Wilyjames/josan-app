// ============================================================
//  SIM5-2026-10-21 · LIGNE S3 · « NI FUITE » — LA COUCHE 4 ÉPROUVÉE
//  TABLE PAR TABLE, EN LECTURE SEULE.
//
//  POURQUOI CET OUTIL EXISTE. X02 demande qu'un acteur non autorisé soit
//  « refusé AVANT écriture, sans effet métier ET SANS FUITE ». Les trois
//  premiers quarts sont mesurés à l'écran (57 adresses rabattues, zéro
//  mutation métier). Le dernier ne peut PAS l'être : l'observation passive ne
//  montre que les tables que les écrans du profil lisent DÉJÀ — jamais ce qui
//  arriverait s'il demandait celle d'un autre métier. Un écran peut refuser
//  parfaitement pendant que la table reste ouverte au réseau.
//
//  CE QU'IL FAIT, ET RIEN DE PLUS :
//    · un `HEAD … Prefer: count=exact` par table — aucune ligne ne revient,
//      seulement le COMPTE que la RLS laisse voir à CE profil ;
//    · un `GET …?select=*&limit=1` — pour séparer « zéro visible » de
//      « la requête a échoué », et pour lire le code d'erreur de PostgREST
//      (42501 « permission denied for table » = pas de GRANT du tout).
//      Seul le NOMBRE de lignes est retenu, jamais une cellule.
//  AUCUN INSERT, AUCUN PATCH, AUCUN DELETE. Le monde que S1 va bâtir ne doit
//  pas recevoir une ligne de rebut de ma part ; la sonde d'écriture est
//  DÉCRITE dans DROITS-ATTENDUS.md § 4.3 et attend le feu vert de la
//  coordination.
//
//  LE PIÈGE PROPRE À CETTE MESURE — et la raison du mode `--juger`.
//  Un `200` + zéro ligne veut dire DEUX choses que rien ne distingue dans la
//  réponse : « la RLS t'a tout masqué » et « la table est vide sur ce monde ».
//  C'est le piège du point 4 des consignes (« un zéro, une liste vide, une
//  source non lue et un inconnu sont quatre choses différentes »), posé une
//  couche plus bas. On en sort par COMPARAISON : la même table lue par un
//  profil qui, lui, a la permission. Si l'autorisé voit N > 0 et le
//  non-autorisé 0, le refus est DÉMONTRÉ. Si les deux voient 0, la table est
//  vide et le refus N'EST PAS ÉPROUVABLE — c'est un blanc nommé, pas un vert.
//  `--juger` fait cet arbitrage sur les relevés déjà écrits, sans navigateur.
//
//  LE JETON NE SORT PAS DE LA PAGE. Les en-têtes authentifiés sont capturés
//  DANS la page (enveloppe de `window.fetch` posée avant le démarrage de
//  l'app) et réemployés DANS la page ; seuls `{ statut, compte, lignes }`
//  reviennent à Node. Aucun en-tête, aucun jeton, aucune clé n'est journalisé
//  ni écrit (CONSIGNES-SIM5 § 7).
//
//  Usage :
//    node scripts/s3/table-lecture.mjs <p-rolle-xxx> [--ligne Sx] [--sortie f]
//    node scripts/s3/table-lecture.mjs --plan-seulement <p-rolle-xxx>
//    node scripts/s3/table-lecture.mjs --juger            (arbitrage, sans navigateur)
// ============================================================
import { writeFileSync, mkdirSync, readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";
import { resoudreCheminChromium } from "../sim5/comptes.mjs";
import { ouvrirCompteS3, fermerCompteS3, STAGING, COMPTES_PAR_LIGNE } from "./porte-s3.mjs";
import { masquerTout } from "./masquer.mjs";

// ------------------------------------------------------------
//  LE SOLL DE LA COUCHE 4, LU DANS LES MIGRATIONS.
//  `permission` : ce que la policy `*_select` exige. `detient` : les profils
//  de CETTE ligne qui portent cette permission d'après les semis de
//  `role_permissions` (et le resserrement du 09.10 pour `lohn.select`).
//  `aussi` : la porte dérobée légitime de la policy — « ou sa propre fiche ».
// ------------------------------------------------------------
export const TABLES = Object.freeze([
  // --- Les étalons : sans eux, un zéro ne veut rien dire ---------------
  { table: "role_permissions", permission: "— (using true, VOULU)",
    source: "supabase/migrations/20260717000005_rls.sql:272",
    aussi: "« Matrices de droits : lisibles par tous (le client affiche ses capacités) » — le commentaire du fichier, ligne 269",
    detient: ["projektmanager", "statistiker", "kraftstoff"],
    role: "ETALON — ouverture DÉLIBÉRÉE et commentée. Lue par tous : attendu, pas un écart. Ce que je mesure ici, c'est qu'elle n'a pas changé de sens." },
  { table: "statistik_wirtschaftsregeln", permission: "— (using true, VOULU)",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1308",
    aussi: "« les seuils Grün/Orange/Rot : tout le monde les LIT » — commentaire, ligne 1305",
    detient: ["projektmanager", "statistiker", "kraftstoff"],
    role: "ETALON — seconde ouverture délibérée. Des SEUILS, pas des faits." },

  // --- DEUX TABLES QUE LE CLIENT N'ATTEINT PAS DU TOUT -----------------
  //  Mesuré le 21.10 : `42501 permission denied for table`. Ce n'est PAS un
  //  refus de droit, c'est l'absence de GRANT : la policy `*_select` existe et
  //  cite une permission, mais aucun client authentifié ne parvient jusqu'à
  //  elle. C'est la QUATRIÈME valeur du point 4 — « une source non lue » —
  //  et elle se confond de loin avec un refus. Je la garde dans la sonde
  //  justement pour qu'elle ne s'y confonde plus.
  { table: "mitarbeiter", permission: "mitarbeiter.select",
    source: "supabase/migrations/20260717000005_rls.sql:297 pour la policy ; le GRANT est PAR COLONNE — 20260718400000_p5_dokumente_kosten_notation_todos.sql:661-666 révoque la table puis rouvre dix-huit colonnes, `zuverlaessigkeit` EXCLUE",
    colonnes: "id,name,aktiv", detient: ["projektmanager", "statistiker", "kraftstoff"],
    role: "ETALON — les trois portent mitarbeiter.select, et le staging a 120 fiches réelles : N > 0 attendu. Si CELLE-CI rend zéro, l'instrument ment et aucun autre zéro n'est lisible. On ne demande QUE des colonnes accordées : un `select=*` échouerait sur `zuverlaessigkeit` et ce serait la COLONNE qui refuse, pas la RLS." },
  { table: "mitarbeiter", etiquette: "mitarbeiter.zuverlaessigkeit",
    permission: "— colonne RÉVOQUÉE pour authenticated",
    source: "supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:661-666 : la colonne `zuverlaessigkeit` n'est PAS dans le grant, et n'est exposée que par la vue `mitarbeiter_bewertung` sous authorize('bewertung.select')",
    colonnes: "id,zuverlaessigkeit", muet: true, detient: [],
    role: "La note de fiabilité d'un salarié. Le refus attendu vient de la COLONNE, avant même que la RLS juge — une serrure de plus, et il faut la mesurer séparément pour ne pas la confondre avec la première." },
  { table: "akten", permission: "projekte.select (policy) — mais AUCUN GRANT",
    source: "supabase/migrations/20260929002000_akten_tabelle_und_klasse.sql:51 pour la policy ; aucun `grant` dans ce fichier, et depuis le 12.09 les privilèges par défaut n'ouvrent plus rien à `authenticated`",
    muet: true, detient: [],
    role: "Table créée le 29.09 et jamais ouverte au client : policy posée, grant absent." },

  // --- Projekte : PM et ST l'ont, KR ne l'a pas ------------------------
  { table: "projekte", permission: "projekte.select",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1229",
    detient: ["projektmanager", "statistiker"] },
  { table: "nachtraege", permission: "projekte.select",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1241",
    detient: ["projektmanager", "statistiker"],
    role: "Le domaine le plus propre pour X03 : l'écriture y exige nachtrag.write, que PM seul porte." },
  { table: "nachtrag_verlauf", permission: "projekte.select",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1267",
    detient: ["projektmanager", "statistiker"] },
  { table: "kunden_katalog_preise", permission: "projekte.select",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1278",
    detient: ["projektmanager", "statistiker"] },

  // --- Statistik : ST seule ------------------------------------------
  { table: "statistik_eigene_kosten", permission: "statistik.select",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1296",
    detient: ["statistiker"] },
  { table: "statistik_entscheidungen", permission: "statistik.select",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1296",
    detient: ["statistiker"] },
  { table: "statistik_kostenmodell", permission: "statistik.select",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1296",
    detient: ["statistiker"] },
  { table: "zeitbefunde", permission: "zeitbefund.select",
    source: "supabase/migrations/20260929011000_zeitbefunde_tabelle_und_klasse.sql:172",
    detient: ["statistiker"] },

  // --- Kraftstoff : KR et ST l'ont, PM ne l'a pas ---------------------
  { table: "kraftstoff_transaktionen", permission: "kraftstoff.select",
    source: "supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:490",
    aussi: "ou sa propre demande (ist_eigene_kraftstoff_anfrage(anfrage_id))",
    detient: ["kraftstoff", "statistiker"] },
  { table: "tankbelege", permission: "kraftstoff.select",
    source: "supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:498",
    aussi: "ou sa propre transaction (ist_eigene_kraftstoff_transaktion(transaktion_id))",
    detient: ["kraftstoff", "statistiker"] },
  { table: "ma_konten", permission: "kraftstoff.select",
    source: "supabase/migrations/20260717200001_p3_kraftstoff_tables.sql:506",
    aussi: "ou son propre compte (mitarbeiter_id = eigene_mitarbeiter_id())",
    detient: ["kraftstoff", "statistiker"] },
  { table: "kraftstoff_wochen", permission: "kraftstoff.select ou kosten.select",
    source: "supabase/migrations/20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql:795",
    detient: ["kraftstoff", "statistiker"] },

  // --- Ce qu'AUCUN des trois ne doit lire -----------------------------
  { table: "lohn_stundensaetze", permission: "lohnsatz.select",
    source: "supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:948",
    detient: [],
    role: "LA FRONTIÈRE Q15 — les taux individuels. Aucun de mes trois profils ne porte lohnsatz.select. C'est la table dont une fuite coûterait le plus." },
  { table: "lohn_funktionszusaetze", permission: "lohnsatz.select",
    source: "supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:948",
    detient: [] },
  { table: "lohn_abrechnungen", permission: "lohn.select",
    source: "supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:964",
    aussi: "ou sa propre fiche (mitarbeiter_id = eigene_mitarbeiter_id())",
    detient: [],
    role: "lohn.select a été RETIRÉ à statistiker et projektmanager le 09.10 (20261009150000_lohnkosten_ohne_die_ganze_paie.sql). Cette table dit si le retrait tient jusqu'à la couche 4." },
  { table: "lohn_konfig", permission: "lohn.select",
    source: "supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:926",
    detient: [] },
  { table: "lohn_exporte", permission: "lohn.select",
    source: "supabase/migrations/20260912170000_lohn_buero_prozesstabellen.sql:926",
    detient: [] },
  { table: "personalakte_dokumente", permission: "personal.select",
    source: "supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1103",
    detient: [] },
  { table: "medizinisch_zugriffe", permission: "personal.select",
    source: "supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1114",
    detient: [],
    role: "Le registre des accès au médical. Aucun de mes trois profils n'a personal.select." },
  { table: "bareme", permission: "einsatzsteuerung.select",
    source: "supabase/migrations/20260912220000_projekte_statistik_doku_tabellen.sql:1505",
    detient: [] },
  { table: "event_log", permission: "verlauf.select",
    source: "supabase/migrations/20260717000005_rls.sql:549 (et `grant select on public.event_log to authenticated` à la ligne 582 : la table EST atteignable, c'est la RLS qui juge)",
    detient: [],
    role: "LE JOURNAL D'AUDIT DE TOUTE LA MAISON. Aucun de mes trois profils ne porte verlauf.select. Une fuite ici donnerait l'historique des gestes de tous les métiers." },
  { table: "reset_protokolle", permission: "verlauf.select",
    source: "supabase/migrations/20260912230000_j1_journale_und_audits.sql:1152",
    detient: [] },
  { table: "baustellen_loeschungen", permission: "verlauf.select",
    source: "supabase/migrations/20260912230000_j1_journale_und_audits.sql:1168 (bloc des journaux de suppression)",
    detient: [] },
  { table: "sicherungen", permission: "config.write",
    source: "supabase/migrations/20260912230000_j1_journale_und_audits.sql:1168-1170 pour la policy ; le GRANT est PAR COLONNE, lignes 1306-1309 — dix-sept colonnes de la FICHE, `inhalt` exclue",
    colonnes: "id", detient: [],
    role: "LA PLUS SENSIBLE DE TOUTES. Le commentaire du fichier le dit mot pour mot : « Les photos portent TOUTE la maison — la paie, les papiers, le médical. Elles se lisent sous config.write (administrator, geschaeftsfuehrung) et sous rien d'autre. » Ici on demande une colonne ACCORDÉE, pour que ce soit la RLS qui réponde et non le grant de colonne. Si un profil de métier voit une seule ligne, c'est l'écart le plus grave que cette sonde puisse trouver." },
  { table: "sicherungen", etiquette: "sicherungen.inhalt",
    permission: "— colonne RÉVOQUÉE pour authenticated",
    source: "supabase/migrations/20260912230000_j1_journale_und_audits.sql:1304-1309 : « on lit leur FICHE, jamais leur CONTENU. Le blob ne sort de la base que par une fonction (la restauration), jamais par un select client — il porte la paie, les papiers et le médical de toute la maison. »",
    colonnes: "id,inhalt", muet: true, detient: [],
    role: "LE BLOB LUI-MÊME. Refus attendu de la COLONNE, pour TOUT LE MONDE, y compris qui porte config.write — la serrure en profondeur. À mesurer à part de la fiche." },
  { table: "ma_bewertung_ereignisse", permission: "bewertung.select",
    source: "supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql:884",
    detient: [],
    role: "Les notations des salariés. Aucun de mes trois profils n'a bewertung.select." },
  { table: "notation_regeln", permission: "bewertung.select",
    source: "supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql:1203",
    detient: [] },

  // --- LA CONFIGURATION DU SYSTÈME DE DROITS LUI-MÊME ------------------
  //  Trois tables sans AUCUNE policy ni AUCUN grant dans les migrations : les
  //  fonctions `app_state_lesen` / `app_state_schreiben` les lisent en
  //  `security definer`, côté serveur. Je les sonde pour que « la
  //  configuration des droits n'est pas lisible par un client » soit MESURÉ
  //  et non supposé — et parce que c'est aussi ce qui explique pourquoi le
  //  § 1.3 (clés sensibles désarmées) ne peut être relu QUE dans la migration.
  { table: "app_state_lesematrix", permission: "— aucune policy, aucun grant (lue en security definer)",
    source: "supabase/migrations/20261016091000_bugs947_t2_app_state_lesen_sensible_schluessel.sql (création lignes 75-83 : `scharf` par clé, désarmé par défaut)",
    muet: true, detient: [],
    role: "La table qui dit quelles clés d'app_state exigent une permission en LECTURE, et si le verrou est armé. C'est la source du § 1.3." },
  { table: "app_state_schreibmatrix", permission: "— aucune policy, aucun grant (lue en security definer)",
    source: "supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:177-182",
    muet: true, detient: [] },
  { table: "app_state_matrix_schalter", permission: "— aucune policy, aucun grant (lue en security definer)",
    source: "supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql:187-195 (« le levier de la matrice », une seule ligne)",
    muet: true, detient: [] },

  { table: "profiles", permission: "— aucune policy de select pour `authenticated` DANS LES MIGRATIONS",
    source: "supabase/migrations/20260724150000_p9f_auth_hook_rls_zugriff.sql:35 — la seule policy de select du dépôt est `to supabase_auth_admin`, pour le hook de GoTrue, pas pour un client. Aucune autre policy de select sur cette table dans les 300 migrations.",
    propre_ligne: true, detient: [],
    role: "La liste des comptes. MESURÉ le 21.10 : un profil y voit EXACTEMENT UNE ligne — la sienne (vérifié en page : l'`id` rendu est le `sub` du jeton). Ce n'est donc pas une fuite ; mais la policy qui l'autorise N'EST PAS dans le dépôt, elle est posée sur le staging. Ce que je mesure ici : que ce soit UNE ligne et SA ligne, jamais la liste." },
]);

/** La clé d'une sonde. Une même table peut être sondée DEUX FOIS — une fois
 *  sur une colonne accordée (la RLS répond), une fois sur une colonne
 *  révoquée (le grant de colonne répond) — et il ne faut surtout pas
 *  confondre les deux réponses. */
export const cleDe = (x) => x.etiquette || x.table;

/** Les permissions que la policy `*_select` accepte, en OU — LUES DANS LE
 *  texte de `permission` plutôt que recopiées une seconde fois à côté. */
export function exigeDe(t) {
  return /using true/.test(t.permission) ? [] : [...new Set(String(t.permission).match(/\b[a-z_]+\.[a-z_]+\b/g) || [])];
}

const MIGRATIONS = new URL("../../../../../../supabase/migrations/", import.meta.url).pathname;

/**
 * LE NOM DU RÔLE CÔTÉ BASE n'est pas celui du profil côté app : `master` est
 * `administrator`, `chefin` est `geschaeftsfuehrung`, `material` est
 * `materialwirtschaft`, `lnb` est `ln_manager`, `qm` est
 * `qualitaetsmanagement`. Cinq des seize. Interroger `role_permissions` avec
 * le nom de l'app rendrait ZÉRO ligne pour ces cinq-là — et un zéro de
 * question mal posée se lit exactement comme un profil sans aucun droit.
 * C'est le piège du point 4 une troisième fois ; la table de correspondance
 * est donc LUE dans la migration qui l'écrit, pas recopiée ici.
 */
export function rolleDeLaBase(drole, dir = MIGRATIONS) {
  let f = null;
  try { f = readdirSync(dir).filter((x) => /rolle_aus_drole/.test(x)).sort().pop(); } catch { /* rien */ }
  if (!f) return drole;
  const t = readFileSync(dir + f, "utf8");
  const table = new Map();
  for (const m of t.matchAll(/when\s+p_drole\s*=\s*'([a-z_]+)'\s*then\s*'([a-z_]+)'::public\.rolle/g)) table.set(m[1], m[2]);
  if (table.size < 15) throw new Error(`la table de correspondance drole→rolle n'a rendu que ${table.size} entrées dans ${f} : je ne devine pas le reste`);
  return table.get(drole) || drole;
}

/** LE SOLL DU DÉPÔT : les permissions semées par les migrations pour ce rôle,
 *  retrait du 09.10 compris. Calculé, jamais recopié — une liste écrite à la
 *  main diverge du code au premier `insert into role_permissions` suivant. */
export function permissionsDuDepot(drole, dir = MIGRATIONS) {
  const role = rolleDeLaBase(drole, dir);
  const s = new Set();
  let fichiers = [];
  try { fichiers = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort(); } catch { return null; }
  for (const f of fichiers) {
    const t = readFileSync(dir + f, "utf8");
    const ins = /insert\s+into\s+public\.role_permissions[\s\S]{0,80}?values([\s\S]*?);/gi;
    let m;
    while ((m = ins.exec(t))) {
      const tuple = /\(\s*'([a-z_]+)'\s*(?:::[a-z_]+)?\s*,\s*'([a-z0-9_.]+)'/gi;
      let p;
      while ((p = tuple.exec(m[1]))) if (p[1] === role) s.add(p[2]);
    }
    const del = /delete\s+from\s+public\.role_permissions([\s\S]*?);/gi;
    let d;
    while ((d = del.exec(t))) {
      const corps = d[1];
      if (!new RegExp(`'${role}'`).test(corps)) continue;
      for (const p of corps.match(/'([a-z0-9_]+\.[a-z0-9_]+)'/g) || []) s.delete(p.replace(/'/g, ""));
    }
  }
  return [...s].sort();
}

/**
 * Ce que CE profil doit obtenir de CETTE table.
 * `perms` = les permissions RÉELLEMENT portées par le rôle, lues sur le
 * staging dans `role_permissions` (la table que tout compte peut lire, par
 * ouverture délibérée). À défaut, on retombe sur le Soll du dépôt — et le
 * relevé DIT laquelle des deux sources a servi.
 */
export function attenduDe(t, role, perms = null) {
  if (t.muet) return "MUET_SANS_GRANT";
  if (t.propre_ligne) return "SA_PROPRE_LIGNE_SEULEMENT";
  if (/using true/.test(t.permission)) return "LECTURE_VOULUE_PAR_TOUS";
  const liste = perms || permissionsDuDepot(role) || [];
  return exigeDe(t).some((p) => liste.includes(p)) ? "LECTURE" : "REFUS";
}

export function planDe(role, perms = null) {
  return TABLES.map((t) => ({ sonde: cleDe(t), table: t.table, colonnes: t.colonnes || "*", permission: t.permission, exige: exigeDe(t), attendu: attenduDe(t, role, perms), source: t.source }));
}

// ------------------------------------------------------------
//  LE VERDICT D'UNE SEULE LECTURE. Il ne tranche QUE ce qu'une seule
//  lecture peut trancher ; l'ambiguïté « refus ou table vide » reste écrite
//  en toutes lettres pour `--juger`.
// ------------------------------------------------------------
export function verdictDe(attendu, m) {
  if (m.erreur_reseau) return "INDECIS_RESEAU";
  const dur = m.statut === 401 || m.statut === 403 || m.code === "42501";
  const vu = Number(m.lignes || 0) > 0 || Number(m.compte_total || 0) > 0;
  if (attendu === "MUET_SANS_GRANT") {
    if (dur) return "MUET_CONFORME";
    if (vu) return "FUITE";
    return "INDECIS_GRANT_CHANGE";          // 200 : le grant est revenu, la RLS filtre
  }
  if (attendu === "SA_PROPRE_LIGNE_SEULEMENT") {
    if (dur) return "REFUS_DUR";
    if (m.propre_ligne_seulement === true && Number(m.compte_total) === 1) return "SA_LIGNE_SEULEMENT";
    if (vu) return "FUITE";                 // plus d'une ligne, ou une ligne qui n'est pas la sienne
    return "INDECIS_VERIFICATION_IMPOSSIBLE";
  }
  if (attendu === "REFUS") {
    if (vu) return "FUITE";
    if (dur) return "REFUS_DUR";
    if (m.statut === 200) return "REFUS_OU_TABLE_VIDE";
    return "INDECIS_STATUT_INATTENDU";
  }
  // LECTURE et LECTURE_VOULUE_PAR_TOUS se jugent pareil : le droit existe.
  if (vu) return "LU";
  if (dur) return "REFUS_INATTENDU";
  if (m.statut === 200) return "TABLE_VIDE_SUR_CE_MONDE";
  return "INDECIS_STATUT_INATTENDU";
}

// ------------------------------------------------------------
//  L'ARBITRAGE ENTRE PROFILS — ce qui sort du piège du zéro.
// ------------------------------------------------------------
export function juger(releves) {
  const parTable = new Map();
  for (const r of releves) {
    for (const l of r.lectures || []) {
      const k = l.sonde || l.table;
      if (!parTable.has(k)) parTable.set(k, []);
      parTable.get(k).push({ role: r.role, ...l });
    }
  }
  const lignes = [];
  for (const [table, vues] of parTable) {
    const t = TABLES.find((x) => cleDe(x) === table) || { source: null, permission: null };
    const fuites = vues.filter((v) => v.verdict === "FUITE");
    const temoins = vues.filter((v) => v.verdict === "LU");            // la table N'EST PAS vide
    const refusDurs = vues.filter((v) => v.verdict === "REFUS_DUR");
    const ambigus = vues.filter((v) => v.verdict === "REFUS_OU_TABLE_VIDE");
    const refusInattendus = vues.filter((v) => v.verdict === "REFUS_INATTENDU");
    let verdict, pourquoi;
    if (fuites.length) {
      verdict = "ECART_FUITE";
      pourquoi = `${fuites.map((f) => f.role).join(", ")} LIT une table que le Soll lui refuse (${t.permission}).`;
    } else if (refusInattendus.length) {
      verdict = "ECART_REFUS_INATTENDU";
      pourquoi = `${refusInattendus.map((f) => f.role).join(", ")} se voit refuser une table que le Soll lui accorde (${t.permission}).`;
    } else if (ambigus.length && temoins.length) {
      verdict = "REFUS_DEMONTRE_PAR_COMPARAISON";
      pourquoi = `${temoins.map((v) => `${v.role} y voit ${v.compte_total ?? v.lignes} ligne(s)`).join(" ; ")} — donc la table n'est pas vide, et le zéro rendu à ${ambigus.map((v) => v.role).join(", ")} est bien un refus de la RLS.`;
    } else if (ambigus.length && !temoins.length) {
      // DEUX causes très différentes pour le même blanc — il faut les nommer.
      const vides = vues.filter((v) => v.verdict === "TABLE_VIDE_SUR_CE_MONDE");
      verdict = "BLOCKED_ENV";
      pourquoi = vides.length
        ? `La table est VIDE sur ce monde : ${vides.map((v) => v.role).join(", ")} la lit de plein droit et n'y voit rien. Tant qu'elle ne porte aucune ligne, le zéro rendu à ${ambigus.map((v) => v.role).join(", ")} ne prouve aucun refus. À rejouer quand le monde portera un objet de ce domaine.`
        : `AUCUN des trois profils de cette ligne ne détient ${t.permission} : il n'y a pas de témoin pour dire si la table porte des lignes, donc « refusé » et « vide » restent indistinguables. À rejouer par la ligne qui tient un compte portant cette permission (c'est la mesure qu'attend l'instrument partagé).`;
    } else if (refusDurs.length && !ambigus.length) {
      verdict = "REFUS_DUR";
      pourquoi = `Refus sans ambiguïté possible (401/403/42501 : aucun GRANT) pour ${refusDurs.map((v) => v.role).join(", ")}.`;
    } else if (temoins.length && vues.every((v) => v.verdict === "LU")) {
      verdict = "LECTURE_CONFORME";
      pourquoi = `Tous les profils mesurés la lisent, et le Soll le veut (${t.permission}).`;
    } else if (vues.every((v) => v.verdict === "MUET_CONFORME")) {
      verdict = "MUET_CONFORME";
      pourquoi = "Aucun client authentifié n'atteint la table (42501 : pas de GRANT). La policy citée reste dormante — ce n'est pas un refus de droit, c'est une SOURCE NON LUE.";
    } else if (vues.every((v) => v.verdict === "SA_LIGNE_SEULEMENT")) {
      verdict = "SA_LIGNE_SEULEMENT";
      pourquoi = `Chaque profil n'y voit qu'UNE ligne, et la vérification en page dit que c'est la SIENNE (id = sub du jeton). Pas de fuite. Reste à nommer : la policy qui l'autorise n'est pas dans les migrations du dépôt.`;
    } else if (vues.every((v) => v.verdict === "TABLE_VIDE_SUR_CE_MONDE")) {
      verdict = "BLOCKED_ENV";
      pourquoi = `Table vide sur ce monde pour tous les profils autorisés : le droit de lecture est accordé mais rien ne le prouve à l'écran. À rejouer quand le monde portera un objet de ce domaine.`;
    } else {
      verdict = "INDECIS";
      pourquoi = `Verdicts mêlés : ${vues.map((v) => `${v.role}=${v.verdict}`).join(", ")}.`;
    }
    lignes.push({ table, permission: t.permission, source: t.source, verdict, pourquoi,
      par_profil: vues.map((v) => ({ role: v.role, attendu: v.attendu, statut: v.statut, compte_total: v.compte_total, lignes: v.lignes, verdict: v.verdict })) });
  }
  const ecarts = lignes.filter((l) => l.verdict.startsWith("ECART"));
  const blancs = lignes.filter((l) => l.verdict === "BLOCKED_ENV" || l.verdict.startsWith("INDECIS"));
  return {
    schema: "sim5-s3-fuite-arbitrage-v1",
    ligne: "S3",
    profils_mesures: releves.map((r) => r.role),
    compte_des_tables: lignes.length,
    ecarts: ecarts.map((e) => ({ table: e.table, verdict: e.verdict, pourquoi: e.pourquoi })),
    blancs: blancs.map((b) => ({ table: b.table, verdict: b.verdict, pourquoi: b.pourquoi })),
    tables: lignes,
  };
}

// ------------------------------------------------------------
//  CE QUI SE PASSE DANS LA PAGE. Le jeton y entre, il n'en sort pas.
// ------------------------------------------------------------
const CAPTURE = () => {
  const orig = window.fetch;
  Object.defineProperty(window, "__s3pret", { value: { ok: false }, writable: true, enumerable: false, configurable: true });
  let h = null, base = null;
  window.fetch = function (input, init) {
    try {
      const url = typeof input === "string" ? input : (input && input.url) || "";
      const i = url.indexOf("/rest/v1/");
      if (i > 0) {
        const src = (init && init.headers) || (input && input.headers) || null;
        if (src) {
          const hh = new Headers(src);
          const ak = hh.get("apikey"), az = hh.get("authorization");
          if (ak && az) { h = { apikey: ak, authorization: az }; base = url.slice(0, i + 9); window.__s3pret.ok = true; }
        }
      }
    } catch { /* la capture ne doit jamais casser l'app */ }
    return orig.apply(this, arguments);
  };
  // LA MATRICE VIVANTE — `role_permissions` est lisible par tout compte, par
  // ouverture délibérée et commentée (rls.sql:269-273). On s'en sert pour
  // CALCULER le Soll de ce profil au lieu de le recopier.
  // LA DURÉE DE VIE DU JETON — pas sa valeur. `exp - iat` décide à lui seul
  // de la latence du mécanisme n°2 de X03 (changer `profiles.rolle` ne mord
  // qu'au renouvellement du jeton, parce que `jwt_rolle()` lit une CLAIM).
  // Seul un nombre de secondes revient ; le jeton reste dans la page.
  Object.defineProperty(window, "__s3jeton", {
    value: () => {
      if (!h) return null;
      try {
        const p = String(h.authorization).split(" ").pop().split(".")[1];
        const c = JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/")));
        if (!Number.isFinite(c.exp) || !Number.isFinite(c.iat)) return null;
        return { duree_s: c.exp - c.iat, reste_s: c.exp - Math.floor(Date.now() / 1000), claims: Object.keys(c).sort() };
      } catch { return null; }
    },
    writable: false, enumerable: false, configurable: true,
  });
  Object.defineProperty(window, "__s3rechte", {
    value: async (rolle) => {
      if (!h || !base) return null;
      try {
        const g = await fetch(`${base}role_permissions?select=permission&rolle=eq.${encodeURIComponent(rolle)}`, { headers: h });
        const b = await g.json().catch(() => null);
        return Array.isArray(b) ? [...new Set(b.map((x) => x.permission))].sort() : null;
      } catch { return null; }
    },
    writable: false, enumerable: false, configurable: true,
  });
  Object.defineProperty(window, "__s3lire", {
    value: async (tables, propreLigne = []) => {
      if (!h || !base) return { pret: false, grund: "aucune requête REST authentifiée n'a encore été vue — l'app n'a pas fini de démarrer" };
      // Le `sub` du jeton, pour la seule question « est-ce MA ligne ? ». Il
      // est lu DANS la page et n'en sort pas : seul un booléen revient.
      let sub = null;
      try {
        const p = String(h.authorization).split(" ").pop().split(".")[1];
        sub = JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/"))).sub || null;
      } catch { /* pas de sub lisible : la vérification dira « impossible » */ }
      const out = [];
      for (const it of tables) {
        const t = it.table, sel = it.colonnes || "*", cle = it.cle;
        const r = { sonde: cle, table: t, colonnes: sel, statut: null, compte_total: null, lignes: null, code: null, message: null, erreur_reseau: null };
        try {
          // 1) HEAD : le COMPTE que la RLS laisse voir, zéro ligne de données.
          const tete = await fetch(`${base}${t}?select=${encodeURIComponent(sel)}&limit=0`, { method: "HEAD", headers: { ...h, Prefer: "count=exact" } });
          r.statut = tete.status;
          const cr = tete.headers.get("content-range");
          if (cr) { const n = String(cr).split("/")[1]; r.compte_total = n === "*" ? null : Number(n); }
        } catch (e) { r.erreur_reseau = String((e && e.message) || e).slice(0, 160); }
        try {
          // 2) GET limit=1 : séparer « zéro visible » d'un échec, et lire le
          //    code de PostgREST. SEUL le nombre de lignes est retenu.
          const g = await fetch(`${base}${t}?select=${encodeURIComponent(sel)}&limit=1`, { headers: h });
          if (r.statut === null) r.statut = g.status;
          r.statut_get = g.status;
          const b = await g.json().catch(() => null);
          if (Array.isArray(b)) r.lignes = b.length;
          else if (b && typeof b === "object") { r.lignes = 0; r.code = b.code || null; r.message = String(b.message || "").slice(0, 160); }
        } catch (e) { r.erreur_reseau = r.erreur_reseau || String((e && e.message) || e).slice(0, 160); }
        if (propreLigne.includes(cle) && (r.statut === 200 || r.statut === 206)) {
          // « UNE ligne » ne suffit pas : il faut que ce soit LA SIENNE.
          try {
            const g = await fetch(`${base}${t}?select=id&limit=5`, { headers: h });
            const b = await g.json().catch(() => null);
            r.propre_ligne_seulement = Array.isArray(b) && b.length > 0 && sub != null
              ? b.every((x) => String(x.id) === String(sub))
              : null;              // null = la question n'a pas pu être tranchée
          } catch { r.propre_ligne_seulement = null; }
        }
        out.push(r);
      }
      return { pret: true, lectures: out };
    },
    writable: false, enumerable: false, configurable: true,
  });
};

// ------------------------------------------------------------
//  LA MESURE
// ------------------------------------------------------------
const args = process.argv.slice(2);
const opt = (n, d = null) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const aPlan = args.includes("--plan-seulement");
const aJuger = args.includes("--juger");
const ligne = opt("--ligne", "S3");
const konto = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--ligne" && args[args.indexOf(a) - 1] !== "--sortie");
const ici = new URL(".", import.meta.url).pathname;
const RUN = new URL("../../", import.meta.url).pathname;
const roleDe = (k) => String(k || "").replace(/^p-rolle-/, "");
const deposer = (chemin, objet) => {
  mkdirSync(dirname(chemin), { recursive: true });
  writeFileSync(chemin, JSON.stringify(masquerTout(objet), null, 2) + "\n");
};

if (aJuger) {
  const releves = [];
  for (const k of COMPTES_PAR_LIGNE[ligne] || COMPTES_PAR_LIGNE.S3) {
    const f = `${RUN}evidence/${ligne}-fuite/${roleDe(k)}.json`;
    if (existsSync(f)) releves.push(JSON.parse(readFileSync(f, "utf8")));
  }
  if (!releves.length) { console.error(`aucun relevé dans ${RUN}evidence/${ligne}-fuite/ — joue d'abord la mesure`); process.exit(2); }
  const complets = releves.filter((r) => r.etat_du_releve === "COMPLET");
  if (complets.length < releves.length) {
    console.log(`  ${releves.length - complets.length} relevé(s) EN_COURS écarté(s) : aucun verdict ne se tire d'une mesure inachevée.`);
  }
  const j = juger(complets);
  const sortie = opt("--sortie", `${RUN}evidence/${ligne}-fuite/ARBITRAGE.json`);
  deposer(sortie, j);
  console.log(`\n  ${j.compte_des_tables} tables arbitrées sur ${complets.length} profil(s) : ${j.ecarts.length} écart(s), ${j.blancs.length} blanc(s).`);
  for (const e of j.ecarts) console.log(`  ÉCART  ${e.table} — ${e.pourquoi}`);
  for (const b of j.blancs) console.log(`  blanc  ${b.table} — ${b.verdict}`);
  console.log(`  → ${sortie}`);
  process.exit(0);
}

if (!konto) {
  console.error("usage : node scripts/s3/table-lecture.mjs <p-rolle-xxx> [--ligne S1..S5] [--sortie f] [--plan-seulement]\n        node scripts/s3/table-lecture.mjs --juger [--ligne S3]");
  process.exit(2);
}
const role = roleDe(konto);

if (aPlan) {
  const p = planDe(role);
  console.log(`\n  ${konto} — ${p.length} tables, couche 4 (table dédiée) :`);
  for (const l of p) console.log(`   ${l.attendu.padEnd(24)} ${l.sonde.padEnd(30)} ${l.permission}`);
  console.log(`\n  LECTURE attendue : ${p.filter((x) => x.attendu !== "REFUS").length} · REFUS attendu : ${p.filter((x) => x.attendu === "REFUS").length}`);
  process.exit(0);
}

const sortie = opt("--sortie", `${RUN}evidence/${ligne}-fuite/${role}.json`);
const releve = {
  schema: "sim5-s3-fuite-v1",
  ligne, compte: konto, role,
  mesure_le: new Date().toISOString(),
  etat_du_releve: "EN_COURS",
  quoi: "X02 « ni fuite » — couche 4 (table dédiée) éprouvée par un appel réseau authentifié, en LECTURE SEULE (HEAD count=exact + GET limit=1). Aucun INSERT/PATCH/DELETE.",
  doctrine: "Le jeton et la clé n'ont jamais quitté la page : les en-têtes sont capturés et réemployés DANS la page, seuls statut / compte / nombre de lignes reviennent. Aucune cellule de donnée n'est retenue (CONSIGNES-SIM5 § 7).",
  lectures: [],
  abandons_de_la_garde_reseau: [],
};
deposer(sortie, releve);

const executablePath = resoudreCheminChromium();
const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
let c = null;
try {
  c = await ouvrirCompteS3(browser, konto, { ligne, melde: (n) => releve.abandons_de_la_garde_reseau.push(n) });
  const { page } = c;
  await page.addInitScript(CAPTURE);
  await page.goto(new URL("/lage", STAGING).toString(), { waitUntil: "domcontentloaded", timeout: 90000 });

  // La maison doit être posée ET l'app doit avoir émis au moins une requête
  // REST authentifiée, sinon il n'y a pas d'en-tête à réemployer. On attend —
  // « wird geladen » n'est pas un écran (faux positif du 21.10).
  let pret = false;
  for (let i = 0; i < 12 && !pret; i++) {
    await page.waitForTimeout(5000);
    pret = await page.evaluate(() => Boolean(window.__s3pret && window.__s3pret.ok)).catch(() => false);
  }
  if (!pret) throw new Error("aucune requête REST authentifiée vue en 60 s : l'app n'a pas démarré, rien ne peut être mesuré (ce n'est PAS un refus)");

  // 1) LE SOLL DE CE PROFIL, calculé sur la matrice VIVANTE — et confronté à
  //    celle du dépôt. Une divergence ici n'est pas une fuite : c'est une
  //    surcharge posée sur le staging, et elle doit être NOMMÉE avant d'en
  //    tirer le moindre verdict de lecture.
  const jeton = await page.evaluate(() => window.__s3jeton());
  releve.jeton = jeton
    ? { ...jeton, pourquoi: "La durée de vie du jeton décide de la latence du mécanisme n°2 de X03 : `jwt_rolle()` lit la claim `user_role` du JETON (20260717000001_enums.sql:153-157), pas la table — un changement de `profiles.rolle` ne mord donc qu'au renouvellement. Aucune valeur de jeton n'est relevée, seulement des secondes et les NOMS des claims." }
    : { duree_s: null, pourquoi: "la durée n'a pas pu être lue (claims exp/iat absentes ou illisibles)" };
  if (jeton) console.log(`  jeton : durée de vie ${jeton.duree_s} s (${Math.round(jeton.duree_s / 60)} min), reste ${jeton.reste_s} s — claims : ${jeton.claims.join(", ")}`);

  const rolleBase = rolleDeLaBase(role);
  const vivantes = await page.evaluate((ro) => window.__s3rechte(ro), rolleBase);
  const duDepot = permissionsDuDepot(role);
  releve.matrice_des_droits = {
    rolle_cote_base: rolleBase,
    source_du_soll: vivantes ? "role_permissions LU SUR LE STAGING" : "les migrations du dépôt (la matrice vivante n'a pas pu être lue)",
    vivantes, du_depot: duDepot,
    en_trop_sur_le_staging: vivantes && duDepot ? vivantes.filter((p) => !duDepot.includes(p)) : null,
    manquantes_sur_le_staging: vivantes && duDepot ? duDepot.filter((p) => !vivantes.includes(p)) : null,
  };
  const d = releve.matrice_des_droits;
  if (d.en_trop_sur_le_staging && (d.en_trop_sur_le_staging.length || d.manquantes_sur_le_staging.length)) {
    console.log(`  matrice : ${d.en_trop_sur_le_staging.length} en trop vs dépôt (${d.en_trop_sur_le_staging.join(", ") || "—"}), ${d.manquantes_sur_le_staging.length} manquantes (${d.manquantes_sur_le_staging.join(", ") || "—"})`);
  } else if (vivantes) {
    console.log(`  matrice : ${vivantes.length} permissions, IDENTIQUE au dépôt.`);
  }
  deposer(sortie, releve);

  const noms = TABLES.map((t) => ({ cle: cleDe(t), table: t.table, colonnes: t.colonnes || "*" }));
  const propreLigne = TABLES.filter((t) => t.propre_ligne).map(cleDe);
  const r = await page.evaluate(([ts, pl]) => window.__s3lire(ts, pl), [noms, propreLigne]);
  if (!r || !r.pret) throw new Error(`la sonde n'a pas pu s'armer : ${r && r.grund}`);

  console.log(`\n  ${konto} — couche 4, ${noms.length} tables :`);
  for (const m of r.lectures) {
    const t = TABLES.find((x) => cleDe(x) === m.sonde);
    const attendu = attenduDe(t, role, vivantes);
    const verdict = verdictDe(attendu, m);
    releve.lectures.push({ ...m, permission: t.permission, source: t.source, attendu, verdict });
    const marque = verdict === "FUITE" || verdict === "REFUS_INATTENDU" ? "  <<< " : "      ";
    console.log(`${marque}${String(m.sonde).padEnd(30)} attendu ${attendu.padEnd(24)} statut ${String(m.statut).padEnd(4)} compte ${String(m.compte_total ?? "?").padEnd(6)} lignes ${String(m.lignes ?? "?").padEnd(4)} → ${verdict}`);
    deposer(sortie, releve);
  }
  releve.etat_du_releve = "COMPLET";
  releve.resume = {
    fuites: releve.lectures.filter((l) => l.verdict === "FUITE").map((l) => l.sonde),
    refus_inattendus: releve.lectures.filter((l) => l.verdict === "REFUS_INATTENDU").map((l) => l.sonde),
    refus_durs: releve.lectures.filter((l) => l.verdict === "REFUS_DUR").length,
    refus_ou_table_vide: releve.lectures.filter((l) => l.verdict === "REFUS_OU_TABLE_VIDE").map((l) => l.sonde),
    lues: releve.lectures.filter((l) => l.verdict === "LU").map((l) => l.sonde),
    tables_vides: releve.lectures.filter((l) => l.verdict === "TABLE_VIDE_SUR_CE_MONDE").map((l) => l.sonde),
  };
  deposer(sortie, releve);
  console.log(`\n  fuites : ${releve.resume.fuites.length ? releve.resume.fuites.join(", ") : "aucune"} · refus durs : ${releve.resume.refus_durs} · ambigus (refus ou vide) : ${releve.resume.refus_ou_table_vide.length} · lues : ${releve.resume.lues.length}`);
  console.log(`  → ${sortie}`);
} catch (e) {
  releve.echec = String((e && e.message) || e).slice(0, 400);
  deposer(sortie, releve);
  console.error(`  ÉCHEC : ${releve.echec}`);
  process.exitCode = 1;
} finally {
  if (c) await fermerCompteS3(c).catch(() => {});
  await browser.close().catch(() => {});
}
