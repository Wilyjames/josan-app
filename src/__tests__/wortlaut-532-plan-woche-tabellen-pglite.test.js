// ============================================================
//  WORTLAUT 532, DOMAINE 1 — LA SEMAINE DANS LES TABLES, SOUS UN VRAI POSTGRES.
//
//  PGlite en mémoire, TOUTES les migrations du dépôt jouées dans l'ordre de la
//  production (même décor que scripts/db-test.mjs : Vault, pg_cron, pg_net et
//  le registre des migrations en doublures). Aucun réseau, aucun monde touché.
//
//  Ce que le banc tient (concept docs/KONZEPT-TABELLEN-MIGRATION-2026-10-10.md
//  §3.1 bis) :
//   ① aller-retour SANS PERTE : unpackWeek(lu) = unpackWeek(envoyé), tous les
//     champs nés depuis M1 compris (sid, Zusatz, marques, Stand, Nachweis,
//     Eigentum, ligne, Spur, Soll, ordre manuel, Zweitfunktion, lettre, Boxen) ;
//   ② deux personnes sur DEUX Kästen différents passent toutes les deux, et la
//     semaine finale porte les deux gestes ;
//   ③ le MÊME Kasten changé par un autre depuis la lecture : refus nommé
//     (kasten_geaendert), rien d'écrit, l'état du serveur rendu ;
//   ④ la structure (Kästen ajoutés ou retirés) se juge à la semaine ;
//   ⑤ une semaine déjà là ne s'écrit pas sans lecture (erst_lesen) ;
//   ⑥ un compte sans plan.write est refusé ;
//   ⑦ une Schicht réécrite garde son identifiant (rien ne se supprime puis se
//     recrée), et aucune notification ne naît de l'écriture.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { packWeek, unpackWeek } from "../lib/woche.js";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const SEED = path.join(ROOT, "supabase", "seed.sql");

const DECOR = `
  create schema if not exists extensions;
  create extension if not exists pgcrypto schema extensions;
  create schema if not exists vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique,
    description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null,
    new_description text default '', new_key_id uuid default null) returns uuid language sql as $$
    insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;
  create schema if not exists cron;
  create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text, active boolean default true);
  create table cron.job_run_details (runid bigserial primary key, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
    insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid $$;
  create schema if not exists net;
  create table net.aufrufe (id bigserial primary key, url text, body jsonb, headers jsonb, timeout int);
  create table net._http_response (id bigint primary key, status_code int, timed_out boolean, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
    headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$
    insert into net.aufrufe (url, body, headers, timeout) values (url, body, headers, timeout_milliseconds) returning id $$;
  create schema if not exists supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
`;
const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");
// L'ordre réel de la production (scripts/db-test.mjs, même raison écrite là-bas).
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const PLANER = "00000000-0000-4000-8000-0000000005a1";
const MA = "00000000-0000-4000-8000-0000000005a2";

/** Joue `fn` sous un compte connecté portant le rôle donné, puis rend la main. */
async function als(rolle, sub, fn) {
  // A03 (26.10.2026) : le serveur lit les rôles dans profiles (aktuelle_rollen),
  // plus dans le claim. Un jeton FRAIS dit ce que dit le profil : on aligne donc
  // profiles.rolle sur le rôle joué (les salariés gardent leur rôle).
  await db.query("update public.profiles set rolle = $1::public.rolle where id = $2 and role <> 'mitarbeiter'", [rolle, sub]);
  const claims = JSON.stringify({ sub, user_role: rolle, role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [sub]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}
// 30.10.2026 (K05.4b) : rôle par défaut porté de `einsatzplaner` (désactivé
// par défaut depuis le retrait) à `einsatzleiter`, qui porte plan.write au
// standard. L'essai ⑥ passe toujours "mitarbeiter" explicitement : le refus
// « sans plan.write » garde son acteur et son motif.
const schreiben = (woche, gelesen, rolle = "einsatzleiter") => als(rolle, PLANER, async () =>
  (await eins("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r",
    [woche.tag, JSON.stringify(woche), gelesen ? JSON.stringify(gelesen) : null])).r);
const lesen = (tag) => als("einsatzleiter", PLANER, async () =>
  (await eins("select public.plan_woche_lesen($1) as r", [tag])).r);
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

// Une semaine compacte qui porte TOUT ce que packWeek sait écrire aujourd'hui.
const TAG = "12.10-18.10.26";
const tag7 = (sid, extra = []) => ["07:00 - 15:00", "InfraGO", "A-532", "LN-1", "", "", "Erfolgreich", "", "Treff", "Herr Muster",
  "P-9", "", "", sid, ...extra];
const leer7 = (sid) => ["", "", "", "", "", "", "", "", "", "", "", "", "", sid];
const WOCHE = () => ({
  tag: TAG, monday: "2026-10-12T00:00:00.000Z",
  rf: ["zeileA1", "zeileB1"],
  blocks: [
    { a: "Bahnhofstr. 1", rn: "RE-1", t: ["Musterstrecke A", "", "", "", "", "", ""],
      d: [tag7("sidA0", [{ betra: "Betra 532", sipla: "SiPla 532" }, { ohneMaterial: true }, { am: "2026-10-09T10:00:00.000Z", von: "Planer Muster" }]),
        tag7("sidA1"), leer7("sidA2"), leer7("sidA3"), leer7("sidA4"), leer7("sidA5"), leer7("sidA6")],
      p: [[["150 SA", "Anna Muster", "Anna Muster", "X", "ma-a", "ma-a", "100 SI", "B"], ["150 SA", "Anna Muster", "", ""], null, null, null, null, null],
        [null, null, null, null, null, null, null]],
      m: [[0, "ATWS", "1", "auf Baustelle", "Gleis 1", "", "", "", "Stk", 4]],
      n: { gabarit: "LNW-INFRAGO" }, e: "josan", zl: "zeileA1", sp: "F", sl: { "150 SA": 2 } },
    { a: "", rn: "", t: ["Musterstrecke B", "", "", "", "", "", ""],
      d: [tag7("sidB0"), leer7("sidB1"), leer7("sidB2"), leer7("sidB3"), leer7("sidB4"), leer7("sidB5"), leer7("sidB6")],
      p: [[["100 SI", "Bernd Muster", "", ""], null, null, null, null, null, null]],
      m: [], zl: "zeileB1" },
  ],
});

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await db.exec(`
    insert into auth.users (id, email) values ('${PLANER}', 'planer532@test'), ('${MA}', 'ma532@test');
    insert into public.profiles (id, email, role) values ('${PLANER}', 'planer532@test', 'dispo'), ('${MA}', 'ma532@test', 'mitarbeiter');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("532 ① · aller-retour sans perte", () => {
  it("la semaine relue des tables est celle envoyée, au champ près, pour unpackWeek", async () => {
    const r = await schreiben(WOCHE(), null);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    expect(r.geschrieben).toEqual([0, 1]);
    const zurueck = unpackWeek(r.woche);
    expect(zurueck).toEqual(unpackWeek(WOCHE()));
    // et l'aller-retour complet de l'application : pack(unpack(lu)) = pack(unpack(envoyé))
    expect(packWeek(zurueck)).toEqual(packWeek(unpackWeek(WOCHE())));
    // ce qui est né depuis M1 est bien là
    const k = zurueck.blocks[0];
    expect(k.days[0].sid).toBe("sidA0");
    expect(k.days[0].z).toMatchObject({ betra: "Betra 532", sipla: "SiPla 532" });
    expect(k.days[0].stand).toBeTruthy();
    expect(k.pers[0].perDay[0].zweitfunktion).toBe("100 SI");
    expect(k.zeile).toBe("zeileA1");
    expect(zurueck.reihenfolge).toEqual(["zeileA1", "zeileB1"]);
  });

  it("plan_woche_lesen rend la même semaine et les empreintes lues", async () => {
    const l = await lesen(TAG);
    expect(unpackWeek(l.woche)).toEqual(unpackWeek(WOCHE()));
    expect(l.gelesen.bloecke).toHaveLength(2);
    expect(typeof l.gelesen.struktur).toBe("string");
  });
});

describe("532 ②③ · le grain de la concurrence est le Kasten", () => {
  it("deux personnes sur deux Kästen différents passent toutes les deux", async () => {
    const basis = await lesen(TAG);
    // A change l'heure du Kasten A, B change le nom du Kasten B, tous deux depuis la même lecture
    const a = basis.woche; a.blocks[0].d[1][0] = "08:00 - 16:00";
    const b = (await lesen(TAG)).woche; b.blocks[1].p[0][0][1] = "Berta Muster";
    const ra = await schreiben(a, basis.gelesen);
    expect(ra.ok, JSON.stringify(ra)).toBe(true);
    expect(ra.geschrieben).toEqual([0]);
    const rb = await schreiben(b, basis.gelesen);
    expect(rb.ok, JSON.stringify(rb)).toBe(true);
    expect(rb.geschrieben).toEqual([1]);
    // la semaine finale porte LES DEUX gestes
    expect(rb.woche.blocks[0].d[1][0]).toBe("08:00 - 16:00");
    expect(rb.woche.blocks[1].p[0][0][1]).toBe("Berta Muster");
  });

  it("le même Kasten changé par un autre depuis la lecture : refus nommé, rien d'écrit", async () => {
    const basis = await lesen(TAG);
    const x = basis.woche; x.blocks[0].d[0][1] = "DB Netz";
    expect((await schreiben(x, basis.gelesen)).ok).toBe(true);
    const y = (await lesen(TAG)).woche; y.blocks[0].d[0][1] = "Fremde Änderung";
    const r = await schreiben(y, basis.gelesen);     // lecture périmée
    expect(r.ok).toBe(false);
    expect(r.code).toBe("kasten_geaendert");
    expect(r.kaesten).toEqual([0]);
    expect(r.woche.blocks[0].d[0][1], "le refus rend l'état du serveur").toBe("DB Netz");
    expect((await lesen(TAG)).woche.blocks[0].d[0][1], "rien n'a été écrit").toBe("DB Netz");
  });
});

describe("532 ④⑤ · structure et première lecture", () => {
  it("un Kasten ajouté depuis une lecture périmée de la structure est refusé ; à jour, il passe", async () => {
    const alt = await lesen(TAG);
    const mit = (await lesen(TAG)).woche;
    mit.blocks.push({ a: "", rn: "", t: ["Musterstrecke C", "", "", "", "", "", ""], d: [tag7("sidC0")], p: [], m: [] });
    expect((await schreiben(mit, alt.gelesen)).ok).toBe(true);
    const noch = alt.woche; noch.blocks.push({ a: "", rn: "", t: ["Musterstrecke D", "", "", "", "", "", ""], d: [tag7("sidD0")], p: [], m: [] });
    const r = await schreiben(noch, alt.gelesen);
    expect(r.ok).toBe(false);
    expect(["kasten_geaendert", "struktur_geaendert"]).toContain(r.code);
    const jetzt = await lesen(TAG);
    expect(jetzt.woche.blocks.map((b) => b.t[0])).toEqual(["Musterstrecke A", "Musterstrecke B", "Musterstrecke C"]);
  });

  it("un Kasten retiré emporte ses Schichten et ses lignes", async () => {
    const l = await lesen(TAG);
    const w = l.woche; w.blocks = w.blocks.slice(0, 2);
    const r = await schreiben(w, l.gelesen);
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const n = await eins(`select count(*)::int as n from public.schichten where source_key like 'plan:${TAG}:b2:%'`);
    expect(n.n).toBe(0);
  });

  it("une semaine déjà là ne s'écrit pas sans lecture", async () => {
    const r = await schreiben(WOCHE(), null);
    expect(r.ok).toBe(false);
    expect(r.code).toBe("erst_lesen");
  });
});

// ------------------------------------------------------------
//  DOMAINE 2 — LA CLOCHE DANS LA TABLE (migration 20261010110000).
// ------------------------------------------------------------
const LNB = "00000000-0000-4000-8000-0000000005b1";
const EL = "00000000-0000-4000-8000-0000000005b2";
const ADMIN = "00000000-0000-4000-8000-0000000005b3";
const MA1 = "00000000-0000-4000-8000-0000000005b4";
const senden = (liste, sub = LNB, rolle = "ln_manager") => als(rolle, sub, async () =>
  (await eins("select public.glocke_senden($1::jsonb) as r", [JSON.stringify(liste)])).r);
const zeilenVon = (quelle) => q(
  `select empfaenger_id::text as e, created_at, gelesen_am, zurueckgezogen_am, daten, prioritaet::text as prio
     from public.notifications where quelle_id = $1 order by empfaenger_id`, [quelle]);

describe("532 domaine 2 · la cloche dans la table", () => {
  beforeAll(async () => {
    await db.exec(`
      insert into auth.users (id, email) values ('${LNB}','lnb@t'),('${EL}','el@t'),('${ADMIN}','admin@t'),('${MA1}','ma1@t');
      insert into public.profiles (id, email, role, drole, droles, mitarbeiter_id) values
        ('${LNB}','lnb@t','disposition','lnb','{lnb}',null),
        ('${EL}','el@t','disposition','einsatzleiter','{einsatzleiter}',null),
        ('${ADMIN}','admin@t','disposition','master','{master}',null),
        ('${MA1}','ma1@t','mitarbeiter',null,'{}','ma-532');
    `);
  });

  it("dispo:<profil> va à ce profil ET à l'Administrator, pas aux autres", async () => {
    const r = await senden([{ id: "g1", an: "dispo:lnb", typ: "test", titel: "LN zurück", text: "x" }]);
    expect(r.empfaenger).toBe(2);
    expect((await zeilenVon("g1")).map((z) => z.e).sort()).toEqual([LNB, ADMIN].sort());
  });

  it("ma:<id> va au compte du salarié ; ma:* est refusé à un salarié", async () => {
    await senden([{ id: "g2", an: "ma:ma-532", typ: "test", titel: "Schicht" }]);
    expect((await zeilenVon("g2")).map((z) => z.e)).toEqual([MA1]);
    const e = await fehler(senden([{ id: "g3", an: "ma:*", typ: "test", titel: "Alle" }], MA1, "mitarbeiter"));
    expect(e).toMatch(/Keine Berechtigung/);
  });

  it("réémettre à l'identique n'écrit rien : l'avis garde son âge et son « lu »", async () => {
    await senden([{ id: "g4", an: "dispo:einsatzleiter", typ: "test", titel: "T", text: "A", fakten: { n: 1 } }]);
    await als("einsatzleiter", EL, () => q("update public.notifications set gelesen_am = now() where quelle_id = 'g4'"));
    const vor = (await zeilenVon("g4")).find((z) => z.e === EL);
    expect(vor.gelesen_am).not.toBeNull();
    const r = await senden([{ id: "g4", an: "dispo:einsatzleiter", typ: "test", titel: "T", text: "A", fakten: { n: 1 } }]);
    expect(r.empfaenger).toBe(0);
    const nach = (await zeilenVon("g4")).find((z) => z.e === EL);
    expect(String(nach.created_at)).toBe(String(vor.created_at));
    expect(nach.gelesen_am).not.toBeNull();
    expect(nach.daten).toEqual({ fakten: { n: 1 } });
  });

  it("un avis changé repart : non lu, et né maintenant (la cloche le voit arriver)", async () => {
    const vor = (await zeilenVon("g4")).find((z) => z.e === EL);
    await new Promise((r) => setTimeout(r, 15));
    await senden([{ id: "g4", an: "dispo:einsatzleiter", typ: "test", titel: "T", text: "B" }]);
    const nach = (await zeilenVon("g4")).find((z) => z.e === EL);
    expect(nach.gelesen_am).toBeNull();
    expect(new Date(nach.created_at).getTime()).toBeGreaterThan(new Date(vor.created_at).getTime());
  });

  it("le retrait vaut chez tous les destinataires de l'avis", async () => {
    const n = await als("ln_manager", LNB, async () =>
      (await eins("select public.glocke_zurueckziehen($1::text[]) as n", [["g1"]])).n);
    expect(n).toBe(2);
    expect((await zeilenVon("g1")).every((z) => z.zurueckgezogen_am)).toBe(true);
  });

  it("le destinataire pose son « lu » et son refus, mais ne réécrit pas le contenu", async () => {
    await senden([{ id: "g5", an: "dispo:einsatzleiter", typ: "test", titel: "Frage", prioritaet: "hoch" }]);
    expect((await zeilenVon("g5")).find((z) => z.e === EL).prio, "« hoch » est entendu comme « wichtig »").toBe("wichtig");
    await als("einsatzleiter", EL, () => q(
      "update public.notifications set abgelehnt_am = now(), ablehnung_grund = 'passt nicht' where quelle_id = 'g5'"));
    const z = await eins("select ablehnung_grund from public.notifications where quelle_id = 'g5' and empfaenger_id = $1", [EL]);
    expect(z.ablehnung_grund).toBe("passt nicht");
    const e = await fehler(als("einsatzleiter", EL, () => q("update public.notifications set titel = 'anders' where quelle_id = 'g5'")));
    expect(e).toMatch(/Nur gelesen_am/);
  });
});

describe("532 domaine 2 · la reprise du magasin dans la table (glocke_uebernehmen)", () => {
  const KV = [
    { id: "k1", an: "dispo:lnb", typ: "dokument_unterschrieben_zurueck", titel: "LN zurück", text: "x",
      created_at: "2026-10-01T08:00:00.000Z", dokumentId: "d1" },
    { id: "k2", an: "ma:ma-532", typ: "schicht_zuweisung", titel: "Schicht", prioritaet: "hoch",
      created_at: "2026-10-02T08:00:00.000Z" },
    { id: "k3", an: "dispo:einsatzleiter", typ: "frage", titel: "Frage", created_at: "2026-10-03T08:00:00.000Z" },
    { id: "hinweis:0_1", an: "dispo:lnb", typ: "hinweis", titel: "Hinweis" },
  ];
  const STATUS = { "dispo:lnb": { k1: { g: "2026-10-01T09:00:00.000Z" } },
    "dispo:einsatzleiter": { k3: { g: "2026-10-03T09:00:00.000Z", b: "2026-10-03T09:00:00.000Z", ag: "passt nicht" } } };
  const uebernehmen = async (anwenden, rest) =>
    (await eins("select public.glocke_uebernehmen($1, $2) as r", [anwenden, rest])).r;
  const zeile = (quelle, emp) => eins(
    `select created_at, gelesen_am, bestaetigt_am, abgelehnt_am, ablehnung_grund, push_gesendet_am, push_ergebnis,
            zurueckgezogen_am, daten, prioritaet::text as prio from public.notifications where quelle_id = $1 and empfaenger_id = $2`, [quelle, emp]);

  beforeAll(async () => {
    await q(`insert into public.app_state (key, value) values ('state:notifv2', $1), ('state:notifstatus', $2)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify(KV), JSON.stringify(STATUS)]);
  });

  it("à blanc : compte, n'écrit rien", async () => {
    const vor = (await eins("select count(*)::int as n from public.notifications")).n;
    const r = await uebernehmen(false, true);
    expect(r).toMatchObject({ angewendet: false, avis_im_magasin: 3, zeilen_soll: 5, zeilen_neu: 5, zurueckgezogen: 0 });
    // k1 → lnb + Administrator, k2 → le salarié, k3 → einsatzleiter + Administrator
    expect(r.zeilen_ohne_magasin, "les lignes nées hors du magasin (g2, g4, g5…)").toBeGreaterThan(0);
    expect((await eins("select count(*)::int as n from public.notifications")).n).toBe(vor);
  });

  it("appliquée : routage, date d'origine, statut par compte, marquée poussée, le reste retiré", async () => {
    const r = await uebernehmen(true, true);
    expect(r.angewendet).toBe(true);
    const lnb = await zeile("k1", LNB);
    expect(new Date(lnb.created_at).toISOString()).toBe("2026-10-01T08:00:00.000Z");
    expect(lnb.gelesen_am, "le profil lnb avait lu").not.toBeNull();
    expect(lnb.daten).toEqual({ dokumentId: "d1" });
    expect(lnb.push_ergebnis).toBe("uebernommen");
    expect(lnb.push_gesendet_am, "aucun push d'un avis ancien").not.toBeNull();
    expect((await zeile("k1", ADMIN)).gelesen_am, "l'Administrator n'avait rien lu").toBeNull();
    expect((await zeile("k2", MA1)).prio).toBe("wichtig");
    const el = await zeile("k3", EL);
    expect(el.abgelehnt_am).not.toBeNull();
    expect(el.ablehnung_grund).toBe("passt nicht");
    expect((await q("select 1 from public.notifications where quelle_id like 'hinweis:%'")).length).toBe(0);
    expect((await zeile("g2", MA1)).zurueckgezogen_am, "absent du magasin : retiré").not.toBeNull();
  });

  it("rejouée après la bascule, sans retrait : un « lu » de la table n'est pas effacé", async () => {
    await q("update public.notifications set gelesen_am = now() where quelle_id = 'k1' and empfaenger_id = $1", [ADMIN]);
    await senden([{ id: "neu-nach-bascule", an: "dispo:lnb", typ: "test", titel: "Neu" }]);
    const r = await uebernehmen(true, false);
    expect(r.zurueckgezogen).toBe(0);
    expect((await zeile("k1", ADMIN)).gelesen_am).not.toBeNull();
    expect((await zeile("neu-nach-bascule", LNB)).zurueckgezogen_am, "pas de retrait après la bascule").toBeNull();
  });

  it("réservée au service : un compte connecté ne la lance pas", async () => {
    const e = await fehler(als("ln_manager", LNB, () => uebernehmen(false, false)));
    expect(e).toMatch(/permission denied/i);
  });
});

describe("532 ⑥⑦ · droit, identité, silence", () => {
  it("un compte sans plan.write est refusé avec son motif", async () => {
    const l = await lesen(TAG);
    const e = await fehler(schreiben(l.woche, l.gelesen, "mitarbeiter"));
    expect(e).toMatch(/Keine Berechtigung, den Wochenplan zu schreiben/);
  });

  it("une Schicht réécrite garde son identifiant, et aucune notification ne naît", async () => {
    const vorher = await eins(`select id from public.schichten where source_key = $1`, [`plan:${TAG}:b0:t0`]);
    const notifVorher = await eins(`select count(*)::int as n from public.notifications`);
    const l = await lesen(TAG);
    const w = l.woche; w.blocks[0].d[0][0] = "06:00 - 14:00";
    expect((await schreiben(w, l.gelesen)).ok).toBe(true);
    const nachher = await eins(`select id, von from public.schichten where source_key = $1`, [`plan:${TAG}:b0:t0`]);
    expect(nachher.id).toBe(vorher.id);
    expect(String(nachher.von)).toMatch(/^06:00/);
    const notifNachher = await eins(`select count(*)::int as n from public.notifications`);
    expect(notifNachher.n).toBe(notifVorher.n);
  });
});
