#!/usr/bin/env node
// ============================================================
//  L5 · BANC LOCAL DES SQL (M3.t40e5, 14.11.2026). PGlite, TOUTES les migrations du checkout, DONNÉES INVENTÉES.
//  Lancer DEPUIS le checkout de l'app (les migrations sont lues sous ./supabase/migrations) :
//    cd <checkout> && node <l5-scripts>/test/pglite-sql.mjs <l5-scripts> <monde-a.json>
//  Vérifie : ① export.sql rend les clés du monde, à l'identique ; ② les 3 SQL ne passent qu'en lecture
//  (une écriture dans la même transaction READ ONLY est refusée) ; ③ les comptes des deux gardes ;
//  ④ rien n'a changé dans la base après les SQL (empreinte de app_state, profiles, buero_zeiten).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [L, mondeDatei] = process.argv.slice(2);
if (!L || !mondeDatei) { console.error("Aufruf : node pglite-sql.mjs <l5-scripts> <monde-a.json>"); process.exit(2); }
const app = process.cwd();
const { PGlite } = await import(pathToFileURL(path.join(app, "node_modules/@electric-sql/pglite/dist/index.js")).href);
const { pgcrypto } = await import(pathToFileURL(path.join(app, "node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js")).href);
const D = await import(pathToFileURL(path.join(app, "src/__tests__/bugs947/l15/_pglite-dekor.js")).href);

let rot = 0; const ok = (bed, was) => { console.log(`${bed ? "VERT" : "ROUGE"} · ${was}`); if (!bed) rot++; };
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(D.DECOR);
for (const f of D.migrationsListe()) await D.spielen(db, f);
await db.exec(fs.readFileSync(D.SEED, "utf8"));
const q = (s, p = []) => db.query(s, p);
/** Un fichier SQL de L5 : rend les lignes du SELECT (le seul qui en rend). */
const jouer = async (datei) => { const res = await db.exec(fs.readFileSync(path.join(L, datei), "utf8")); const r = res.filter((x) => x.rows && x.rows.length); return r.length ? r[r.length - 1].rows : []; };
const empreinte = async () => (await q(`select md5(coalesce((select string_agg(key || ':' || coalesce(value, ''), '|' order by key) from public.app_state), '')
  || coalesce((select string_agg(id::text || coalesce(drole, ''), '|' order by id) from public.profiles), '')
  || coalesce((select string_agg(id::text || datum::text, '|' order by id) from public.buero_zeiten), '')) as h`)).rows[0].h;

// ---------- monde inventé ----------
const monde = JSON.parse(fs.readFileSync(mondeDatei, "utf8"));
await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value",
  [JSON.stringify({ "lohn:minijob_baustelle_mindest": "an", planung: "kv" })]);
for (const [k, v] of Object.entries(monde.keys)) await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
await q("insert into public.app_state (key, value) values ('state:zeitbefunde', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({
  "zb-1": { korrekturen: [{ id: "k1", art: "abrechnung", minuten: 480, von: "Lohn" }, { id: "k2", art: "notiz", von: "Dispo" }] },
  "zb-2": { korrekturen: [{ id: "k3", art: "abrechnung", minuten: 60, von: "Chef" }] } })]);
const U = { lohn: "00000000-0000-4000-8000-0000000000a1", dispo: "00000000-0000-4000-8000-0000000000a2", ma: "00000000-0000-4000-8000-0000000000a3", alt: "00000000-0000-4000-8000-0000000000a4" };
for (const [r, id] of Object.entries(U)) await q("insert into auth.users (id, email) values ($1, $2)", [id, r + "@l5.test"]);
await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'lohn@l5.test', 'lohn', 'lohn', 'Fiktiv Lohn', true)", [U.lohn]);
await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'dispo@l5.test', 'disposition', 'einsatzleiter', 'Fiktiv Einsatzleiter', true)", [U.dispo]);
await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'ma@l5.test', 'mitarbeiter', null, 'Fiktiv MA', true)", [U.ma]);
await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'alt@l5.test', 'disposition', 'disposition', 'Fiktiv Alt', false)", [U.alt]);
// Büro : 2 personnes ; octobre clos (Büro), septembre Lohn libéré pour l'une ; novembre ouvert.
await q("insert into public.buero_monatsabschluss (monat, status, schnappschuss) values ('2026-10', 'geschlossen', '{}'::jsonb)");
await q("insert into public.lohn_freigaben (monat, mitarbeiter_ref, status) values ('2026-09', 'fiktiv-b1', 'freigegeben')");
await q("select set_config('josan.intern', 'on', false)");   // le monde est posé AVANT la clôture : les gardes Büro laissent passer l'interne
for (const [ref, datum] of [["fiktiv-b1", "2026-09-15"], ["fiktiv-b1", "2026-10-05"], ["fiktiv-b2", "2026-10-06"], ["fiktiv-b2", "2026-11-03"], ["fiktiv-b3", "2026-11-04"], ["fiktiv-b2", "2026-09-10"]])
  await q("insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden) values ($1, $2, 8)", [ref, datum]);
await q("select set_config('josan.intern', '', false)");

const vorher = await empreinte();

// ① export.sql
const ex = await jouer("export.sql");
const exp = JSON.parse(Object.values(ex[0])[0]);
ok(exp.typ === "l5-export" && exp.read_from["lohn:minijob_baustelle_mindest"] === "an", "export : typ et carte read_from");
ok(Object.keys(monde.keys).every((k) => JSON.stringify(exp.keys[k]) === JSON.stringify(monde.keys[k])), `export : les ${Object.keys(monde.keys).length} clés du monde, à l'identique`);
ok(!("state:zeitbefunde" in exp.keys), "export : n'emporte pas une clé hors liste (state:zeitbefunde)");
fs.writeFileSync(path.join(path.dirname(mondeDatei), "export-pglite.json"), JSON.stringify(exp));

// ② lecture seule : une écriture dans la même forme de transaction est refusée
let refus = null;
try { await db.exec("begin transaction isolation level repeatable read read only; insert into public.app_state (key, value) values ('l5:essai', '1'); rollback;"); } catch (e) { refus = String(e.message || e); await db.exec("rollback").catch(() => {}); }
ok(!!refus && /read-only|read only/i.test(refus), "READ ONLY : une écriture dans la transaction des scripts est refusée par Postgres");

// ③ gardes
const a = (await jouer("garde-abrechnung-nur-lohn.sql"))[0];
console.log("   abrechnung_nur_lohn :", JSON.stringify(a));
ok(a.carte_prod === "(absente = AUS)", "abrechnung : carte absente = AUS");
ok(+a.comptes_actifs === 3, "abrechnung : 3 comptes actifs (le compte inactif ne compte pas)");
ok(+a.entrees_abrechnung_existantes === 2 && +a.auteurs_distincts_libelles === 2, "abrechnung : 2 entrées « abrechnung », 2 libellés d'auteur (la note n'est pas comptée)");
ok(+a.ecrivent_et_ont_le_droit === 1 && +a.personnes_touchees_ein_refuse === 1 && +a.n_ecrivent_pas === 1, "abrechnung : lohn écrit et a le droit ; l'einsatzleiter écrit SANS le droit (touché) ; le MA n'écrit pas");
const lohnDarf = (await q("select public.hat_recht_fuer($1, 'sonder.zeit_abrechnen') as d", [U.lohn])).rows[0].d;
const dispoDarf = (await q("select public.hat_recht_fuer($1, 'sonder.zeit_abrechnen') as d", [U.dispo])).rows[0].d;
ok(lohnDarf === true && dispoDarf === false, "abrechnung : le profil lohn a le droit, l'einsatzleiter non (catalogue des migrations)");
const ap = await jouer("garde-abrechnung-nur-lohn-PRIVE.sql");
ok(ap.length === +a.personnes_touchees_ein_refuse && ap.length === 1 && ap[0].id === U.dispo, `abrechnung PRIVÉ : ${ap.length} compte(s), le même nombre que le compte, jamais le profil lohn`);
const b = (await jouer("garde-buero-alter-monat-sperre.sql"))[0];
console.log("   buero_alter_monat_sperre :", JSON.stringify(b));
ok(+b.personnes_avec_lignes_buero === 3, "büro : 3 personnes ont des lignes");
ok(+b.personnes_touchees_ein_protege === 2 && +b.lignes_protegees_en_plus === 3, "büro : 2 personnes, 3 lignes protégées en plus (octobre clos ×2, septembre libéré ×1 ; septembre non libéré de b2 : non)");
ok(+b.dont_personnes_mois_buero_clos === 2 && +b.dont_personnes_lohn_libere === 1 && b.mois_en_cause === "2026-09,2026-10", "büro : détail clos / libéré / mois");
const bp = await jouer("garde-buero-alter-monat-sperre-PRIVE.sql");
ok(bp.length === 3, "büro PRIVÉ : 3 lignes (personne × mois)");

// ④ rien n'a bougé
ok((await empreinte()) === vorher, "la base est identique après les 5 SQL (empreinte app_state + profiles + buero_zeiten)");
console.log(rot ? `${rot} ROUGE(S)` : "TOUT VERT");
process.exit(rot ? 1 : 0);
