// =============================================================================
// scripts/db-test.mjs — P1 : tests d'invariants de la base (PGlite, sans Docker)
// =============================================================================
// Lancement :  npm run test:db   (= node scripts/db-test.mjs)
//
// Monte un Postgres WASM en mémoire (@electric-sql/pglite), applique
// baseline + migrations + seed, puis vérifie les invariants du socle P1
// (PLAN-V2.md §2.2, §2.9, §3) avec des assertions comptées :
//
//   A. version++ : seule une modification MATÉRIELLE (datum/uhrzeit/baustelle)
//      incrémente la version du Schicht ; synchronisation vers zuweisungen.
//   B. règle verte : bestaetigt @ version courante = verte ; la modification
//      du Schicht fait sauter la coche ; re-Bestätigung reverdit ; heures
//      comptées dans agg_ma_stunden UNIQUEMENT si verte.
//   C. agg_ma_stunden par delta : confirmation, invalidation, refus,
//      changement de Mitarbeiter, déplacement de Schicht (Tausch), statuts
//      du Schicht (storniert/ausfall/abgeschlossen), suppressions en cascade.
//   D. event_log : audit générique + événements dédiés, idempotenz_key,
//      acteur/rôle capturés, log_event inaccessible aux clients.
//   E. presence genehmigt × Zuweisung verte → pendeln + planungs_fall.
//   F. plan_spalten_rechte : droits d'écriture colonne par colonne sous JWT
//      simulé (materialwirtschaft, kraftstoff, einsatzleiter, mitarbeiter).
//   G. RLS : le Mitarbeiter ne voit que ses lignes (+ équipe), ne lit ni les
//      agrégats ni le Verlauf ; l'Einsatzplaner lit tout le planning ;
//      anon n'a aucun accès.
//
// P2 (PLAN-V2.md §2.8, §5 — notifications, Bestätigung, relances) :
//   H. triggers de notification : Zuweisung créée / Schicht modifié → MA
//      (wichtig) + erinnerung ; réponse du MA → Einsatzleiter ET Einsatzplaner ;
//      storniert/ausfall → relance éteinte (la cloche est celle de l'app, E6 ⑤) ; presence→pendeln notifié.
//   I. RPC idempotents : schicht_bestaetigen/ablehnen/pendeln,
//      woche_bestaetigen atomique (chaque Schicht à SA version courante),
//      rejeu client_request_id sans double application.
//   J. Retours WhatsApp : erfassen (Dispo) → file Einsatzleiter ; validieren
//      applique le statut, l'horodatage le plus récent fait foi.
//   K. erinnerungen_verarbeiten() : échue stufe 1 → rappel empfänger +
//      Einsatzplaner ; échue stufe 2 → escalade eskalation_rolle (kritisch).
//   L. RLS notifications/push (empfänger seul, gelesen/bestaetigt uniquement)
//      + created_by forcé à auth.uid() à l'INSERT pour les clients JWT.
//
// P3 (PLAN-V2.md §2.3 avec amendement OCR — Kraftstoff, Fuhrpark, Tankbelege) :
//   M. Fuhrpark : kennzeichen unique, historique fahrzeug_zuordnungen par
//      trigger, RLS (fuhrpark rw, Verwaltung → kosten, MA lecture fahrzeuge).
//   N. Anfragen : CHECK Besonderheit (⇔ hors Schicht + grund obligatoire),
//      calcul serveur km/betrag_vorschlag (Auto/Bus programmable, Umwege
//      motivés), offline sans km → sans Vorschlag, idempotence einreichen.
//   O. annehmen/ablehnen : notiz obligatoire, vorschlag ET freigegeben
//      stockés, transaction + Beleg 'fehlt' + erinnerung (14 j, sans blocage),
//      notifications MA + überwacht (GF/TL/Statistiker), agg_kraftstoff par
//      delta (volets Baustellen vs Besonderheiten au centime).
//   P. Tankbelege + OCR + saldo : saldo modifié UNIQUEMENT par trigger sur
//      les bewegungen (immuables), différence dans le bon sens (beleg −
//      envoyé, négative = dette), OCR jamais auto-appliqué (Prüfung garde la
//      saisie sans ocr_uebernommen), Aufrechnung freigeschaltet, relances
//      sans blocage (nouvelle Anfrage possible malgré Beleg fehlend).
//   Q. RLS Kraftstoff : MA voit SES anfragen/transactions/belege/saldo ;
//      kraftstoff rw (via RPC) ; GF/TL/Statistiker ro ; écriture directe
//      impossible (aucun GRANT) ; agg_kraftstoff inaccessible aux clients.
//
// P4 (PLAN-V2.md §2.4, cahier §12/§13/§14 — LN, motifs de rejet, escalade,
// rapprochement Rechnung) :
//   R. Cycle LN : déclenchement auto à la planif Sakra (pas pour un non-Sakra) ;
//      einreichen (ownership) → pruefen ; akzeptiert coche schichten.ln_status ;
//      rejet motivé standardisé incrémente anzahl_ablehnungen + notifie le
//      Sakra + relance, escalade au 2ᵉ rejet ; re-Zuordnung ; Vorschlag Rechnung
//      1:1 nécessite confirmation ; RLS par rôle ; notifications ciblées au seul
//      profil concerné (Sakra / LN-Manager / rôle d'escalade — routage strict).
//
// Code retour 0 = toutes les assertions vertes. Aucune connexion réseau.
// =============================================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readdir, readFile } from "node:fs/promises";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "./lib/migrations-bootstrap.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");

let bestanden = 0;
let fehler = 0;
const ok = (msg) => { bestanden++; console.log(`  ✓ ${msg}`); };
const ko = (msg, e) => {
  fehler++;
  console.error(`  ✗ ${msg}`);
  if (e) console.error(`    ${String(e.message || e).split("\n")[0]}`);
};
const abschnitt = (t) => console.log(`\n— ${t} —`);

const db = new PGlite({ extensions: { pgcrypto } }); // en mémoire ; pgcrypto pour la chaine push (HMAC, secret)

// ---------------------------------------------------------------------------
// Helpers SQL
// ---------------------------------------------------------------------------
async function un(sql, params = []) {
  const r = await db.query(sql, params);
  return r.rows[0] ?? null;
}
async function wert(sql, params = []) {
  const row = await un(sql, params);
  return row ? Object.values(row)[0] : null;
}
async function erwarte(bez, sql, params, soll) {
  try {
    const ist = await wert(sql, params);
    if (`${ist}` === `${soll}`) ok(`${bez} (= ${soll})`);
    else ko(`${bez} — attendu ${soll}, obtenu ${ist}`);
  } catch (e) {
    ko(bez, e);
  }
}
async function erwarteFehler(bez, sql, params = [], msgTeil = "") {
  try {
    await db.query(sql, params);
    ko(`${bez} — aurait dû être refusé`);
  } catch (e) {
    const msg = String(e.message || e);
    if (!msgTeil || msg.includes(msgTeil)) ok(`${bez} (refusé : ${msg.split("\n")[0].slice(0, 90)})`);
    else ko(`${bez} — refusé mais pour une autre raison`, e);
  }
}
// UPDATE/DELETE silencieusement filtré par la RLS : 0 ligne touchée.
async function erwarteAffected(bez, sql, params, soll) {
  try {
    const r = await db.query(sql, params);
    const n = r.affectedRows ?? 0;
    if (Number(n) === Number(soll)) ok(`${bez} (${n} ligne(s))`);
    else ko(`${bez} — attendu ${soll} ligne(s), obtenu ${n}`);
  } catch (e) {
    ko(bez, e);
  }
}
// Écriture directe refusée, QUEL QUE SOIT le verrou qui la refuse : pas de
// GRANT (permission denied), ou GRANT reçu à la naissance de la table sur
// Supabase mais aucune policy d'écriture (RLS : erreur à l'INSERT, 0 ligne à
// l'UPDATE/DELETE). Depuis le décor SUPABASE_STANDARDRECHTE (M02, 26.10) le
// banc porte les GRANTs d'origine de la plateforme : c'est la RLS qui tient.
async function erwarteKeinSchreiben(bez, sql, params = []) {
  try {
    const r = await db.query(sql, params);
    const n = Number(r.affectedRows ?? 0);
    if (n === 0) ok(`${bez} (0 ligne : RLS)`);
    else ko(`${bez} — ${n} ligne(s) écrite(s)`);
  } catch (e) {
    const msg = String(e.message || e);
    if (/permission denied|row-level security/.test(msg)) ok(`${bez} (refusé : ${msg.split("\n")[0].slice(0, 90)})`);
    else ko(`${bez} — refusé mais pour une autre raison`, e);
  }
}
// Simule un client Supabase : rôle Postgres authenticated + claims JWT.
async function als(rolle, sub) {
  await db.query(`reset role`);
  const claims = JSON.stringify({ sub, user_role: rolle, role: "authenticated" });
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [claims]);
  await db.query(`set role authenticated`);
}
async function alsServer() {
  await db.query(`reset role`);
  await db.query(`select set_config('request.jwt.claims', '', false)`);
}
// EXT-05b (28.10.2026) : les RPC rechnung_* ne sont plus exécutables par
// authenticated (20261030050000). Leur logique reste jugée ici, appelée par
// le rôle service_role AU NOM d'un utilisateur (claims sub/user_role), pour
// que authorize() et bestaetigt_von restent prouvés.
async function alsDienst(rolle, sub) {
  await db.query(`reset role`);
  const claims = JSON.stringify({ sub, user_role: rolle, role: "service_role" });
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [claims]);
  await db.query(`set role service_role`);
}

// ---------------------------------------------------------------------------
// 0) Application baseline + migrations + seed (prérequis, non compté)
// ---------------------------------------------------------------------------
abschnitt("Application des migrations + seed (prérequis)");
{
  let anwendungsFehler = 0;
  // Ce que Supabase porte et que PGlite n a pas : Vault, pg_cron, pg_net et le
  // registre des migrations. Depuis le 25.09 (chaine push) puis le 08.10
  // (registre W477), sans ce decor quatre migrations echouaient et le banc
  // s arretait avant sa premiere assertion. Memes doublures que
  // src/__tests__/push-kette-uhr-pglite.test.js : Vault en clair, net.http_post
  // retient la requete, cron.schedule range une ligne. Les « create extension »
  // pg_cron / pg_net sont retires du texte joue, le reste est le SQL du depot.
  // Décor Supabase + ordre réel : scripts/lib/migrations-bootstrap.mjs (M01/M04),
  // la même procédure que db-apply et docs/DB-BOOTSTRAP.md.
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const dateien = await migrationsReihenfolge(MIGRATIONS);
  for (const f of dateien) {
    try {
      await db.exec(ohneSupabaseExtension(await readFile(path.join(MIGRATIONS, f), "utf8")));
      console.log(`  · ${f}`);
    } catch (e) {
      anwendungsFehler++;
      console.error(`  ✗ ${f} : ${String(e.message || e).split("\n")[0]}`);
    }
  }
  try {
    await db.exec(await readFile(SEED, "utf8"));
    console.log("  · seed.sql");
  } catch (e) {
    anwendungsFehler++;
    console.error(`  ✗ seed.sql : ${String(e.message || e).split("\n")[0]}`);
  }
  if (anwendungsFehler) {
    console.error(`\n${anwendungsFehler} erreur(s) à l'application — tests non exécutés.`);
    process.exit(1);
  }
}

// TEST 1 (13.08) — cette assertion attendait le NOMBRE 13 et gelait donc un
// état périmé : la migration 20260809000000 a ajouté unterkunft,
// fahrgemeinschaft et projektmanager. Elle échouait « 13 attendu, 16 obtenu »
// depuis le 09.08 — sans que personne le voie, la suite entière ne tournant
// plus (publication supabase_realtime absente sous PGlite).
//
// On NOMME désormais les profils au lieu de les compter : un ajout futur fait
// apparaître lequel, et une suppression aussi. Un nombre ne dit ni l'un ni
// l'autre — c'est la faute que ce dépôt a payée quatre fois (n°53, n°109,
// n°120, n°121) : un test qui recopie une valeur au lieu de citer la source.
await erwarte("enum rolle : les profils attendus, nommés",
  `select string_agg(e.enumlabel, ',' order by e.enumlabel)
     from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'rolle'`,
  [],
  ["administrator", "einsatzleiter", "einsatzplaner", "fahrgemeinschaft", "fuhrpark",
    "geschaeftsfuehrung", "kraftstoff", "ln_manager", "lohn", "materialwirtschaft",
    "mitarbeiter", "projektmanager", "qualitaetsmanagement", "statistiker", "teamleiter",
    "unterkunft", "verwaltung"].join(","));
await erwarte("app_config seedée", `select count(*) >= 10 from public.app_config`, [], "true");
await erwarte("partitions event_log préparées (12 mois + default)", `select count(*) >= 13 from pg_tables where tablename like 'event_log_%'`, [], "true");

// ---------------------------------------------------------------------------
// Jeu de données (côté serveur, sans JWT — superuser = pas de RLS)
// ---------------------------------------------------------------------------
const U = {
  planer: "00000000-0000-4000-8000-000000000001",
  leiter: "00000000-0000-4000-8000-000000000002",
  tl:     "00000000-0000-4000-8000-000000000003",
  mat:    "00000000-0000-4000-8000-000000000004",
  kraft:  "00000000-0000-4000-8000-000000000005",
  ma1:    "00000000-0000-4000-8000-000000000011",
  ma2:    "00000000-0000-4000-8000-000000000012",
};

await db.exec(`
  insert into auth.users (id, email) values
    ('${U.planer}', 'planer@test'), ('${U.leiter}', 'leiter@test'), ('${U.tl}', 'tl@test'),
    ('${U.mat}', 'mat@test'), ('${U.kraft}', 'kraft@test'),
    ('${U.ma1}', 'ma1@test'), ('${U.ma2}', 'ma2@test');
  insert into public.profiles (id, email, role) values
    ('${U.planer}', 'planer@test', 'dispo'), ('${U.leiter}', 'leiter@test', 'dispo'),
    ('${U.tl}', 'tl@test', 'dispo'), ('${U.mat}', 'mat@test', 'dispo'),
    ('${U.kraft}', 'kraft@test', 'dispo'),
    ('${U.ma1}', 'ma1@test', 'mitarbeiter'), ('${U.ma2}', 'ma2@test', 'mitarbeiter');
`);

const M1 = await wert(`insert into public.mitarbeiter (name, funktionen) values ('Anna Test', '{SIPO}') returning id`);
const M2 = await wert(`insert into public.mitarbeiter (name, funktionen) values ('Bernd Test', '{SAKRA}') returning id`);
const M3 = await wert(`insert into public.mitarbeiter (name) values ('Carla Test') returning id`);

await db.query(`update public.profiles set rolle = 'einsatzplaner' where id = $1`, [U.planer]);
await db.query(`update public.profiles set rolle = 'einsatzleiter' where id = $1`, [U.leiter]);
await db.query(`update public.profiles set rolle = 'teamleiter' where id = $1`, [U.tl]);
await db.query(`update public.profiles set rolle = 'materialwirtschaft' where id = $1`, [U.mat]);
await db.query(`update public.profiles set rolle = 'kraftstoff' where id = $1`, [U.kraft]);
await db.query(`update public.profiles set rolle = 'mitarbeiter', mitarbeiter_uuid = $1 where id = $2`, [M1, U.ma1]);
await db.query(`update public.profiles set rolle = 'mitarbeiter', mitarbeiter_uuid = $1 where id = $2`, [M2, U.ma2]);

await db.query(`insert into public.urlaub_konto (mitarbeiter_id, jahr, anspruch) values ($1, 2026, 30), ($2, 2026, 28)`, [M1, M2]);

const B1 = await wert(`insert into public.baustellen (name, adresse, kunde) values ('BS Nord', 'Musterweg 1', 'DB') returning id`);
const B2 = await wert(`insert into public.baustellen (name, adresse, kunde) values ('BS Süd', 'Bahnweg 2', 'DB Netz') returning id`);

// Fuhrpark (P3) : FZ1 porte l'uuid fixe utilisé par le test F (fahrzeug_id
// sur la Zuweisung — FK réelle depuis P3). FZ2 : Bus SANS verbrauch propre
// (repli app_config) ; FZ3 : Auto avec verbrauch propre (prime sur la config).
const FZ1 = "00000000-0000-4000-8000-0000000000aa";
await db.query(`insert into public.fahrzeuge (id, kennzeichen, typ) values ($1, 'B-JO 101', 'auto')`, [FZ1]);
const FZ2 = await wert(`insert into public.fahrzeuge (kennzeichen, typ) values ('B-JO 202', 'bus') returning id`);
const FZ3 = await wert(`insert into public.fahrzeuge (kennzeichen, typ, verbrauch_l_100km) values ('B-JO 303', 'auto', 6.5) returning id`);

// Raccourcis agrégat (lectures côté serveur — les clients n'ont pas accès aux agg_*)
const aggMin = (ma, tag) => `select coalesce(sum(netto_min), 0) from public.agg_ma_stunden where mitarbeiter_id = '${ma}' and tag = date '${tag}'`;
const aggCnt = (ma, tag) => `select coalesce(sum(bestaetigt), 0) from public.agg_ma_stunden where mitarbeiter_id = '${ma}' and tag = date '${tag}'`;
const aggTotal = (ma) => `select coalesce(sum(netto_min), 0) from public.agg_ma_stunden where mitarbeiter_id = '${ma}'`;

// ===========================================================================
// A. version++ : modifications matérielles vs non-matérielles
// ===========================================================================
abschnitt("A. version++ (modification matérielle) & synchronisation");

const S1 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis, typ) values ($1, date '2026-07-20', time '07:00', time '15:00', 'Tagschicht') returning id`,
  [B1]
);
const Z1 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SiPO') returning id`, [S1, M1]);

await erwarte("Schicht créé en version 1", `select version from public.schichten where id = $1`, [S1], 1);
await erwarte("Zuweisung : deadline_am posée automatiquement", `select deadline_am is not null from public.zuweisungen where id = $1`, [Z1], "true");
await erwarte("Zuweisung : verbucht_tag null tant que pas verte", `select verbucht_tag is null from public.zuweisungen where id = $1`, [Z1], "true");

await db.query(`update public.schichten set notiz = 'Hinweis' where id = $1`, [S1]);
await erwarte("notiz (non-matérielle) → version inchangée", `select version from public.schichten where id = $1`, [S1], 1);
await db.query(`update public.schichten set kritisch = true where id = $1`, [S1]);
await erwarte("kritisch (non-matérielle) → version inchangée", `select version from public.schichten where id = $1`, [S1], 1);
await db.query(`update public.schichten set status = 'bestaetigt' where id = $1`, [S1]);
await erwarte("status (non-matérielle) → version inchangée", `select version from public.schichten where id = $1`, [S1], 1);
await db.query(`update public.schichten set status = 'geplant' where id = $1`, [S1]);

await db.query(`update public.schichten set datum = date '2026-07-21' where id = $1`, [S1]);
await erwarte("datum → version 2", `select version from public.schichten where id = $1`, [S1], 2);
await db.query(`update public.schichten set von = time '07:30' where id = $1`, [S1]);
await erwarte("von (uhrzeit) → version 3", `select version from public.schichten where id = $1`, [S1], 3);
await db.query(`update public.schichten set bis = time '15:30' where id = $1`, [S1]);
await erwarte("bis (uhrzeit) → version 4", `select version from public.schichten where id = $1`, [S1], 4);
await db.query(`update public.schichten set baustelle_id = $1 where id = $2`, [B2, S1]);
await erwarte("baustelle → version 5", `select version from public.schichten where id = $1`, [S1], 5);
await db.query(`update public.schichten set datum = date '2026-07-21' where id = $1`, [S1]);
await erwarte("datum identique (pas de vraie modif) → version inchangée", `select version from public.schichten where id = $1`, [S1], 5);
await db.query(
  `update public.schichten set datum = date '2026-07-20', von = time '07:00', bis = time '15:00', baustelle_id = $1 where id = $2`,
  [B1, S1]
);
await erwarte("modif multi-champs = UNE seule incrémentation → version 6", `select version from public.schichten where id = $1`, [S1], 6);
await erwarte("aktuelle_schicht_version synchronisée sur la Zuweisung", `select aktuelle_schicht_version from public.zuweisungen where id = $1`, [Z1], 6);

// ===========================================================================
// B. Règle verte + heures comptées ssi verte
// ===========================================================================
abschnitt("B. Règle verte (bestaetigt @ version courante) & agg_ma_stunden");

await erwarte("netto_minuten 07:00–15:00 = 450 (480 − 30 Pause)", `select public.netto_minuten(time '07:00', time '15:00')`, [], 450);
await erwarte("netto_minuten 22:00–06:00 = 450 (passage minuit)", `select public.netto_minuten(time '22:00', time '06:00')`, [], 450);
await erwarte("netto_minuten 06:00–18:00 = 660 (720 − 60 Pause ab 10 h)", `select public.netto_minuten(time '06:00', time '18:00')`, [], 660);
await erwarte("netto_minuten sans horaires = 0", `select public.netto_minuten(null, null)`, [], 0);

await erwarte("Zuweisung offen → pas verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "false");
await erwarte("offen → aucune heure comptée", aggTotal(M1), [], 0);

await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 5, antwort_am = now() where id = $1`, [Z1]);
await erwarte("bestaetigt à une ANCIENNE version → pas verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "false");
await erwarte("mauvaise version → aucune heure comptée", aggTotal(M1), [], 0);

await db.query(`update public.zuweisungen set bestaetigte_version = 6 where id = $1`, [Z1]);
await erwarte("bestaetigt à la version courante → verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "true");
await erwarte("verte → 450 min comptées le 20.07", aggMin(M1, "2026-07-20"), [], 450);
await erwarte("verte → compteur bestaetigt = 1", aggCnt(M1, "2026-07-20"), [], 1);

// Nachtschicht (passage minuit)
const S2 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis, typ) values ($1, date '2026-07-21', time '22:00', time '06:00', 'Nachtschicht') returning id`,
  [B1]
);
const Z2 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SiPO') returning id`, [S2, M1]);
await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 1, antwort_am = now() where id = $1`, [Z2]);
await erwarte("Nachtschicht verte → 450 min le 21.07", aggMin(M1, "2026-07-21"), [], 450);

// Chemin migration §6 : INSERT directement bestaetigt (bestaetigte_version = 1)
const S3 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-07-22', time '06:00', time '18:00') returning id`,
  [B2]
);
const Z3 = await wert(
  `insert into public.zuweisungen (schicht_id, mitarbeiter_id, status, bestaetigte_version, antwort_am) values ($1, $2, 'bestaetigt', 1, now()) returning id`,
  [S3, M1]
);
await erwarte("INSERT déjà bestaetigt (migration) → verte immédiatement", `select ist_gruen from public.zuweisungen where id = $1`, [Z3], "true");
await erwarte("… et comptée : 660 min le 22.07", aggMin(M1, "2026-07-22"), [], 660);

// Schicht sans horaires : compte 0 min mais 1 Bestätigung
const S4 = await wert(`insert into public.schichten (baustelle_id, datum) values ($1, date '2026-07-23') returning id`, [B2]);
const Z4 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [S4, M2]);
await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 1 where id = $1`, [Z4]);
await erwarte("Schicht sans horaires → 0 min", aggMin(M2, "2026-07-23"), [], 0);
await erwarte("… mais 1 Bestätigung comptée", aggCnt(M2, "2026-07-23"), [], 1);

// Modification matérielle → la coche saute → heures décomptées
await db.query(`update public.schichten set bis = time '16:00' where id = $1`, [S1]);
await erwarte("modif matérielle → version 7", `select version from public.schichten where id = $1`, [S1], 7);
await erwarte("la Bestätigung saute (rouge)", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "false");
await erwarte("… et le statut Zuweisung reste bestaetigt (seule la version diverge)", `select status from public.zuweisungen where id = $1`, [Z1], "bestaetigt");
await erwarte("heures décomptées le 20.07", aggMin(M1, "2026-07-20"), [], 0);

// Re-Bestätigung à la nouvelle version → recompte avec les NOUVEAUX horaires
await db.query(`update public.zuweisungen set bestaetigte_version = 7, antwort_am = now() where id = $1`, [Z1]);
await erwarte("re-Bestätigung v7 → verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "true");
await erwarte("recomptée avec les nouveaux horaires : 07:00–16:00 = 495 (540 − 45)", aggMin(M1, "2026-07-20"), [], 495);

// Modification non-matérielle → la coche NE saute PAS
await db.query(`update public.schichten set notiz = 'Anfahrt geändert? Nein.' where id = $1`, [S1]);
await erwarte("modif non-matérielle → la coche reste verte", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "true");
await erwarte("… et l'agg est inchangée", aggMin(M1, "2026-07-20"), [], 495);

// pendeln à version identique → pas verte
await db.query(`update public.zuweisungen set status = 'pendeln' where id = $1`, [Z1]);
await erwarte("pendeln → pas verte (même à la bonne version)", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "false");
await erwarte("pendeln → heures décomptées", aggMin(M1, "2026-07-20"), [], 0);
await db.query(`update public.zuweisungen set status = 'bestaetigt' where id = $1`, [Z1]);
await erwarte("retour bestaetigt → recomptée", aggMin(M1, "2026-07-20"), [], 495);

await erwarte("total M1 cohérent (495 + 450 + 660)", aggTotal(M1), [], 1605);

// ===========================================================================
// C. agg_ma_stunden : deltas avancés
// ===========================================================================
abschnitt("C. agg_ma_stunden par delta (refus, transferts, statuts, suppressions)");

// Refus
await db.query(`update public.zuweisungen set status = 'abgelehnt' where id = $1`, [Z2]);
await erwarte("abgelehnt → heures décomptées le 21.07", aggMin(M1, "2026-07-21"), [], 0);
await erwarte("abgelehnt → compteur à 0", aggCnt(M1, "2026-07-21"), [], 0);
await db.query(`update public.zuweisungen set status = 'bestaetigt' where id = $1`, [Z2]);
await erwarte("re-bestaetigt → recomptée", aggMin(M1, "2026-07-21"), [], 450);

// Changement de Mitarbeiter sur une Zuweisung verte : les heures suivent
await db.query(`update public.zuweisungen set mitarbeiter_id = $1 where id = $2`, [M3, Z3]);
await erwarte("changement de MA → heures retirées à M1 (22.07)", aggMin(M1, "2026-07-22"), [], 0);
await erwarte("changement de MA → heures créditées à M3 (22.07)", aggMin(M3, "2026-07-22"), [], 660);
await db.query(`update public.zuweisungen set mitarbeiter_id = $1 where id = $2`, [M1, Z3]);
await erwarte("retour à M1 → heures re-créditées", aggMin(M1, "2026-07-22"), [], 660);
await erwarte("retour à M1 → M3 à zéro", aggMin(M3, "2026-07-22"), [], 0);

// Déplacement vers un autre Schicht (Tausch) : le jour comptabilisé suit
const S5 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-07-24', time '08:00', time '17:00') returning id`,
  [B2]
);
await db.query(`update public.zuweisungen set schicht_id = $1 where id = $2`, [S5, Z2]);
await erwarte("Zuweisung déplacée S2→S5 : plus rien le 21.07", aggMin(M1, "2026-07-21"), [], 0);
await erwarte("… et comptée le 24.07 avec les horaires de S5 (540 − 45 = 495)", aggMin(M1, "2026-07-24"), [], 495);
await db.query(`update public.zuweisungen set schicht_id = $1 where id = $2`, [S2, Z2]);
await erwarte("retour S5→S2 : recomptée le 21.07", aggMin(M1, "2026-07-21"), [], 450);
await erwarte("retour S5→S2 : plus rien le 24.07", aggMin(M1, "2026-07-24"), [], 0);

// Statuts du Schicht : storniert / ausfall sortent les heures, abgeschlossen compte
await db.query(`update public.schichten set status = 'storniert' where id = $1`, [S3]);
await erwarte("Schicht storniert → heures décomptées (22.07)", aggMin(M1, "2026-07-22"), [], 0);
await db.query(`update public.schichten set status = 'geplant' where id = $1`, [S3]);
await erwarte("réactivé (version inchangée) → heures recomptées", aggMin(M1, "2026-07-22"), [], 660);
await db.query(`update public.schichten set status = 'ausfall_bezahlt' where id = $1`, [S3]);
await erwarte("ausfall_bezahlt → heures hors agg (règle Lohn §2.7 = P7)", aggMin(M1, "2026-07-22"), [], 0);
await db.query(`update public.schichten set status = 'abgeschlossen' where id = $1`, [S3]);
await erwarte("abgeschlossen → les heures comptent", aggMin(M1, "2026-07-22"), [], 660);
await db.query(`update public.schichten set status = 'geplant' where id = $1`, [S3]);

// DELETE d'une Zuweisung verte
const ZT = await wert(
  `insert into public.zuweisungen (schicht_id, mitarbeiter_id, status, bestaetigte_version) values ($1, $2, 'bestaetigt', 1) returning id`,
  [S5, M2]
);
await erwarte("Zuweisung temporaire verte comptée (M2, 24.07)", aggMin(M2, "2026-07-24"), [], 495);
await db.query(`delete from public.zuweisungen where id = $1`, [ZT]);
await erwarte("DELETE Zuweisung → heures décomptées", aggMin(M2, "2026-07-24"), [], 0);
await erwarte("DELETE Zuweisung → compteur décrémenté", aggCnt(M2, "2026-07-24"), [], 0);

// DELETE d'un Schicht : cascade sur les Zuweisungen → heures décomptées
const S6 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-07-25', time '07:00', time '12:00') returning id`,
  [B1]
);
await db.query(
  `insert into public.zuweisungen (schicht_id, mitarbeiter_id, status, bestaetigte_version) values ($1, $2, 'bestaetigt', 1)`,
  [S6, M2]
);
await erwarte("Zuweisung sur S6 comptée (300 − 30 = 270)", aggMin(M2, "2026-07-25"), [], 270);
await db.query(`delete from public.schichten where id = $1`, [S6]);
await erwarte("DELETE Schicht (cascade) → heures décomptées", aggMin(M2, "2026-07-25"), [], 0);

// Contrainte d'unicité (schicht_id, mitarbeiter_id)
await erwarteFehler(
  "doublon (schicht, mitarbeiter) interdit",
  `insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ('${S1}', '${M1}')`,
  [],
  "duplicate key"
);

// Deadline de Bestätigung pilotée par app_config
await db.query(`update public.app_config set value = '48'::jsonb where key = 'deadline_bestaetigung_h'`);
const ZD = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [S1, M2]);
await erwarte(
  "deadline_bestaetigung_h = 48 → deadline posée à ~48 h",
  `select deadline_am between now() + interval '47 hours' and now() + interval '49 hours' from public.zuweisungen where id = $1`,
  [ZD],
  "true"
);
await db.query(`update public.app_config set value = '24'::jsonb where key = 'deadline_bestaetigung_h'`);

// ===========================================================================
// D. event_log : audit, événements dédiés, idempotence, acteur
// ===========================================================================
abschnitt("D. event_log (audit, idempotence, acteur)");

await erwarte("INSERT Schicht journalisé (schichten.insert)", `select count(*) from public.event_log where typ = 'schichten.insert' and ref_id = $1`, [S1], 1);
await erwarte("chaque bump de version journalisé (schicht.version_erhoeht ×6)", `select count(*) from public.event_log where typ = 'schicht.version_erhoeht' and ref_id = $1`, [S1], 6);
await erwarte("UPDATE de Zuweisung journalisé", `select count(*) > 0 from public.event_log where typ = 'zuweisungen.update' and ref_id = $1`, [Z1], "true");
await erwarte(
  "modification d'app_config journalisée (ref non-uuid → payload)",
  `select count(*) from public.event_log where typ = 'app_config.update' and payload -> 'neu' ->> 'key' = 'deadline_bestaetigung_h'`,
  [],
  2
);

const ev1 = await wert(`select public.log_event('test.idem', null, null, '{"n":1}'::jsonb, 'clef-idem-1')`);
if (ev1 !== null) ok("log_event : 1er appel avec idempotenz_key → événement créé");
else ko("log_event : 1er appel aurait dû créer un événement");
const ev2 = await wert(`select public.log_event('test.idem', null, null, '{"n":2}'::jsonb, 'clef-idem-1')`);
if (ev2 === null) ok("log_event : 2e appel même clé → rejeté (retourne null)");
else ko("log_event : le doublon aurait dû être rejeté");
await erwarte("un seul événement pour la clé", `select count(*) from public.event_log where idempotenz_key = 'clef-idem-1'`, [], 1);
await erwarte("clé enregistrée dans event_idempotenz", `select count(*) from public.event_idempotenz where idempotenz_key = 'clef-idem-1'`, [], 1);

// Acteur + rôle capturés depuis le JWT
await als("mitarbeiter", U.ma1);
await db.query(`update public.zuweisungen set antwort_am = now() where id = $1`, [Z1]);
await alsServer();
await erwarte(
  "acteur (auth.uid) et rôle (user_role) capturés dans l'événement",
  `select count(*) > 0 from public.event_log where tabelle = 'zuweisungen' and ref_id = $1 and akteur = $2 and rolle = 'mitarbeiter'`,
  [Z1, U.ma1],
  "true"
);

// Un client ne forge pas d'événement
await als("mitarbeiter", U.ma1);
await erwarteFehler(
  "log_event inaccessible aux clients (EXECUTE révoqué)",
  `select public.log_event('forge', null, null, '{}'::jsonb, null)`,
  [],
  "permission denied"
);
await alsServer();

// ===========================================================================
// E. presence genehmigt × Zuweisung verte → pendeln + planungs_fall
// ===========================================================================
abschnitt("E. presence genehmigt → pendeln + planungs_fall");

// beantragt : aucun effet
const Pbea = await wert(
  `insert into public.presence (mitarbeiter_id, typ, von, bis) values ($1, 'urlaub', date '2026-07-20', date '2026-07-20') returning id`,
  [M1]
);
await erwarte("presence beantragt → la Zuweisung reste bestaetigt", `select status from public.zuweisungen where id = $1`, [Z1], "bestaetigt");
await erwarte("presence beantragt → aucun planungs_fall", `select count(*) from public.planungs_faelle where presence_id = $1`, [Pbea], 0);

// beantragt → genehmigt (chemin UPDATE)
await db.query(`update public.presence set status = 'genehmigt', genehmigt_von = $1 where id = $2`, [U.tl, Pbea]);
await erwarte("genehmigt chevauchant → Zuweisung pendeln", `select status from public.zuweisungen where id = $1`, [Z1], "pendeln");
await erwarte("genehmigt chevauchant → 1 planungs_fall offen", `select count(*) from public.planungs_faelle where presence_id = $1 and status = 'offen'`, [Pbea], 1);
await erwarte("… heures ressorties de l'agg (20.07)", aggMin(M1, "2026-07-20"), [], 0);
await erwarte(
  "événement planungs_fall.angelegt journalisé",
  `select count(*) from public.event_log where typ = 'planungs_fall.angelegt' and payload ->> 'presence_id' = $1`,
  [Pbea],
  1
);

// Ré-update d'une presence déjà genehmigt : pas de doublon
await db.query(`update public.presence set kommentar = 'Notiz' where id = $1`, [Pbea]);
await erwarte("re-UPDATE d'une presence déjà genehmigt → pas de doublon", `select count(*) from public.planungs_faelle where presence_id = $1`, [Pbea], 1);

// genehmigt SANS chevauchement : aucun effet
const Pweit = await wert(
  `insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ($1, 'urlaub', date '2026-08-10', date '2026-08-11', 'genehmigt') returning id`,
  [M1]
);
await erwarte("genehmigt sans chevauchement → aucun planungs_fall", `select count(*) from public.planungs_faelle where presence_id = $1`, [Pweit], 0);

// genehmigt chevauchant une Zuweisung NON verte (offen) : aucun effet
const Pm2 = await wert(
  `insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ($1, 'urlaub', date '2026-07-20', date '2026-07-20', 'genehmigt') returning id`,
  [M2]
);
await erwarte("chevauche une Zuweisung offen → elle reste offen", `select status from public.zuweisungen where id = $1`, [ZD], "offen");
await erwarte("… et aucun planungs_fall", `select count(*) from public.planungs_faelle where presence_id = $1`, [Pm2], 0);

// Restauration de Z1 (décision du planungs_fall simulée)
const vS1a = await wert(`select version from public.schichten where id = $1`, [S1]);
await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = $1 where id = $2`, [vS1a, Z1]);

// Chevauchement multiple : 2 Zuweisungen vertes (21 + 22.07) → 2 planungs_faelle
const Pmulti = await wert(
  `insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ($1, 'schulung', date '2026-07-21', date '2026-07-22', 'genehmigt') returning id`,
  [M1]
);
await erwarte("chevauchement multiple → 2 planungs_faelle", `select count(*) from public.planungs_faelle where presence_id = $1`, [Pmulti], 2);
await erwarte("les deux Zuweisungen passent pendeln", `select count(*) from public.zuweisungen where id in ('${Z2}', '${Z3}') and status = 'pendeln'`, [], 2);
await erwarte("il ne reste que les heures du 20.07 (495)", aggTotal(M1), [], 495);

// Restauration Z2/Z3 (versions courantes)
const vS2 = await wert(`select version from public.schichten where id = $1`, [S2]);
const vS3 = await wert(`select version from public.schichten where id = $1`, [S3]);
await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = $1 where id = $2`, [vS2, Z2]);
await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = $1 where id = $2`, [vS3, Z3]);
await erwarte("après restauration : total M1 = 1605", aggTotal(M1), [], 1605);

// ===========================================================================
// F. plan_spalten_rechte : droits colonne par colonne sous JWT simulé
// ===========================================================================
abschnitt("F. plan_spalten_rechte (JWT simulé, colonne par colonne)");

const MK1 = await wert(`insert into public.material_katalog (name, einheit, min_bestand) values ('Warnzaun', 'm', 100) returning id`);
const MB1 = await wert(
  `insert into public.material_bewegungen (material_id, schicht_id, baustelle_id, richtung, menge, status) values ($1, $2, $3, 'hin', 2, 'geplant') returning id`,
  [MK1, S1, B1]
);

// — materialwirtschaft : statuts & localisation OUI, le reste NON —
await als("materialwirtschaft", U.mat);
await erwarteAffected("materialwirtschaft change le statut du matériel", `update public.material_bewegungen set status = 'auf_baustelle' where id = $1`, [MB1], 1);
await erwarteAffected("materialwirtschaft change la localisation", `update public.material_bewegungen set standort = 'BS Nord' where id = $1`, [MB1], 1);
await erwarteFehler("materialwirtschaft ne change PAS la quantité planifiée", `update public.material_bewegungen set menge = 5 where id = '${MB1}'`, [], "material");
await erwarteFehler("materialwirtschaft ne change PAS l'uhrzeit du Schicht", `update public.schichten set von = time '07:10' where id = '${S1}'`, [], "uhrzeit");
await erwarteFehler("materialwirtschaft ne change PAS la funktion", `update public.zuweisungen set funktion = 'X' where id = '${Z1}'`, [], "funktion");
await erwarteFehler("materialwirtschaft ne PLANIFIE pas de matériel (RLS)", `insert into public.material_bewegungen (material_id, schicht_id, menge) values ('${MK1}', '${S1}', 1)`, [], "row-level security");

// — kraftstoff : mit_auto/fahrzeug_id OUI, le reste NON —
await als("kraftstoff", U.kraft);
await erwarteAffected("kraftstoff coche mit_auto", `update public.zuweisungen set mit_auto = true where id = $1`, [Z1], 1);
await alsServer();
await erwarte("mit_auto ne perturbe pas l'agg (la Zuweisung reste verte)", aggMin(M1, "2026-07-20"), [], 495);
await als("kraftstoff", U.kraft);
await erwarteAffected("kraftstoff pose fahrzeug_id", `update public.zuweisungen set fahrzeug_id = '00000000-0000-4000-8000-0000000000aa' where id = $1`, [Z1], 1);
await erwarteFehler("kraftstoff ne change PAS le statut de la Zuweisung", `update public.zuweisungen set status = 'abgelehnt' where id = '${Z1}'`, [], "status");
await erwarteFehler("kraftstoff ne change PAS l'uhrzeit du Schicht", `update public.schichten set bis = time '16:30' where id = '${S1}'`, [], "uhrzeit");
await erwarteAffected("kraftstoff ne touche PAS le matériel (RLS : 0 ligne)", `update public.material_bewegungen set status = 'im_lager' where id = $1`, [MB1], 0);
await erwarteFehler("kraftstoff ne crée pas de Baustelle (RLS)", `insert into public.baustellen (name) values ('interdit')`, [], "row-level security");

// — einsatzleiter : planifie tout, y compris le matériel (amendement 17.07) —
await als("einsatzleiter", U.leiter);
await erwarteAffected("einsatzleiter modifie la notiz", `update public.schichten set notiz = 'vom Leiter' where id = $1`, [S1], 1);
await erwarteAffected("einsatzleiter modifie l'uhrzeit (matériel → version++)", `update public.schichten set von = time '07:05' where id = $1`, [S1], 1);
await erwarteAffected("einsatzleiter PLANIFIE le matériel (mosaïque)", `insert into public.material_bewegungen (material_id, schicht_id, baustelle_id, menge) values ('${MK1}', '${S1}', '${B1}', 3)`, [], 1);

await alsServer();
const vS1b = await wert(`select version from public.schichten where id = $1`, [S1]);
await erwarte("le bump de l'einsatzleiter a invalidé la coche", `select ist_gruen from public.zuweisungen where id = $1`, [Z1], "false");
await erwarte("… et décompté les heures du 20.07", aggMin(M1, "2026-07-20"), [], 0);

// — mitarbeiter : famille « status » de SA Zuweisung, rien d'autre —
await als("mitarbeiter", U.ma1);
await erwarteAffected(
  "MA re-bestätigt SA Zuweisung à la version courante",
  `update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = $1, antwort_am = now() where id = $2`,
  [vS1b, Z1],
  1
);
await erwarteFehler("MA ne change PAS sa funktion", `update public.zuweisungen set funktion = 'Chef' where id = '${Z1}'`, [], "funktion");
await erwarteFehler("MA ne coche PAS mit_auto lui-même", `update public.zuweisungen set mit_auto = false where id = '${Z1}'`, [], "mit_auto");
await erwarteFehler("MA ne repousse PAS sa deadline (famille bestaetigung_meta)", `update public.zuweisungen set deadline_am = now() + interval '90 days' where id = '${Z1}'`, [], "bestaetigung_meta");
await erwarteFehler("MA ne se « valide » pas un retour WhatsApp", `update public.zuweisungen set quelle = 'whatsapp', whatsapp_validiert_von = '${U.ma1}' where id = '${Z1}'`, [], "bestaetigung_meta");
await erwarteFehler("MA ne forge PAS verbucht_min (colonne technique)", `update public.zuweisungen set verbucht_min = 99999 where id = '${Z1}'`, [], "Technische Spalten");
await erwarteFehler("MA ne forge PAS aktuelle_schicht_version (colonne technique)", `update public.zuweisungen set aktuelle_schicht_version = 999, bestaetigte_version = 999 where id = '${Z1}'`, [], "Technische Spalten");
await alsServer();
await erwarte("re-Bestätigung MA comptée avec les horaires courants (07:05–16:00 = 505)", aggMin(M1, "2026-07-20"), [], 505);
await erwarte("total M1 après toute la séquence = 1615", aggTotal(M1), [], 1615);

// — einsatzleiter : métadonnées de Bestätigung OUI, colonnes techniques NON —
//   30.10.2026 (K05.4b) : l'acteur était `einsatzplaner`, rôle désactivé par
//   défaut depuis le retrait. Les droits visés ici (plan.write, mitarbeiter
//   quelle='migration', material.planen) sont portés dans le standard par
//   `einsatzleiter` (seed.sql, mêmes lignes que l'ancien rôle). Zusicherungen
//   signe pour signe les mêmes — seul l'acteur change.
await als("einsatzleiter", U.leiter);
await erwarteAffected("einsatzleiter repousse une deadline (bestaetigung_meta)", `update public.zuweisungen set deadline_am = now() + interval '2 days' where id = $1`, [Z1], 1);
await erwarteFehler("PERSONNE ne force la version d'un Schicht (technique)", `update public.schichten set version = 99 where id = '${S1}'`, [], "Technische Spalten");
await erwarteFehler("… ni son source_key", `update public.schichten set source_key = 'plan:forge' where id = '${S1}'`, [], "Technische Spalten");

// — chemin dual du repository (§6) : fiches minimales & catalogue à la volée —
await erwarteAffected("einsatzleiter crée une fiche minimale quelle='migration'", `insert into public.mitarbeiter (name, quelle, migration_status, source_key) values ('Neu Ausdemplan', 'migration', 'review', 'ma:neu-ausdemplan')`, [], 1);
await erwarteFehler("… mais pas de fiche régulière (réservé mitarbeiter.write)", `insert into public.mitarbeiter (name) values ('Regulaer')`, [], "row-level security");
await erwarteAffected("einsatzleiter crée une entrée de catalogue (material.planen)", `insert into public.material_katalog (name) values ('Schrankenzaun')`, [], 1);
await erwarteAffected("… mais ne gère pas le catalogue (min_bestand : 0 ligne)", `update public.material_katalog set min_bestand = 5 where name = 'Schrankenzaun'`, [], 0);
await alsServer();

// ===========================================================================
// G. RLS : visibilité par rôle
// ===========================================================================
abschnitt("G. RLS (mitarbeiter / einsatzplaner / teamleiter / anon)");

// Schicht d'équipe : M1 et M2 ensemble (visibilité collègues)
const STEAM = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-07-26', time '08:00', time '16:00') returning id`,
  [B1]
);
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2), ($1, $3)`, [STEAM, M1, M2]);

// Valeurs attendues calculées CÔTÉ SERVEUR (robustes à l'état accumulé)
const totS = await wert(`select count(*) from public.schichten`);
const totZ = await wert(`select count(*) from public.zuweisungen`);
const totB = await wert(`select count(*) from public.baustellen`);
const totP = await wert(`select count(*) from public.presence`);
const totMB = await wert(`select count(*) from public.material_bewegungen`);
const totFaelle = await wert(`select count(*) from public.planungs_faelle`);
const erwSchichtenM1 = await wert(`select count(distinct schicht_id) from public.zuweisungen where mitarbeiter_id = $1`, [M1]);
const erwZwM1 = await wert(
  `select count(*) from public.zuweisungen z where z.mitarbeiter_id = $1 or z.schicht_id in (select schicht_id from public.zuweisungen where mitarbeiter_id = $1)`,
  [M1]
);
const erwKollegenZw = await wert(
  `select count(*) from public.zuweisungen z where z.mitarbeiter_id <> $1 and z.schicht_id in (select schicht_id from public.zuweisungen where mitarbeiter_id = $1)`,
  [M1]
);
const erwBaustellenM1 = await wert(
  `select count(distinct s.baustelle_id) from public.zuweisungen z join public.schichten s on s.id = z.schicht_id where z.mitarbeiter_id = $1`,
  [M1]
);
// DROITS-FUITES 06.11.2026 (20261106120400, décision du propriétaire) : les collègues de même Schicht
// ou même Kasten (chantier × semaine), semaine en cours ± 1 (Berlin) — plus tout l'historique. Tour 2 / 3 :
// ni Schicht storniert, ni zuweisung abgelehnt (les filtres de team_kollege).
const erwMitarbeiterM1 = await wert(
  `with f as (select (date_trunc('week', (now() at time zone 'Europe/Berlin')::date) - interval '7 days')::date von,
                     (date_trunc('week', (now() at time zone 'Europe/Berlin')::date) + interval '13 days')::date bis)
   select count(distinct m.id) from public.mitarbeiter m
   where m.deleted_at is null and (m.id = $1
      or exists (select 1 from f
                   join public.zuweisungen z1 on z1.mitarbeiter_id = $1 and z1.status is distinct from 'abgelehnt'
                   join public.schichten s1 on s1.id = z1.schicht_id and s1.datum between f.von and f.bis and s1.status is distinct from 'storniert'
                   join public.zuweisungen z2 on z2.mitarbeiter_id = m.id and z2.status is distinct from 'abgelehnt'
                   join public.schichten s2 on s2.id = z2.schicht_id and s2.datum between f.von and f.bis and s2.status is distinct from 'storniert'
                  where z1.schicht_id = z2.schicht_id
                     or (s1.baustelle_id = s2.baustelle_id and date_trunc('week', s1.datum) = date_trunc('week', s2.datum))))`,
  [M1]
);
const erwPresenceM1 = await wert(`select count(*) from public.presence where mitarbeiter_id = $1`, [M1]);

// — mitarbeiter (M1) —
await als("mitarbeiter", U.ma1);
await erwarte(`MA ne voit que ses Zuweisungen + celles de ses équipes (${erwZwM1})`, `select count(*) from public.zuweisungen`, [], erwZwM1);
await erwarte(`MA voit les collègues de SES Schichten uniquement (${erwKollegenZw})`, `select count(*) from public.zuweisungen where mitarbeiter_id <> $1`, [M1], erwKollegenZw);
await erwarte(`MA ne voit que SES Schichten (${erwSchichtenM1}/${totS})`, `select count(*) from public.schichten`, [], erwSchichtenM1);
await erwarte(`MA ne voit que SES Baustellen (${erwBaustellenM1}/${totB})`, `select count(*) from public.baustellen`, [], erwBaustellenM1);
await erwarte("MA ne voit que SA fiche complète (table mitarbeiter)", `select count(*) from public.mitarbeiter`, [], 1);
await erwarte(`MA voit ses contacts d'équipe via team_kontakte (${erwMitarbeiterM1})`, `select count(*) from public.team_kontakte`, [], erwMitarbeiterM1);
await erwarteFehler("team_kontakte n'expose pas la note (§3.3)", `select zuverlaessigkeit from public.team_kontakte`, [], "does not exist");
await erwarteFehler("team_kontakte n'expose pas l'adresse privée", `select start_adresse from public.team_kontakte`, [], "does not exist");
await erwarte(`MA ne voit que SES presences (${erwPresenceM1}/${totP})`, `select count(*) from public.presence`, [], erwPresenceM1);
await erwarte("MA ne voit que SON urlaub_konto", `select count(*) from public.urlaub_konto`, [], 1);
await erwarteFehler("MA ne lit pas agg_ma_stunden (§3.4 : jamais d'accès direct aux agg)", `select count(*) from public.agg_ma_stunden`, [], "permission denied");
await erwarte("MA ne lit pas le Verlauf (event_log → 0 ligne)", `select count(*) from public.event_log`, [], 0);
await erwarteFehler("MA ne lit pas geo_cache (réservé serveur)", `select count(*) from public.geo_cache`, [], "permission denied");
await erwarteFehler("MA ne lit pas event_idempotenz (réservé serveur)", `select count(*) from public.event_idempotenz`, [], "permission denied");
await erwarte("MA ne lit pas le matériel (pas de material.select)", `select count(*) from public.material_bewegungen`, [], 0);
await erwarte("MA ne voit pas les planungs_faelle", `select count(*) from public.planungs_faelle`, [], 0);
await erwarteFehler("MA ne crée pas de Schicht (RLS)", `insert into public.schichten (baustelle_id, datum) values ('${B1}', date '2026-07-30')`, [], "row-level security");
await erwarteFehler("MA ne crée pas de Zuweisung (RLS)", `insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ('${STEAM}', '${M1}')`, [], "row-level security");
await erwarteAffected("MA ne modifie PAS la Zuweisung d'un collègue (0 ligne)", `update public.zuweisungen set status = 'abgelehnt' where mitarbeiter_id = $1`, [M2], 0);
await erwarteAffected("MA dépose sa propre presence (beantragt)", `insert into public.presence (mitarbeiter_id, typ, von, bis) values ($1, 'krank', date '2026-08-20', date '2026-08-21')`, [M1], 1);
await erwarteFehler("MA ne s'auto-genehmigt pas (RLS)", `insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ('${M1}', 'urlaub', date '2026-09-01', date '2026-09-02', 'genehmigt')`, [], "row-level security");
await erwarteFehler("MA ne dépose pas de presence pour un autre (RLS)", `insert into public.presence (mitarbeiter_id, typ, von, bis) values ('${M2}', 'krank', date '2026-09-01', date '2026-09-02')`, [], "row-level security");
await erwarteAffected("MA fait son check-in sur SA Zuweisung", `insert into public.checkins (zuweisung_id, created_by) values ($1, $2)`, [Z1, U.ma1], 1);
await erwarteFehler("MA ne pointe pas pour un collègue (RLS)", `insert into public.checkins (zuweisung_id) values ('${ZD}')`, [], "row-level security");
await erwarte("check-in horodaté par le serveur (am = maintenant)", `select am > now() - interval '1 minute' from public.checkins where zuweisung_id = $1`, [Z1], "true");
await erwarteAffected("MA tente d'antidater un check-in (Z3)", `insert into public.checkins (zuweisung_id, am) values ($1, timestamptz '2020-01-01 07:00+00')`, [Z3], 1);
await erwarte("… l'antidatage est écrasé côté serveur (puenktlichkeit fiable)", `select am > now() - interval '1 minute' from public.checkins where zuweisung_id = $1`, [Z3], "true");

// — einsatzleiter : lit TOUT le planning, mais ni Verlauf ni agrégats —
//   30.10.2026 (K05.4b) : les LECTURES étaient mesurées sous `einsatzplaner`,
//   désactivé par défaut depuis le retrait. Elles passent sur `einsatzleiter`,
//   qui porte plan.select/mitarbeiter.select/presence.select/material.select
//   dans le standard. Les attentes sont inchangées (mêmes totaux).
await alsServer();
const totP2 = await wert(`select count(*) from public.presence`); // le MA vient d'en déposer une
await als("einsatzleiter", U.leiter);
await erwarte(`einsatzleiter lit tous les Schichten (${totS})`, `select count(*) from public.schichten`, [], totS);
await erwarte(`einsatzleiter lit toutes les Zuweisungen (${totZ})`, `select count(*) from public.zuweisungen`, [], totZ);
await erwarte(`einsatzleiter lit toutes les Baustellen (${totB})`, `select count(*) from public.baustellen`, [], totB);
await erwarte(`einsatzleiter lit toutes les presences (${totP2}, y c. la nouvelle du MA)`, `select count(*) from public.presence`, [], totP2);
await erwarte(`einsatzleiter lit le matériel (${totMB})`, `select count(*) from public.material_bewegungen`, [], totMB);
// Les deux refus portés sur l'acteur QUI LIT le planning : sans cela ils
// seraient vrais pour rien (un rôle sans droit ne lit de toute façon rien).
await erwarte("einsatzleiter ne lit pas le Verlauf global (0 ligne)", `select count(*) from public.event_log`, [], 0);
await erwarteFehler("einsatzleiter ne lit pas les tables agg_* (§3.4 — vues stats plus tard)", `select count(*) from public.agg_ma_stunden`, [], "permission denied");
// Les invariants NÉGATIFS gardent leur acteur d'origine : `einsatzplaner`.
// Les porter sur `einsatzleiter` AFFAIBLIRAIT la mesure — planungs_faelle est
// justement réservé à Einsatzleiter/direction et passerait de 0 à 3.
await als("einsatzplaner", U.planer);
await erwarte("einsatzplaner ne lit pas le Verlauf global (0 ligne)", `select count(*) from public.event_log`, [], 0);
await erwarteFehler("einsatzplaner ne lit pas les tables agg_* (§3.4 — vues stats plus tard)", `select count(*) from public.agg_ma_stunden`, [], "permission denied");
await erwarte("einsatzplaner ne voit pas les planungs_faelle (réservés Einsatzleiter/direction)", `select count(*) from public.planungs_faelle`, [], 0);

// — K05.4b : LE RETRAIT LUI-MÊME (Inhaber, QCM 30.10.2026) —
//   « einsatzplaner » est désactivé par défaut : zéro droit dans
//   role_permissions, et chaque porte le refuse. Cet essai tient le retrait
//   contre une RE-SEMAILLE : si `supabase/seed.sql` lui rend une seule ligne,
//   il tombe. C'est la même propriété que la clause ⑦ du banc
//   src/__tests__/rechte/k05-4b-einsatzplaner-pglite.test.js, mesurée ici dans
//   l'ordre du réel (db-test joue toutes les migrations, PUIS la graine).
await alsServer();
await erwarte("K05.4b : einsatzplaner ne porte AUCUN droit dans role_permissions",
  `select count(*) from public.role_permissions where rolle = 'einsatzplaner'::public.rolle`, [], 0);
await erwarte("K05.4b : … et aucun droit d'ÉCRITURE non plus",
  `select count(*) from public.role_permissions where rolle = 'einsatzplaner'::public.rolle and permission ~ '\\.(write|anlegen|planen|erfassen)$'`, [], 0);
await erwarte("K05.4b : la valeur d'enum reste (une valeur d'enum ne se retire pas)",
  `select count(*) from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'rolle' and e.enumlabel = 'einsatzplaner'`, [], 1);
await als("einsatzplaner", U.planer);
await erwarte("K05.4b : à la porte, il ne lit plus un seul Schicht (0 ligne)", `select count(*) from public.schichten`, [], 0);
await erwarte("K05.4b : … ni une seule Baustelle", `select count(*) from public.baustellen`, [], 0);
await erwarteAffected("K05.4b : … et il n'écrit plus le planning (0 ligne touchée)",
  `update public.schichten set datum = datum where id = '${S1}'`, [], 0);
await alsServer();

// — einsatzleiter : voit et traite les planungs_faelle —
await als("einsatzleiter", U.leiter);
await erwarte(`einsatzleiter voit les planungs_faelle (${totFaelle})`, `select count(*) from public.planungs_faelle`, [], totFaelle);
await erwarteAffected("einsatzleiter décide un planungs_fall", `update public.planungs_faelle set status = 'entschieden', entschieden_von = $1, entschieden_am = now() where presence_id = $2`, [U.leiter, Pbea], 1);

// — teamleiter : Verlauf global lisible —
await als("teamleiter", U.tl);
const verlaufTL = await wert(`select count(*) from public.event_log`);
if (Number(verlaufTL) > 0) ok(`teamleiter lit le Verlauf global (${verlaufTL} événements)`);
else ko("teamleiter ne voit pas event_log");

// — anon : aucun accès —
await db.query(`reset role`);
await db.query(`set role anon`);
await erwarteFehler("anon n'accède à rien (schichten)", `select count(*) from public.schichten`, [], "permission denied");
await erwarteFehler("anon n'accède à rien (zuweisungen)", `select count(*) from public.zuweisungen`, [], "permission denied");
await alsServer();

// ===========================================================================
// H. P2 — triggers de notification (§5) : Zuweisung / Schicht / presence
// ===========================================================================
abschnitt("H. P2 — notifications : Zuweisung créée, Schicht modifié, statut, storno");

const B3 = await wert(`insert into public.baustellen (name, adresse, kunde) values ('BS Ost', 'Gleisweg 3', 'DB InfraGO') returning id`);
const SH1 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis, typ) values ($1, date '2026-08-03', time '07:00', time '15:00', 'Tagschicht') returning id`,
  [B3]
);
const ZH1 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SH1, M1]);

// QCM E2 30.10.2026 (20261031123601) : « l'app seule » — le serveur n'émet plus schicht_zuweisung,
// schicht_geaendert ni zuweisung_status (l'app les écrit : ereignisse.js). Les relances restent au serveur.
await erwarte(
  "Zuweisung créée (offen) → AUCUNE cloche serveur au MA (QCM E2 : l'app seule)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'schicht_zuweisung' and ref_id = $2`,
  [U.ma1, ZH1], 0
);
await erwarte(
  "… erinnerung bestaetigung créée (stufe 1, aktiv, empfänger = profil du MA)",
  `select count(*) from public.erinnerungen where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = $1 and stufe = 1 and aktiv and empfaenger_id = $2`,
  [ZH1, U.ma1], 1
);
await erwarte(
  "… échéance de l'erinnerung = deadline_am de la Zuweisung",
  `select e.naechste_am = z.deadline_am from public.erinnerungen e join public.zuweisungen z on z.id = e.ref_id where e.ref_id = $1 and e.typ = 'bestaetigung'`,
  [ZH1], "true"
);

// Modification matérielle du Schicht → version++ → re-Bestätigung exigée
await db.query(`update public.schichten set von = time '07:30' where id = $1`, [SH1]);
await erwarte(
  "Schicht modifié (version++) → AUCUNE cloche serveur « bitte neu bestätigen » (QCM E2 : l'app seule)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'schicht_geaendert' and ref_id = $2`,
  [U.ma1, ZH1], 0
);
await erwarte(
  "… deadline de Bestätigung repartie (~24 h, app_config)",
  `select deadline_am between now() + interval '23 hours' and now() + interval '25 hours' from public.zuweisungen where id = $1`,
  [ZH1], "true"
);
await erwarte(
  "… erinnerung resynchronisée sur la nouvelle deadline (stufe 1, aktiv)",
  `select e.naechste_am = z.deadline_am and e.stufe = 1 and e.aktiv from public.erinnerungen e join public.zuweisungen z on z.id = e.ref_id where e.ref_id = $1 and e.typ = 'bestaetigung'`,
  [ZH1], "true"
);

// Réponse du MA → notification Einsatzleiter ET Einsatzplaner (§19)
await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 2, antwort_am = now() where id = $1`, [ZH1]);
await erwarte(
  "statut → bestaetigt : AUCUNE cloche serveur zuweisung_status (Einsatzleiter, Einsatzplaner — QCM E2 : l'app seule)",
  `select count(*) from public.notifications where empfaenger_id = any($1::uuid[]) and typ = 'zuweisung_status' and ref_id = $2`,
  [[U.leiter, U.planer], ZH1], 0
);
await erwarte(
  "réponse définitive → erinnerung désactivée",
  `select aktiv from public.erinnerungen where typ = 'bestaetigung' and ref_id = $1`,
  [ZH1], "false"
);

// Refus d'un second MA → notification wichtig ; storno n'écrit qu'aux non-refusés
const ZH2 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SH1, M2]);
await db.query(`update public.zuweisungen set status = 'abgelehnt', antwort_am = now(), ablehnungsgrund = 'krank' where id = $1`, [ZH2]);
await erwarte(
  "statut → abgelehnt : AUCUNE cloche serveur zuweisung_status (QCM E2 : l'app seule)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'zuweisung_status' and ref_id = $2`,
  [U.leiter, ZH2], 0
);

// AUD E6 ⑤ (05.11.2026, 20261105040400) : « une cloche par fait » — la cloche « Baustelle storniert »
// est celle de l'APP (stornoNotifikationen, avec ziel et id fixe) ; le serveur n'en écrit plus de jumelle.
// La relance de Bestätigung, elle, s'éteint toujours au serveur.
await db.query(`update public.erinnerungen set aktiv = true where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = $1`, [ZH1]);
await db.query(`update public.schichten set status = 'storniert' where id = $1`, [SH1]);
await erwarte(
  "Schicht storniert → AUCUNE cloche serveur « Baustelle storniert » (AUD E6 ⑤ : l'app seule)",
  `select count(*) from public.notifications where typ = 'schicht_storniert' and ref_id in ($1, $2)`,
  [ZH1, ZH2], 0
);
await erwarte(
  "… et la relance de Bestätigung du MA planifié s'éteint",
  `select count(*) from public.erinnerungen where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = $1 and aktiv`,
  [ZH1], 0
);

// presence genehmigt × Zuweisung verte → pendeln (P1) → notification (P2)
const SH2 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-08-04', time '07:00', time '15:00') returning id`,
  [B3]
);
const ZH4 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SH2, M2]);
await db.query(`update public.zuweisungen set status = 'bestaetigt', bestaetigte_version = 1, antwort_am = now() where id = $1`, [ZH4]);
await db.query(
  `insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ($1, 'urlaub', date '2026-08-04', date '2026-08-04', 'genehmigt')`,
  [M2]
);
await erwarte("presence genehmigt → la Zuweisung passe pendeln (P1)", `select status from public.zuweisungen where id = $1`, [ZH4], "pendeln");
await erwarte(
  "… sans cloche serveur zuweisung_status (QCM E2 : l'app seule ; l'Einsatzleiter a le planungs_fall)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'zuweisung_status' and ref_id = $2`,
  [U.leiter, ZH4], 0
);

// ===========================================================================
// I. P2 — RPC idempotents : schicht_* et woche_bestaetigen
// ===========================================================================
abschnitt("I. P2 — RPC schicht_bestaetigen/ablehnen/pendeln + woche_bestaetigen");

const WOCHE = await un(`select extract(isoyear from date '2026-08-03')::int as jahr, extract(week from date '2026-08-03')::int as kw`);

const SR1 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-08-03', time '07:00', time '15:00') returning id`, [B3]);
const ZR1 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SR1, M1]);

await als("mitarbeiter", U.ma1);
await erwarte(
  "RPC schicht_bestaetigen → status bestaetigt",
  `select (public.schicht_bestaetigen($1, 'req-i1')) ->> 'status'`,
  [ZR1], "bestaetigt"
);
await alsServer();
await erwarte("… la Zuweisung est verte", `select ist_gruen from public.zuweisungen where id = $1`, [ZR1], "true");
await erwarte(
  "… quelle = app, antwort_am posée",
  `select quelle = 'app' and antwort_am is not null from public.zuweisungen where id = $1`,
  [ZR1], "true"
);
await erwarte("… bestaetigte_version = version courante (1)", `select bestaetigte_version from public.zuweisungen where id = $1`, [ZR1], 1);
await erwarte("… événement rpc.schicht_bestaetigen journalisé", `select count(*) from public.event_log where typ = 'rpc.schicht_bestaetigen' and ref_id = $1`, [ZR1], 1);

// Idempotence : le Schicht change (v2), le REJEU du même request_id ne
// ré-applique rien (sinon la Zuweisung serait re-verte à la v2).
await db.query(`update public.schichten set bis = time '16:00' where id = $1`, [SR1]);
await als("mitarbeiter", U.ma1);
await erwarte(
  "rejeu du même request_id → bereits_verarbeitet",
  `select (public.schicht_bestaetigen($1, 'req-i1')) ->> 'bereits_verarbeitet'`,
  [ZR1], "true"
);
await alsServer();
await erwarte("… rien ré-appliqué : la Zuweisung reste rouge (v1 ≠ v2)", `select ist_gruen from public.zuweisungen where id = $1`, [ZR1], "false");
await erwarte("… un seul événement pour ce request_id", `select count(*) from public.event_log where typ = 'rpc.schicht_bestaetigen' and ref_id = $1`, [ZR1], 1);

await als("mitarbeiter", U.ma1);
await erwarte(
  "nouveau request_id → re-Bestätigung effective",
  `select (public.schicht_bestaetigen($1, 'req-i2')) ->> 'bestaetigte_version'`,
  [ZR1], 2
);
await alsServer();
await erwarte("… re-verte à la version 2", `select ist_gruen from public.zuweisungen where id = $1`, [ZR1], "true");

// Garde-fous
await als("mitarbeiter", U.ma2);
await erwarteFehler("un autre MA ne bestätigt pas la Zuweisung d'autrui", `select public.schicht_bestaetigen('${ZR1}', 'req-i3')`, [], "gehört nicht");
await als("einsatzplaner", U.planer);
await erwarteFehler("compte sans fiche Mitarbeiter → refus", `select public.schicht_bestaetigen('${ZR1}', 'req-i4')`, [], "Kein Mitarbeiter-Profil");
await alsServer();

// ablehnen (motif) + pendeln
const SR2 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-08-04', time '07:00', time '15:00') returning id`, [B3]);
const ZR2 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SR2, M1]);
const SR3 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-08-05', time '07:00', time '15:00') returning id`, [B3]);
const ZR3 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SR3, M1]);

await als("mitarbeiter", U.ma1);
await erwarte("RPC schicht_ablehnen → abgelehnt", `select (public.schicht_ablehnen($1, 'Familienfeier', 'req-i5')) ->> 'status'`, [ZR2], "abgelehnt");
await erwarte("RPC schicht_pendeln → pendeln", `select (public.schicht_pendeln($1, 'req-i6')) ->> 'status'`, [ZR3], "pendeln");
await alsServer();
await erwarte("motif du refus stocké", `select ablehnungsgrund from public.zuweisungen where id = $1`, [ZR2], "Familienfeier");
await erwarte("refus → aucune heure comptée le 04.08", aggMin(M1, "2026-08-04"), [], 0);

// Bestätigung impossible sur un Schicht storniert
const SR5 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-08-06', time '07:00', time '15:00') returning id`, [B3]);
await db.query(`update public.schichten set status = 'storniert' where id = $1`, [SR5]);
const ZR5 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SR5, M1]);
await als("mitarbeiter", U.ma1);
await erwarteFehler("bestätigen d'un Schicht storniert → refus", `select public.schicht_bestaetigen('${ZR5}', 'req-i7')`, [], "storniert");
await alsServer();

// woche_bestaetigen : ZR3 pendeln (v1) + ZR6 offen (v2, version bumpée) sont
// confirmés chacun à SA version ; abgelehnt / storniert / autre semaine / autre
// MA ne bougent pas.
const SR6 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-08-07', time '06:00', time '18:00') returning id`, [B3]);
const ZR6 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SR6, M1]);
await db.query(`update public.schichten set von = time '06:30' where id = $1`, [SR6]);   // version 2
const SR7 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-08-10', time '07:00', time '15:00') returning id`, [B3]);
const ZR7 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SR7, M1]); // semaine suivante
const ZR8 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SR6, M2]); // autre MA

await als("mitarbeiter", U.ma1);
const wocheRes = await un(`select public.woche_bestaetigen($1, $2, 'req-w1') as r`, [WOCHE.jahr, WOCHE.kw]);
const wr = typeof wocheRes.r === "string" ? JSON.parse(wocheRes.r) : wocheRes.r;
await alsServer();
if (Number(wr.bestaetigt_anzahl) === 2) ok("woche_bestaetigen confirme exactement les 2 Zuweisungen offen/pendeln de la semaine");
else ko(`woche_bestaetigen — attendu 2 confirmations, obtenu ${wr.bestaetigt_anzahl}`);
if (Array.isArray(wr.schichten) && wr.schichten.length === 2) ok("… détail par Schicht retourné (2 entrées)");
else ko("… détail par Schicht manquant ou incomplet");
await erwarte("ZR3 (pendeln) → verte à la version 1 de son Schicht", `select ist_gruen and bestaetigte_version = 1 from public.zuweisungen where id = $1`, [ZR3], "true");
await erwarte("ZR6 (offen) → verte à la version 2 de SON Schicht", `select ist_gruen and bestaetigte_version = 2 from public.zuweisungen where id = $1`, [ZR6], "true");
await erwarte("ZR2 (abgelehnt) n'est pas touchée", `select status from public.zuweisungen where id = $1`, [ZR2], "abgelehnt");
await erwarte("ZR5 (Schicht storniert) n'est pas touchée", `select status from public.zuweisungen where id = $1`, [ZR5], "offen");
await erwarte("ZR7 (semaine suivante) n'est pas touchée", `select status from public.zuweisungen where id = $1`, [ZR7], "offen");
await erwarte("ZR8 (autre Mitarbeiter) n'est pas touchée", `select status from public.zuweisungen where id = $1`, [ZR8], "offen");
await erwarte("heures de ZR3 comptées après confirmation (450)", aggMin(M1, "2026-08-05"), [], 450);

// Idempotence de la semaine : bump de version puis rejeu du même request_id
await db.query(`update public.schichten set von = time '07:00' where id = $1`, [SR6]);   // version 3 → coche saute, statut reste bestaetigt
await als("mitarbeiter", U.ma1);
await erwarte(
  "rejeu woche_bestaetigen (même request_id) → bereits_verarbeitet",
  `select (public.woche_bestaetigen($1, $2, 'req-w1')) ->> 'bereits_verarbeitet'`,
  [WOCHE.jahr, WOCHE.kw], "true"
);
await alsServer();
await erwarte("… rien ré-appliqué : ZR6 reste rouge (v2 ≠ v3)", `select ist_gruen from public.zuweisungen where id = $1`, [ZR6], "false");

// ===========================================================================
// J. P2 — retours WhatsApp : erfassen (Dispo) → validieren (Einsatzleiter)
// ===========================================================================
abschnitt("J. P2 — WhatsApp-Rückmeldungen (saisie, validation, horodatage)");

// 12.09.2026 (20260912140000) : la table du 17.07 a ete MISE DE COTE sous le
// nom whatsapp_rueckmeldungen_17_07 (zero ligne, aucun ecran ne la lisait) et
// remplacee par le dessin de la v1 : semaine, homme, Schicht, antwort en
// zuweisung_status, last-write-wins sur empfangen_am. Les deux RPC du 17.07
// (whatsapp_rueckmeldung_erfassen / _validieren) ecrivent encore les colonnes
// de l'ancienne table : les appeler echoue (zuweisung_id n'existe plus). Ce
// banc les a appelees jusqu'au 09.10 et s'arretait la. Il tient maintenant ce
// qui est vrai : l'ancienne table gardee, la nouvelle a sa forme, et aucun
// code de l'app n'appelle la porte morte.
await erwarte("la table du 17.07 est gardée sous son nom daté",
  `select to_regclass('public.whatsapp_rueckmeldungen_17_07') is not null`, [], "true");
await erwarte("la table vivante porte la forme de la v1 (semaine, homme, Schicht, réponse, heure, statut)",
  `select count(*) from information_schema.columns where table_schema = 'public'
     and table_name = 'whatsapp_rueckmeldungen'
     and column_name in ('woche_tag','namens_schluessel','schicht_key','antwort','empfangen_am','status')`, [], "6");
await erwarte("… et plus de colonne zuweisung_id",
  `select count(*) from information_schema.columns where table_schema = 'public'
     and table_name = 'whatsapp_rueckmeldungen' and column_name = 'zuweisung_id'`, [], "0");
await erwarteFehler("une Rückmeldung qui dit autre chose que oui ou non est refusée",
  `insert into public.whatsapp_rueckmeldungen (woche_tag, namens_schluessel, antwort, empfangen_am)
     values ('2026-08-03', 'hellmann', 'offen', now())`, [], "rueckmeldung_antwort_zweiwertig");
{
  const SRC = path.join(ROOT, "src");
  const dateien = (await readdir(SRC, { recursive: true }))
    .filter((f) => /\.(js|jsx|mjs)$/.test(f) && !/__tests__/.test(f));
  const rufer = [];
  for (const f of dateien) {
    if (/whatsapp_rueckmeldung_(erfassen|validieren)/.test(await readFile(path.join(SRC, f), "utf8"))) rufer.push(f);
  }
  if (!rufer.length) ok("aucun fichier de src/ n'appelle les deux RPC du 17.07");
  else ko(`src/ appelle encore une RPC du 17.07, qui écrit une table disparue : ${rufer.join(", ")}`);
}

// ===========================================================================
// K. P2 — erinnerungen_verarbeiten : relances escaladantes
// ===========================================================================
abschnitt("K. P2 — erinnerungen (rappel → Einsatzplaner → escalade Teamleiter)");

const SK1 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-08-07', time '07:00', time '15:00') returning id`, [B3]);
const ZK1 = await wert(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [SK1, M1]);
await db.query(`update public.erinnerungen set naechste_am = now() - interval '1 hour' where typ = 'bestaetigung' and ref_id = $1`, [ZK1]);

// TEST 1 (13.08) — cette assertion attendait « exactement 1 » et supposait
// donc qu'AUCUNE autre relance n'était échue dans toute la base. C'était vrai
// quand la section a été écrite ; la suite a grossi depuis, d'autres sections
// laissent des relances échues derrière elles, et le scan en traitait 12.
//
// Le scan a raison : sa fonction est de traiter TOUT ce qui est échu
// (`where aktiv and naechste_am <= now()`). Une relance naît à now()+24h, donc
// rien n'est échu par accident — les onze autres l'étaient pour de bon.
//
// On remplace le nombre magique par une assertion PLUS forte et indépendante
// des fixtures voisines : le scan traite EXACTEMENT les échues, ni plus ni
// moins. Elle dirait « 12 attendu, 11 obtenu » si une seule était oubliée.
const faellig = await wert(
  `select count(*)::int from public.erinnerungen where aktiv and naechste_am <= now()`);
// A01 (26.10.2026) : le scan est un traitement serveur (pg_cron / service_role),
// authenticated n'a plus EXECUTE — il tourne donc ici en serveur.
await alsServer();
await erwarte(`scan : traite exactement les ${faellig} relances échues, ni plus ni moins`,
  `select public.erinnerungen_verarbeiten()`, [], Number(faellig));
await alsServer();
await erwarte(
  "échue en stufe 1 → passe stufe 2, reste active",
  `select stufe = 2 and aktiv from public.erinnerungen where typ = 'bestaetigung' and ref_id = $1`,
  [ZK1], "true"
);
await erwarte(
  "… prochaine échéance reposée (~12 h, app_config erinnerung_stufen_intervall_h)",
  `select naechste_am between now() + interval '11 hours' and now() + interval '13 hours' from public.erinnerungen where typ = 'bestaetigung' and ref_id = $1`,
  [ZK1], "true"
);
await erwarte(
  "… rappel envoyé à l'empfänger (MA)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'erinnerung_bestaetigung' and ref_id = $2`,
  [U.ma1, ZK1], 1
);
await erwarte(
  "… et l'Einsatzplaner voit l'impayé (erinnerung_offen)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'erinnerung_offen' and ref_id = $2`,
  [U.planer, ZK1], 1
);
await erwarte("re-scan immédiat : rien d'échu → 0", `select public.erinnerungen_verarbeiten()`, [], 0);

await db.query(`update public.erinnerungen set naechste_am = now() - interval '1 minute' where typ = 'bestaetigung' and ref_id = $1`, [ZK1]);
await erwarte("scan suivant : l'échue stufe 2 est traitée", `select public.erinnerungen_verarbeiten()`, [], 1);
await erwarte(
  "échue en stufe 2 → escalade : stufe 3, relance terminée",
  `select stufe = 3 and not aktiv from public.erinnerungen where typ = 'bestaetigung' and ref_id = $1`,
  [ZK1], "true"
);
await erwarte(
  "… le Teamleiter (eskalation_rolle) est notifié en KRITISCH",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'eskalation_bestaetigung' and prioritaet = 'kritisch' and ref_id = $2`,
  [U.tl, ZK1], 1
);
await erwarte(
  "… escalade journalisée (erinnerung.eskaliert)",
  `select count(*) from public.event_log where typ = 'erinnerung.eskaliert' and payload ->> 'ref_id' = $1`,
  [ZK1], 1
);

// Visibilité RLS des erinnerungen
await als("mitarbeiter", U.ma1);
await erwarte("le MA ne lit pas les erinnerungen (RLS → 0)", `select count(*) from public.erinnerungen`, [], 0);
// 30.10.2026 (K05.4b) : lecture portée sur `einsatzleiter` (erinnerungen.select
// au standard) — `einsatzplaner` est désactivé par défaut depuis le retrait.
await als("einsatzleiter", U.leiter);
await erwarte("l'Einsatzleiter lit les erinnerungen", `select count(*) > 0 from public.erinnerungen`, [], "true");
await alsServer();

// ===========================================================================
// L. P2 — RLS notifications & push + created_by forcé (durcissement P1)
// ===========================================================================
abschnitt("L. P2 — RLS notifications/push_subscriptions + created_by forcé");

const NID = await wert(`select id from public.notifications where empfaenger_id = $1 order by created_at limit 1`, [U.ma1]);
const NIDP = await wert(`select id from public.notifications where empfaenger_id = $1 order by created_at limit 1`, [U.planer]);

await als("mitarbeiter", U.ma1);
await erwarte("le MA ne voit AUCUNE notification d'autrui", `select count(*) from public.notifications where empfaenger_id <> $1`, [U.ma1], 0);
await erwarte("… mais bien les siennes", `select count(*) > 0 from public.notifications`, [], "true");
await erwarteAffected("le MA marque sa notification comme lue", `update public.notifications set gelesen_am = now() where id = $1`, [NID], 1);
await erwarteAffected("le MA accuse réception (bestaetigt_am)", `update public.notifications set bestaetigt_am = now() where id = $1`, [NID], 1);
await erwarteFehler("le MA ne réécrit pas le titre", `update public.notifications set titel = 'gefälscht' where id = '${NID}'`, [], "gelesen_am");
await erwarteFehler("le MA ne forge pas push_gesendet_am", `update public.notifications set push_gesendet_am = now() where id = '${NID}'`, [], "gelesen_am");
await erwarteAffected("la notification d'un autre est intouchable (0 ligne)", `update public.notifications set gelesen_am = now() where id = $1`, [NIDP], 0);
await erwarteFehler("le MA ne crée pas de notification (privilège retiré)", `insert into public.notifications (empfaenger_id, typ, titel) values ('${U.ma1}', 'forge', 'x')`, [], "permission denied");

// push_subscriptions : depuis la chaine push (20260925090000) un client ne
// l'ecrit plus a la main, l'appareil s'inscrit par la porte serveur (son banc :
// src/__tests__/push-kette-uhr-pglite.test.js). Ici : la main fermee, et la
// lecture de chacun limitee a ses lignes.
await erwarteFehler(
  "le MA n'écrit plus push_subscriptions à la main (porte serveur)",
  `insert into public.push_subscriptions (profile_id, endpoint, keys, user_agent) values ('${U.ma1}', 'https://push.example/ma1', '{"p256dh":"k","auth":"a"}', 'test')`,
  [], "permission denied"
);
await alsServer();
await db.query(`insert into public.push_subscriptions (profile_id, endpoint, keys, user_agent) values ($1, 'https://push.example/ma1', '{"p256dh":"k","auth":"a"}', 'test')`, [U.ma1]);
await als("mitarbeiter", U.ma2);
await erwarte("l'autre MA ne voit pas cette subscription", `select count(*) from public.push_subscriptions`, [], 0);
await als("mitarbeiter", U.ma1);
await erwarte("le propriétaire voit la sienne", `select count(*) from public.push_subscriptions`, [], 1);
await erwarteFehler("… et ne la supprime pas à la main non plus", `delete from public.push_subscriptions where endpoint = 'https://push.example/ma1'`, [], "permission denied");
await alsServer();
await db.query(`delete from public.push_subscriptions where endpoint = 'https://push.example/ma1'`);
await als("mitarbeiter", U.ma1);

// created_by forcé à auth.uid() pour les clients JWT (durcissement P1)
// 30.10.2026 (K05.4b) : l'acteur était `einsatzplaner`. Ce durcissement veut un
// compte qui PEUT insérer, sinon il ne prouve rien ; c'est `einsatzleiter`
// depuis le retrait. La propriété mesurée est la même : auth.uid() écrase.
await als("einsatzleiter", U.leiter);
await erwarte(
  "INSERT schichten : created_by forgé → écrasé par auth.uid()",
  `insert into public.schichten (baustelle_id, datum, created_by) values ('${B3}', date '2026-08-20', '${U.ma1}') returning created_by`,
  [], U.leiter
);
const SL1 = await wert(`select id from public.schichten where baustelle_id = $1 and datum = date '2026-08-20'`, [B3]);
await erwarte(
  "INSERT zuweisungen : created_by forgé → écrasé par auth.uid()",
  `insert into public.zuweisungen (schicht_id, mitarbeiter_id, created_by) values ('${SL1}', '${M3}', '${U.ma1}') returning created_by`,
  [], U.leiter
);
await als("einsatzleiter", U.leiter);
await erwarte(
  "INSERT material_bewegungen : created_by forgé → écrasé par auth.uid()",
  `insert into public.material_bewegungen (material_id, schicht_id, menge, created_by) values ('${MK1}', '${SL1}', 1, '${U.ma1}') returning created_by`,
  [], U.leiter
);
await alsServer();
await erwarte(
  "INSERT serveur (sans JWT) : created_by explicite conservé (migration §6)",
  `insert into public.schichten (baustelle_id, datum, created_by) values ('${B3}', date '2026-08-21', '${U.tl}') returning created_by`,
  [], U.tl
);

// ===========================================================================
// M. P3 — Fuhrpark : fahrzeuge, historique des zuordnungen, RLS
// ===========================================================================
abschnitt("M. P3 — Fuhrpark (kennzeichen unique, historique par trigger, RLS)");

const js = (row) => (typeof row.r === "string" ? JSON.parse(row.r) : row.r);

// Profils supplémentaires pour P3 (GF/Statistiker : montants überwacht ;
// Fuhrpark/Verwaltung : écriture fahrzeuge*/kosten).
U.gf   = "00000000-0000-4000-8000-000000000021";
U.stat = "00000000-0000-4000-8000-000000000022";
U.fp   = "00000000-0000-4000-8000-000000000023";
U.verw = "00000000-0000-4000-8000-000000000024";
// A03 (26.10) : depuis aktuelle_rollen(), un compte qui A une ligne profiles
// est jugé sur ses rôles RÉELS, plus sur le claim. Les bancs qui « jouent » un
// rôle par le claim seul passent par ce compte SANS profil (le claim fait foi).
U.probe = "00000000-0000-4000-8000-0000000000aa";
await db.exec(`
  insert into auth.users (id, email) values
    ('${U.gf}', 'gf@test'), ('${U.stat}', 'stat@test'),
    ('${U.fp}', 'fp@test'), ('${U.verw}', 'verw@test');
  insert into public.profiles (id, email, role, rolle) values
    ('${U.gf}', 'gf@test', 'dispo', 'geschaeftsfuehrung'),
    ('${U.stat}', 'stat@test', 'dispo', 'statistiker'),
    ('${U.fp}', 'fp@test', 'dispo', 'fuhrpark'),
    ('${U.verw}', 'verw@test', 'dispo', 'verwaltung');
`);

await erwarteFehler(
  "kennzeichen unique",
  `insert into public.fahrzeuge (kennzeichen) values ('B-JO 101')`,
  [], "duplicate key"
);

// Historique automatique : aktueller_mitarbeiter_id → fahrzeug_zuordnungen.
await db.query(`update public.fahrzeuge set aktueller_mitarbeiter_id = $1 where id = $2`, [M1, FZ1]);
await erwarte(
  "zuordnung ouverte créée pour M1 (von posé, bis null)",
  `select count(*) from public.fahrzeug_zuordnungen where fahrzeug_id = $1 and mitarbeiter_id = $2 and bis is null`,
  [FZ1, M1], 1
);
await db.query(`update public.fahrzeuge set aktueller_mitarbeiter_id = $1 where id = $2`, [M2, FZ1]);
await erwarte(
  "changement de conducteur → l'ancienne période est close (bis posé)",
  `select count(*) from public.fahrzeug_zuordnungen where fahrzeug_id = $1 and mitarbeiter_id = $2 and bis is not null`,
  [FZ1, M1], 1
);
await erwarte(
  "… et une nouvelle période ouverte pour M2",
  `select count(*) from public.fahrzeug_zuordnungen where fahrzeug_id = $1 and mitarbeiter_id = $2 and bis is null`,
  [FZ1, M2], 1
);
await db.query(`update public.fahrzeuge set notiz = 'Winterreifen' where id = $1`, [FZ1]);
await erwarte(
  "update sans changement de conducteur → pas de nouvelle période",
  `select count(*) from public.fahrzeug_zuordnungen where fahrzeug_id = $1`,
  [FZ1], 2
);

// RLS Fuhrpark : fuhrpark rw sur fahrzeuge*, Verwaltung → kosten, MA lecture.
const totFz = await wert(`select count(*) from public.fahrzeuge`);
await als("fuhrpark", U.fp);
await erwarteAffected("fuhrpark change le statut d'un véhicule", `update public.fahrzeuge set status = 'werkstatt' where id = $1`, [FZ1], 1);
await erwarteAffected(
  "fuhrpark documente un Ereignis (panne, kosten, datum)",
  `insert into public.fahrzeug_ereignisse (fahrzeug_id, typ, beschreibung, kosten) values ($1, 'panne', 'Anlasser defekt', 250.00)`,
  [FZ1], 1
);
await als("kraftstoff", U.kraft);
await erwarteAffected("kraftstoff ne modifie PAS les fahrzeuge (0 ligne)", `update public.fahrzeuge set status = 'verfuegbar' where id = $1`, [FZ1], 0);
await als("mitarbeiter", U.ma1);
await erwarte(`le MA LIT les fahrzeuge (choix du véhicule à l'Anfrage — ${totFz})`, `select count(*) from public.fahrzeuge`, [], totFz);
await erwarteAffected("… mais n'en modifie aucun (0 ligne)", `update public.fahrzeuge set notiz = 'x' where id = $1`, [FZ1], 0);
await erwarte("le MA ne lit pas les Ereignisse (0 ligne)", `select count(*) from public.fahrzeug_ereignisse`, [], 0);
await als("verwaltung", U.verw);
await erwarteAffected(
  "la Verwaltung saisit une dépense véhicule (Versicherung)",
  `insert into public.fahrzeug_kosten (fahrzeug_id, typ, betrag) values ($1, 'versicherung', 99.99)`,
  [FZ1], 1
);
await als("statistiker", U.stat);
await erwarte("le Statistiker lit les fahrzeug_kosten (remontée §7)", `select count(*) >= 1 from public.fahrzeug_kosten`, [], "true");
await als("mitarbeiter", U.ma1);
await erwarte("le MA ne lit pas les fahrzeug_kosten (0 ligne)", `select count(*) from public.fahrzeug_kosten`, [], 0);
await alsServer();

// ===========================================================================
// N. P3 — Kraftstoff-Anfragen : CHECK Besonderheit, calcul serveur, idempotence
// ===========================================================================
abschnitt("N. P3 — Anfragen (Besonderheit, Auto/Bus, Umwege, offline, idempotence)");

const SP1 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis, typ) values ($1, date '2026-09-07', time '07:00', time '15:00', 'Tagschicht') returning id`,
  [B3]
);
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)`, [SP1, M1]);

// CHECK : Besonderheit ⇔ hors Schicht, grund obligatoire.
await erwarteFehler(
  "CHECK : sans Schicht, besonderheit=false interdit",
  `insert into public.kraftstoff_anfragen (mitarbeiter_id, besonderheit) values ('${M1}', false)`,
  [], "anfrage_besonderheit_kohaerenz"
);
await erwarteFehler(
  "CHECK : Besonderheit sans grund interdite",
  `insert into public.kraftstoff_anfragen (mitarbeiter_id, besonderheit) values ('${M1}', true)`,
  [], "anfrage_besonderheit_grund"
);
await erwarteFehler(
  "CHECK : besonderheit=true AVEC Schicht interdite",
  `insert into public.kraftstoff_anfragen (mitarbeiter_id, schicht_id, besonderheit, besonderheit_grund) values ('${M1}', '${SP1}', true, 'x')`,
  [], "anfrage_besonderheit_kohaerenz"
);

// A1 : Auto (FZ1, verbrauch app_config 8 l/100), 25 km simples aller-retour
// + Umweg 6 km = 56 km → 56 × 8/100 × 2 € = 8,96 €.
await als("mitarbeiter", U.ma1);
const rA1 = js(await un(`select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-a1') as r`, [JSON.stringify({
  schicht_id: SP1, fahrzeug_id: FZ1, start_adresse: "Musterstr. 1, Berlin",
  endpunkte: ["Gleisweg 3"], hin_rueck: true, km_einfach: 25,
  umwege: [{ adresse: "Tankstelle Nord", grund: "Material abholen", km: 6 }],
})]));
const A1 = rA1.anfrage_id;
await alsServer();
await erwarte("A1 eingereicht", `select status from public.kraftstoff_anfragen where id = $1`, [A1], "eingereicht");
await erwarte("km serveur : 25×2 + 6 Umweg = 56", `select km_berechnet from public.kraftstoff_anfragen where id = $1`, [A1], 56);
// M03 (26.10) : depuis 20261024150000 (Weg-Toleranz), le Vorschlag porte la
// tolérance de trajet : absente → 5 % (le défaut de la maison), 0 réglé = 0,
// sinon la valeur de state:fuelreq.verbrauchRegeln.wegToleranzProzent.
// Les attentes d'avant (8.96, 2.40, 13.00) gelaient la formule d'hier.
await erwarte("Vorschlag serveur : 56 km × 1,05 (Toleranz défaut 5 %) × 8 l/100 × 2 €/l = 9.41", `select betrag_vorschlag from public.kraftstoff_anfragen where id = $1`, [A1], "9.41");
await erwarte("Umweg enregistré avec son grund", `select count(*) from public.kraftstoff_umwege where anfrage_id = $1 and grund = 'Material abholen'`, [A1], 1);
await erwarte(
  "notification au rôle kraftstoff (anfrage eingereicht)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'kraftstoff_anfrage_eingereicht' and ref_id = $2`,
  [U.kraft, A1], 1
);

await als("mitarbeiter", U.ma1);
await erwarteFehler(
  "Umweg sans grund → refus (cahier §1)",
  `select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-ax')`,
  [JSON.stringify({ schicht_id: SP1, km_einfach: 5, umwege: [{ adresse: "Irgendwo", km: 2 }] })],
  "Umweg"
);
await als("mitarbeiter", U.ma2);
await erwarteFehler(
  "MA non planifié sur le Schicht → refus",
  `select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-ay')`,
  [JSON.stringify({ schicht_id: SP1, km_einfach: 5 })],
  "nicht eingeplant"
);

// A2 : Besonderheit en Bus (FZ2 sans verbrauch → app_config 12 l/100),
// 10 km simples SANS retour → 10 × 12/100 × 2 € = 2,40 €.
await als("mitarbeiter", U.ma1);
const rA2 = js(await un(`select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-a2') as r`, [JSON.stringify({
  fahrzeug_id: FZ2, besonderheit_grund: "Material vom Lager holen", hin_rueck: false, km_einfach: 10,
})]));
const A2 = rA2.anfrage_id;
// A3 : véhicule avec verbrauch PROPRE (6,5 l/100) — prime sur la config ;
// km_berechnet fournis directement (déjà totaux) : 100 × 6,5/100 × 2 = 13,00.
const rA3 = js(await un(`select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-a3') as r`, [JSON.stringify({
  schicht_id: SP1, fahrzeug_id: FZ3, km_berechnet: 100,
})]));
const A3 = rA3.anfrage_id;
// A_OFF : envoi hors-ligne, sans km → sans Vorschlag (§4.5).
const rOff = js(await un(`select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-aoff') as r`, [JSON.stringify({
  schicht_id: SP1, fahrzeug_id: FZ1,
})]));
const AOFF = rOff.anfrage_id;
await alsServer();
await erwarte("A2 : Besonderheit détectée (hors Schicht)", `select besonderheit from public.kraftstoff_anfragen where id = $1`, [A2], "true");
await erwarte("A2 : Bus via app_config → 10 × 1,05 × 12/100 × 2 = 2.52", `select betrag_vorschlag from public.kraftstoff_anfragen where id = $1`, [A2], "2.52");
await erwarte("A3 : verbrauch propre du véhicule (6,5) → 100 × 1,05 × 6,5/100 × 2 = 13.65", `select betrag_vorschlag from public.kraftstoff_anfragen where id = $1`, [A3], "13.65");
await erwarte("A_OFF : offline (sans km) → Vorschlag null, calcul à la réception", `select km_berechnet is null and betrag_vorschlag is null from public.kraftstoff_anfragen where id = $1`, [AOFF], "true");
// M03 : les deux autres branches du contrat — 0 explicite (formule d'hier)
// et une valeur réglée (10 %). Le réglage est retiré ensuite : la suite
// garde le défaut.
for (const [tol, soll, rid] of [[0, "2.40", "req-p3-tol0"], [10, "2.64", "req-p3-tol10"]]) {
  await db.query(`insert into public.app_state (key, value) values ('state:fuelreq', $1)
    on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ verbrauchRegeln: { wegToleranzProzent: tol } })]);
  await als("mitarbeiter", U.ma1);
  const rT = js(await un(`select public.kraftstoff_anfrage_einreichen($1::jsonb, $2) as r`, [JSON.stringify({
    fahrzeug_id: FZ2, besonderheit_grund: "Toleranzprobe", hin_rueck: false, km_einfach: 10,
  }), rid]));
  await alsServer();
  await erwarte(`Weg-Toleranz ${tol} % réglée → 10 km Bus = ${soll}`, `select betrag_vorschlag from public.kraftstoff_anfragen where id = $1`, [rT.anfrage_id], soll);
  await db.query(`delete from public.kraftstoff_anfragen where id = $1`, [rT.anfrage_id]);
}
await db.query(`delete from public.app_state where key = 'state:fuelreq'`);

// Idempotence de l'einreichen (rejeu de l'outbox offline).
await als("mitarbeiter", U.ma1);
const rA1b = js(await un(`select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-a1') as r`, [JSON.stringify({
  schicht_id: SP1, fahrzeug_id: FZ1, km_einfach: 25,
})]));
await alsServer();
if (rA1b.bereits_verarbeitet === true && rA1b.anfrage_id === A1) ok("rejeu einreichen (même request_id) → bereits_verarbeitet + même Anfrage");
else ko("rejeu einreichen — aurait dû retourner l'Anfrage existante sans doublon");
await erwarte("… une seule Anfrage pour ce request_id", `select count(*) from public.kraftstoff_anfragen where client_request_id = 'req-p3-a1'`, [], 1);

// ===========================================================================
// O. P3 — annehmen / ablehnen : notiz obligatoire, deux montants, agrégat
// ===========================================================================
abschnitt("O. P3 — annehmen/ablehnen (notiz, transaction, erinnerung, agg au centime)");

await als("mitarbeiter", U.ma1);
await erwarteFehler("un MA n'accepte pas d'Anfrage (permission)", `select public.anfrage_annehmen('${A1}', 10, 'x')`, [], "kraftstoff.bearbeiten");
await als("kraftstoff", U.kraft);
await erwarteFehler("annehmen SANS notiz de documentation → refus", `select public.anfrage_annehmen('${A1}', 20.00, '  ')`, [], "Notiz");
const rAn1 = js(await un(`select public.anfrage_annehmen($1, 20.00, 'Pauschale wegen Umleitung B96', 'req-p3-an1') as r`, [A1]));
const TX1 = rAn1.transaktion_id;
const BLG1 = rAn1.tankbeleg_id;
await alsServer();
await erwarte("A1 angenommen", `select status from public.kraftstoff_anfragen where id = $1`, [A1], "angenommen");
await erwarte(
  "les DEUX montants stockés et visibles (vorschlag 9.41 / freigegeben 20.00)",
  `select betrag_vorschlag = 9.41 and betrag_freigegeben = 20.00 from public.kraftstoff_anfragen where id = $1`,
  [A1], "true"
);
await erwarte("bearbeiter + notiz documentés", `select bearbeiter_id = $2 and bearbeitung_notiz like '%B96%' from public.kraftstoff_anfragen where id = $1`, [A1, U.kraft], "true");
await erwarte("transaction créée : le montant ENVOYÉ (20.00)", `select betrag from public.kraftstoff_transaktionen where id = $1`, [TX1], "20.00");
await erwarte("tankbeleg 'fehlt' créé (betrag_gesendet copié)", `select status = 'fehlt' and betrag_gesendet = 20.00 from public.tankbelege where id = $1`, [BLG1], "true");
await erwarte(
  "erinnerung tankbeleg posée (~14 j app_config, eskalation kraftstoff, empfänger MA)",
  `select naechste_am between now() + interval '13 days' and now() + interval '15 days'
          and eskalation_rolle = 'kraftstoff' and empfaenger_id = $2 and aktiv
   from public.erinnerungen where typ = 'tankbeleg' and ref_tabelle = 'tankbelege' and ref_id = $1`,
  [BLG1, U.ma1], "true"
);
await erwarte(
  "notification MA (montant freigegeben, wichtig)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'kraftstoff_anfrage_angenommen' and prioritaet = 'wichtig' and titel like '%20.00%'`,
  [U.ma1], 1
);
await erwarte(
  "montants überwacht : info à GF, Teamleiter ET Statistiker (§15)",
  `select count(distinct empfaenger_id) from public.notifications where typ = 'kraftstoff_freigabe' and ref_id = $1 and prioritaet = 'info' and empfaenger_id in ('${U.gf}', '${U.tl}', '${U.stat}')`,
  [A1], 3
);
await erwarte("agg : volet Baustellen au centime (20.00 le 07.09)", `select baustellen_kosten from public.agg_kraftstoff where tag = date '2026-09-07'`, [], "20.00");
await erwarte("… et rien côté Besonderheiten ce jour-là", `select besonderheiten_kosten from public.agg_kraftstoff where tag = date '2026-09-07'`, [], "0.00");

// Idempotence : rejeu du même request_id → rien de ré-appliqué.
await als("kraftstoff", U.kraft);
const rAn1b = js(await un(`select public.anfrage_annehmen($1, 20.00, 'Pauschale wegen Umleitung B96', 'req-p3-an1') as r`, [A1]));
await alsServer();
if (rAn1b.bereits_verarbeitet === true) ok("rejeu annehmen → bereits_verarbeitet");
else ko("rejeu annehmen — aurait dû être ignoré");
await erwarte("… une seule transaction pour A1", `select count(*) from public.kraftstoff_transaktionen where anfrage_id = $1`, [A1], 1);
await erwarte("… agrégat inchangé (20.00)", `select baustellen_kosten from public.agg_kraftstoff where tag = date '2026-09-07'`, [], "20.00");

// A2 (Besonderheit) : accepte au Vorschlag → volet Besonderheiten.
await als("kraftstoff", U.kraft);
const rAn2 = js(await un(`select public.anfrage_annehmen($1, 2.40, 'Materialfahrt Lager', 'req-p3-an2') as r`, [A2]));
const TX2 = rAn2.transaktion_id;
const BLG2 = rAn2.tankbeleg_id;
await alsServer();
await erwarte("agg : volet Besonderheiten au centime (2.40 aujourd'hui)", `select besonderheiten_kosten from public.agg_kraftstoff where tag = current_date`, [], "2.40");
await erwarte("… sans polluer le volet Baustellen du jour", `select baustellen_kosten from public.agg_kraftstoff where tag = current_date`, [], "0.00");

// Chemin migration §6 : INSERT direct déjà angenommen → compté ; DELETE → décompté.
const AMIG = await wert(
  `insert into public.kraftstoff_anfragen (mitarbeiter_id, besonderheit, besonderheit_grund, status, betrag_freigegeben)
   values ('${M2}', true, 'Migration fuelwk', 'angenommen', 7.00) returning id`
);
await erwarte("INSERT migration déjà angenommen → compté (2.40 + 7.00 = 9.40)", `select besonderheiten_kosten from public.agg_kraftstoff where tag = current_date`, [], "9.40");
await db.query(`delete from public.kraftstoff_anfragen where id = $1`, [AMIG]);
await erwarte("DELETE → décompté par delta (retour à 2.40)", `select besonderheiten_kosten from public.agg_kraftstoff where tag = current_date`, [], "2.40");

// ablehnen : motif obligatoire, notification, pas d'agrégat.
await als("kraftstoff", U.kraft);
await erwarteFehler("ablehnen SANS motif → refus", `select public.anfrage_ablehnen('${A3}', '')`, [], "Ablehnungsgrund");
await erwarte("ablehnen avec motif → abgelehnt", `select (public.anfrage_ablehnen($1, 'Strecke unplausibel', 'req-p3-ab1')) ->> 'status'`, [A3], "abgelehnt");
await erwarteFehler("annehmen d'une Anfrage déjà traitée → refus", `select public.anfrage_annehmen('${A3}', 13.00, 'zu spät')`, [], "bereits bearbeitet");
await alsServer();
await erwarte(
  "notification MA avec le motif du refus",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'kraftstoff_anfrage_abgelehnt' and text like '%unplausibel%' and ref_id = $2`,
  [U.ma1, A3], 1
);
await erwarte("un refus n'entre jamais dans l'agrégat (toujours 20.00 le 07.09)", `select baustellen_kosten from public.agg_kraftstoff where tag = date '2026-09-07'`, [], "20.00");

// ===========================================================================
// P. P3 — Tankbelege + OCR + saldo (invariants ma_konten)
// ===========================================================================
abschnitt("P. P3 — Tankbelege (différence, OCR en Vorschlag, saldo par trigger, Aufrechnung)");

// Invariant : le saldo n'est modifié QUE par trigger sur les bewegungen.
await erwarteFehler(
  "INSERT direct d'un saldo ≠ 0 → refus (même côté serveur)",
  `insert into public.ma_konten (mitarbeiter_id, saldo) values ('${M2}', 5)`,
  [], "ma_konto_bewegungen"
);
await erwarteAffected("créer un konto à saldo 0 est permis", `insert into public.ma_konten (mitarbeiter_id) values ($1)`, [M2], 1);
await erwarteFehler(
  "UPDATE direct du saldo → refus (invariant)",
  `update public.ma_konten set saldo = 999 where mitarbeiter_id = '${M2}'`,
  [], "ma_konto_bewegungen"
);
await db.query(`insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund) values ($1, -3.00, 'korrektur')`, [M2]);
await erwarte("le saldo suit EXCLUSIVEMENT les bewegungen (-3.00)", `select saldo from public.ma_konten where mitarbeiter_id = $1`, [M2], "-3.00");
await erwarteFehler(
  "les bewegungen sont immuables (UPDATE refusé)",
  `update public.ma_konto_bewegungen set betrag = -300 where mitarbeiter_id = '${M2}'`,
  [], "unveränderlich"
);
await erwarteFehler(
  "… et indélébiles (DELETE refusé — Korrektur = nouvelle bewegung)",
  `delete from public.ma_konto_bewegungen where mitarbeiter_id = '${M2}'`,
  [], "unveränderlich"
);

// Upload du Beleg (dateien) par le MA — created_by forcé.
await als("mitarbeiter", U.ma1);
const D1 = await wert(`insert into public.dateien (pfad, klassifikation) values ('belege/tx-a1.jpg', 'tankbeleg') returning id`);
await alsServer();
await erwarte("datei : created_by forcé à auth.uid()", `select created_by from public.dateien where id = $1`, [D1], U.ma1);

// Beleg < envoyé : 12,50 € saisis (OCR lit 12,80) pour 20,00 € envoyés.
await als("mitarbeiter", U.ma2);
await erwarteFehler("un autre MA ne dépose pas le Beleg d'autrui", `select public.tankbeleg_einreichen('${TX1}', null, 12.50)`, [], "gehört nicht");
await als("mitarbeiter", U.ma1);
const rB1 = js(await un(`select public.tankbeleg_einreichen($1, $2, 12.50, 12.80, 'req-p3-b1') as r`, [TX1, D1]));
await alsServer();
await erwarte(
  "la SAISIE du MA fait foi (12.50) — l'OCR n'est qu'un Vorschlag (12.80)",
  `select beleg_betrag = 12.50 and ocr_betrag = 12.80 and ocr_status = 'vorschlag' from public.tankbelege where id = $1`,
  [BLG1], "true"
);
await erwarte("différence dans le BON sens : beleg − envoyé = -7.50 (réclamable)", `select differenz from public.tankbelege where id = $1`, [BLG1], "-7.50");
await erwarte("bewegung négative créée (tankbeleg_differenz)", `select count(*) from public.ma_konto_bewegungen where ref_id = $1 and grund = 'tankbeleg_differenz' and betrag = -7.50`, [BLG1], 1);
await erwarte("saldo du MA : -7.50 (par trigger)", `select saldo from public.ma_konten where mitarbeiter_id = $1`, [M1], "-7.50");
await erwarte(
  "notification MA : différence portée au compte",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'tankbeleg_differenz' and ref_id = $2`,
  [U.ma1, BLG1], 1
);
await erwarte("l'Anfrage passe beleg_erhalten", `select status from public.kraftstoff_anfragen where id = $1`, [A1], "beleg_erhalten");
await erwarte("la relance tankbeleg est désactivée", `select aktiv from public.erinnerungen where typ = 'tankbeleg' and ref_id = $1`, [BLG1], "false");

// Idempotence : rejeu du dépôt — une seule bewegung, saldo inchangé.
await als("mitarbeiter", U.ma1);
const rB1b = js(await un(`select public.tankbeleg_einreichen($1, $2, 12.50, 12.80, 'req-p3-b1') as r`, [TX1, D1]));
await alsServer();
if (rB1b.bereits_verarbeitet === true) ok("rejeu tankbeleg_einreichen → bereits_verarbeitet");
else ko("rejeu tankbeleg_einreichen — aurait dû être ignoré");
await erwarte("… une seule bewegung de différence", `select count(*) from public.ma_konto_bewegungen where ref_id = $1`, [BLG1], 1);
await erwarte("… saldo inchangé (-7.50)", `select saldo from public.ma_konten where mitarbeiter_id = $1`, [M1], "-7.50");

// Prüfung avec reprise EXPLICITE de l'OCR (12.80) → korrektur +0.30.
await als("mitarbeiter", U.ma1);
await erwarteFehler("un MA ne prüft pas de Beleg", `select public.tankbeleg_pruefen('${BLG1}')`, [], "kraftstoff.bearbeiten");
await als("kraftstoff", U.kraft);
const rP1 = js(await un(`select public.tankbeleg_pruefen($1, null, true, 'req-p3-pr1') as r`, [BLG1]));
await alsServer();
await erwarte(
  "OCR repris sur décision du gestionnaire → betrag 12.80, status uebernommen",
  `select beleg_betrag = 12.80 and ocr_status = 'uebernommen' and status = 'geprueft' and geprueft_von = $2 from public.tankbelege where id = $1`,
  [BLG1, U.kraft], "true"
);
await erwarte("korrektur-bewegung du delta (+0.30)", `select count(*) from public.ma_konto_bewegungen where ref_id = $1 and grund = 'korrektur' and betrag = 0.30`, [BLG1], 1);
await erwarte("saldo ajusté au centime (-7.20)", `select saldo from public.ma_konten where mitarbeiter_id = $1`, [M1], "-7.20");
await erwarte("différence recalculée (-7.20)", `select differenz from public.tankbelege where id = $1`, [BLG1], "-7.20");
await erwarte("l'Anfrage est abgeschlossen", `select status from public.kraftstoff_anfragen where id = $1`, [A1], "abgeschlossen");

// L'OCR n'est JAMAIS appliqué seul : Prüfung SANS ocr_uebernommen garde la saisie.
await als("mitarbeiter", U.ma1);
await db.query(`select public.tankbeleg_einreichen($1, null, 2.40, 9.99, 'req-p3-b2')`, [TX2]);
await als("kraftstoff", U.kraft);
await db.query(`select public.tankbeleg_pruefen($1, null, false, 'req-p3-pr2')`, [BLG2]);
await alsServer();
await erwarte(
  "Prüfung sans ocr_uebernommen → la saisie reste (2.40), OCR écarté (korrigiert)",
  `select beleg_betrag = 2.40 and ocr_status = 'korrigiert' and status = 'geprueft' from public.tankbelege where id = $1`,
  [BLG2], "true"
);
await erwarte("beleg = envoyé → aucune bewegung, saldo intact (-7.20)", `select saldo from public.ma_konten where mitarbeiter_id = $1`, [M1], "-7.20");
await erwarte("… zéro bewegung pour ce Beleg", `select count(*) from public.ma_konto_bewegungen where ref_id = $1`, [BLG2], 0);

// Aufrechnung : freigeschaltet → le saldo négatif est défalqué du prochain envoi.
await als("mitarbeiter", U.ma1);
await erwarteFehler("un MA ne se freischaltet pas lui-même", `select public.aufrechnung_freischalten('${M1}', true)`, [], "kraftstoff.bearbeiten");
await als("kraftstoff", U.kraft);
await db.query(`select public.aufrechnung_freischalten($1, true, 'req-p3-fs1')`, [M1]);
await alsServer();
await erwarte("aufrechnung freigeschaltet", `select aufrechnung_freigeschaltet from public.ma_konten where mitarbeiter_id = $1`, [M1], "true");

await als("mitarbeiter", U.ma1);
const rA5 = js(await un(`select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-a5') as r`, [JSON.stringify({
  schicht_id: SP1, fahrzeug_id: FZ1, km_einfach: 10,
})]));
const A5 = rA5.anfrage_id;
await als("kraftstoff", U.kraft);
const rAn5 = js(await un(`select public.anfrage_annehmen($1, 5.00, 'Kurzstrecke, Standard', 'req-p3-an5') as r`, [A5]));
const TX5 = rAn5.transaktion_id;
const BLG5 = rAn5.tankbeleg_id;
await alsServer();
await erwarte("saldo -7.20 → aufrechnung de 5.00 : rien n'est envoyé (0.00)", `select betrag from public.kraftstoff_transaktionen where id = $1`, [TX5], "0.00");
await erwarte("bewegung 'aufrechnung' (+5.00) tracée", `select count(*) from public.ma_konto_bewegungen where ref_id = $1 and grund = 'aufrechnung' and betrag = 5.00`, [TX5], 1);
await erwarte("saldo après aufrechnung : -2.20", `select saldo from public.ma_konten where mitarbeiter_id = $1`, [M1], "-2.20");

// Rappels SANS blocage : Beleg fehlend n'empêche AUCUNE nouvelle Anfrage.
await als("mitarbeiter", U.ma1);
const rA6 = js(await un(`select public.kraftstoff_anfrage_einreichen($1::jsonb, 'req-p3-a6') as r`, [JSON.stringify({
  besonderheit_grund: "Werkzeugtransport", fahrzeug_id: FZ1, km_einfach: 5, hin_rueck: false,
})]));
await alsServer();
await erwarte(
  "Beleg fehlend (A5) → la nouvelle Anfrage passe quand même (sans blocage)",
  `select status from public.kraftstoff_anfragen where id = $1`,
  [rA6.anfrage_id], "eingereicht"
);

// Relances P2 réutilisées : échue → rappel MA, stufe suit sur le Beleg,
// puis escalade kraftstoff — toujours sans blocage.
await db.query(`update public.erinnerungen set naechste_am = now() - interval '1 hour' where typ = 'tankbeleg' and ref_id = $1`, [BLG5]);
await erwarte("scan : la relance tankbeleg échue est traitée", `select public.erinnerungen_verarbeiten()`, [], 1);
await erwarte(
  "rappel au MA (erinnerung_tankbeleg)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'erinnerung_tankbeleg' and ref_id = $2`,
  [U.ma1, BLG5], 1
);
await erwarte("la stufe remonte sur le Beleg (file du gestionnaire)", `select erinnerungs_stufe from public.tankbelege where id = $1`, [BLG5], 2);
await db.query(`update public.erinnerungen set naechste_am = now() - interval '1 minute' where typ = 'tankbeleg' and ref_id = $1`, [BLG5]);
await erwarte("scan suivant : escalade", `select public.erinnerungen_verarbeiten()`, [], 1);
await erwarte(
  "eskalation kritisch au rôle kraftstoff",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'eskalation_tankbeleg' and prioritaet = 'kritisch' and ref_id = $2`,
  [U.kraft, BLG5], 1
);
await als("mitarbeiter", U.ma1);
await db.query(`select public.tankbeleg_einreichen($1, null, 0, null, 'req-p3-b5')`, [TX5]);
await alsServer();
await erwarte(
  "même après escalade, le dépôt du Beleg reste possible (aucun blocage)",
  `select status from public.tankbelege where id = $1`,
  [BLG5], "eingereicht"
);

// ===========================================================================
// Q. P3 — RLS Kraftstoff : MA = ses lignes, kraftstoff rw (RPC), direction ro
// ===========================================================================
abschnitt("Q. P3 — RLS Kraftstoff (propres lignes, ro überwacht, écriture RPC-only)");

const totAnf = await wert(`select count(*) from public.kraftstoff_anfragen`);
const anfM1 = await wert(`select count(*) from public.kraftstoff_anfragen where mitarbeiter_id = $1`, [M1]);
const totTx = await wert(`select count(*) from public.kraftstoff_transaktionen`);
const totBlg = await wert(`select count(*) from public.tankbelege`);

await als("mitarbeiter", U.ma1);
await erwarte(`le MA ne voit que SES Anfragen (${anfM1}/${totAnf})`, `select count(*) from public.kraftstoff_anfragen`, [], anfM1);
await erwarte(`… ses transactions (${totTx})`, `select count(*) from public.kraftstoff_transaktionen`, [], totTx);
await erwarte(`… ses Tankbelege (${totBlg})`, `select count(*) from public.tankbelege`, [], totBlg);
await erwarte("… et uniquement SON saldo", `select count(*) from public.ma_konten where mitarbeiter_id <> $1`, [M1], 0);
await erwarte("… et uniquement SES bewegungen", `select count(*) from public.ma_konto_bewegungen where mitarbeiter_id <> $1`, [M1], 0);
await erwarteKeinSchreiben("aucune écriture directe (INSERT : ni policy ni GRANT)", `insert into public.kraftstoff_anfragen (mitarbeiter_id, besonderheit, besonderheit_grund) values ('${M1}', true, 'x')`);
await als("mitarbeiter", U.ma2);
await erwarte("l'autre MA ne voit RIEN des Anfragen de M1", `select count(*) from public.kraftstoff_anfragen`, [], 0);
await erwarte("… ni ses transactions", `select count(*) from public.kraftstoff_transaktionen`, [], 0);
await erwarte("… ni ses Belege", `select count(*) from public.tankbelege`, [], 0);
await erwarte("… mais bien SON propre saldo (-3.00)", `select saldo from public.ma_konten`, [], "-3.00");

// Direction / Statistiker : lecture überwacht, PAS d'écriture.
await als("teamleiter", U.tl);
await erwarte(`le Teamleiter lit tout (überwacht, ${totAnf})`, `select count(*) from public.kraftstoff_anfragen`, [], totAnf);
await erwarteKeinSchreiben("… mais ne modifie rien (aucune policy d'écriture)", `update public.kraftstoff_anfragen set betrag_freigegeben = 1 where mitarbeiter_id = '${M1}'`);
await als("geschaeftsfuehrung", U.gf);
await erwarte(`la GF lit tout (${totBlg} Belege, saldi inclus)`, `select count(*) from public.tankbelege`, [], totBlg);
await als("statistiker", U.stat);
await erwarte(`le Statistiker lit les transactions (${totTx})`, `select count(*) from public.kraftstoff_transaktionen`, [], totTx);
await als("einsatzplaner", U.planer);
await erwarte("l'Einsatzplaner (hors matrice §15) ne voit AUCUNE Anfrage", `select count(*) from public.kraftstoff_anfragen`, [], 0);

// kraftstoff : rw via RPC uniquement — jamais en direct ; agrégats interdits.
await als("kraftstoff", U.kraft);
await erwarte(`le gestionnaire voit toutes les Anfragen (${totAnf})`, `select count(*) from public.kraftstoff_anfragen`, [], totAnf);
await erwarteKeinSchreiben("écriture directe interdite même au gestionnaire (RPC only)", `update public.kraftstoff_anfragen set betrag_freigegeben = 999 where id = '${A5}'`);
await erwarteFehler("agg_kraftstoff inaccessible aux clients (§3.4)", `select count(*) from public.agg_kraftstoff`, [], "permission denied");

// anon : rien.
await db.query(`reset role`);
await db.query(`set role anon`);
await erwarteFehler("anon n'accède pas aux fahrzeuge", `select count(*) from public.fahrzeuge`, [], "permission denied");
await erwarteFehler("anon n'accède pas aux anfragen", `select count(*) from public.kraftstoff_anfragen`, [], "permission denied");
await alsServer();

// ===========================================================================
// R. P4 — LN/RE : cycle, motifs de rejet, escalade, rapprochement Rechnung
// ===========================================================================
abschnitt("R. P4 — LN/RE (cycle, rejet motivé, escalade, Rechnung 1:1)");

// Profil LN-Manager (rw LN/rechnungen via RPC). Le Sakra = M2 (funktionen SAKRA),
// compte U.ma2 ; l'escalade des rejets vise le Teamleiter (U.tl).
U.lnman = "00000000-0000-4000-8000-000000000025";
await db.exec(`
  insert into auth.users (id, email) values ('${U.lnman}', 'lnman@test');
  insert into public.profiles (id, email, role, rolle) values
    ('${U.lnman}', 'lnman@test', 'dispo', 'ln_manager');
`);

// --- 1) Déclenchement auto du LN à la planification d'un Sakra --------------
const BL = await wert(
  `insert into public.baustellen (name, kunde, auftrag_nr) values ('BS LN', 'ACME Rail', 'AUF-4711') returning id`
);
const SLN1 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-09-14', time '07:00', time '15:00') returning id`,
  [BL]
);
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SiPO')`, [SLN1, M1]);
await erwarte("planif d'un non-Sakra → aucun LN demandé", `select count(*) from public.leistungsnachweise where schicht_id = $1`, [SLN1], 0);
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SAKRA')`, [SLN1, M2]);
const LN1 = await wert(`select id from public.leistungsnachweise where schicht_id = $1`, [SLN1]);
await erwarte("planif d'un Sakra → LN 'angefordert' créé automatiquement", `select status from public.leistungsnachweise where id = $1`, [LN1], "angefordert");
await erwarte("… rattaché à la bonne Baustelle et au bon Sakra", `select baustelle_id = $2 and sakra_mitarbeiter_id = $3 from public.leistungsnachweise where id = $1`, [LN1, BL, M2], "true");
await erwarte("un 2ᵉ Sakra sur le même Schicht ne recrée pas de LN (idempotent)", `select count(*) from public.leistungsnachweise where schicht_id = $1`, [SLN1], 1);
await erwarte(
  "notification ciblée au SEUL Sakra concerné (ln_angefordert, §5)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'ln_angefordert' and ref_id = $2`,
  [U.ma2, LN1], 1
);
await erwarte(
  "… routage strict : aucun autre destinataire pour ce LN",
  `select count(*) from public.notifications where typ = 'ln_angefordert' and ref_id = $1 and empfaenger_id <> $2`,
  [LN1, U.ma2], 0
);
await erwarte(
  "relance ln_korrektur posée (J+1, escalade teamleiter, empfänger Sakra)",
  `select naechste_am::date = date '2026-09-15' and eskalation_rolle = 'teamleiter' and empfaenger_id = $2 and aktiv
   from public.erinnerungen where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = $1`,
  [LN1, U.ma2], "true"
);

// --- 2) ln_einreichen : ownership + coupe la relance + notifie le LN-Manager -
await als("mitarbeiter", U.ma1);
await erwarteFehler("un autre MA ne dépose pas le LN d'autrui", `select public.ln_einreichen('${LN1}', null)`, [], "gehört nicht");
await als("mitarbeiter", U.ma2);
const DLN = await wert(`insert into public.dateien (pfad, klassifikation) values ('ln/ln1.pdf', 'leistungsnachweis') returning id`);
const rE1 = js(await un(`select public.ln_einreichen($1, $2, 'req-p4-e1') as r`, [LN1, DLN]));
await alsServer();
await erwarte("LN eingereicht (datei rattachée, eingereicht_am posé)", `select status = 'eingereicht' and datei_id = $2 and eingereicht_am is not null from public.leistungsnachweise where id = $1`, [LN1, DLN], "true");
await erwarte("la relance ln_korrektur est coupée", `select aktiv from public.erinnerungen where typ = 'ln_korrektur' and ref_id = $1`, [LN1], "false");
await erwarte(
  "file de Prüfung : notification au SEUL ln_manager (ln_eingereicht)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'ln_eingereicht' and ref_id = $2`,
  [U.lnman, LN1], 1
);
await als("mitarbeiter", U.ma2);
const rE1b = js(await un(`select public.ln_einreichen($1, $2, 'req-p4-e1') as r`, [LN1, DLN]));
await alsServer();
if (rE1b.bereits_verarbeitet === true) ok("rejeu ln_einreichen → bereits_verarbeitet");
else ko("rejeu ln_einreichen — aurait dû être ignoré");

// --- 3) ln_pruefen akzeptiert : coche le Schicht ---------------------------
await als("mitarbeiter", U.ma2);
await erwarteFehler("un Sakra ne prüft pas son LN", `select public.ln_pruefen('${LN1}', true)`, [], "ln.bearbeiten");
await als("ln_manager", U.lnman);
await un(`select public.ln_pruefen($1, true, null, null, 'req-p4-pr1') as r`, [LN1]);
await alsServer();
await erwarte("LN akzeptiert, geprueft_von documenté", `select status = 'akzeptiert' and geprueft_von = $2 from public.leistungsnachweise where id = $1`, [LN1, U.lnman], "true");
await erwarte("… le LN se coche sur le Schicht (schichten.ln_status = 'X')", `select ln_status from public.schichten where id = $1`, [SLN1], "X");
await erwarte(
  "notification d'acceptation au Sakra",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'ln_akzeptiert' and ref_id = $2`,
  [U.ma2, LN1], 1
);

// --- 4) Rejet motivé standardisé + escalade au 2ᵉ rejet --------------------
const SLN2 = await wert(
  `insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-09-15', time '07:00', time '15:00') returning id`,
  [BL]
);
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SAKRA')`, [SLN2, M2]);
const LN2 = await wert(`select id from public.leistungsnachweise where schicht_id = $1`, [SLN2]);
const GRUND = await wert(`select id from public.ln_ablehnungsgruende where code = 'unleserlich'`);
await als("mitarbeiter", U.ma2);
await db.query(`select public.ln_einreichen($1, null, 'req-p4-e2') as r`, [LN2]);
await als("ln_manager", U.lnman);
await un(`select public.ln_pruefen($1, false, $2, 'Foto zu dunkel', 'req-p4-pr2') as r`, [LN2, GRUND]);
await alsServer();
await erwarte("1er rejet → abgelehnt, anzahl_ablehnungen = 1", `select status = 'abgelehnt' and anzahl_ablehnungen = 1 from public.leistungsnachweise where id = $1`, [LN2], "true");
await erwarte("… version incrémentée (nouvelle demande de correction)", `select version from public.leistungsnachweise where id = $1`, [LN2], 2);
await erwarte(
  "motif standardisé + note enregistrés (ln_ablehnungen)",
  `select count(*) from public.ln_ablehnungen where ln_id = $1 and grund_id = $2 and note like '%dunkel%'`,
  [LN2, GRUND], 1
);
await erwarte(
  "le Sakra est sommé de corriger (ln_abgelehnt, wichtig)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'ln_abgelehnt' and prioritaet = 'wichtig' and ref_id = $2`,
  [U.ma2, LN2], 1
);
await erwarte("relance ln_korrektur réactivée", `select aktiv from public.erinnerungen where typ = 'ln_korrektur' and ref_id = $1`, [LN2], "true");
await erwarte("1er rejet (< seuil 2) → pas d'escalade", `select count(*) from public.notifications where typ = 'ln_eskalation' and ref_id = $1`, [LN2], 0);
// Re-soumission puis 2ᵉ rejet → escalade au rôle d'escalade.
await als("mitarbeiter", U.ma2);
await db.query(`select public.ln_einreichen($1, null, 'req-p4-e2b') as r`, [LN2]);
await als("ln_manager", U.lnman);
const rPr2 = js(await un(`select public.ln_pruefen($1, false, $2, 'Immer noch unleserlich', 'req-p4-pr2b') as r`, [LN2, GRUND]));
await alsServer();
await erwarte("2ᵉ rejet → anzahl_ablehnungen = 2", `select anzahl_ablehnungen from public.leistungsnachweise where id = $1`, [LN2], 2);
if (rPr2.eskaliert === true) ok("… l'escalade est signalée par la RPC (eskaliert = true)");
else ko("… la RPC aurait dû signaler l'escalade");
await erwarte(
  "escalade kritisch au SEUL rôle d'escalade (teamleiter)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'ln_eskalation' and prioritaet = 'kritisch' and ref_id = $2`,
  [U.tl, LN2], 1
);
await erwarte(
  "… routage strict : le ln_manager ne reçoit pas l'escalade",
  `select count(*) from public.notifications where typ = 'ln_eskalation' and ref_id = $1 and empfaenger_id = $2`,
  [LN2, U.lnman], 0
);

// --- 5) ln_neu_zuordnen : rattacher un LN mal affecté ----------------------
const BL2 = await wert(`insert into public.baustellen (name, kunde) values ('BS LN Alt', 'ACME Nord') returning id`);
await als("ln_manager", U.lnman);
await un(`select public.ln_neu_zuordnen($1, $2, 'req-p4-nz1') as r`, [LN2, BL2]);
await alsServer();
await erwarte("LN re-zugeordnet à la bonne Baustelle", `select baustelle_id from public.leistungsnachweise where id = $1`, [LN2], BL2);
await als("ln_manager", U.lnman);
const rNz = js(await un(`select public.ln_neu_zuordnen($1, $2, 'req-p4-nz1') as r`, [LN2, BL2]));
await alsServer();
if (rNz.bereits_verarbeitet === true) ok("rejeu ln_neu_zuordnen → bereits_verarbeitet");
else ko("rejeu ln_neu_zuordnen — aurait dû être ignoré");

// --- 6) Rechnung importée → Vorschlag 1:1 auto (confirmation obligatoire) ---
const R1 = await wert(
  `insert into public.rechnungen (nummer, betrag, kunde, quelle) values ('AUF-4711', 1500.00, 'ACME Rail', 'import') returning id`
);
const RZ1 = await wert(`select id from public.rechnung_zuordnungen where rechnung_id = $1`, [R1]);
await erwarte(
  "import → Vorschlag auto créé (auto_vorschlag, NON confirmé)",
  `select typ = 'auto_vorschlag' and bestaetigt_am is null and betrag_anteil = 1500.00 from public.rechnung_zuordnungen where id = $1`,
  [RZ1], "true"
);
await erwarte("… rapproché 1:1 de la bonne Baustelle (via numéro auftrag_nr)", `select baustelle_id from public.rechnung_zuordnungen where id = $1`, [RZ1], BL);
await erwarte("Rechnung encore 'offen' tant que le Vorschlag n'est pas confirmé", `select status from public.rechnungen where id = $1`, [R1], "offen");
await erwarte(
  "notification au SEUL ln_manager (Rechnung à confirmer)",
  `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'rechnung_zuordnung_vorschlag' and ref_id = $2`,
  [U.lnman, RZ1], 1
);
await erwarte(
  "… routage strict : pas de diffusion générale",
  `select count(*) from public.notifications where typ = 'rechnung_zuordnung_vorschlag' and ref_id = $1 and empfaenger_id <> $2`,
  [RZ1, U.lnman], 0
);

// --- 7) Confirmation du LN-Manager → le Vorschlag devient définitif ---------
await alsDienst("ln_manager", U.lnman); // EXT-05b 28.10.2026 : RPC réservée à service_role
await un(`select public.rechnung_zuordnung_bestaetigen($1, 'req-p4-cb1') as r`, [RZ1]);
await alsServer();
await erwarte("confirmation → Vorschlag définitif (bestaetigt_von/am posés)", `select bestaetigt_von = $2 and bestaetigt_am is not null from public.rechnung_zuordnungen where id = $1`, [RZ1, U.lnman], "true");
await erwarte("… la Rechnung passe 'zugeordnet'", `select status from public.rechnungen where id = $1`, [R1], "zugeordnet");
await alsDienst("ln_manager", U.lnman);
const rCb = js(await un(`select public.rechnung_zuordnung_bestaetigen($1, 'req-p4-cb1') as r`, [RZ1]));
await alsServer();
if (rCb.bereits_verarbeitet === true) ok("rejeu de la confirmation → bereits_verarbeitet");
else ko("rejeu de la confirmation — aurait dû être ignoré");

// --- 8) File manuelle (multi-chantiers) + garde Storno ---------------------
const R2 = await wert(
  `insert into public.rechnungen (nummer, betrag, kunde, quelle) values ('RE-9002', 800.00, 'Sammelkunde', 'manuell') returning id`
);
await erwarte("Rechnung manuelle → aucun Vorschlag auto généré", `select count(*) from public.rechnung_zuordnungen where rechnung_id = $1`, [R2], 0);
await alsDienst("ln_manager", U.lnman);
await un(`select public.rechnung_zuordnen($1, $2, 400.00, 'req-p4-rz1') as r`, [R2, BL]);
await alsServer();
await erwarte(
  "Zuordnung manuelle confirmée d'emblée (part imputée)",
  `select typ = 'manuell' and bestaetigt_am is not null and betrag_anteil = 400.00 from public.rechnung_zuordnungen where rechnung_id = $1`,
  [R2], "true"
);
await erwarte("… la Rechnung manuelle passe 'zugeordnet'", `select status from public.rechnungen where id = $1`, [R2], "zugeordnet");
const R3 = await wert(`insert into public.rechnungen (nummer, quelle, storno) values ('RE-STORNO', 'manuell', true) returning id`);
await alsDienst("ln_manager", U.lnman);
await erwarteFehler("une Rechnung stornierte ne peut pas être zugeordnet", `select public.rechnung_zuordnen('${R3}', '${BL}')`, [], "Stornierte");
await alsServer();

// --- 9) RLS : Sakra propres LN, ln_manager rw, direction ro, autres rien ----
const totLN = await wert(`select count(*) from public.leistungsnachweise`);
await als("mitarbeiter", U.ma2);
await erwarte(`le Sakra ne voit que SES LN (${totLN} — tous sont à lui)`, `select count(*) from public.leistungsnachweise`, [], totLN);
await erwarte("… le Sakra ne voit aucune Rechnung", `select count(*) from public.rechnungen`, [], 0);
await als("mitarbeiter", U.ma1);
await erwarte("un MA non-Sakra ne voit aucun LN", `select count(*) from public.leistungsnachweise`, [], 0);
await als("ln_manager", U.lnman);
await erwarte(`le LN-Manager lit tous les LN (${totLN})`, `select count(*) from public.leistungsnachweise`, [], totLN);
await erwarteKeinSchreiben("… mais aucune écriture directe (RPC only)", `update public.leistungsnachweise set status = 'akzeptiert' where id = '${LN2}'`);
await als("geschaeftsfuehrung", U.gf);
await erwarte("la GF lit les Rechnungen (ro, rentabilité)", `select count(*) >= 1 from public.rechnungen`, [], "true");
await als("statistiker", U.stat);
await erwarte("le Statistiker lit les Zuordnungen (remontée des coûts)", `select count(*) >= 1 from public.rechnung_zuordnungen`, [], "true");
await als("einsatzplaner", U.planer);
await erwarte("l'Einsatzplaner (hors périmètre LN) ne voit aucune Rechnung", `select count(*) from public.rechnungen`, [], 0);
await alsServer();

// ===========================================================================
// S. P4-Korrektur — LN sur Leistungszeitraum (1 LN/Baustellenbox, Vorschlag +
//    Zuordnung manuelle). Wortlaut : « chaque baustellebox doit avoir un LN
//    zugeordnet et un lN comme un Rechnung peuvent avoir un leistungszeitraum.
//    si le ln est sur un zeitraum le leistungsnachweis manager doit pouvoir
//    accepter le vorschag ou le zuordnen manuellement »
// ===========================================================================
abschnitt("S. P4-Korrektur — LN sur Leistungszeitraum (Baustellenbox, Vorschlag + Zuordnung manuelle)");

// Baustellenbox multi-jours SANS Sakra planifié (pas de LN « 1 Schicht » auto —
// on isole le modèle Zeitraum). BZ = 3 Schichten sur 05→07.10.
const BZ = await wert(`insert into public.baustellen (name, kunde) values ('BS Zeitraum', 'Rheinbahn') returning id`);
const SZ1 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-10-05', time '07:00', time '15:00') returning id`, [BZ]);
const SZ2 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-10-06', time '07:00', time '15:00') returning id`, [BZ]);
const SZ3 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-10-07', time '07:00', time '15:00') returning id`, [BZ]);
const cochX = (b) => `select count(*) from public.schichten where baustelle_id = '${b}' and ln_status = 'X'`;

// --- 1) Vorschlag : l'app propose le span de la box (von→bis) ----------------
await als("mitarbeiter", U.ma1);
await erwarteFehler("un non-LN-Manager ne génère pas de Vorschlag (ln.bearbeiten)", `select public.ln_zeitraum_vorschlag('${BZ}', date '2026-10-05', date '2026-10-07')`, [], "ln.bearbeiten");
await als("ln_manager", U.lnman);
const rV = js(await un(`select public.ln_zeitraum_vorschlag($1, date '2026-10-05', date '2026-10-07', 'req-korr-v1') as r`, [BZ]));
const LNZ = rV.ln_id;
await alsServer();
await erwarte("Vorschlag → LN de Zeitraum créé (schicht_id NULL, von/bis posés)", `select schicht_id is null and von_datum = date '2026-10-05' and bis_datum = date '2026-10-07' from public.leistungsnachweise where id = $1`, [LNZ], "true");
await erwarte("… zuordnung_typ = 'vorschlag', NON confirmé (bestaetigt_am null), status angefordert", `select zuordnung_typ = 'vorschlag' and zuordnung_bestaetigt_am is null and status = 'angefordert' from public.leistungsnachweise where id = $1`, [LNZ], "true");
await erwarte("… le Vorschlag couvre TOUT le span de la box (3 Schichten)", `select count(*) from public.ln_schichten where ln_id = $1`, [LNZ], 3);
await erwarte("… les Schichten ne sont PAS encore cochées (tant que non accepté)", cochX(BZ), [], 0);
await erwarte("1 LN par Baustellenbox : un seul LN de Zeitraum pour cette Baustelle", `select count(*) from public.leistungsnachweise where baustelle_id = $1 and schicht_id is null`, [BZ], 1);

// --- 2) Re-appel : maj de la période, toujours UN seul LN (pas de doublon) ---
await als("ln_manager", U.lnman);
await un(`select public.ln_zeitraum_vorschlag($1, date '2026-10-05', date '2026-10-06', 'req-korr-v2') as r`, [BZ]);
await alsServer();
await erwarte("re-Vorschlag (période réduite) → span recalculé à 2 Schichten", `select count(*) from public.ln_schichten where ln_id = $1`, [LNZ], 2);
await erwarte("… toujours 1 LN par Baustellenbox (pas de second LN)", `select count(*) from public.leistungsnachweise where baustelle_id = $1 and schicht_id is null`, [BZ], 1);
await als("ln_manager", U.lnman);
await un(`select public.ln_zeitraum_vorschlag($1, date '2026-10-05', date '2026-10-07', 'req-korr-v3') as r`, [BZ]);
await alsServer();
await erwarte("re-Vorschlag (span complet) → 3 Schichten de nouveau", `select count(*) from public.ln_schichten where ln_id = $1`, [LNZ], 3);

// --- 3) Vorschlag akzeptieren : coche le LN sur TOUTES les Schichten du span -
await als("mitarbeiter", U.ma1);
await erwarteFehler("un non-LN-Manager n'accepte pas le Vorschlag (ln.bearbeiten)", `select public.ln_zuordnung_bestaetigen('${LNZ}')`, [], "ln.bearbeiten");
await als("ln_manager", U.lnman);
const rB = js(await un(`select public.ln_zuordnung_bestaetigen($1, 'req-korr-b1') as r`, [LNZ]));
await alsServer();
await erwarte("Vorschlag accepté → status akzeptiert + Zuordnung confirmée (von/am)", `select status = 'akzeptiert' and zuordnung_bestaetigt_von = $2 and zuordnung_bestaetigt_am is not null from public.leistungsnachweise where id = $1`, [LNZ, U.lnman], "true");
if (rB.anzahl_gecheckt === 3) ok("… la RPC signale 3 Schichten cochées (anzahl_gecheckt)");
else ko(`… anzahl_gecheckt attendu 3, obtenu ${rB.anzahl_gecheckt}`);
await erwarte("… le LN se coche sur les 3 Schichten du Zeitraum", cochX(BZ), [], 3);
await als("ln_manager", U.lnman);
const rBb = js(await un(`select public.ln_zuordnung_bestaetigen($1, 'req-korr-b1') as r`, [LNZ]));
await alsServer();
if (rBb.bereits_verarbeitet === true) ok("rejeu de l'acceptation → bereits_verarbeitet");
else ko("rejeu de l'acceptation — aurait dû être ignoré");

// --- 4) Zuordnung manuelle : ajuste période ET Baustelle --------------------
const BZ2 = await wert(`insert into public.baustellen (name, kunde) values ('BS Zeitraum Alt', 'Rheinbahn Nord') returning id`);
const SZ2a = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-10-11', time '06:00', time '14:00') returning id`, [BZ2]);
const SZ2b = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-10-12', time '06:00', time '14:00') returning id`, [BZ2]);
await als("ln_manager", U.lnman);
const rM = js(await un(`select public.ln_zuordnung_manuell($1, $2, date '2026-10-11', date '2026-10-12', 'req-korr-m1') as r`, [LNZ, BZ2]));
await alsServer();
await erwarte("Zuordnung manuelle → Baustelle + période ajustées, typ 'manuell', confirmé", `select baustelle_id = $2 and von_datum = date '2026-10-11' and bis_datum = date '2026-10-12' and zuordnung_typ = 'manuell' from public.leistungsnachweise where id = $1`, [LNZ, BZ2], "true");
await erwarte("… ln_schichten recalculé sur la nouvelle Baustelle (2 Schichten)", `select count(*) from public.ln_schichten where ln_id = $1`, [LNZ], 2);
await erwarte("… les Schichten de la nouvelle Baustelle sont cochées (2)", cochX(BZ2), [], 2);
await erwarte("… les anciennes Schichten (Baustelle d'origine) sont décochées (0)", cochX(BZ), [], 0);
await als("ln_manager", U.lnman);
const rMb = js(await un(`select public.ln_zuordnung_manuell($1, $2, date '2026-10-11', date '2026-10-12', 'req-korr-m1') as r`, [LNZ, BZ2]));
await alsServer();
if (rMb.bereits_verarbeitet === true) ok("rejeu de la Zuordnung manuelle → bereits_verarbeitet");
else ko("rejeu de la Zuordnung manuelle — aurait dû être ignoré");

// --- 5) Zuordnung manuelle directe sur un Vorschlag (narrowing de la période) -
const BZ3 = await wert(`insert into public.baustellen (name, kunde) values ('BS Zeitraum Drei', 'Rheinbahn Süd') returning id`);
const SZ31 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-10-15', time '07:00', time '15:00') returning id`, [BZ3]);
const SZ32 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-10-16', time '07:00', time '15:00') returning id`, [BZ3]);
const SZ33 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-10-17', time '07:00', time '15:00') returning id`, [BZ3]);
await als("ln_manager", U.lnman);
const rV3 = js(await un(`select public.ln_zeitraum_vorschlag($1, date '2026-10-15', date '2026-10-17', 'req-korr-v4') as r`, [BZ3]));
const LNZ3 = rV3.ln_id;
await un(`select public.ln_zuordnung_manuell($1, $2, date '2026-10-15', date '2026-10-16', 'req-korr-m3') as r`, [LNZ3, BZ3]);
await alsServer();
await erwarte("manuell directement sur un Vorschlag → typ 'manuell', période resserrée (15→16)", `select zuordnung_typ = 'manuell' and von_datum = date '2026-10-15' and bis_datum = date '2026-10-16' from public.leistungsnachweise where id = $1`, [LNZ3], "true");
await erwarte("… ln_schichten = 2 (la Schicht du 17.10 est hors Zeitraum)", `select count(*) from public.ln_schichten where ln_id = $1`, [LNZ3], 2);
await erwarte("… seules les 2 Schichten du Zeitraum sont cochées (17.10 non cochée)", cochX(BZ3), [], 2);
await erwarte("… la Schicht hors Zeitraum (17.10) reste non cochée", `select ln_status is null from public.schichten where id = $1`, [SZ33], "true");

// --- 6) Comptage global + RLS de ln_schichten -------------------------------
await erwarte("2 LN de Zeitraum au total (schicht_id NULL, von_datum posé)", `select count(*) from public.leistungsnachweise where schicht_id is null and von_datum is not null`, [], 2);
// 04.11.2026 · décision du propriétaire Q14d (migration 20261104100100) : ln_schichten n'est lue par aucun chemin client → fermée au client (REVOKE) ; les liaisons restent calculées côté serveur.
await erwarte("les liaisons ln_schichten existent côté serveur (≥ 4)", `select count(*) >= 4 from public.ln_schichten`, [], "true");
await als("ln_manager", U.lnman);
await erwarteFehler("Q14d : le LN-Manager ne lit plus ln_schichten en direct (REVOKE)", `select count(*) from public.ln_schichten`, [], "permission denied");
await als("mitarbeiter", U.ma1);
await erwarteFehler("Q14d : un MA ne lit pas ln_schichten (REVOKE)", `select count(*) from public.ln_schichten`, [], "permission denied");
await alsServer();

// ===========================================================================
// T. LN/Rechnung/Tankbeleg — Leistungszeitraum + Baustelle (multi-chantiers).
//    Wortlaut (ajouts 17.07) : 3 sources d'un LN (sakra/mitarbeiter/ln_manager) ;
//    einstellen le Leistungszeitraum → attribué à TOUTES les Baustellen de la
//    période (un LN → plusieurs Baustellen) ; même logique Rechnung (Nr prise de
//    l'Ausgangstabelle, distribuée à toutes les Baustellen du Zeitraum) ; un
//    Tankbeleg s'attribue à un Baustellenkasten, plusieurs par Baustelle + note.
// ===========================================================================
abschnitt("T. LN/Rechnung/Tankbeleg — Leistungszeitraum + Baustelle (multi-chantiers)");

// Baustellen SANS Sakra (pas de LN « 1 Schicht » auto) — fenêtre isolée (nov.).
// BLA/BLB se chevauchent dans [03→05.11] ; BLC (20.11) est HORS période.
const BLA = await wert(`insert into public.baustellen (name, kunde) values ('BS Zeit A', 'Netz DUS') returning id`);
const BLB = await wert(`insert into public.baustellen (name, kunde) values ('BS Zeit B', 'Netz DUS') returning id`);
const BLC = await wert(`insert into public.baustellen (name, kunde) values ('BS Zeit C', 'Netz DUS') returning id`);
await db.exec(`
  insert into public.schichten (baustelle_id, datum, von, bis) values
    ('${BLA}', date '2026-11-03', time '07:00', time '15:00'),
    ('${BLA}', date '2026-11-04', time '07:00', time '15:00'),
    ('${BLB}', date '2026-11-04', time '07:00', time '15:00'),
    ('${BLB}', date '2026-11-05', time '07:00', time '15:00'),
    ('${BLC}', date '2026-11-20', time '07:00', time '15:00');
`);

// --- 1) LN : 3 sources (sakra / mitarbeiter / ln_manager) -------------------
await als("mitarbeiter", U.ma1);
await erwarteFehler("un non-LN-Manager ne peut pas erfassen un LN (ln.bearbeiten)", `select public.ln_erfassen('sakra'::public.ln_quelle)`, [], "ln.bearbeiten");
await als("ln_manager", U.lnman);
const LNq_s = js(await un(`select public.ln_erfassen('sakra'::public.ln_quelle, null, '${M2}', 'req-t-es') as r`)).ln_id;
const LNq_m = js(await un(`select public.ln_erfassen('mitarbeiter'::public.ln_quelle, null, '${M1}', 'req-t-em') as r`)).ln_id;
const DLNq = await wert(`insert into public.dateien (pfad, klassifikation) values ('ln/upload-lnman.pdf', 'leistungsnachweis') returning id`);
const LNq_l = js(await un(`select public.ln_erfassen('ln_manager'::public.ln_quelle, '${DLNq}', null, 'req-t-el') as r`)).ln_id;
await alsServer();
await erwarte("(a) LN fourni par le Sakra → quelle 'sakra', LN nu (schicht/baustelle NULL), angefordert", `select quelle = 'sakra' and schicht_id is null and baustelle_id is null and status = 'angefordert' from public.leistungsnachweise where id = $1`, [LNq_s], "true");
await erwarte("(b) LN fourni par le Mitarbeiter → quelle 'mitarbeiter'", `select quelle from public.leistungsnachweise where id = $1`, [LNq_m], "mitarbeiter");
await erwarte("(c) LN uploadé par le LN-Manager (avec Datei) → quelle 'ln_manager', eingereicht, Datei rattachée", `select quelle = 'ln_manager' and status = 'eingereicht' and datei_id = $2 from public.leistungsnachweise where id = $1`, [LNq_l, DLNq], "true");
await erwarte("… les 3 sources d'un LN sont distinctes", `select count(distinct quelle) from public.leistungsnachweise where id in ($1, $2, $3)`, [LNq_s, LNq_m, LNq_l], 3);

// --- 2) einstellen le Leistungszeitraum → attribué à TOUTES les Baustellen ---
await als("mitarbeiter", U.ma1);
await erwarteFehler("un non-LN-Manager ne zuordnet pas par Zeitraum (ln.bearbeiten)", `select public.ln_zeitraum_zuordnen('${LNq_l}', date '2026-11-03', date '2026-11-05')`, [], "ln.bearbeiten");
await als("ln_manager", U.lnman);
const rTz = js(await un(`select public.ln_zeitraum_zuordnen($1, date '2026-11-03', date '2026-11-05', 'req-t-z1') as r`, [LNq_l]));
await alsServer();
if (rTz.anzahl_baustellen === 2 && rTz.anzahl_schichten === 4) ok("Zeitraum [03→05.11] → 2 Baustellen (A,B) et 4 Schichten couvertes (RPC)");
else ko(`Zeitraum → attendu 2 Baustellen / 4 Schichten, obtenu ${rTz.anzahl_baustellen}/${rTz.anzahl_schichten}`);
await erwarte("… von/bis posés, status akzeptiert, typ 'manuell', Zuordnung confirmée", `select von_datum = date '2026-11-03' and bis_datum = date '2026-11-05' and status = 'akzeptiert' and zuordnung_typ = 'manuell' and zuordnung_bestaetigt_am is not null from public.leistungsnachweise where id = $1`, [LNq_l], "true");
await erwarte("un LN couvre PLUSIEURS Baustellen : ln_baustellen = 2", `select count(*) from public.ln_baustellen where ln_id = $1`, [LNq_l], 2);
await erwarte("… la Baustelle A est rattachée", `select count(*) from public.ln_baustellen where ln_id = $1 and baustelle_id = $2`, [LNq_l, BLA], 1);
await erwarte("… la Baustelle B est rattachée", `select count(*) from public.ln_baustellen where ln_id = $1 and baustelle_id = $2`, [LNq_l, BLB], 1);
await erwarte("… la Baustelle C (hors période) N'EST PAS rattachée", `select count(*) from public.ln_baustellen where ln_id = $1 and baustelle_id = $2`, [LNq_l, BLC], 0);
await erwarte("… ln_schichten couvre les 4 Schichten des 2 Baustellen", `select count(*) from public.ln_schichten where ln_id = $1`, [LNq_l], 4);
await erwarte("… le LN se coche sur les Schichten de A (2)", cochX(BLA), [], 2);
await erwarte("… le LN se coche sur les Schichten de B (2)", cochX(BLB), [], 2);
await erwarte("… la Baustelle hors période (C) reste non cochée (0)", cochX(BLC), [], 0);
await als("ln_manager", U.lnman);
const rTzb = js(await un(`select public.ln_zeitraum_zuordnen($1, date '2026-11-03', date '2026-11-05', 'req-t-z1') as r`, [LNq_l]));
await alsServer();
if (rTzb.bereits_verarbeitet === true) ok("rejeu ln_zeitraum_zuordnen → bereits_verarbeitet");
else ko("rejeu ln_zeitraum_zuordnen — aurait dû être ignoré");

// --- 3) réassignation dynamique : élargir la période inclut C ---------------
await als("ln_manager", U.lnman);
const rTzc = js(await un(`select public.ln_zeitraum_zuordnen($1, date '2026-11-03', date '2026-11-20', 'req-t-z2') as r`, [LNq_l]));
await alsServer();
if (rTzc.anzahl_baustellen === 3) ok("période élargie [03→20.11] → 3 Baustellen (A,B,C) désormais couvertes");
else ko(`période élargie → attendu 3 Baustellen, obtenu ${rTzc.anzahl_baustellen}`);
await erwarte("… la Baustelle C entre maintenant dans ln_baustellen", `select count(*) from public.ln_baustellen where ln_id = $1 and baustelle_id = $2`, [LNq_l, BLC], 1);
await erwarte("… et sa Schicht (20.11) est cochée à son tour", cochX(BLC), [], 1);

// --- 4) réassignation manuelle (§14) : ln_baustellen suit ------------------
await als("ln_manager", U.lnman);
await un(`select public.ln_neu_zuordnen($1, $2, 'req-t-nz') as r`, [LNq_l, BLA]);
await alsServer();
await erwarte("ln_neu_zuordnen → ln_baustellen ne pointe plus que la Baustelle réassignée (1)", `select count(*) from public.ln_baustellen where ln_id = $1`, [LNq_l], 1);
await erwarte("… et c'est bien la bonne Baustelle (A)", `select baustelle_id from public.ln_baustellen where ln_id = $1`, [LNq_l], BLA);

// --- 5) Rechnung : Nr prise de l'Ausgangstabelle + Zeitraum → toutes les Baustellen
// RBA/RBB dans [10→11.11] ; RBC (25.11) hors période.
const RBA = await wert(`insert into public.baustellen (name, kunde) values ('BS RE A', 'Bahn West') returning id`);
const RBB = await wert(`insert into public.baustellen (name, kunde) values ('BS RE B', 'Bahn West') returning id`);
const RBC = await wert(`insert into public.baustellen (name, kunde) values ('BS RE C', 'Bahn West') returning id`);
await db.exec(`
  insert into public.schichten (baustelle_id, datum, von, bis) values
    ('${RBA}', date '2026-11-10', time '07:00', time '15:00'),
    ('${RBA}', date '2026-11-11', time '07:00', time '15:00'),
    ('${RBB}', date '2026-11-11', time '07:00', time '15:00'),
    ('${RBC}', date '2026-11-25', time '07:00', time '15:00');
`);
// Rechnungsnummer TOUJOURS reprise de l'Ausgangstabelle (jamais saisie à la main).
const RED = await wert(`insert into public.rechnungen (nummer, betrag, kunde, quelle, source_ausgang, ausgang_ref) values ('RE-2026-5001', 3200.00, 'Bahn West', 'import', true, 'AUSG#2026-5001') returning id`);
const REZ = await wert(`insert into public.rechnungen (nummer, betrag, kunde, quelle, source_ausgang, ausgang_ref) values ('RE-2026-5002', 4100.00, 'Bahn West', 'import', true, 'AUSG#2026-5002') returning id`);
await erwarte("Rechnungsnummer provient DIRECTEMENT de l'Ausgangstabelle (source_ausgang + ausgang_ref)", `select source_ausgang and ausgang_ref = 'AUSG#2026-5001' from public.rechnungen where id = $1`, [RED], "true");
await alsDienst("ln_manager", U.lnman); // EXT-05b 28.10.2026 : RPC réservée à service_role
const rNr = js(await un(`select public.rechnung_nr_zuordnen($1, $2, 'req-t-nr') as r`, [RED, RBA]));
await alsServer();
await erwarte("attribution DIRECTE d'une Rechnungs-Nr à une Baustelle (manuell, confirmée)", `select typ = 'manuell' and bestaetigt_am is not null from public.rechnung_zuordnungen where rechnung_id = $1 and baustelle_id = $2`, [RED, RBA], "true");
await erwarte("… la Rechnung directe passe 'zugeordnet'", `select status from public.rechnungen where id = $1`, [RED], "zugeordnet");
await alsDienst("mitarbeiter", U.ma1); // EXT-05b 28.10.2026 : authorize() reste la seconde porte
await erwarteFehler("un non-LN-Manager ne zuordnet pas une Rechnung par Zeitraum (ln.bearbeiten)", `select public.rechnung_zeitraum_zuordnen('${REZ}', date '2026-11-10', date '2026-11-11')`, [], "ln.bearbeiten");
await alsDienst("ln_manager", U.lnman);
const rReZ = js(await un(`select public.rechnung_zeitraum_zuordnen($1, date '2026-11-10', date '2026-11-11', 'req-t-rz') as r`, [REZ]));
await alsServer();
if (rReZ.anzahl_baustellen === 2) ok("Rechnung sur Zeitraum [10→11.11] → 2 Baustellen (RBA,RBB) reçoivent la Nr");
else ko(`Rechnung Zeitraum → attendu 2 Baustellen, obtenu ${rReZ.anzahl_baustellen}`);
await erwarte("… la Baustelle RBA reçoit CE Rechnungsnummer (via la Zuordnung)", `select r.nummer from public.rechnung_zuordnungen z join public.rechnungen r on r.id = z.rechnung_id where z.baustelle_id = $1 and z.rechnung_id = $2`, [RBA, REZ], "RE-2026-5002");
await erwarte("… la Baustelle RBB reçoit aussi CE Rechnungsnummer", `select count(*) from public.rechnung_zuordnungen where baustelle_id = $1 and rechnung_id = $2`, [RBB, REZ], 1);
await erwarte("… la Baustelle RBC (hors période) ne reçoit PAS la Rechnung", `select count(*) from public.rechnung_zuordnungen where baustelle_id = $1 and rechnung_id = $2`, [RBC, REZ], 0);
await erwarte("… Leistungszeitraum posé sur la Rechnung + status zugeordnet", `select von_datum = date '2026-11-10' and bis_datum = date '2026-11-11' and status = 'zugeordnet' from public.rechnungen where id = $1`, [REZ], "true");
await alsDienst("ln_manager", U.lnman);
const rReZb = js(await un(`select public.rechnung_zeitraum_zuordnen($1, date '2026-11-10', date '2026-11-11', 'req-t-rz') as r`, [REZ]));
await alsServer();
if (rReZb.bereits_verarbeitet === true) ok("rejeu rechnung_zeitraum_zuordnen → bereits_verarbeitet");
else ko("rejeu rechnung_zeitraum_zuordnen — aurait dû être ignoré");

// --- EXT-05b (28.10.2026) : les 5 RPC rechnung_* sont fermées aux clients ---
// Aucun appel du frontend ni des Edge Functions ; elles écrivent
// rechnung_zuordnungen sans Monatssperre (20261030050000). Ids aléatoires :
// sans la migration, l'appel passe la porte EXECUTE et échoue plus loin
// (ou ne fait rien), jamais en « permission denied ».
await als("ln_manager", U.lnman);
for (const [f, sql] of [
  ["rechnung_zeitraum_zuordnen", `select public.rechnung_zeitraum_zuordnen(gen_random_uuid(), date '2026-11-10', date '2026-11-11', 'req-ext05')`],
  ["rechnung_nr_zuordnen", `select public.rechnung_nr_zuordnen(gen_random_uuid(), gen_random_uuid(), 'req-ext05')`],
  ["rechnung_zuordnen", `select public.rechnung_zuordnen(gen_random_uuid(), gen_random_uuid(), 1.00, 'req-ext05')`],
  ["rechnung_zuordnung_bestaetigen", `select public.rechnung_zuordnung_bestaetigen(gen_random_uuid(), 'req-ext05')`],
  ["rechnung_vorschlag_generieren", `select public.rechnung_vorschlag_generieren(gen_random_uuid(), 'req-ext05')`],
]) {
  await erwarteFehler(`EXT-05b : authenticated (ln_manager) → permission denied — ${f}`, sql, [], "permission denied");
}
await alsServer();
await erwarte("EXT-05b : les 5 RPC rechnung_* — 0 surcharge ouverte à authenticated/anon, 5 à service_role",
  `select count(*) filter (where has_function_privilege('authenticated', p.oid, 'EXECUTE')
                              or has_function_privilege('anon', p.oid, 'EXECUTE')) || '/'
       || count(*) filter (where has_function_privilege('service_role', p.oid, 'EXECUTE'))
     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('rechnung_zeitraum_zuordnen', 'rechnung_nr_zuordnen', 'rechnung_zuordnen',
                        'rechnung_zuordnung_bestaetigen', 'rechnung_vorschlag_generieren')`, [], "0/5");

// --- 6) Tankbeleg : attribuable à un Baustellenkasten, plusieurs + note ------
const BTK = await wert(`insert into public.baustellen (name, kunde) values ('BS Tank', 'Netz DUS') returning id`);
await als("mitarbeiter", U.ma1);
await erwarteFehler("un non-LN-Manager n'attribue pas un Tankbeleg à une Baustelle (ln.bearbeiten)", `select public.tankbeleg_baustelle_zuordnen('${BLG1}', '${BTK}', 'x')`, [], "ln.bearbeiten");
await als("ln_manager", U.lnman);
await un(`select public.tankbeleg_baustelle_zuordnen($1, $2, 'Tankbeleg Hinfahrt — Umleitung', 'req-t-tb1') as r`, [BLG1, BTK]);
await un(`select public.tankbeleg_baustelle_zuordnen($1, $2, 'Tankbeleg Rückfahrt — Materialabholung', 'req-t-tb2') as r`, [BLG2, BTK]);
await alsServer();
await erwarte("le 1er Tankbeleg est attribué au Baustellenkasten avec sa note", `select baustelle_id = $2 and note like '%Hinfahrt%' from public.tankbelege where id = $1`, [BLG1, BTK], "true");
await erwarte("PLUSIEURS Tankbelege sur UN MÊME Baustellenkasten (2)", `select count(*) from public.tankbelege where baustelle_id = $1`, [BTK], 2);
await erwarte("… chacun garde sa note explicative distincte", `select count(distinct note) from public.tankbelege where baustelle_id = $1`, [BTK], 2);
await als("ln_manager", U.lnman);
await erwarte("le LN-Manager LIT les Tankbelege reçus (RLS ln.select)", `select count(*) from public.tankbelege where baustelle_id = $1`, [BTK], 2);
await als("mitarbeiter", U.ma2);
await erwarte("un MA non concerné ne voit pas ces Tankbelege (RLS)", `select count(*) from public.tankbelege where baustelle_id = $1`, [BTK], 0);
await alsServer();
await als("ln_manager", U.lnman);
const rTbb = js(await un(`select public.tankbeleg_baustelle_zuordnen($1, $2, 'Tankbeleg Hinfahrt — Umleitung', 'req-t-tb1') as r`, [BLG1, BTK]));
await alsServer();
if (rTbb.bereits_verarbeitet === true) ok("rejeu tankbeleg_baustelle_zuordnen → bereits_verarbeitet");
else ko("rejeu tankbeleg_baustelle_zuordnen — aurait dû être ignoré");

// ===========================================================================
// U. P5 — Registre documentaire (planbar J-30/J-7), coûts, notation, todos,
//    sonstige Anträge + gate DSGVO (note invisible au MA, medizinisch loggé,
//    export Art. 15). Wortlaut §2.5/§2.6/§2.7 + §3.4/§3.5, décisions 18.07.
// ===========================================================================
abschnitt("U. P5 — Dokumente/planbar, Kosten, Notation, Todos, DSGVO");

// Profil Lohn (Vorschuss) — les autres (verw/tl/gf/stat/fp/leiter) existent déjà.
U.lohn = "00000000-0000-4000-8000-000000000026";
await db.exec(`
  insert into auth.users (id, email) values ('${U.lohn}', 'lohn@test');
  insert into public.profiles (id, email, role, rolle) values
    ('${U.lohn}', 'lohn@test', 'dispo', 'lohn');
`);

// Types de documents : DT_SCHEIN & DT_MED sont Voraussetzung pour SIPO ; DT_FREI
// (sans Voraussetzung) ne bloque jamais le planbar.
const DT_SCHEIN = await wert(`insert into public.dokument_typen (name, kategorie, voraussetzung_fuer_funktionen, warnung_tage) values ('Sachkundeschein', 'schein', '{SIPO}', '{30,7}') returning id`);
const DT_MED    = await wert(`insert into public.dokument_typen (name, kategorie, voraussetzung_fuer_funktionen, warnung_tage) values ('G25 Untersuchung', 'medizinisch', '{SIPO}', '{30,7}') returning id`);
const DT_FREI   = await wert(`insert into public.dokument_typen (name, kategorie) values ('Sonstiges', 'sonstiges') returning id`);

// --- 1) status dérivé de ma_dokumente (fonction + snapshot trigger) ---------
await erwarte("dokument_status_wert(null) = unbefristet", `select public.dokument_status_wert(null, '{30,7}')`, [], "unbefristet");
await erwarte("dokument_status_wert(+60 j) = gueltig", `select public.dokument_status_wert(current_date + 60, '{30,7}')`, [], "gueltig");
await erwarte("dokument_status_wert(+20 j) = laeuft_ab (dans la fenêtre 30)", `select public.dokument_status_wert(current_date + 20, '{30,7}')`, [], "laeuft_ab");
await erwarte("dokument_status_wert(-1 j) = abgelaufen", `select public.dokument_status_wert(current_date - 1, '{30,7}')`, [], "abgelaufen");
const DK1 = await wert(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + 60) returning id`, [M3, DT_SCHEIN]);
await erwarte("snapshot trigger : doc +60 j → status gueltig", `select status from public.ma_dokumente where id = $1`, [DK1], "gueltig");
const DK2 = await wert(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + 20) returning id`, [M3, DT_SCHEIN]);
await erwarte("snapshot trigger : doc +20 j → status laeuft_ab", `select status from public.ma_dokumente where id = $1`, [DK2], "laeuft_ab");

// --- 2) planbar : un Voraussetzungs-Dokument expiré bloque la planification ---
await erwarte("M1 (SIPO) planbar au départ", `select planbar from public.mitarbeiter where id = $1`, [M1], "true");
const evGesperrtVor = await wert(`select count(*) from public.event_log where typ = 'mitarbeiter.planbar_gesperrt' and ref_id = $1`, [M1]);
const DKX = await wert(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date - 1) returning id`, [M1, DT_SCHEIN]);
await erwarte("doc Voraussetzung expiré → M1 planbar=false (trigger)", `select planbar from public.mitarbeiter where id = $1`, [M1], "false");
await erwarte("… notification à l'Einsatzleiter (dokument_planbar)", `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'dokument_planbar'`, [U.leiter], "1");
await erwarte("… notification à la Verwaltung (dokument_planbar)", `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'dokument_planbar'`, [U.verw], "1");
await erwarte("… todo auto_vorschlag créée (rôle verwaltung, ref M1)", `select count(*) from public.todos where quelle = 'auto_vorschlag' and besitzer_rolle = 'verwaltung' and ref_id = $1`, [M1], "1");
await erwarte("… event mitarbeiter.planbar_gesperrt journalisé", `select count(*) > $2 from public.event_log where typ = 'mitarbeiter.planbar_gesperrt' and ref_id = $1`, [M1, evGesperrtVor], "true");
await db.query(`update public.ma_dokumente set ablauf_am = current_date + 60 where id = $1`, [DKX]);
await erwarte("doc renouvelé → M1 planbar=true (trigger)", `select planbar from public.mitarbeiter where id = $1`, [M1], "true");
await erwarte("… event mitarbeiter.planbar_frei journalisé", `select count(*) >= 1 from public.event_log where typ = 'mitarbeiter.planbar_frei' and ref_id = $1`, [M1], "true");
// Overlap : un doc Voraussetzung SIPO expiré ne bloque PAS un MA SAKRA (M2).
await db.query(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date - 5)`, [M2, DT_SCHEIN]);
await erwarte("Voraussetzung {SIPO} expirée n'affecte pas M2 (SAKRA) — planbar reste true", `select planbar from public.mitarbeiter where id = $1`, [M2], "true");

// --- 3) scan J-30/J-7 (dokumente_ablauf_pruefen), idempotent -----------------
await db.query(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + 30)`, [M3, DT_SCHEIN]);
await db.query(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + 7)`, [M3, DT_SCHEIN]);
const scan1 = js(await un(`select public.dokumente_ablauf_pruefen() as r`));
if (Number(scan1.alerts) >= 2) ok(`scan J-30/J-7 → ${scan1.alerts} alertes émises`);
else ko(`scan J-30/J-7 → attendu ≥ 2 alertes, obtenu ${scan1.alerts}`);
await erwarte("alerte J-30 journalisée (dokument.ablauf_warnung, tage=30)", `select count(*) >= 1 from public.event_log where typ = 'dokument.ablauf_warnung' and payload ->> 'tage' = '30'`, [], "true");
await erwarte("alerte J-7 journalisée (tage=7)", `select count(*) >= 1 from public.event_log where typ = 'dokument.ablauf_warnung' and payload ->> 'tage' = '7'`, [], "true");
await erwarte("erinnerungen dokument_ablauf créées (≥ 2)", `select count(*) >= 2 from public.erinnerungen where typ = 'dokument_ablauf'`, [], "true");
const warnVor = await wert(`select count(*) from public.event_log where typ = 'dokument.ablauf_warnung'`);
await db.query(`select public.dokumente_ablauf_pruefen()`);
await erwarte("re-scan idempotent : aucune nouvelle alerte (même jour, même palier)", `select count(*) from public.event_log where typ = 'dokument.ablauf_warnung'`, [], warnVor);

// --- 4) zuverlaessigkeit : recalcul par trigger + note INVISIBLE au MA -------
await erwarte("M1 zuverlaessigkeit null au départ", `select zuverlaessigkeit is null from public.mitarbeiter where id = $1`, [M1], "true");
await db.query(`insert into public.ma_bewertung_ereignisse (mitarbeiter_id, quelle, delta) values ($1, 'manuell', -10)`, [M1]);
await erwarte("event -10 → zuverlaessigkeit = 90 (Startwert 100)", `select zuverlaessigkeit from public.mitarbeiter where id = $1`, [M1], "90");
await db.query(`insert into public.ma_bewertung_ereignisse (mitarbeiter_id, quelle, delta) values ($1, 'puenktlichkeit', 5)`, [M1]);
await erwarte("event +5 → zuverlaessigkeit = 95", `select zuverlaessigkeit from public.mitarbeiter where id = $1`, [M1], "95");
const BEV = await wert(`insert into public.ma_bewertung_ereignisse (mitarbeiter_id, quelle, delta) values ($1, 'manuell', -200) returning id`, [M1]);
await erwarte("event -200 → note bornée à 0 (somme pondérée [0,100])", `select zuverlaessigkeit from public.mitarbeiter where id = $1`, [M1], "0");
await db.query(`delete from public.ma_bewertung_ereignisse where id = $1`, [BEV]);
await erwarte("suppression de l'event → recalcul à 95", `select zuverlaessigkeit from public.mitarbeiter where id = $1`, [M1], "95");
// Colonne zuverlaessigkeit retirée à authenticated (invisible même au MA).
await als("mitarbeiter", U.ma1);
await erwarteFehler("MA ne lit PAS la note (colonne zuverlaessigkeit revoquée)", `select zuverlaessigkeit from public.mitarbeiter where id = '${M1}'`, [], "permission denied");
await erwarte("MA ne voit AUCUN ma_bewertung_ereignis (RLS §3.4)", `select count(*) from public.ma_bewertung_ereignisse`, [], "0");
await erwarte("MA : mitarbeiter_bewertung = 0 ligne (note réservée Dispo/direction)", `select count(*) from public.mitarbeiter_bewertung`, [], "0");
await als("kraftstoff", U.kraft);
await erwarteFehler("Kraftstoff (non habilité) ne lit pas la colonne note", `select zuverlaessigkeit from public.mitarbeiter`, [], "permission denied");
await als("verwaltung", U.verw);
await erwarte("Verwaltung ne voit pas la note (pas dans bewertung.select) — 0 ligne", `select count(*) from public.mitarbeiter_bewertung`, [], "0");
await als("einsatzleiter", U.leiter);
await erwarteFehler("Einsatzleiter non plus ne lit pas la colonne directement", `select zuverlaessigkeit from public.mitarbeiter`, [], "permission denied");
await erwarte("Einsatzleiter lit la note via la vue mitarbeiter_bewertung", `select zuverlaessigkeit from public.mitarbeiter_bewertung where id = $1`, [M1], "95");
await erwarte("Einsatzleiter voit les ma_bewertung_ereignisse (bewertung.select)", `select count(*) >= 2 from public.ma_bewertung_ereignisse where mitarbeiter_id = $1`, [M1], "true");
await als("teamleiter", U.tl);
await erwarte("Teamleiter lit aussi la note (mitarbeiter_bewertung)", `select count(*) >= 1 from public.mitarbeiter_bewertung`, [], "true");
await alsServer();

// --- 5) Stellungnahmen : baustellen.stellungnahme_aktiv + note du Verursacher -
const BSTELL = await wert(`insert into public.baustellen (name, kunde) values ('BS Stellungnahme', 'DB Netz') returning id`);
await erwarte("baustelle sans Stellungnahme → stellungnahme_aktiv false", `select stellungnahme_aktiv from public.baustellen where id = $1`, [BSTELL], "false");
const STELL = await wert(`insert into public.stellungnahmen (baustelle_id, betreff, status) values ($1, 'Sicherheitsverstoß', 'offen') returning id`, [BSTELL]);
await erwarte("Stellungnahme offen → baustelle.stellungnahme_aktiv true (trigger)", `select stellungnahme_aktiv from public.baustellen where id = $1`, [BSTELL], "true");
await db.query(`insert into public.stellungnahme_verursacher (stellungnahme_id, mitarbeiter_id) values ($1, $2)`, [STELL, M1]);
// 12.09.2026 (20260912210000, la Schuldfrage) : nommer un Verursacher ne le
// condamne plus. Le malus suit la DECISION (schuld = 'verschuldet', motivee).
await erwarte("Verursacher nommé → AUCUN malus tant que la Schuldfrage est offen", `select count(*) from public.ma_bewertung_ereignisse where mitarbeiter_id = $1 and quelle = 'stellungnahme'`, [M1], "0");
await erwarte("… la note ne bouge pas (95)", `select zuverlaessigkeit from public.mitarbeiter where id = $1`, [M1], "95");
await db.query(`update public.stellungnahme_verursacher set schuld = 'verschuldet', begruendung = 'Verstoß bestätigt', entschieden_am = now() where stellungnahme_id = $1 and mitarbeiter_id = $2`, [STELL, M1]);
await erwarte("Schuld entschieden → ma_bewertung_ereignis quelle 'stellungnahme'", `select count(*) from public.ma_bewertung_ereignisse where mitarbeiter_id = $1 and quelle = 'stellungnahme'`, [M1], "1");
await erwarte("… la note du Verursacher baisse de 5 (95 → 90)", `select zuverlaessigkeit from public.mitarbeiter where id = $1`, [M1], "90");
await db.query(`update public.stellungnahmen set status = 'erledigt', erledigt_am = now() where id = $1`, [STELL]);
await erwarte("Stellungnahme erledigt → baustelle.stellungnahme_aktiv false (trigger)", `select stellungnahme_aktiv from public.baustellen where id = $1`, [BSTELL], "false");
await als("mitarbeiter", U.ma1);
await erwarte("MA ne voit AUCUNE Stellungnahme (RLS)", `select count(*) from public.stellungnahmen`, [], "0");
await als("einsatzleiter", U.leiter);
await erwarte("Einsatzleiter voit les Stellungnahmen (§2.6)", `select count(*) >= 1 from public.stellungnahmen`, [], "true");
await alsServer();

// --- 6) kosten_positionen : par rôle (N2) + catégorie libre --------------------
await als("verwaltung", U.verw);
await erwarteAffected("Verwaltung saisit un coût standard (steuern)", `insert into public.kosten_positionen (kategorie, betrag, baustelle_id) values ('steuern', 250.00, '${B1}')`, [], 1);
await als("statistiker", U.stat);
await erwarteAffected("Statistiker erfasst un coût libre (frei + libellé)", `insert into public.kosten_positionen (kategorie, kategorie_frei, betrag) values ('frei', 'Sonderprojekt', 99.90)`, [], 1);
await erwarteFehler("catégorie 'frei' sans libellé → refusée (CHECK)", `insert into public.kosten_positionen (kategorie, betrag) values ('frei', 10.00)`, [], "kosten_frei_label");
await als("kraftstoff", U.kraft);
await erwarteFehler("Kraftstoff n'écrit pas de kosten_positionen (RLS)", `insert into public.kosten_positionen (kategorie, betrag) values ('leasing', 500.00)`, [], "row-level security");
await als("statistiker", U.stat);
await erwarte("Statistiker lit les kosten_positionen (remontée §20)", `select count(*) >= 2 from public.kosten_positionen`, [], "true");
await als("mitarbeiter", U.ma1);
await erwarte("MA ne lit pas les kosten_positionen (0 ligne)", `select count(*) from public.kosten_positionen`, [], "0");
await alsServer();
await erwarte("erstellt_rolle rempli côté serveur (traçabilité N2)", `select erstellt_rolle from public.kosten_positionen where kategorie = 'steuern' and baustelle_id = $1`, [B1], "verwaltung");

// --- 7) todos : assignation + Organisation vorgeschlagen + retour demandeur ----
await als("teamleiter", U.tl);
const TODO1 = await wert(`insert into public.todos (besitzer_id, titel, quelle, zugewiesen_von, deadline) values ('${U.verw}', 'Fahrzeugliste prüfen', 'zugewiesen', '${U.tl}', now() + interval '2 days') returning id`);
await alsServer();
await erwarte("Teamleiter assigne une tâche → besitzer Verwaltung", `select besitzer_id from public.todos where id = $1`, [TODO1], U.verw);
await erwarte("… notification todo_zugewiesen au destinataire", `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'todo_zugewiesen' and ref_id = $2`, [U.verw, TODO1], "1");
await als("verwaltung", U.verw);
await erwarte("Verwaltung voit SA tâche assignée", `select count(*) from public.todos where id = $1`, [TODO1], "1");
await erwarteAffected("Verwaltung propose une Organisation (vorgeschlagen + deadline)", `update public.todos set organisation_status = 'vorgeschlagen', organisation_deadline = now() + interval '1 day' where id = '${TODO1}'`, [], 1);
await als("mitarbeiter", U.ma1);
await erwarte("MA ne voit pas les todos d'un profil Dispo", `select count(*) from public.todos where id = $1`, [TODO1], "0");
await alsServer();
await erwarte("… retour au demandeur : notification todo_organisation au Teamleiter", `select count(*) from public.notifications where empfaenger_id = $1 and typ = 'todo_organisation' and ref_id = $2`, [U.tl, TODO1], "1");
await erwarte("… event todo.organisation_vorgeschlagen journalisé", `select count(*) from public.event_log where typ = 'todo.organisation_vorgeschlagen' and ref_id = $1`, [TODO1], "1");
await als("teamleiter", U.tl);
await erwarteAffected("Teamleiter accepte l'Organisation (überwachung)", `update public.todos set organisation_status = 'akzeptiert' where id = '${TODO1}'`, [], 1);
await erwarte("Teamleiter voit TOUTES les tâches (todos.uebersicht)", `select count(*) >= 1 from public.todos`, [], "true");
await als("verwaltung", U.verw);
await erwarteAffected("Verwaltung crée sa propre tâche (source 'selbst')", `insert into public.todos (besitzer_id, titel, quelle) values ('${U.verw}', 'Ablage sortieren', 'selbst')`, [], 1);
await erwarteFehler("Verwaltung ne s'auto-assigne pas une tâche 'zugewiesen' (pas todos.zuweisen)", `insert into public.todos (besitzer_id, titel, quelle, zugewiesen_von) values ('${U.verw}', 'X', 'zugewiesen', '${U.verw}')`, [], "row-level security");
await erwarte("Verwaltung voit la todo auto de son rôle (planbar) via besitzer_rolle", `select count(*) >= 1 from public.todos where quelle = 'auto_vorschlag' and besitzer_rolle = 'verwaltung'`, [], "true");
await alsServer();

// --- 8) sonstige_antraege : Tausch / Vorschuss --------------------------------
await als("mitarbeiter", U.ma1);
await erwarteAffected("MA dépose un Vorschuss-Antrag (avec Betrag)", `insert into public.sonstige_antraege (mitarbeiter_id, typ, betrag, grund) values ('${M1}', 'vorschuss', 500.00, 'Umzug')`, [], 1);
await erwarteFehler("Vorschuss sans Betrag → refusé (CHECK)", `insert into public.sonstige_antraege (mitarbeiter_id, typ) values ('${M1}', 'vorschuss')`, [], "sonstiger_vorschuss_betrag");
await erwarteAffected("MA dépose un Tausch-Antrag", `insert into public.sonstige_antraege (mitarbeiter_id, typ, ziel_mitarbeiter_id, grund) values ('${M1}', 'tausch', '${M2}', 'Arzttermin')`, [], 1);
await erwarteFehler("MA ne dépose pas un Antrag déjà genehmigt (RLS)", `insert into public.sonstige_antraege (mitarbeiter_id, typ, betrag, status) values ('${M1}', 'vorschuss', 100.00, 'genehmigt')`, [], "row-level security");
await als("mitarbeiter", U.ma2);
await erwarte("MA2 ne voit pas les Anträge de M1 (RLS)", `select count(*) from public.sonstige_antraege where mitarbeiter_id = $1`, [M1], "0");
await als("lohn", U.lohn);
await erwarte("Lohn voit les sonstige_antraege (antraege.sonstige.select)", `select count(*) >= 1 from public.sonstige_antraege`, [], "true");
await erwarteAffected("Lohn genehmigt un Vorschuss", `update public.sonstige_antraege set status = 'genehmigt', bearbeitet_von = '${U.lohn}' where mitarbeiter_id = '${M1}' and typ = 'vorschuss' and status = 'beantragt'`, [], 1);
await alsServer();

// --- 9) DSGVO : medizinisch loggé / inaccessible + export Art. 15 --------------
const DFILE = await wert(`insert into public.dateien (pfad, klassifikation) values ('med/g25-anna.pdf', 'medizinisch') returning id`);
const DMED  = await wert(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, datei_id, ablauf_am) values ($1, $2, $3, current_date + 120) returning id`, [M1, DT_MED, DFILE]);
const DNORM = await wert(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + 120) returning id`, [M1, DT_FREI]);
await als("mitarbeiter", U.ma1);
await erwarte("MA ne voit PAS ses documents médicaux (RLS restreinte)", `select count(*) from public.ma_dokumente where id = $1`, [DMED], "0");
await erwarte("MA voit ses documents NON médicaux (propriétaire)", `select count(*) from public.ma_dokumente where id = $1`, [DNORM], "1");
await als("einsatzleiter", U.leiter);
await erwarte("Einsatzleiter ne voit pas le document médical (pas medizinisch.select)", `select count(*) from public.ma_dokumente where id = $1`, [DMED], "0");
// DROITS-FUITES 06.11.2026 (20261106120300, décision B2 du propriétaire) : la vue suit la règle de la table —
// une pièce médicale seulement avec dokumente.medizinisch.select.
await erwarte("Einsatzleiter ne voit plus les MÉTADONNÉES d'une pièce médicale via ma_dokumente_meta", `select count(*) from public.ma_dokumente_meta where id = $1`, [DMED], "0");
await erwarte("Einsatzleiter voit les MÉTADONNÉES d'une pièce non médicale via ma_dokumente_meta", `select count(*) >= 1 from public.ma_dokumente_meta where id = $1`, [DNORM], "true");
await erwarteFehler("Einsatzleiter ne peut pas ouvrir le document médical (RPC → 42501)", `select public.dokument_medizinisch_oeffnen('${DMED}')`, [], "medizinisch.select");
await als("verwaltung", U.verw);
await erwarte("Verwaltung voit le document médical (RLS medizinisch.select)", `select count(*) from public.ma_dokumente where id = $1`, [DMED], "1");
const oeffnen = js(await un(`select public.dokument_medizinisch_oeffnen('${DMED}') as r`));
if (oeffnen && oeffnen.datei_id === DFILE) ok("Verwaltung ouvre le document médical (fichier retourné via RPC)");
else ko(`ouverture médicale → datei_id attendu ${DFILE}, obtenu ${oeffnen && oeffnen.datei_id}`);
await alsServer();
await erwarte("… l'accès médical est JOURNALISÉ (Art. 9 DSGVO)", `select count(*) >= 1 from public.event_log where typ = 'dokument.medizinisch_geoeffnet' and ref_id = $1`, [DMED], "true");
await als("verwaltung", U.verw);
const exp = js(await un(`select public.dsgvo_export('${M1}') as r`));
if (exp && exp.mitarbeiter && Number(exp.mitarbeiter.zuverlaessigkeit) === 90) ok("dsgvo_export : dossier Art. 15 avec la note (zuverlaessigkeit=90)");
else ko(`dsgvo_export → note attendue 90, obtenu ${exp && exp.mitarbeiter && exp.mitarbeiter.zuverlaessigkeit}`);
if (exp && Array.isArray(exp.bewertung) && exp.bewertung.length >= 2) ok("dsgvo_export inclut les événements de notation");
else ko("dsgvo_export → événements de notation manquants");
await alsServer();
await erwarte("… l'export DSGVO est journalisé", `select count(*) >= 1 from public.event_log where typ = 'dsgvo.export' and ref_id = $1`, [M1], "true");
await als("einsatzleiter", U.leiter);
await erwarteFehler("Einsatzleiter ne peut pas lancer un export DSGVO (42501)", `select public.dsgvo_export('${M1}')`, [], "dsgvo.export");
await alsServer();

// ---------------------------------------------------------------------------
abschnitt("V. P6 — Chat par Schicht (équipe = membres, direkt, archivage, RLS)");
// Fixtures DÉDIÉES (isolées des sections précédentes) : 3 MA avec compte,
// 2 sur le même Schicht SC1, 1 seul sur SC2 (donc non-collègue des 2 autres).
const UC1 = "00000000-0000-4000-8000-0000000000c1";
const UC2 = "00000000-0000-4000-8000-0000000000c2";
const UC3 = "00000000-0000-4000-8000-0000000000c3";
await db.exec(`
  insert into auth.users (id, email) values
    ('${UC1}', 'chat1@test'), ('${UC2}', 'chat2@test'), ('${UC3}', 'chat3@test');
  insert into public.profiles (id, email, role) values
    ('${UC1}', 'chat1@test', 'mitarbeiter'), ('${UC2}', 'chat2@test', 'mitarbeiter'),
    ('${UC3}', 'chat3@test', 'mitarbeiter');
`);
const MC1 = await wert(`insert into public.mitarbeiter (name, funktionen) values ('Chat Eins', '{SIPO}') returning id`);
const MC2 = await wert(`insert into public.mitarbeiter (name, funktionen) values ('Chat Zwei', '{SAKRA}') returning id`);
const MC3 = await wert(`insert into public.mitarbeiter (name) values ('Chat Drei') returning id`);
await db.query(`update public.profiles set rolle = 'mitarbeiter', mitarbeiter_uuid = $1 where id = $2`, [MC1, UC1]);
await db.query(`update public.profiles set rolle = 'mitarbeiter', mitarbeiter_uuid = $1 where id = $2`, [MC2, UC2]);
await db.query(`update public.profiles set rolle = 'mitarbeiter', mitarbeiter_uuid = $1 where id = $2`, [MC3, UC3]);
const BC = await wert(`insert into public.baustellen (name, adresse, kunde) values ('Chat Bf', 'Gleisweg 9', 'DB') returning id`);
const SC1 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-11-02', time '07:00', time '15:00') returning id`, [BC]);
const SC2 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ($1, date '2026-11-03', time '07:00', time '15:00') returning id`, [BC]);

// (1) Le fil de Schicht naît à la 1re planification (INSERT zuweisung).
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, '100 SiPO')`, [SC1, MC1]);
await erwarte("chat de Schicht créé automatiquement à la planification", `select count(*) from public.konversationen where typ = 'schicht' and ref_id = $1`, [SC1], "1");
await erwarte("… avec le 1er planifié comme unique membre", `select count(*) from public.konversation_teilnehmer t join public.konversationen k on k.id = t.konversation_id where k.ref_id = $1`, [SC1], "1");

// (2) 2e planifié → 2e membre ; les membres SONT l'équipe du Schicht.
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SAKRA')`, [SC1, MC2]);
await erwarte("2e planifié rejoint le chat de Schicht", `select count(*) from public.konversation_teilnehmer t join public.konversationen k on k.id = t.konversation_id where k.ref_id = $1`, [SC1], "2");
await erwarte(
  "membres du chat de Schicht = ÉQUIPE planifiée sur le Schicht",
  `select (count(*) = 2 and count(*) filter (where t.profil_id in (
       select p.id from public.profiles p join public.zuweisungen z on z.mitarbeiter_id = p.mitarbeiter_uuid where z.schicht_id = $1
     )) = 2)
   from public.konversation_teilnehmer t join public.konversationen k on k.id = t.konversation_id where k.ref_id = $1`,
  [SC1], "true");
const KC1 = await wert(`select id from public.konversationen where typ = 'schicht' and ref_id = $1`, [SC1]);

// (3) 3e planifié → 3e membre ; puis dé-planification → il quitte le fil.
await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)`, [SC1, MC3]);
await erwarte("3e planifié rejoint le chat de Schicht", `select count(*) from public.konversation_teilnehmer where konversation_id = $1`, [KC1], "3");
await db.query(`delete from public.zuweisungen where schicht_id = $1 and mitarbeiter_id = $2`, [SC1, MC3]);
await erwarte("dé-planification → le membre quitte le chat", `select count(*) from public.konversation_teilnehmer where konversation_id = $1`, [KC1], "2");
await erwarte("un seul fil par Schicht (unicité)", `select count(*) from public.konversationen where typ = 'schicht' and ref_id = $1`, [SC1], "1");

// Message seedé côté serveur (l'autor n'est pas forcé quand jwt_rolle() est null).
await db.query(`insert into public.nachrichten (konversation_id, autor_id, text) values ($1, $2, 'Treffpunkt 06:45 am Stellwerk')`, [KC1, UC2]);

// (4) RLS = PARTICIPANTS.
await als("mitarbeiter", UC1);
await erwarte("MA participant voit son chat de Schicht", `select count(*) from public.konversationen where id = $1`, [KC1], "1");
await erwarte("MA participant lit les messages du fil", `select count(*) from public.nachrichten where konversation_id = $1`, [KC1], "1");
await erwarteAffected("MA participant poste un message (INSERT autorisé)", `insert into public.nachrichten (konversation_id, text) values ($1, 'Alles klar, bin dabei')`, [KC1], 1);
await erwarte("… l'autor est FORCÉ à auth.uid() (jamais forgé)", `select autor_id from public.nachrichten where konversation_id = $1 and text = 'Alles klar, bin dabei'`, [KC1], UC1);

await als("mitarbeiter", UC3);
await erwarte("MA HORS Schicht ne voit pas le fil (RLS participants)", `select count(*) from public.konversationen where id = $1`, [KC1], "0");
await erwarte("MA HORS Schicht ne lit pas les messages", `select count(*) from public.nachrichten where konversation_id = $1`, [KC1], "0");
await erwarteFehler("MA HORS Schicht ne peut pas poster (RLS)", `insert into public.nachrichten (konversation_id, text) values ('${KC1}', 'darf ich nicht')`, [], "row-level security");

await als("einsatzleiter", U.leiter);
await erwarte("supervision ne voit PAS le fil ACTIF (RLS = participants)", `select count(*) from public.konversationen where id = $1`, [KC1], "0");
await alsServer();

// (5) Messagerie PRIVÉE (direkt) — seulement entre collègues d'un même Schicht.
await als("mitarbeiter", UC1);
const KD = await wert(`select public.direkt_konversation_oeffnen('${UC2}') as r`);
if (KD) ok("direkt ouvert entre 2 collègues du même Schicht"); else ko("direkt_konversation_oeffnen n'a rien retourné");
await erwarte("direkt = exactement 2 participants", `select count(*) from public.konversation_teilnehmer where konversation_id = $1`, [KD], "2");
const KD2 = await wert(`select public.direkt_konversation_oeffnen('${UC2}') as r`);
if (`${KD2}` === `${KD}`) ok("direkt idempotent (ré-ouverture = même fil)"); else ko(`direkt non idempotent — ${KD} ≠ ${KD2}`);
await als("mitarbeiter", UC3);
await erwarteFehler("direkt refusé avec un non-collègue", `select public.direkt_konversation_oeffnen('${UC1}')`, [], "Kolleg");
await alsServer();
await erwarteFehler("direkt : 3e participant refusé (garde 2 max)", `insert into public.konversation_teilnehmer (konversation_id, profil_id) values ('${KD}', '${UC3}')`, [], "nur 2 Teilnehmer");

// (6) letzte_lesung_am — chacun ne met à jour QUE sa propre ligne.
await als("mitarbeiter", UC1);
await erwarteAffected("participant met à jour SA letzte_lesung_am", `update public.konversation_teilnehmer set letzte_lesung_am = now() where konversation_id = $1 and profil_id = $2`, [KD, UC1], 1);
await erwarteAffected("participant ne touche pas la lecture d'un autre (RLS)", `update public.konversation_teilnehmer set letzte_lesung_am = now() where konversation_id = $1 and profil_id = $2`, [KD, UC2], 0);
await alsServer();

// (7) Message avec FICHIER joint + épinglé (§25 upload / gepinnt).
const CFILE = await wert(`insert into public.dateien (pfad, klassifikation) values ('chat/foto-gleis.jpg', 'foto') returning id`);
await db.query(`insert into public.nachrichten (konversation_id, autor_id, datei_id, gepinnt) values ($1, $2, $3, true)`, [KD, UC1, CFILE]);
await erwarte("message avec fichier joint + épinglé enregistré", `select count(*) from public.nachrichten where konversation_id = $1 and datei_id = $2 and gepinnt`, [KD, CFILE], "1");
await erwarteFehler("message vide (ni texte ni fichier) refusé (CHECK)", `insert into public.nachrichten (konversation_id) values ('${KD}')`, [], "nachrichten_inhalt_ck");

// (8) Cycle de vie : clôture du Schicht → fil ARCHIVÉ (lecture seule).
await db.query(`update public.schichten set status = 'abgeschlossen' where id = $1`, [SC1]);
await erwarte("clôture du Schicht → fil archiviert (+ horodatage)", `select status = 'archiviert' and archiviert_am is not null from public.konversationen where id = $1`, [KC1], "true");
await als("mitarbeiter", UC1);
await erwarte("fil archivé : le participant LIT toujours (historique)", `select count(*) >= 1 from public.nachrichten where konversation_id = $1`, [KC1], "true");
await erwarteFehler("fil archivé : plus d'écriture (lecture seule)", `insert into public.nachrichten (konversation_id, text) values ('${KC1}', 'zu spät')`, [], "archiviert");
await als("einsatzleiter", U.leiter);
await erwarte("supervision LIT le fil de Schicht ARCHIVÉ (Baustellen-Postfach §3.3)", `select count(*) from public.konversationen where id = $1`, [KC1], "1");
await erwarte("… et ses messages archivés", `select count(*) >= 1 from public.nachrichten where konversation_id = $1`, [KC1], "true");
await alsServer();

// ===========================================================================
// W. P7 — Statistiker : remontée Kosten + Vorschlag Zuordnung, rentabilité par
// chantier auto, pauschalisation carburant, agg_kosten_baustelle (§20/§64).
// ===========================================================================
abschnitt("W. P7 — Statistiker : Zuordnung, agg_kosten_baustelle, Rentabilität");

// Objets de la migration P7.
await erwarte("enum kosten_zuordnung_status : 4 statuts",
  `select count(*) from pg_enum e join pg_type t on t.oid = e.enumtypid where t.typname = 'kosten_zuordnung_status'`, [], 4);
await erwarte("table agg_kosten_baustelle créée",
  `select count(*) from information_schema.tables where table_name = 'agg_kosten_baustelle'`, [], 1);
await erwarte("vue stats_rentabilitaet_baustelle créée",
  `select count(*) from information_schema.views where table_name = 'stats_rentabilitaet_baustelle'`, [], 1);

// Baustellen & jour dédiés au test P7 (isolés — rien d'autre n'écrit dessus).
const T7 = "2026-07-20";
const BP7  = await wert(`insert into public.baustellen (name, kunde) values ('P7 Rentabel', 'InfraGo') returning id`);
const BP7b = await wert(`insert into public.baustellen (name, kunde) values ('P7 Manuell', 'InfraGo') returning id`);

// (1) Remontée AUTOMATIQUE avec Vorschlag de Zuordnung (§20).
const KPa = await wert(`insert into public.kosten_positionen (kategorie, betrag, datum, baustelle_id, verteilungsregel) values ('verpflegung', 200.00, date '${T7}', '${BP7}', 'direkt') returning id`);
await erwarte("kosten_position → Vorschlag de Zuordnung créé automatiquement",
  `select count(*) from public.kosten_zuordnungen where kosten_position_id = $1`, [KPa], 1);
await erwarte("… statut initial = vorschlag (à prüfen)",
  `select status from public.kosten_zuordnungen where kosten_position_id = $1`, [KPa], "vorschlag");
await erwarte("… Vorschlag-Baustelle = celle référencée par le coût",
  `select vorschlag_baustelle_id = $2 from public.kosten_zuordnungen where kosten_position_id = $1`, [KPa, BP7], "true");
const ZUa = await wert(`select id from public.kosten_zuordnungen where kosten_position_id = '${KPa}'`);

// (2) Le Statistiker ACCEPTE le Vorschlag → sonstige alimenté par delta.
await als("statistiker", U.stat);
await db.query(`select public.kosten_zuordnung_bestaetigen($1, 'req-zu-a')`, [ZUa]);
await alsServer();
await erwarte("bestätigen → statut bestaetigt + ziel = Vorschlag",
  `select status = 'bestaetigt' and ziel_baustelle_id = $2 from public.kosten_zuordnungen where id = $1`, [ZUa, BP7], "true");
await erwarte("agg_kosten_baustelle.sonstige alimenté (200.00)",
  `select sonstige from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`, [BP7], "200.00");

// (3) Refuser le Vorschlag et zuordnen MANUELLEMENT une autre Baustelle (§20).
const KPb = await wert(`insert into public.kosten_positionen (kategorie, betrag, datum, verteilungsregel) values ('leasing', 90.00, date '${T7}', 'direkt') returning id`);
const ZUb = await wert(`select id from public.kosten_zuordnungen where kosten_position_id = '${KPb}'`);
await erwarte("coût global → Vorschlag = Pauschal (vorschlag_baustelle null)",
  `select vorschlag_baustelle_id is null from public.kosten_zuordnungen where id = $1`, [ZUb], "true");
await als("statistiker", U.stat);
// 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (renvoi #26) : la RPC prend désormais du TEXTE
// (migration 20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql). L'appel
// ci-dessous est INCHANGÉ, et c'est là la mesure : les deux uuid partent d'ici
// en paramètres non typés — donc en texte — et la fonction les reconnaît puis
// les caste. Ce que l'ancienne signature acceptait, la neuve l'accepte encore.
await db.query(`select public.kosten_zuordnung_manuell($1, $2, 'req-zu-b')`, [ZUb, BP7b]);
await alsServer();
await erwarte("manuell → ziel = Baustelle choisie + sonstige sur CETTE Baustelle",
  `select sonstige from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`, [BP7b], "90.00");

// (4) bestätigen puis ablehnen → delta retiré proprement (pauschal).
const KPc = await wert(`insert into public.kosten_positionen (kategorie, betrag, datum, baustelle_id, verteilungsregel) values ('psa_kleidung', 60.00, date '${T7}', '${BP7}', 'direkt') returning id`);
const ZUc = await wert(`select id from public.kosten_zuordnungen where kosten_position_id = '${KPc}'`);
await als("statistiker", U.stat);
await db.query(`select public.kosten_zuordnung_bestaetigen($1, 'req-zu-c1')`, [ZUc]);
await alsServer();
await erwarte("2e coût bestätigt sur BP7 → sonstige cumulé (260.00)",
  `select sonstige from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`, [BP7], "260.00");
await als("statistiker", U.stat);
await db.query(`select public.kosten_zuordnung_ablehnen($1, 'req-zu-c2')`, [ZUc]);
await alsServer();
await erwarte("ablehnen → delta retiré (retour à 200.00, coût pauschalisé)",
  `select sonstige from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`, [BP7], "200.00");

// (5) Lohn qui remonte (delta RPC, appelé par le module Lohn en prod).
await db.query(`select public.agg_kosten_baustelle_delta($1, date '${T7}', 1000.00, 0, 0, 0, 0)`, [BP7]);
await erwarte("agg_kosten_baustelle.lohn alimenté par delta (1000.00)",
  `select lohn from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`, [BP7], "1000.00");

// (6) Kraftstoff je Baustelle : Anfrage genehmigt liée à une Schicht → CETTE
//     Baustelle (§64) ; une Besondere Fahrt ne touche PAS l'agg par chantier.
const SP7 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis) values ('${BP7}', date '${T7}', '08:00', '16:00') returning id`);
const AP7 = await wert(`insert into public.kraftstoff_anfragen (mitarbeiter_id, schicht_id, betrag_vorschlag) values ('${M1}', '${SP7}', 48.00) returning id`);
await db.query(`update public.kraftstoff_anfragen set status = 'angenommen', betrag_freigegeben = 50.00 where id = $1`, [AP7]);
await erwarte("Anfrage genehmigt liée à un Schicht → kraftstoff je Baustelle (50.00)",
  `select kraftstoff from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`, [BP7], "50.00");
const AP7b = await wert(`insert into public.kraftstoff_anfragen (mitarbeiter_id, besonderheit, besonderheit_grund, betrag_vorschlag) values ('${M1}', true, 'Material holen', 30.00) returning id`);
await db.query(`update public.kraftstoff_anfragen set status = 'angenommen', betrag_freigegeben = 30.00 where id = $1`, [AP7b]);
await erwarte("Besondere Fahrt → PAS d'imputation directe à une Baustelle (verbucht_bs_id null)",
  `select verbucht_bs_id is null from public.kraftstoff_anfragen where id = $1`, [AP7b], "true");

// (7) Erlös : Rechnung-Zuordnung confirmée → agg.erloes (rentabilité auto).
const RP7 = await wert(`insert into public.rechnungen (nummer, betrag, datum, kunde, quelle) values ('P7-2000', 2000.00, date '${T7}', 'InfraGo', 'manuell') returning id`);
const RZ7 = await wert(`insert into public.rechnung_zuordnungen (rechnung_id, baustelle_id, typ) values ('${RP7}', '${BP7}', 'manuell') returning id`);
await erwarte("Zuordnung Rechnung non confirmée → pas encore d'Erlös",
  `select coalesce((select erloes from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'), 0)`, [BP7], "0.00");
await db.query(`update public.rechnung_zuordnungen set bestaetigt_am = now(), bestaetigt_von = $2 where id = $1`, [RZ7, U.lnman]);
await erwarte("Rechnung confirmée par le LN-Manager → Erlös du chantier (2000.00)",
  `select erloes from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`, [BP7], "2000.00");

// (8) Vue rentabilité : plus/minus + Pauschal-Umlage cohérents (§20/§64).
// 04.11.2026 · décision du propriétaire Q7 (migration 20261104100000) : la vue n'est lue par aucun chemin client (la Statistik calcule dans statistik/logic.js) → fermée au client. La vue filtre selon le profil : pour vérifier son CALCUL, le banc rend le droit de lecture le temps de ces cinq lectures, puis le retire (le refus est vérifié en (9)).
await alsServer();
await db.query(`grant select on public.stats_rentabilitaet_baustelle to authenticated`);
await als("statistiker", U.stat);
await erwarte("Statistiker lit la rentabilité de BP7 (Lohn 1000)",
  `select lohn from public.stats_rentabilitaet_baustelle where baustelle_id = $1`, [BP7], "1000.00");
await erwarte("… kosten = Lohn+Kraftstoff+Material+Sonstige+Pauschal-Umlage",
  `select kosten = lohn + kraftstoff + material + sonstige + pauschal_umlage from public.stats_rentabilitaet_baustelle where baustelle_id = $1`, [BP7], "true");
await erwarte("… gewinn = Erlös − Kosten (rentabilité automatique)",
  `select gewinn = erloes - kosten from public.stats_rentabilitaet_baustelle where baustelle_id = $1`, [BP7], "true");
await erwarte("… BP7 rentable (Erlös 2000 > Kosten)",
  `select gewinn > 0 from public.stats_rentabilitaet_baustelle where baustelle_id = $1`, [BP7], "true");
await erwarte("Pauschal-Umlage (Besondere Fahrten) redistribuée & traçable (≥ 0)",
  `select pauschal_umlage >= 0 from public.stats_rentabilitaet_baustelle where baustelle_id = $1`, [BP7], "true");

await alsServer();
await db.query(`revoke all on public.stats_rentabilitaet_baustelle from authenticated`);
// (9) RLS & droits.
await als("statistiker", U.stat);
await erwarteFehler("Q7 : le Statistiker ne lit plus la vue de rentabilité en direct (REVOKE)",
  `select count(*) from public.stats_rentabilitaet_baustelle`, [], "permission denied");
await als("mitarbeiter", U.ma1);
await erwarteFehler("le MA ne lit PAS la rentabilité (Q7 : REVOKE)",
  `select count(*) from public.stats_rentabilitaet_baustelle`, [], "permission denied");
await erwarteFehler("le MA ne lit PAS la file de Zuordnung (Q7 : REVOKE)",
  `select count(*) from public.kosten_zuordnungen`, [], "permission denied");
await als("kraftstoff", U.kraft);
await erwarteFehler("un rôle non habilité ne peut pas zuordnen (42501)",
  `select public.kosten_zuordnung_bestaetigen('${ZUa}', 'req-x')`, [], "kosten.zuordnen");
await alsServer();


// ===========================================================================
// X. TEST 2 (13.08) — LA PAIE EST CLOISONNÉE PAR RÔLE, CÔTÉ SERVEUR.
//
// TEST 2 exige : « Un simple masquage frontend n'est pas suffisant. Les
// permissions doivent être appliquées côté serveur. »
//
// Cette section a d'abord ÉPINGLÉ le défaut : la policy de app_state était
// `to authenticated using (true)`, et materialwirtschaft, kraftstoff, fuhrpark
// et même mitarbeiter lisaient state:lohn. Elle prouve maintenant la
// fermeture — et surtout que les AUTORISÉS passent toujours, ce qui est la
// moitié qu'on oublie quand on ferme une porte.
// ===========================================================================
abschnitt("X. TEST 2 — app_state : la paie cloisonnée par rôle");

await alsServer();
// En production, `authenticated` et `anon` tiennent leurs GRANT du
// provisionnement Supabase (pas des migrations) — PGlite ne les a pas. On les
// pose pour reproduire FIDÈLEMENT la production : sinon on mesurerait un refus
// de GRANT là où c'est la RLS qu'on veut éprouver.
await db.query(`grant select, insert, update on public.app_state to authenticated`);
await db.query(`grant select on public.app_state to anon`);
await db.query(`insert into public.app_state (key, value) values
   ('state:lohn', '{"geheim":"salaires de tout le monde"}'),
   ('state:nachweis', '{"m1|2026-08":{}}'),
   ('state:material', '{"bewegungen":[]}'),
   ('state:qualis', '[]'),
   ('state:hinweise', '{}')
 on conflict (key) do update set value = excluded.value`);

// Le plancher : sans session, rien.
await db.query(`reset role`);
await db.query(`select set_config('request.jwt.claims', '', false)`);
await db.query(`set role anon`);
await erwarte("anon ne lit AUCUNE clé du KV",
  `select count(*) from public.app_state`, [], "0");
await alsServer();

// CE QUI EST FERMÉ : la paie, pour qui n'a pas lohn.select.
//
// Q23, tranchée par le propriétaire le 02.09.2026 — `einsatzleiter` A QUITTÉ CETTE
// LISTE, et ce n'est pas un relâchement : le Bloc 15 (mission 48) du Wortlaut
// lui promet le suivi de la paie mot pour mot, et l'écran le lui montrait déjà
// en lecture seule pendant que la base lui fermait la porte. Il LIT désormais,
// et l'invariant qui compte se déplace juste en dessous : il n'ÉCRIT PAS.
for (const r of ["materialwirtschaft", "kraftstoff", "fuhrpark", "mitarbeiter",
                 "teamleiter", "statistiker", "projektmanager"]) {
  await als(r, U.probe);
  await erwarte(`${r} ne lit PAS state:lohn`,
    `select count(*) from public.app_state where key = 'state:lohn'`, [], "0");
}
await alsServer();

// 13.09 puis 09.10 (20261009150000) : le statistiker et le projektmanager
// lisent le COUT DU TRAVAIL PAR CHANTIER, et lui seul. Le 13.09 le leur avait
// donne par `lohn.select`, qui ouvrait aussi les bulletins (le rouge du dessus).
await db.query(`insert into public.app_state (key, value) values
   ('state:lohnkosten', '{"2026-10":{"BS Mannheim":1072020}}')
 on conflict (key) do update set value = excluded.value`);
for (const r of ["statistiker", "projektmanager"]) {
  await als(r, U.probe);
  await erwarte(`${r} lit state:lohnkosten (sommes par chantier)`,
    `select count(*) from public.app_state where key = 'state:lohnkosten'`, [], "1");
  await erwarte(`${r} ne lit PAS state:nachweis`,
    `select count(*) from public.app_state where key = 'state:nachweis'`, [], "0");
  await erwarte(`${r} ne porte pas lohn.select`, `select public.authorize('lohn.select')`, [], "false");
  await erwarte(`${r} n'écrit pas state:lohnkosten`, `select public.app_state_schreibbar('state:lohnkosten')`, [], "false");
}
await als("mitarbeiter", U.ma1);
await erwarte("un mitarbeiter ne lit PAS state:lohnkosten",
  `select count(*) from public.app_state where key = 'state:lohnkosten'`, [], "0");
await als("einsatzleiter", U.probe);
await erwarte("l'Einsatzleitung (lohn.select) lit toujours state:lohnkosten",
  `select count(*) from public.app_state where key = 'state:lohnkosten'`, [], "1");
await alsServer();

// Q23 — L'EINSATZLEITUNG LIT LA PAIE ET NE L'ÉCRIT PAS. Les deux moitiés se
// tiennent : sans la seconde, donner la lecture aurait donné l'écriture par la
// même porte, puisque jusqu'au 02.09 une seule permission gouvernait les deux.
await als("einsatzleiter", U.probe);
await erwarte("einsatzleiter LIT state:lohn (Bloc 15, Q23)",
  `select count(*) from public.app_state where key = 'state:lohn'`, [], "1");
await erwarte("einsatzleiter n'ÉCRIT PAS la paie",
  `select public.app_state_schreibbar('state:lohn')`, [], "false");
await erwarte("einsatzleiter n'écrit pas non plus les taux horaires",
  `select public.app_state_schreibbar('state:lohnsaetze')`, [], "false");
await alsServer();
await als("lohn", U.probe);
await erwarte("le métier de la paie l'écrit toujours",
  `select public.app_state_schreibbar('state:lohn')`, [], "true");
await alsServer();

// CE QUI RESTE OUVERT, et doit le rester : le reste du KV.
await als("materialwirtschaft", U.ma1);
// DROITS-FUITES B1 (06.11.2026, 20261106120000) : state:qualis se lit par sa part (U.ma1 est un compte
// Mitarbeiter) — l'exemple du KV resté ouvert devient state:hinweise.
await erwarte("… mais il lit toujours state:hinweise (on n'a fermé que la paie)",
  `select count(*) from public.app_state where key = 'state:hinweise'`, [], "1");
// r35 (27.10.2026, 20261029180600) : state:material, le MA ne le lit plus en
// entier — seulement sa projection (ses mouvements ; ceux des autres sans personne).
await erwarte("r35 — state:material : le MA ne lit plus la ligne entière",
  `select count(*) from public.app_state where key = 'state:material'`, [], "0");
await erwarte("r35 — state:material : le MA lit sa projection",
  `select (public.app_state_eigen_lesen('state:material') ->> 'value') is not null`, [], "true");
await alsServer();

// LES AUTORISÉS PASSENT — la moitié qu'on oublie en fermant une porte.
for (const r of ["lohn", "geschaeftsfuehrung", "administrator"]) {
  await als(r, U.probe);
  await erwarte(`${r} lit state:lohn (son métier)`,
    `select count(*) from public.app_state where key = 'state:lohn'`, [], "1");
  await erwarte(`${r} lit aussi state:nachweis`,
    `select count(*) from public.app_state where key = 'state:nachweis'`, [], "1");
}
await alsServer();

// L'ÉCRITURE suit la lecture : protéger l'une en laissant l'autre serait pire
// que de ne rien faire — on pourrait écraser une paie sans l'avoir lue.
await als("mitarbeiter", U.ma1);
// Sous RLS, un UPDATE dont la ligne est invisible ne LÈVE PAS d erreur : il
// ne touche AUCUNE ligne. C est la vraie propriete de securite — la donnee ne
// bouge pas — et c est elle qu on assertit, plutot qu une exception que
// Postgres ne produit pas.
await erwarteAffected("un mitarbeiter ecrit state:lohn : 0 ligne touchee",
  `update public.app_state set value = '{"pirate":1}' where key = 'state:lohn'`, [], 0);
await alsServer();
await erwarte("… et la valeur est intacte",
  `select value::text like '%salaires%' from public.app_state where key = 'state:lohn'`, [], "true");
await als("mitarbeiter", U.ma1);
await alsServer();


// ===========================================================================
// Y. LES TROIS MIGRATIONS DU 03.09.2026 — Q13, Q15, RENVOI #26.
//
// 03.09.2026 — LE PROPRIÉTAIRE TRANCHE : « toutes les questions ont comme réponse ta
// recommandation … et tu implémentes tout ». Trois fichiers sont nés :
//   · 20260903090000_q13_drei_profile_rechte.sql
//   · 20260903091000_q15_lohnsatz_select.sql
//   · 20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql
//
// Cette section les éprouve des DEUX côtés (Wortlaut 177) : ce qui est donné
// est donné, ce qui reste fermé reste fermé — puis elle les REJOUE, fichier
// par fichier, pour prouver qu'une seconde application ne change rien. Une
// migration qui n'est pas idempotente ne se découvre pas au premier passage :
// elle se découvre le jour où quelqu'un la rejoue.
// ===========================================================================
abschnitt("Y. 03.09.2026 — Q13 (trois profils), Q15 (taux horaires), renvoi #26 (RPC texte)");

await alsServer();

// --- L'INVENTAIRE, NOMMÉ (jamais recopié) --------------------------------
// La leçon des n°53/109/120/121 tient : un nombre ne dit pas CE QUI a bougé.
// On nomme donc les trois fichiers ; le COMPTE, lui, est le contrat de la
// garde (scripts/v10/balayage/migrations-wache.mjs, dépôt ↔ base) : il passe
// de 54 à 57 ce matin, et cette ligne est l'endroit où il se relit.
{
  const alle = (await readdir(MIGRATIONS)).filter((f) => f.endsWith(".sql")).sort();
  for (const f of ["20260903090000_q13_drei_profile_rechte.sql",
                   "20260903091000_q15_lohnsatz_select.sql",
                   "20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql"]) {
    if (alle.includes(f)) ok(`migration présente au dépôt : ${f}`);
    else ko(`migration ABSENTE du dépôt : ${f}`);
  }
  // Le 03.09 le compte etait 57 ; il en vient chaque semaine. Ce qui tient
  // encore est qu'aucune n'a disparu.
  if (alle.length >= 57) ok(`le dépôt porte ${alle.length} migrations (aucune des 57 du 03.09 n'a disparu)`);
  else ko(`le dépôt porte ${alle.length} migrations — moins que les 57 du 03.09`);
}

// --- Q13 : LE MIROIR EXACT DE CE QUE L'APP MONTRE DÉJÀ --------------------
// Les trois profils comptaient ZÉRO ligne (dit en clair par la migration
// 20260903031700). Ils en comptent désormais 3, 4 et 3 — nommées.
// Depuis, d'autres missions leur ont donne d'autres lectures (Dokumentation,
// Einsatzsteuerung...) : le banc tient que celles du 03.09 sont TOUJOURS LA.
const Q13_RECHTE = {
  unterkunft: ["mitarbeiter.select", "plan.select", "presence.select"],
  fahrgemeinschaft: ["fuhrpark.select", "mitarbeiter.select", "plan.select", "presence.select"],
  projektmanager: ["mitarbeiter.select", "plan.select", "rentabilitaet.select"],
};
for (const [rolle, rechte] of Object.entries(Q13_RECHTE)) {
  await erwarte(`Q13 — ${rolle} : ses permissions du 03.09 sont toujours portées`,
    `select coalesce(string_agg(permission, ',' order by permission), '')
       from public.role_permissions where rolle = $1 and permission = any($2::text[])`,
    [rolle, rechte], rechte.join(","));
}

// L'AUTRE CÔTÉ — ce que Q13 ne donne JAMAIS. C'est la moitié qu'on oublie
// quand on ouvre une porte : nommer ce qui reste fermé.
await erwarte("Q13 — aucun des trois n'approche la paie (lohn/lohnsatz/verwaltung/personal)",
  `select count(*) from public.role_permissions
    where rolle in ('unterkunft','fahrgemeinschaft','projektmanager')
      and (permission like 'lohn%' or permission = 'verwaltung.write'
           or permission = 'personal.select')`, [], "0");
await erwarte("Q13 — aucun des trois n'ÉCRIT le planning ni les chantiers",
  `select count(*) from public.role_permissions
    where rolle in ('unterkunft','fahrgemeinschaft','projektmanager')
      and permission in ('plan.write','plan.anlegen','baustellen.write',
                         'presence.write','mitarbeiter.write','kosten.zuordnen')`, [], "0");
// Et les trois lisent bien le planning sous leur propre JWT (le droit sert).
for (const r of ["unterkunft", "fahrgemeinschaft", "projektmanager"]) {
  await als(r, U.probe);
  await erwarte(`Q13 — ${r} lit le planning (authorize plan.select)`,
    `select public.authorize('plan.select')`, [], "true");
  await erwarte(`Q13 — ${r} ne lit PAS la paie (authorize lohn.select)`,
    `select public.authorize('lohn.select')`, [], "false");
}
await alsServer();

// --- Q15 : LA PAIE À DEUX ÉTAGES -----------------------------------------
// `state:lohnsaetze` (les taux horaires, nés du n°370 le 28.08) tombe dans le
// LIKE `state:lohn%` : il était donc servi par `lohn.select`, que Q23 a donné
// à l'Einsatzleitung le 02.09 pour le SUIVI. Q15 pose l'étage manquant.
await db.query(`insert into public.app_state (key, value) values
   ('state:lohnsaetze', '{"stundensatz":{"m1":18.50}}')
 on conflict (key) do update set value = excluded.value`);

// 01.10 (20261001120200, ordre de le propriétaire) : le Qualitaetsmanagement s'y ajoute.
// 27.10.2026 (W4 030300, Rollen-Prüfung A5, coordination citant l'Inhaber :
// « QM nur lesend ohne € ») : il en ressort — les taux restent aux trois rôles.
await erwarte("Q15 — lohnsatz.select : les trois rôles (QM retiré le 27.10, A5)",
  `select coalesce(string_agg(rolle::text, ',' order by rolle::text), '')
     from public.role_permissions where permission = 'lohnsatz.select'`, [],
  "administrator,geschaeftsfuehrung,lohn");

await als("einsatzleiter", U.probe);
await erwarte("Q15 — l'Einsatzleitung GARDE le suivi (state:lohn lisible, Q23 intacte)",
  `select count(*) from public.app_state where key = 'state:lohn'`, [], "1");
await erwarte("Q15 — … et le nachweis (les euros du suivi, Bloc 15)",
  `select public.app_state_lesbar('state:nachweis')`, [], "true");
await erwarte("Q15 — mais elle ne lit PAS les taux horaires",
  `select public.app_state_lesbar('state:lohnsaetze')`, [], "false");
await erwarte("Q15 — … et la ligne ne lui parvient pas (RLS, 0 ligne, pas une erreur)",
  `select count(*) from public.app_state where key = 'state:lohnsaetze'`, [], "0");
await erwarte("Q15 — elle ne les écrit pas davantage (inchangé depuis Q23)",
  `select public.app_state_schreibbar('state:lohnsaetze')`, [], "false");
await alsServer();

for (const r of ["lohn", "geschaeftsfuehrung", "administrator"]) {
  await als(r, U.probe);
  await erwarte(`Q15 — ${r} lit les taux horaires (rien ne lui est retiré)`,
    `select count(*) from public.app_state where key = 'state:lohnsaetze'`, [], "1");
  await erwarte(`Q15 — ${r} les écrit toujours (lohn.write, inchangé)`,
    `select public.app_state_schreibbar('state:lohnsaetze')`, [], "true");
}
await alsServer();
for (const r of ["teamleiter", "statistiker", "verwaltung", "mitarbeiter",
                 "unterkunft", "fahrgemeinschaft", "projektmanager"]) {
  await als(r, U.probe);
  await erwarte(`Q15 — ${r} ne lit pas les taux horaires`,
    `select public.app_state_lesbar('state:lohnsaetze')`, [], "false");
}
await alsServer();
// Ce qui reste ouvert doit rester ouvert : le KV hors paie, hors Personalakte.
await als("unterkunft", U.ma1);
await erwarte("Q15 — … et le reste du KV reste lisible (on n'a fermé que les taux)",
  `select public.app_state_lesbar('state:hinweise')`, [], "true");   // DROITS-FUITES B1 : state:qualis → sa part
await alsServer();

// --- RENVOI #26 : LA RPC ACCEPTE CE QUE L'APPLICATION ENVOIE --------------
// L'appelant (src/modules/statistik/repository.js:250) envoie une clef de KV
// (« kp-1 ») et un NOM de chantier (« Karlsruhe Gbf »). L'ancienne signature
// attendait deux uuid : elle ne pouvait que refuser, avant même son corps.
// On lit les TYPES seuls (pg_get_function_identity_arguments imprime aussi les
// noms des paramètres selon la version) : c'est le type qui décide qui peut
// appeler, et c'est lui seul qu'on assertit.
const SIG26 = `select coalesce(string_agg(s.sig, ' | ' order by s.sig), '') from (
    select (select string_agg(format_type(u.t, null), ', ' order by u.ord)
              from unnest(p.proargtypes) with ordinality as u(t, ord)) as sig
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'kosten_zuordnung_manuell') s`;
await erwarte("#26 — une seule signature, en texte (l'ancienne (uuid, uuid, text) est déposée ;\n"
  + "        pas de surcharge non plus : PostgREST doit pouvoir choisir sa fonction)",
  SIG26, [], "text, text, text");

const BS26 = await wert(`insert into public.baustellen (name, source_key) values ('Karlsruhe Gbf', 'bs-26') returning id`);
const KP26 = await wert(`insert into public.kosten_positionen (kategorie, betrag, datum, verteilungsregel, source_key)
   values ('steuern', 120.00, date '${T7}', 'direkt', 'kp-1') returning id`);
await als("statistiker", U.stat);
await db.query(`select public.kosten_zuordnung_manuell('kp-1', 'Karlsruhe Gbf', 'req-26-a')`);
await alsServer();
await erwarte("#26 — « kp-1 » + « Karlsruhe Gbf » (texte) → Zuordnung manuelle posée",
  `select status::text from public.kosten_zuordnungen where kosten_position_id = $1`, [KP26], "manuell");
await erwarte("#26 — … sur LE chantier nommé, pas un autre",
  `select ziel_baustelle_id = $2 from public.kosten_zuordnungen where kosten_position_id = $1`,
  [KP26, BS26], "true");
await erwarte("#26 — … et les 120 € atterrissent sur CE chantier (agg.sonstige)",
  `select sonstige from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`,
  [BS26], "120.00");
await erwarte("#26 — la trace existe (event_log : qui a déplacé quel euro, et vers où)",
  `select count(*) from public.event_log where typ = 'kosten.zuordnung_manuell'
     and ref_id = (select id from public.kosten_zuordnungen where kosten_position_id = $1)`,
  [KP26], "1");

// ELLE REFUSE PLUTÔT QUE DE DEVINER — la moitié prudente du renvoi.
const KP26b = await wert(`insert into public.kosten_positionen (kategorie, betrag, datum, verteilungsregel, source_key)
   values ('leasing', 40.00, date '${T7}', 'direkt', 'kp-2') returning id`);
await als("statistiker", U.stat);
await erwarteFehler("#26 — un nom de chantier inconnu est REFUSÉ (rien n'est inventé)",
  `select public.kosten_zuordnung_manuell('kp-2', 'Chantier qui n''existe pas', 'req-26-b')`,
  [], "nicht gefunden");
await erwarteFehler("#26 — une clef de KV inconnue est REFUSÉE",
  `select public.kosten_zuordnung_manuell('kp-999', 'Karlsruhe Gbf', 'req-26-c')`,
  [], "nicht gefunden");
await alsServer();
// 12.09 (20260912300000, « une Baustelle est son nom ») : le jumeau ne peut
// plus naitre, la base le refuse. Le tirage au sort que #26 refusait n'a plus
// de terrain.
await erwarteFehler("#26 — deux chantiers vivants du même nom : la base refuse le second",
  `insert into public.baustellen (name, source_key) values ('Karlsruhe Gbf', 'bs-26-zwilling')`,
  [], "baustellen_name_lebend_unique");
await erwarte("#26 — … et kp-2 est resté au Vorschlag (aucune écriture au passage)",
  `select status::text from public.kosten_zuordnungen where kosten_position_id = $1`, [KP26b], "vorschlag");
// La garde de rôle n'a pas bougé avec la signature.
await als("kraftstoff", U.kraft);
await erwarteFehler("#26 — un rôle sans kosten.zuordnen reste refusé (42501)",
  `select public.kosten_zuordnung_manuell('kp-2', 'Karlsruhe Gbf', 'req-26-e')`, [], "kosten.zuordnen");
await alsServer();

// --- LA DOUBLE APPLICATION ------------------------------------------------
// On rejoue les trois fichiers tels quels. Une migration idempotente ne dit
// rien de neuf au second passage : ni erreur, ni ligne en double, ni verdict
// changé. On remesure donc APRÈS, sur les mêmes questions.
const vorRejeu = {
  q13: await wert(`select count(*) from public.role_permissions
                    where rolle in ('unterkunft','fahrgemeinschaft','projektmanager')`),
  q15: await wert(`select count(*) from public.role_permissions where permission = 'lohnsatz.select'`),
};
{
  let rejeuFehler = 0;
  for (const f of ["20260903090000_q13_drei_profile_rechte.sql",
                   "20260903091000_q15_lohnsatz_select.sql",
                   "20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql"]) {
    try {
      await db.exec(await readFile(path.join(MIGRATIONS, f), "utf8"));
    } catch (e) {
      rejeuFehler++;
      ko(`seconde application de ${f}`, e);
    }
  }
  if (!rejeuFehler) ok("les trois migrations du 03.09 se rejouent sans une erreur");
}
await erwarte("double application — Q13 : autant de lignes qu'avant, pas le double",
  `select count(*) from public.role_permissions
    where rolle in ('unterkunft','fahrgemeinschaft','projektmanager')`, [], vorRejeu.q13);
await erwarte("double application — Q15 : autant de porteurs de lohnsatz.select qu'avant",
  `select count(*) from public.role_permissions where permission = 'lohnsatz.select'`, [], vorRejeu.q15);
await erwarte("double application — #26 : toujours UNE seule signature, en texte",
  `select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'kosten_zuordnung_manuell'`, [], "1");
await als("einsatzleiter", U.probe);
await erwarte("double application — l'Einsatzleitung ne lit toujours pas les taux",
  `select public.app_state_lesbar('state:lohnsaetze')`, [], "false");
await erwarte("double application — … et garde toujours le suivi",
  `select public.app_state_lesbar('state:lohn')`, [], "true");
await alsServer();
await erwarte("double application — la Zuordnung de kp-1 n'a pas bougé",
  `select ziel_baustelle_id = $2 from public.kosten_zuordnungen where kosten_position_id = $1`,
  [KP26, BS26], "true");
await erwarte("double application — et les 120 € ne sont pas comptés deux fois",
  `select sonstige from public.agg_kosten_baustelle where baustelle_id = $1 and tag = date '${T7}'`,
  [BS26], "120.00");


// ---------------------------------------------------------------------------
// A01 — authenticated n'exécute plus les helpers internes ni les triggers
// (20261026100000). Négatifs : un salarié connecté est refusé AU GRANT.
// Positifs : les RPC du frontend et les prédicats RLS restent ouverts, et les
// triggers continuent de tourner sous authenticated.
// ---------------------------------------------------------------------------
abschnitt("A01 — helpers internes fermés à authenticated");
await als("mitarbeiter", U.ma1);
for (const [bez, sql] of [
  ["agg_ma_stunden_delta (+600 min chez un autre)",
    `select public.agg_ma_stunden_delta('${U.tl}'::uuid, current_date, 600, 1)`],
  ["agg_kosten_baustelle_delta (+12 345 €)",
    `select public.agg_kosten_baustelle_delta(gen_random_uuid(), current_date, 0, 0, 0, 12345, 0)`],
  ["zuweisung_antwort_anwenden (répondre pour autrui)",
    `select public.zuweisung_antwort_anwenden(gen_random_uuid(), 'bestaetigt', null, 'app', now(), null)`],
  ["rpc_schicht_antwort (porte interne de schicht_bestaetigen)",
    `select public.rpc_schicht_antwort(gen_random_uuid(), 'bestaetigt', null, 'x', 'x')`],
  ["log_event (type d'événement arbitraire)",
    `select public.log_event('a01.fake', 'schichten', null, '{}'::jsonb, null)`],
  ["event_log_partitionen_vorbereiten (partitions)",
    `select public.event_log_partitionen_vorbereiten(24)`],
  ["ln_anfordern (écrit un LN sans contrôle)",
    `select public.ln_anfordern(gen_random_uuid(), 'a01')`],
  ["erinnerungen_verarbeiten (notifie des gens réels)",
    `select public.erinnerungen_verarbeiten()`],
  ["verlauf_schreiben",
    `select public.verlauf_schreiben('x','x','x','x','x','x','x','x',null,'{}'::jsonb,false,null)`],
]) {
  await erwarteFehler(`A01 : authenticated refusé — ${bez}`, sql, [], "permission denied");
}
await alsServer();
await erwarte("A01 : aucune fonction trigger de public n'est exécutable par authenticated",
  `select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prorettype = 'trigger'::regtype
      and has_function_privilege('authenticated', p.oid, 'EXECUTE')`, [], 0);
await erwarte("A01 : service_role garde log_event",
  `select has_function_privilege('service_role', 'public.log_event(text,text,uuid,jsonb,text)', 'EXECUTE')`, [], "true");
await als("mitarbeiter", U.ma1);
await erwarte("A01 : RPC frontend toujours ouverte — eigene_mitarbeiter_id()",
  `select count(*) from (select public.eigene_mitarbeiter_id()) x`, [], 1);
await erwarte("A01 : prédicat RLS toujours ouvert — app_state_lesbar()",
  `select public.app_state_lesbar('state:lohnsaetze') is not null`, [], "true");
for (const f of ["schicht_bestaetigen", "plan_woche_lesen", "glocke_senden", "tankbeleg_einreichen", "ln_einreichen"]) {
  await erwarte(`A01 : authenticated garde EXECUTE sur ${f}`,
    `select bool_and(has_function_privilege('authenticated', p.oid, 'EXECUTE'))
       from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = $1`, [f], "true");
}
await alsServer();

// ---------------------------------------------------------------------------
// E01 (26.10) — le backfill remplace les Zuweisungen d'une Schicht en UNE
// transaction : version attendue, tout ou rien, bilan.
// ---------------------------------------------------------------------------
abschnitt("E01 — backfill_zuweisungen_ersetzen : atomique");
{
  await alsServer();
  const bst = await wert(`insert into public.baustellen (name) values ('E01 Probe') returning id`);
  const sch = await wert(`insert into public.schichten (baustelle_id, datum) values ($1, date '2026-11-02') returning id`, [bst]);
  await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SIPO')`, [sch, M1]);
  const ver = await wert(`select version from public.schichten where id = $1`, [sch]);
  const zeilen = (arr) => JSON.stringify(arr);
  const zw = async () => wert(`select string_agg(mitarbeiter_id::text || ':' || coalesce(funktion, ''), ',' order by mitarbeiter_id) from public.zuweisungen where schicht_id = $1`, [sch]);
  const vorher = await zw();

  await erwarteFehler("version attendue périmée → refus, rien supprimé",
    `select public.backfill_zuweisungen_ersetzen($1, $2::jsonb, $3)`, [sch, zeilen([{ mitarbeiter_id: M2, funktion: "SAKRA" }]), ver + 99], "modifiée pendant le backfill");
  await erwarte("… Zuweisungen intactes après refus de version", `select ${"$"}2::text = coalesce((select string_agg(mitarbeiter_id::text || ':' || coalesce(funktion, ''), ',' order by mitarbeiter_id) from public.zuweisungen where schicht_id = ${"$"}1), '')`, [sch, vorher], "true");

  await erwarteFehler("ligne invalide (MA inexistant) au milieu → tout annulé",
    `select public.backfill_zuweisungen_ersetzen($1, $2::jsonb, $3)`,
    [sch, zeilen([{ mitarbeiter_id: M2, funktion: "SAKRA" }, { mitarbeiter_id: "00000000-0000-4000-8000-0000000000ff" }]), ver]);
  await erwarte("… la suppression est annulée avec l'insertion (zéro perte)", `select count(*) from public.zuweisungen where schicht_id = $1 and mitarbeiter_id = $2`, [sch, M1], 1);

  const r = js(await un(`select public.backfill_zuweisungen_ersetzen($1, $2::jsonb, $3) as r`,
    [sch, zeilen([{ mitarbeiter_id: M2, funktion: "SAKRA", status: "bestaetigt", bestaetigte_version: 1 }, { mitarbeiter_id: M1, mit_auto: true }]), ver]));
  if (r.geloescht === 1 && r.eingefuegt === 2) ok("remplacement : bilan rendu (1 supprimée, 2 insérées)");
  else ko(`remplacement : bilan inattendu ${JSON.stringify(r)}`);
  await erwarte("… les nouvelles Zuweisungen sont là", `select count(*) from public.zuweisungen where schicht_id = $1`, [sch], 2);
  await erwarte("… statut et mit_auto repris", `select count(*) from public.zuweisungen where schicht_id = $1 and ((mitarbeiter_id = $2 and status = 'bestaetigt') or (mitarbeiter_id = $3 and mit_auto))`, [sch, M2, M1], 2);
  const r0 = js(await un(`select public.backfill_zuweisungen_ersetzen($1, '[]'::jsonb) as r`, [sch]));
  if (r0.geloescht === 2 && r0.eingefuegt === 0) ok("liste vide → la Schicht se vide (KV = vérité), bilan 2/0");
  else ko(`liste vide : bilan inattendu ${JSON.stringify(r0)}`);
  await erwarte("droit : authenticated n'exécute pas la RPC du backfill",
    `select has_function_privilege('authenticated', 'public.backfill_zuweisungen_ersetzen(uuid, jsonb, integer)', 'EXECUTE')`, [], "false");
  await erwarte("droit : service_role l'exécute",
    `select has_function_privilege('service_role', 'public.backfill_zuweisungen_ersetzen(uuid, jsonb, integer)', 'EXECUTE')`, [], "true");
  await db.query(`delete from public.schichten where id = $1`, [sch]);
  await db.query(`delete from public.baustellen where id = $1`, [bst]);
}

// ---------------------------------------------------------------------------
// EXT-33 · E01 (28.10, Koordinator #20/6) — le backfill écrit UNE SEMAINE en
// UNE transaction (20261030400000) : Schichten, Zuweisungen et sortie des
// Schichten disparues — tout ou rien. Rouge sans la migration.
// ---------------------------------------------------------------------------
abschnitt("EXT-33 E01 — backfill_woche_ersetzen : une semaine, une transaction");
{
  await alsServer();
  await erwarte("la RPC existe et service_role l'exécute",
    `select coalesce((select has_function_privilege('service_role', p.oid, 'EXECUTE') from pg_proc p
       join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'backfill_woche_ersetzen'), false)`, [], "true");
  const T = "ext33w45";
  const bst = await wert(`insert into public.baustellen (name) values ('EXT33 E01 Woche') returning id`);
  const s0 = await wert(`insert into public.schichten (source_key, baustelle_id, datum, von) values ('plan:${T}:b0:t0', $1, date '2026-11-02', time '07:00') returning id`, [bst]);
  const s6 = await wert(`insert into public.schichten (source_key, baustelle_id, datum) values ('plan:${T}:b0:t6', $1, date '2026-11-08') returning id`, [bst]);
  await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SIPO')`, [s0, M1]);
  const schicht = (d, von, z) => ({ source_key: `plan:${T}:b0:t${d}`, baustelle_id: bst, datum: `2026-11-0${2 + d}`,
    von, bis: null, typ: null, status: "geplant", kritisch: false, notiz: null, zuweisungen: z });
  const woche = (arr) => JSON.stringify(arr);
  const stand = async () => wert(`select string_agg(s.source_key || '@' || coalesce(s.von::text, '-') || '#' || coalesce((select string_agg(z.mitarbeiter_id::text, '+' order by z.mitarbeiter_id) from public.zuweisungen z where z.schicht_id = s.id), ''), ',' order by s.source_key)
    from public.schichten s where s.source_key like 'plan:${T}:%'`);
  const vorher = await stand();

  // Lundi : nouvel horaire + nouveau MA ; mardi : un MA inexistant → la semaine ENTIÈRE est annulée.
  await erwarteFehler("une Zuweisung invalide le mardi → refus",
    `select public.backfill_woche_ersetzen($1, $2::jsonb)`,
    [T, woche([schicht(0, "06:00", [{ mitarbeiter_id: M2, funktion: "SAKRA" }]), schicht(1, "08:00", [{ mitarbeiter_id: "00000000-0000-4000-8000-0000000000ff" }])])]);
  await erwarte("… lundi garde son horaire et ses Zuweisungen, mardi n'existe pas, dimanche n'est pas sorti (tout ou rien)",
    `select $1::text = coalesce((select string_agg(s.source_key || '@' || coalesce(s.von::text, '-') || '#' || coalesce((select string_agg(z.mitarbeiter_id::text, '+' order by z.mitarbeiter_id) from public.zuweisungen z where z.schicht_id = s.id), ''), ',' order by s.source_key)
       from public.schichten s where s.source_key like 'plan:${T}:%'), '')`, [vorher], "true");

  await erwarteFehler("une clé d'une AUTRE semaine → refus",
    `select public.backfill_woche_ersetzen($1, $2::jsonb)`,
    [T, woche([{ ...schicht(0, "06:00", []), source_key: "plan:autre:b0:t0" }])], "hors de la semaine");

  // K4-BACKFILL-SICHER (20261031099400) : sans p_loeschen, le dimanche absent
  // du KV RESTE (compté « fehlend ») ; seul p_loeschen = true le sort, après photo.
  let r0;
  try {
    r0 = js(await un(`select public.backfill_woche_ersetzen($1, $2::jsonb) as r`,
      [T, woche([schicht(0, "07:00", [{ mitarbeiter_id: M1, funktion: "SIPO" }])])]));
  } catch (e) { r0 = { fehler: e.message }; }
  if (r0.fehlend === 1 && r0.entfernt === 0 && r0.loeschen === false) ok("sans p_loeschen : dimanche compté (fehlend 1), pas sorti");
  else ko(`sans p_loeschen : bilan inattendu ${JSON.stringify(r0)}`);
  await erwarte("… dimanche existe encore", `select count(*) from public.schichten where id = $1`, [s6], 1);
  let r;
  try {
    r = js(await un(`select public.backfill_woche_ersetzen($1, $2::jsonb, true) as r`,
      [T, woche([schicht(0, "06:00", [{ mitarbeiter_id: M2, funktion: "SAKRA" }]), schicht(1, "08:00", [{ mitarbeiter_id: M1 }])])]));
  } catch (e) { r = { fehler: e.message }; }
  if (r.schichten === 2 && r.zuweisungen === 2 && r.entfernt === 1 && r.bereinigung_fk === false) ok("semaine valide : bilan 2 Schichten, 2 Zuweisungen, 1 sortie");
  else ko(`semaine valide : bilan inattendu ${JSON.stringify(r)}`);
  await erwarte("… lundi : 06:00 et M2 seul ; mardi : M1 ; dimanche sorti",
    `select count(*) from public.schichten s where s.source_key like 'plan:${T}:%'
       and ((s.source_key = 'plan:${T}:b0:t0' and s.von = time '06:00' and (select array_agg(z.mitarbeiter_id) from public.zuweisungen z where z.schicht_id = s.id) = array[$1::uuid])
         or (s.source_key = 'plan:${T}:b0:t1' and (select array_agg(z.mitarbeiter_id) from public.zuweisungen z where z.schicht_id = s.id) = array[$2::uuid]))`, [M2, M1], 2);
  await erwarte("… dimanche n'existe plus", `select count(*) from public.schichten where id = $1`, [s6], 0);
  await erwarte("… et sa photo d'avant est dans backfill_sicherungen (grund loeschen)",
    `select count(distinct tabelle) from public.backfill_sicherungen where lauf_id = $1::uuid and grund = 'loeschen'
       and ((tabelle = 'schichten' and zeile->>'id' = $2) or (tabelle = 'zuweisungen' and zeile->>'schicht_id' = $2))`, [r.lauf, s6], 1);
  await erwarte("… le même id pour lundi (upsert, pas de doublon)", `select count(*) from public.schichten where id = $1`, [s0], 1);
  await erwarte("droit : authenticated n'exécute pas la RPC de semaine",
    `select has_function_privilege('authenticated', 'public.backfill_woche_ersetzen(text, jsonb, boolean, uuid)', 'EXECUTE')`, [], "false");
  await erwarte("droit : anon non plus",
    `select has_function_privilege('anon', 'public.backfill_woche_ersetzen(text, jsonb, boolean, uuid)', 'EXECUTE')`, [], "false");
  await db.query(`delete from public.schichten where source_key like 'plan:${T}:%'`);
  await db.query(`delete from public.baustellen where id = $1`, [bst]);
}

// ---------------------------------------------------------------------------
// EXT-33 · S03 (28.10, Koordinator #20/6) — la QUITTANCE d'une écriture
// (20261030400100) : posée dans la transaction de l'écriture si la requête
// porte x-schreib-intent ; absente si l'écriture est annulée ; un en-tête
// absent ou mal formé ne gêne jamais l'écriture ; lisible par son seul auteur.
// ---------------------------------------------------------------------------
// 30.10.2026 (K05.4b) : l'AUTEUR de l'écriture était `U.planer` (einsatzplaner),
// désactivé par défaut depuis le retrait — il ne peut plus écrire app_state, et le
// bloc tombait sur un 42501 non rattrapé. C'est `U.leiter` (einsatzleiter) qui tient
// ce rôle désormais. La propriété est inchangée : la quittance n'est lisible que par
// son auteur, `U.tl` restant « l'autre compte ».
abschnitt("EXT-33 S03 — schreib_quittung : l'écriture arrivée laisse sa quittance");
{
  const I1 = "6f1c2b9e-3a4d-4e5f-8a7b-0c1d2e3f4a51", I2 = "6f1c2b9e-3a4d-4e5f-8a7b-0c1d2e3f4a52", I3 = "6f1c2b9e-3a4d-4e5f-8a7b-0c1d2e3f4a53";
  const K = "ext33:s03:probe";
  const kopf = (h) => db.query(`select set_config('request.headers', $1, false)`, [h == null ? "" : JSON.stringify(h)]);
  const alsMitClaims = async (sub) => { await alsServer(); await db.query(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub, role: "authenticated" })]); };
  const quittungen = async () => Number(await wert(`select count(*) from public.schreib_quittungen where key = $1`, [K]));
  let tabelleDa = true;
  try { await quittungen(); } catch { tabelleDa = false; }
  if (tabelleDa) ok("la table schreib_quittungen existe"); else ko("la table schreib_quittungen n'existe pas");

  await alsMitClaims(U.leiter);
  await kopf({ "x-schreib-intent": I1, "content-type": "application/json" });
  await db.query(`insert into public.app_state (key, value, version) values ($1, '{"n":1}'::jsonb, 1)`, [K]);
  await erwarte("écriture validée → quittance posée, version 1",
    `select coalesce((select version::text from public.schreib_quittungen where intent = $1), 'keine')`, [I1], "1");

  await kopf({ "x-schreib-intent": I2 });
  await db.query("begin");
  await db.query(`update public.app_state set value = '{"n":2}'::jsonb, version = 2 where key = $1`, [K]);
  await db.query("rollback");
  await erwarte("écriture annulée → AUCUNE quittance (même transaction)",
    `select count(*) from public.schreib_quittungen where intent = $1`, [I2], 0);

  const vorher = tabelleDa ? await quittungen() : 0;
  await kopf({ "x-schreib-intent": "kaputt" });
  await erwarte("en-tête mal formé : l'écriture passe quand même",
    `with u as (update public.app_state set value = '{"n":3}'::jsonb, version = 3 where key = $1 returning 1) select count(*) from u`, [K], 1);
  await kopf(null);
  await erwarte("sans en-tête : l'écriture passe",
    `with u as (update public.app_state set value = '{"n":4}'::jsonb, version = 4 where key = $1 returning 1) select count(*) from u`, [K], 1);
  if (tabelleDa && (await quittungen()) === vorher) ok("… et ni l'un ni l'autre ne pose de quittance");
  else ko("en-tête absent/mal formé : quittance inattendue ou table absente");

  await kopf({ "x-schreib-intent": I3 });
  await db.query(`update public.app_state set value = '{"n":5}'::jsonb, version = 5 where key = $1`, [K]);
  await kopf(null);

  await als("disposition", U.leiter);
  await erwarte("l'auteur demande : I3 arrivée, version 5",
    `select (public.schreib_quittung($1::uuid) ->> 'version')`, [I3], "5");
  await erwarte("… une intention inconnue : angekommen = false",
    `select (public.schreib_quittung($1::uuid) ->> 'angekommen')`, [I2], "false");
  await erwarte("l'auteur lit SES quittances (RLS)", `select count(*) from public.schreib_quittungen where key = $1`, [K], 2);
  await erwarteFehler("aucune écriture cliente dans schreib_quittungen",
    `insert into public.schreib_quittungen (intent, key, profil) values (gen_random_uuid(), 'x', $1)`, [U.leiter], "permission denied");
  await als("teamleiter", U.tl);
  await erwarte("un AUTRE compte ne voit pas ces quittances (RLS)", `select count(*) from public.schreib_quittungen where key = $1`, [K], 0);
  await erwarte("… et sa question sur I3 dit « pas arrivée »",
    `select (public.schreib_quittung($1::uuid) ->> 'angekommen')`, [I3], "false");
  await alsServer();
  await erwarte("droit : anon n'exécute pas schreib_quittung",
    `select coalesce((select has_function_privilege('anon', p.oid, 'EXECUTE') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname = 'schreib_quittung'), true)`, [], "false");
  await erwarte("droit : anon ne lit pas schreib_quittungen",
    `select coalesce((select has_table_privilege('anon', c.oid, 'SELECT') from pg_class c where c.oid = to_regclass('public.schreib_quittungen')), true)`, [], "false");
  await db.query(`delete from public.app_state where key = $1`, [K]);
  if (tabelleDa) await db.query(`delete from public.schreib_quittungen where key = $1`, [K]);
}

// ---------------------------------------------------------------------------
// D01 (26.10) — app_state_praefix_lesen : même famille que LIKE, même RLS,
// mais l'index sert sous authenticated (LIKE n'est pas leakproof).
// ---------------------------------------------------------------------------
abschnitt("D01 — app_state_praefix_lesen : index sous RLS");
{
  await alsServer();
  await db.query(`insert into public.app_state (key, value) values
    ('state:eventlog_archiv_tag_2026-10-01', '{"a":1}'), ('state:eventlog_archiv_tag_2026-10-02', '{"a":2}'),
    ('state:eventlogXarchivXtagX2026', '{"faux":1}'), ('state:eventlog_archiv', '{"kopf":1}'),
    ('state:lohn_d01', '{"geheim":1}')
    on conflict (key) do nothing`);
  for (const [rolle, uid] of [["mitarbeiter", U.ma1], ["einsatzplaner", U.planer]]) {
    await als(rolle, uid);
    for (const p of ["state:eventlog_archiv_tag_", "state:", "state:lohn"]) {
      const like = await wert(`select coalesce(string_agg(key, ',' order by key), '') from public.app_state where key like $1 || '%' and starts_with(key, $1)`, [p]);
      await erwarte(`${rolle} · préfixe ${p} : RPC = LIKE (même RLS, même famille)`,
        `select coalesce(string_agg(key, ',' order by key), '') from public.app_state_praefix_lesen($1)`, [p], like);
    }
  }
  await als("mitarbeiter", U.ma1);
  await erwarte("le joker _ n'élargit pas : la RPC rend la famille exacte",
    `select count(*) from public.app_state_praefix_lesen('state:eventlog_archiv_tag_') where key = 'state:eventlogXarchivXtagX2026'`, [], 0);
  await erwarte("p_limit borne la réponse", `select count(*) <= 1 from public.app_state_praefix_lesen('state:', 1)`, [], "true");
  await erwarte("préfixe vide → rien (jamais toute la table)", `select count(*) from public.app_state_praefix_lesen('')`, [], 0);
  await db.query(`set enable_seqscan = off`);
  const plan = (await db.query(`explain select key, value from public.app_state where key ~>=~ 'state:eventlog_archiv_tag_' and key ~<~ ('state:eventlog_archiv_tag_' || chr(1114111))`)).rows.map((r) => Object.values(r)[0]).join(" ");
  const planLike = (await db.query(`explain select key, value from public.app_state where key like 'state:eventlog\\_archiv\\_tag\\_%'`)).rows.map((r) => Object.values(r)[0]).join(" ");
  await db.query(`reset enable_seqscan`);
  if (/app_state_key_prefix_idx/.test(plan) && /Index Cond/.test(plan)) ok("sous authenticated, les bornes de motif prennent app_state_key_prefix_idx");
  else ko(`bornes de motif sans index : ${plan.slice(0, 200)}`);
  if (!/Index Cond: \(\(key ~>=~/.test(planLike)) ok("… et le LIKE, lui, ne le peut pas (filtre RLS d'abord) — le constat du 26.10");
  else ko(`LIKE prend l'index sous RLS : le constat ne tient plus (${planLike.slice(0, 200)})`);
  await alsServer();
  await erwarte("M02 : authenticated n'exécute plus event_log_partition_anlegen (DDL definer sans contrôle)",
    `select has_function_privilege('authenticated', 'public.event_log_partition_anlegen(date)', 'EXECUTE')`, [], "false");
  await erwarte("droit : anon n'exécute pas app_state_praefix_lesen",
    `select has_function_privilege('anon', 'public.app_state_praefix_lesen(text, integer)', 'EXECUTE')`, [], "false");
  await db.query(`delete from public.app_state where key in ('state:eventlog_archiv_tag_2026-10-01', 'state:eventlog_archiv_tag_2026-10-02', 'state:eventlogXarchivXtagX2026', 'state:eventlog_archiv', 'state:lohn_d01')`);
}

// ---------------------------------------------------------------------------
// A03 (26.10) — décision du Inhaber « additionner les rôles » : rôle principal +
// drole + droles, lus dans profiles à la vérification.
// ---------------------------------------------------------------------------
abschnitt("A03 — rôles additionnés, lus dans profiles");
{
  await alsServer();
  const MULTI = "00000000-0000-4000-8000-0000000000a3";
  await db.query(`insert into auth.users (id, email) values ($1, 'a03@test') on conflict do nothing`, [MULTI]);
  await db.query(`insert into public.profiles (id, email, role, rolle, drole, droles, aktiv)
    values ($1, 'a03@test', 'disposition', 'statistiker', 'statistiker', array['statistiker', 'lohn'], true)
    on conflict (id) do update set role = excluded.role, rolle = excluded.rolle, drole = excluded.drole, droles = excluded.droles, aktiv = true`, [MULTI]);
  const nurAdmin = await wert(`select permission from public.role_permissions where rolle = 'administrator'
    except select permission from public.role_permissions where rolle in ('statistiker', 'lohn') order by 1 limit 1`);
  await als("statistiker", MULTI);
  await erwarte("aktuelle_rollen = principal + secondaires", `select array_to_string(public.aktuelle_rollen(), ',')`, [], "lohn,statistiker");
  await erwarte("le rôle SECONDAIRE accorde ses droits (lohn.select via droles)", `select public.authorize('lohn.select')`, [], "true");
  await erwarte("le principal garde les siens (statistik.select)", `select public.authorize('statistik.select')`, [], "true");
  await erwarte("aucune fuite par combinaison : authorize(p) = union exacte des permissions des deux rôles",
    `select count(*) from (select distinct permission from public.role_permissions) p
      where public.authorize(p.permission) is distinct from exists (
        select 1 from public.role_permissions r where r.permission = p.permission and r.rolle::text in ('statistiker', 'lohn'))`, [], 0);
  await als("administrator", MULTI);
  await erwarte(`un claim forgé/périmé (administrator) n'ouvre rien : ${nurAdmin} refusé`, `select public.authorize($1)`, [nurAdmin], "false");
  await als("statistiker", MULTI);
  await db.query(`reset role`);
  await db.query(`update public.profiles set droles = array['statistiker'] where id = $1`, [MULTI]);
  await db.query(`set role authenticated`);
  await erwarte("rôle retiré, MÊME jeton : refusé tout de suite (lohn.select)", `select public.authorize('lohn.select')`, [], "false");
  await db.query(`reset role`);
  await db.query(`update public.profiles set aktiv = false where id = $1`, [MULTI]);
  await db.query(`set role authenticated`);
  await erwarte("compte désactivé : aucun rôle, aucune permission", `select cardinality(public.aktuelle_rollen()) = 0 and not public.authorize('statistik.select')`, [], "true");
  await alsServer();
  await db.query(`update public.profiles set aktiv = true, droles = array['statistiker', 'lohn'] where id = $1`, [MULTI]);
  await erwarte("salarié : {mitarbeiter} seulement", `select array_to_string((select public.aktuelle_rollen()), ',') from (select set_config('request.jwt.claims', json_build_object('sub', $1::text, 'user_role', 'administrator')::text, false)) x`, [U.ma1], "mitarbeiter");
  await alsServer();
  // le hook : user_role = rolle, user_roles = la même dérivation
  const hook = js(await un(`select public.custom_access_token_hook(jsonb_build_object('user_id', $1::text, 'claims', '{}'::jsonb)) as r`, [MULTI]));
  if (hook.claims?.user_role === "statistiker" && JSON.stringify(hook.claims?.user_roles) === JSON.stringify(["lohn", "statistiker"])) ok("hook : user_role = statistiker, user_roles = [lohn, statistiker]");
  else ko(`hook : claims inattendus ${JSON.stringify(hook.claims)}`);
  const hook0 = js(await un(`select public.custom_access_token_hook(jsonb_build_object('user_id', gen_random_uuid()::text, 'claims', '{"x":1}'::jsonb)) as r`));
  if (JSON.stringify(hook0.claims) === '{"x":1}') ok("hook : compte sans profil → claims inchangés (jamais de connexion refusée)");
  else ko(`hook sans profil : ${JSON.stringify(hook0.claims)}`);
  await erwarte("plus aucune policy ne compare à jwt_rolle() seul",
    `select count(*) from pg_policies where schemaname = 'public' and (qual ~ 'jwt_rolle\\(\\)' or with_check ~ 'jwt_rolle\\(\\)')`, [], 0);
  // une policy réécrite : un todo adressé au rôle SECONDAIRE est visible
  const todo = await wert(`insert into public.todos (besitzer_rolle, titel, quelle) values ('lohn', 'A03 probe', 'auto_vorschlag') returning id`).catch(() => null);
  if (todo) {
    await als("statistiker", MULTI);
    await erwarte("todo adressé au rôle secondaire (lohn) : visible", `select count(*) from public.todos where id = $1`, [todo], 1);
    await alsServer();
    await db.query(`delete from public.todos where id = $1`, [todo]);
  } else ko("todo de probe non inséré (colonnes ?)");
  await db.query(`delete from public.profiles where id = $1`, [MULTI]);
}

// ---------------------------------------------------------------------------
// P15 (26.10) — le Verlauf append-only : verlauf_anhaengen / verlauf_seite.
// ---------------------------------------------------------------------------
abschnitt("P15 — Verlauf : une ligne par entrée, idempotente, auteur serveur");
{
  await alsServer();
  const ev = (id, extra = {}) => ({ id, ts: new Date().toISOString(), domaene: "plan", aktion: "schicht_bestaetigt",
    akteur: "Quelqu'un d'autre", rolle: "administrator", ref: "plan:p15", details: { tag: 1 }, ...extra });
  await als("einsatzplaner", U.planer);
  const r1 = js(await un(`select public.verlauf_anhaengen($1::jsonb) as r`, [JSON.stringify([ev("p15-a"), ev("p15-b")])]));
  if (r1.neu === 2 && r1.bereits === 0) ok("deux entrées → deux lignes (neu 2)"); else ko(`anhaengen : ${JSON.stringify(r1)}`);
  const r2 = js(await un(`select public.verlauf_anhaengen($1::jsonb) as r`, [JSON.stringify([ev("p15-a"), ev("p15-c")])]));
  if (r2.neu === 1 && r2.bereits === 1) ok("rejeu de la file (même id) → bereits, pas de doublon"); else ko(`rejeu : ${JSON.stringify(r2)}`);
  await alsServer();
  await erwarte("une seule ligne par id", `select count(*) from public.event_log where idempotenz_key = 'verlauf:p15-a'`, [], 1);
  await erwarte("l'auteur est le COMPTE (auth.uid), pas le nom envoyé", `select akteur = $1 and akteur_name is distinct from 'Quelqu''un d''autre' and payload->>'akteur_client' = 'Quelqu''un d''autre' from public.event_log where idempotenz_key = 'verlauf:p15-b'`, [U.planer], "true");
  await erwarte("un rôle qui n'est pas le sien (administrator) n'est pas repris", `select rolle is distinct from 'administrator' from public.event_log where idempotenz_key = 'verlauf:p15-b'`, [], "true");
  await als("einsatzplaner", U.planer);
  await un(`select public.verlauf_anhaengen($1::jsonb) as r`, [JSON.stringify([ev("p15-d", { ts: "2001-01-01T00:00:00Z", domaene: "erfunden_neu" })])]);
  await alsServer();
  await erwarte("ts implausible → am = maintenant, ts brut gardé", `select am > now() - interval '1 hour' and payload->>'ts_client' like '2001%' from public.event_log where idempotenz_key = 'verlauf:p15-d'`, [], "true");
  await erwarte("domaine inconnu → 'app', nom brut gardé", `select domaene = 'app' and payload->>'domaene_roh' = 'erfunden_neu' from public.event_log where idempotenz_key = 'verlauf:p15-d'`, [], "true");
  await als("einsatzplaner", U.planer);
  await erwarteFehler("aktion invalide → refus", `select public.verlauf_anhaengen($1::jsonb)`, [JSON.stringify([ev("p15-x", { aktion: "drop table; --" })])], "aktion invalide");
  await erwarteFehler("plus de 50 entrées → refus", `select public.verlauf_anhaengen($1::jsonb)`, [JSON.stringify(Array.from({ length: 51 }, (_, i) => ev("p15-m" + String(i).padStart(3, "0"))))], "au plus 50");
  await erwarteFehler("details > 64 Ko → refus", `select public.verlauf_anhaengen($1::jsonb)`, [JSON.stringify([ev("p15-big", { details: { x: "y".repeat(70000) } })])], "trop longue");
  await alsServer();
  await erwarte("une entrée refusée n'a rien laissé (tout ou rien)", `select count(*) from public.event_idempotenz where idempotenz_key in ('verlauf:p15-x', 'verlauf:p15-m000', 'verlauf:p15-big')`, [], 0);
  // lecture
  await als("einsatzplaner", U.planer);
  const lesbar = await wert(`select public.app_state_lesbar('state:eventlog')`);
  if (String(lesbar) === "true") {
    const seite = (await db.query(`select id from public.verlauf_seite('plan', null, null, null, null, null, 2)`)).rows.map((r) => r.id);
    if (seite.length === 2) ok(`verlauf_seite : page de 2 (${seite.join(",")})`); else ko(`page : ${JSON.stringify(seite)}`);
    const letzte = await un(`select ts, server_id from public.verlauf_seite('plan', null, null, null, null, null, 2) offset 1`);
    const weiter = (await db.query(`select id from public.verlauf_seite('plan', null, null, null, $1, $2, 10)`, [letzte.ts, letzte.server_id])).rows.map((r) => r.id);
    if (!weiter.some((x) => seite.includes(x)) && weiter.length >= 1) ok("keyset : la page suivante ne répète rien"); else ko(`keyset : ${JSON.stringify(weiter)}`);
    await erwarte("filtre ref (a, b, c, d)", `select count(*) from public.verlauf_seite(null, null, null, 'plan:p15')`, [], 4);
  } else ko("le planer ne lit pas state:eventlog — le banc ne prouve pas la lecture");
  await als("mitarbeiter", U.ma1);
  if (String(await wert(`select public.app_state_lesbar('state:eventlog')`)) === "false")
    await erwarteFehler("qui ne lit pas le KV du journal ne lit pas la table (même règle)", `select * from public.verlauf_seite()`, [], "refusée");
  else ok("le MA lit le KV du journal : la table suit la même règle");
  await alsServer();
  await db.query(`update public.profiles set aktiv = false where id = $1`, [U.planer]);
  await als("einsatzplaner", U.planer);
  await erwarteFehler("compte désactivé : n'écrit plus au journal", `select public.verlauf_anhaengen($1::jsonb)`, [JSON.stringify([ev("p15-z")])], "désactivé");
  await alsServer();
  await db.query(`update public.profiles set aktiv = true where id = $1`, [U.planer]);
  await erwarte("droit : anon n'appelle pas verlauf_anhaengen", `select has_function_privilege('anon', 'public.verlauf_anhaengen(jsonb)', 'EXECUTE')`, [], "false");
  await erwarte("droit : la reprise du KV n'est ouverte à personne (ni authenticated ni service_role)",
    `select not has_function_privilege('authenticated', 'public.verlauf_uebernahme_aus_kv(boolean)', 'EXECUTE') and not has_function_privilege('service_role', 'public.verlauf_uebernahme_aus_kv(boolean)', 'EXECUTE')`, [], "true");
  // la reprise : compter (trocken), appliquer, rejouer = 0 neuf
  await db.query(`insert into public.app_state (key, value) values ('state:eventlog_tag_2026-10-20', $1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify([{ id: "kv-1", ts: "2026-10-20T08:00:00Z", domaene: "plan", aktion: "alt", akteur: "Anna" }, { id: "p15-a", ts: "2026-10-26T08:00:00Z", domaene: "plan", aktion: "x" }, { ts: "2026-10-20T09:00:00Z", aktion: "ohne_id" }])]);
  const t0 = js(await un(`select public.verlauf_uebernahme_aus_kv(false) as r`));
  const t1 = js(await un(`select public.verlauf_uebernahme_aus_kv(true) as r`));
  const t2 = js(await un(`select public.verlauf_uebernahme_aus_kv(true) as r`));
  if (t0.angewendet === false && t1.neu === t0.neu && t1.neu >= 1 && t2.neu === 0) ok(`reprise : trocken ${t0.neu} → appliquée ${t1.neu} → rejouée 0 (déjà ${t2.bereits})`);
  else ko(`reprise : ${JSON.stringify({ t0, t1, t2 })}`);
  await erwarte("reprise : l'entrée déjà venue par la RPC (p15-a) n'est pas doublée", `select count(*) from public.event_log where idempotenz_key = 'verlauf:p15-a'`, [], 1);
  await db.query(`delete from public.app_state where key = 'state:eventlog_tag_2026-10-20'`);
}

// ---------------------------------------------------------------------------
// D03 (26.10) — les six vues : invoker pour les deux sans filtre, lecture
// seule pour les quatre projections definer. On rejoue d'abord le décor de
// Supabase (ses privilèges par défaut donnent ALL à authenticated sur toute
// vue neuve), on montre la faille, puis on rejoue la migration D03.
// ---------------------------------------------------------------------------
abschnitt("D03 — vues : RLS de l'appelant, aucune écriture");
{
  const VIEWS = ["urlaub_stand", "notation_regeln_stand", "team_kontakte", "mitarbeiter_bewertung", "ma_dokumente_meta", "stats_rentabilitaet_baustelle"];
  const D03 = await readFile(path.join(MIGRATIONS, "20261026200000_d03_views_rechte.sql"), "utf8");
  await db.exec(`grant all on ${VIEWS.map((v) => `public.${v}`).join(", ")} to authenticated;
    alter view public.urlaub_stand reset (security_invoker); alter view public.notation_regeln_stand reset (security_invoker);`);
  const telM2 = await wert(`select tel from public.mitarbeiter where id = $1`, [M2]);
  // DROITS-FUITES 06.11.2026 (20261106120400) : team_kontakte ne montre que les collègues de la semaine
  // en cours ± 1 — pour montrer la faille, M1 et M2 partagent le temps de la preuve une Schicht d'aujourd'hui.
  const S_D03 = await wert(`insert into public.schichten (baustelle_id, datum) values ($1, (now() at time zone 'Europe/Berlin')::date) returning id`, [B1]);
  await db.query(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2), ($1, $3)`, [S_D03, M1, M2]);
  await als("mitarbeiter", U.ma1);
  await erwarteAffected("AVANT D03 : un MA réécrit le tel d'un collègue via team_kontakte (la faille)",
    `update public.team_kontakte set tel = 'd03-faille' where id = $1`, [M2], 1);
  await erwarte("AVANT D03 : un MA lit le solde de congés de tout le personnel via urlaub_stand",
    `select count(*) from public.urlaub_stand`, [], await (async () => { await alsServer(); const n = await wert(`select count(*) from public.urlaub_konto`); await als("mitarbeiter", U.ma1); return n; })());
  await alsServer();
  await db.query(`update public.mitarbeiter set tel = $2 where id = $1`, [M2, telM2]);
  await db.query(`delete from public.schichten where id = $1`, [S_D03]);
  await db.exec(D03);
  ok("migration D03 rejouée (idempotente)");
  for (const v of VIEWS) {
    await erwarte(`${v} : authenticated n'a que SELECT`,
      `select has_table_privilege('authenticated', 'public.${v}', 'SELECT')
          and not has_table_privilege('authenticated', 'public.${v}', 'INSERT')
          and not has_table_privilege('authenticated', 'public.${v}', 'UPDATE')
          and not has_table_privilege('authenticated', 'public.${v}', 'DELETE')
          and not has_table_privilege('authenticated', 'public.${v}', 'TRUNCATE')
          and not has_table_privilege('anon', 'public.${v}', 'SELECT')`, [], "true");
  }
  await erwarte("urlaub_stand et notation_regeln_stand en security_invoker",
    `select count(*) from pg_class where relname in ('urlaub_stand', 'notation_regeln_stand') and 'security_invoker=true' = any(reloptions)`, [], 2);
  await db.query(`insert into public.notation_regeln (schluessel, wert, gueltig_ab) values ('d03.probe', '1'::jsonb, now() - interval '1 day') on conflict do nothing`);
  const nRegeln = await wert(`select count(*) from public.notation_regeln_stand`);
  if (Number(nRegeln) > 0) ok(`notation_regeln_stand porte ${nRegeln} règle(s) côté serveur`); else ko("notation_regeln_stand vide côté serveur — le test ne prouverait rien");
  await als("mitarbeiter", U.ma1);
  await erwarteFehler("APRÈS : team_kontakte refuse l'UPDATE d'un collègue",
    `update public.team_kontakte set tel = 'd03' where id = $1`, [M2], "permission denied");
  await erwarteFehler("APRÈS : mitarbeiter_bewertung refuse l'UPDATE de la note",
    `update public.mitarbeiter_bewertung set zuverlaessigkeit = 5`, [], "permission denied");
  await erwarte("APRÈS : MA ne lit que SON urlaub_stand (verboten : les autres)", `select count(*) from public.urlaub_stand`, [], 1);
  await erwarte("APRÈS : MA ne lit pas notation_regeln_stand (bewertung.select requis)", `select count(*) from public.notation_regeln_stand`, [], 0);
  await erwarte(`APRÈS : team_kontakte toujours lisible pour le MA (${erwMitarbeiterM1})`, `select count(*) from public.team_kontakte`, [], erwMitarbeiterM1);
  await als("teamleiter", U.tl);
  await erwarte("APRÈS : Teamleiter (urlaub.select) lit tout urlaub_stand (erlaubt)", `select count(*) from public.urlaub_stand`, [], 2);
  await erwarte(`APRÈS : Teamleiter (bewertung.select) lit notation_regeln_stand (${nRegeln})`, `select count(*) from public.notation_regeln_stand`, [], nRegeln);
  await alsServer();
  await erwarte("tel du collègue intact", `select tel is not distinct from $2 from public.mitarbeiter where id = $1`, [M2, telM2], "true");
}

// ---------------------------------------------------------------------------
// W2 P14 — notifications.updated_at (20261026210500) : curseur de la lecture
// incrémentale de la cloche. Le trigger trg_90 le pose à chaque update.
// ---------------------------------------------------------------------------
abschnitt("W2 P14 — notifications.updated_at");
await alsServer();
await erwarte("P14 : colonne updated_at présente, NOT NULL",
  `select is_nullable from information_schema.columns
    where table_schema = 'public' and table_name = 'notifications' and column_name = 'updated_at'`, [], "NO");
await erwarte("P14 : index (empfaenger_id, updated_at) posé",
  `select count(*) from pg_indexes where schemaname = 'public' and indexname = 'notifications_empfaenger_updated_idx'`, [], 1);
{
  const nId = await wert(`select id from public.notifications order by created_at limit 1`);
  if (nId) {
    await un(`update public.notifications set updated_at = timestamptz '2000-01-01' where id = $1`, [nId]);
    await erwarte("P14 : un update renouvelle updated_at (trigger trg_90)",
      `select updated_at > timestamptz '2000-01-02' from public.notifications where id = $1`, [nId], "true");
  } else ko("P14 : aucune notification pour éprouver le trigger trg_90");
}

// ---------------------------------------------------------------------------
// Bilan
// ---------------------------------------------------------------------------
console.log(`\n${bestanden + fehler} assertions — ${bestanden} vertes, ${fehler} en échec.`);
if (fehler) {
  console.error("✗ Des invariants ne tiennent pas.");
  process.exit(1);
}
console.log("✓ Tous les invariants de la base tiennent.");
process.exit(0);
