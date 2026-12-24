// Z1, audit du serveur (24.12.2026) : mêmes droits avant et après, par tirage au sort, sur deux bases PostgreSQL 17 (« vor », « nach »).
//   PG_MODUL=<…/pg/lib/index.js> node scripts/z1-serveur-1224/gleich17.mjs --db vor,nach [--runden 40] [--samen 1]
// Chaque tour change au sort les réglages, les portes, les profils (rôle, profils en plus, actif), les remplacements et des droits, de la même façon
// dans les deux bases ; puis chaque compte, la session du serveur, l'anonyme et un inconnu posent toutes les questions. 
// Un tour sur deux : lu, écrit puis relu dans la même transaction (le souvenir doit se taire), et défait. L'autre : une AUTRE connexion écrit et valide
// au milieu de la transaction qui lit (le souvenir doit se renouveler). À jouer sur deux copies : elles gardent ces changements.
import crypto from "node:crypto";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
const pg = (await import(process.env.PG_MODUL || "pg")).default;
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
let s = Number(arg("samen", 1)); const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const eins = (a) => a[Math.floor(zufall() * a.length)];
const DBS = arg("db", "vor,nach").split(","); const C = [], C2 = [];
for (const d of DBS) for (const L of [C, C2]) { const c = new pg.Client({ host: "127.0.0.1", port: Number(process.env.PGPORT || 5499), user: "postgres", database: d }); await c.connect(); L.push(c); }
let WO = C;
const beide = async (sql, p) => { const r = await Promise.all(WO.map((c) => c.query(sql, p).then((x) => x.rows, (e) => ({ f: e.code + e.message })))); return r; };
const FREMD = "00000000-0000-4000-8000-00000000dead";
const SITZ = [...KONTEN.map((k) => [k.drole, { sub: k.id, role: "authenticated" }]), ["service", { role: "service_role" }], ["anonym", null], ["unbekannt", { sub: FREMD, role: "authenticated" }], ["unbekannt+rolle", { sub: FREMD, role: "authenticated", user_role: "lohn" }]];
const GEBAUT = ["demo:state:lohnsaetze", "demo:state:msgs", "file:abc", "file:dokp-1", "demo:file:dokp-1", "file:gesundheit-1", "chat:konv:a_lohn_1", "chat:konv:a_planung_2", "chat:konv:a_chefin_2", "chat:konv:x", "backup:vor_wiederherstellung:t:1", "backup:x",
  "backup:vor_wiederherstellung:latest", "state:lohnkosten", "state:lohnkosten:2026-12", "state:lohnerfunden", "state:personalakte", "state:finanzen", "state:smart-bilanz", "state:eventlog", "state:eventlog:2026-12", "state:fileindex", "state:dispomsgs",
  "state:wa_ohne", "state:buero", "state:nachweis", "state:unbekannt_xyz", "plan:week:nichts", "geo:x", "geo:*", "state:*", "*", "", "state:", "demo:", "app:stammdaten", "%", "state_msgs", "state:unterkunft_x", "state:statistik_y", "projektierung:dossier:7", "#lohndateien", null];
const PROFILE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm", "gibts_nicht", "", null];
const keys = [...(await C[0].query("select key from public.app_state where key !~ '^geo:' order by 1")).rows.map((r) => r.key), ...GEBAUT];
const rechte = [...(await C[0].query("select distinct permission p from public.role_permissions order by 1")).rows.map((r) => r.p), "gibts.nicht", "", " plan.select ", "plan.select|lohn.select", "antraege.motiv_urlaub", "|"];
const tueren = (await C[0].query("select tuer t from public.app_state_c15_schalter order by 1")).rows.map((r) => r.t);
const uids = [...KONTEN.map((k) => k.id), FREMD, null];
const FRAGEN = [
  ["schluessel", `select md5(string_agg(coalesce(k, '∅') || jsonb_build_array(public.app_state_lesbar(k), public.app_state_lese_urteil(k), public.app_state_lese_rest_recht(k), public.app_state_ma_lese_urteil(k), public.app_state_lohn_enger(k),
     public._dispo_dispomsgs_testkonto_zu(k), public.app_state_lese_rest_urteil(k), public.app_state_ma_lesen_urteil(k), public.app_state_datei_waise_urteil(k), public.app_state_drole())::text, '|' order by k collate "C")) m, count(*) filter (where public.app_state_lesbar(k))::int ja from unnest($1::text[]) k`, [keys]],
  ["rechte", `select md5(string_agg(p || jsonb_build_array(public.authorize(p), public.hat_recht(p), public.app_state_lese_recht(p))::text, '|' order by p)) m from unnest($1::text[]) p`, [rechte]],
  ["rollen", `select public.aktuelle_rollen()::text || public.aktuelle_rollen_enum()::text || public.app_state_ma_sitzung()::text m`, []],
];
const PERSON = [`select md5(string_agg(coalesce(u::text, '∅') || coalesce(public.rollen_von(u)::text, '∅') || coalesce(public.hat_recht_fuer(u, p), false)::text || (public.hat_recht_fuer(u, p) is null)::text, '|' order by u, p)) m from unnest($1::uuid[]) u, unnest($2::text[]) p`,
  `select md5(string_agg(coalesce(a, '∅') || coalesce(b, '∅') || coalesce(public.rolle_aus_drole(a, b)::text, '∅'), '|' order by a, b)) m from unnest(array['mitarbeiter','disposition','',null]) a, unnest($1::text[]) b`,
  `select md5(string_agg(coalesce(t, '∅') || public.c15_tuer_zu(t)::text, '|' order by t)) m from unnest($1::text[]) t`];
let verglichen = 0, ungleich = 0; const ja = new Set();
const gleich = (r, wo) => { verglichen++; const a = JSON.stringify(r[0]), b = JSON.stringify(r[1]); if (a !== b) { ungleich++; if (ungleich < 12) console.log("≠", wo, a.slice(0, 200), b.slice(0, 200)); } return a; };
const fragen = async (wo) => {
  for (const [name, cl] of SITZ) {
    await beide("select set_config('request.jwt.claims', $1, true)", [cl ? JSON.stringify(cl) : ""]);
    for (const [f, sql, p] of FRAGEN) for (let i = 0; i < 2; i++) ja.add(gleich(await beide("/* " + i + " */ " + sql, p), wo + " " + name + " " + f));   // deux fois : la deuxième lit le souvenir
    if (cl && cl.role === "authenticated") { await beide("set local role authenticated"); gleich(await beide("select md5(string_agg(key, '|' order by key collate \"C\")) m, count(*)::int n from public.app_state"), wo + " " + name + " rls"); await beide("reset role"); }
  }
  gleich(await beide(PERSON[0], [uids, rechte.filter((_, i) => i % 9 === 0).concat(["planspiel.lesen", "baustellen.adresse_bearbeiten"])]), wo + " personen"); gleich(await beide(PERSON[1], [PROFILE]), wo + " drole"); gleich(await beide(PERSON[2], [[...tueren, "x", null]]), wo + " türen");
};
const FLAGGEN = { "app_state.lesbar_ohne_else": ["ein", "aus"], "app_state.datei_waise_eng": ["ein", "aus"], "smart.bilanz_lesen_recht": ["ein", "aus"], "verlauf:lohn_verdeckt_kv_1122": ["an", "aus"], "ma:wa_ohne_verbergen": ["an", "aus"], inaktiv_ohne_identitaet: ["ein", "aus"], "ma:schutz_kontoart": ["an", "aus"], "fix:vertretung_recht_1217": ["an", "aus"], personalakte_datei_folgt: ["ein", "aus"] };
const mischen = () => {
  const L = [];
  for (const [k, w] of Object.entries(FLAGGEN)) if (zufall() < 0.4) L.push(["update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, eins(w)]]);
  if (zufall() < 0.4) L.push(["insert into public.app_config (key, value) values ('rechte_nur_aktives_profil', to_jsonb($1::text)) on conflict (key) do update set value = excluded.value", [eins(["true", "false", "an", "quatsch"])]]);
  for (const t of tueren) if (zufall() < 0.15) L.push(["update public.app_state_c15_schalter set scharf = not scharf where tuer = $1", [t]]);
  if (zufall() < 0.3) L.push(["update public.app_state_ma_schalter set lesen_scharf = not lesen_scharf", []]);
  for (const k of KONTEN) if (zufall() < 0.3) L.push(["update public.profiles set drole = $2, droles = $3, aktiv = $4 where id = $1", [k.id, zufall() < 0.5 ? k.drole : eins(PROFILE), zufall() < 0.5 ? [] : [eins(PROFILE) || "lohn", eins(PROFILE) || "qm"], zufall() < 0.85]]);
  for (let i = 0; i < 3; i++) if (zufall() < 0.6) L.push(["insert into public.zwilling_vertretung_recht (konto, profil, grund, von, bis) values ($1, $2, 'krank', current_date - $3::int, current_date + $4::int)", [eins(KONTEN).id, eins(PROFILE.slice(0, 12)), eins([0, 2, 9]), eins([0, 1, -1])]]);
  if (zufall() < 0.4) L.push(["delete from public.role_permissions where permission = $1", [eins(rechte)]]);
  if (zufall() < 0.2) L.push(["delete from public.role_permissions where rolle::text = $1", [eins(["mitarbeiter", "lohn", "teamleiter"])]]);
  if (zufall() < 0.3) L.push(["update public.app_state_lesematrix set scharf = not scharf where grundschluessel = $1", [eins(["state:finanzen", "state:antraege", "backup:*", "state:unterkunft*", "state:fuelwk", "#lohndateien"])]]);
  if (zufall() < 0.3) L.push(["insert into public.app_state_lese_rest (muster, permission) values ($1, $2) on conflict (muster) do update set permission = excluded.permission", [eins(["state:unbekannt*", "state:unbekannt_xyz", "geo:x", "*"]), eins(["*", "lohn.select", "plan.select|lohn.select"])]]);
  return L;
};
const abgelehnt = {};
const spielen = async (L) => { for (const [sql, p] of L) { await beide("savepoint a"); const r = await beide(sql, p); const f = r.map((x) => x.f || ""); if (f[0] !== f[1]) { ungleich++; console.log("≠ écriture", sql.slice(0, 80), f); } if (f[0]) { abgelehnt[f[0].slice(0, 90)] = (abgelehnt[f[0].slice(0, 90)] || 0) + 1; await beide("rollback to a"); } } };
await beide("begin"); await fragen("départ"); await beide("rollback");
const R = Number(arg("runden", 40));
for (let r = 1; r <= R; r++) {
  await beide("begin"); await fragen0();
  if (r % 2) await schreiben(); else { WO = C2; await beide("begin"); await schreiben(); await beide("commit"); WO = C; }
  await fragen("tour " + r + (r % 2 ? " (même transaction)" : " (écrit par une autre connexion)")); await beide("rollback");
}
// lire d'abord, écrire ensuite, relire : le souvenir posé avant l'écriture ne doit pas resservir
async function schreiben() { await beide("set local session_replication_role = 'replica'"); await spielen(mischen()); await beide("set local session_replication_role = 'origin'"); }
async function fragen0() { const k = eins(KONTEN); await beide("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); for (const [, sql, p] of FRAGEN) await beide(sql, p); }
console.log(`${verglichen} comparaisons, ${ungleich} différences, ${ja.size} réponses distinctes, ${R} tours ; écritures refusées par la base : ${JSON.stringify(abgelehnt)}`);
for (const c of [...C, ...C2]) await c.end(); process.exit(ungleich ? 1 : 0);
