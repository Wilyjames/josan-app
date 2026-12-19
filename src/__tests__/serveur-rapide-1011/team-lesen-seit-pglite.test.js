// ============================================================
//  10.11.2026 · SERVEUR RAPIDE — 20261110110900 sous un vrai Postgres (PGlite) :
//  le groupe Dispo lu « depuis », et le fil d'un groupe Team sans sa photo.
//   ① CONTRAT : dispo_gruppe_seit_lesen(null) = dispo_gruppe_lesen_schlank(null) + stand / teil ;
//   ② FUSION : lecture complète d'avant + part « depuis stand » (fusionnée par le VRAI code
//      client, chat/gruppeSeit.js) = lecture complète de maintenant — après un envoi, un RETRAIT
//      d'un vieux message, une MODIFICATION d'un vieux message, un « erledigt » sur une vieille
//      Erinnerung, des Vermerke posés et lus, une réaction posée et une retirée ;
//      l'ancien p_seit (dispo_gruppe_lesen) aurait perdu le retrait, la modification et le « erledigt » ;
//   ③ la marge de 2 minutes : une écriture datée d'avant le stand, arrivée après, n'est pas perdue ;
//   ④ DROITS : non-membre, Testkonto, compte désactivé → null ; anon → 42501 — comme l'origine ;
//   ⑤ MESURE : octets et temps, lecture complète / part ;
//   ⑥ team_gruppe_schlank_lesen = team_gruppe_lesen, `bild` → `bild_v` ; mêmes refus ;
//   ⑦ la migration ne supprime rien et ne redéfinit aucune fonction existante ;
//   ⑧ sans 20261110111000 (numéro supérieur, peut-être posée après) : `bild` reste, rien ne casse.
//  Tout est INVENTÉ.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { Buffer } from "node:buffer";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { gruppeFusion } from "../../modules/chat/gruppeSeit.js";

const MIG = "20261110110900_serveur_rapide_team_lesen_seit.sql";
const N = 300, MITGLIEDER = 36;
const id = (n) => KONTEN[n].sub;
const octets = (o) => Buffer.byteLength(JSON.stringify(o), "utf8");
const sortiert = (v) => [...v].sort((a, b) => (a.n + a.p < b.n + b.p ? -1 : 1));
const ohne = (o, ...weg) => Object.fromEntries(Object.entries(o).filter(([k]) => !weg.includes(k)));
const ohneMarken = (r) => ohne(r, "stand", "teil");

let db, G;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const tun = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p));   // une écriture : une erreur fait tomber le banc
const zeit = async (fn, n = 5) => { let best = Infinity, r; for (let i = 0; i < n; i++) { const a = performance.now(); r = await fn(); best = Math.min(best, performance.now() - a); } return { ms: Math.round(best * 10) / 10, r }; };

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen();
  // 36 comptes Dispo de plus (le groupe « Ganzes Team » : tom, eva + 36), 300 messages, un Vermerk par (message × membre).
  await db.exec(`
    set session_replication_role = replica;
    insert into auth.users (id, email) select ('00000000-0000-4000-8000-0000aa' || lpad(i::text, 6, '0'))::uuid, 'p' || i || '@bank.test' from generate_series(1, ${MITGLIEDER}) i;
    insert into public.profiles (id, email, role, drole, name, aktiv)
      select ('00000000-0000-4000-8000-0000aa' || lpad(i::text, 6, '0'))::uuid, 'p' || i || '@bank.test', 'disposition', 'einsatzleiter', 'Person ' || i, true from generate_series(1, ${MITGLIEDER}) i;
    insert into public.dispo_gruppe_nachrichten (id, von, ts, inhalt, zurueckgezogen_am, bearbeitet_am)
      select 'dg-' || i, case when i % 40 = 0 then '${id("tom")}'::uuid else ('00000000-0000-4000-8000-0000aa' || lpad((1 + i % ${MITGLIEDER})::text, 6, '0'))::uuid end,
             now() - ((400 - i) || ' hours')::interval,
             jsonb_build_object('art', case when i % 17 = 0 then 'erinnerung' else 'nachricht' end, 'text', repeat('Nachricht ', 12) || i),
             case when i % 23 = 0 then now() - ((390 - i) || ' hours')::interval end, case when i % 31 = 0 then now() - ((395 - i) || ' hours')::interval end
        from generate_series(1, ${N}) i;
    insert into public.dispo_gruppe_vermerke (nachricht_id, profil, zugestellt_am, gelesen_am)
      select 'dg-' || i, p.id, now() - ((400 - i) || ' hours')::interval + interval '1 minute',
             case when (i + p.n) % 5 <> 0 then now() - ((400 - i) || ' hours')::interval + interval '9 minutes' end
        from generate_series(1, ${N}) i
       cross join (select id, row_number() over (order by id) n from public.profiles where role = 'disposition' and aktiv and email not like '%josan-test.invalid') p;
    insert into public.dispo_gruppe_reaktionen (nachricht_id, profil, emoji)
      select 'dg-' || (i % ${N} + 1), ('00000000-0000-4000-8000-0000aa' || lpad((1 + i % ${MITGLIEDER})::text, 6, '0'))::uuid, (array['a','b','c'])[1 + i % 3] from generate_series(1, 400) i on conflict do nothing;
    insert into public.dispo_gruppe_reaktionen (nachricht_id, profil, emoji) values ('dg-7', '${id("tom")}', 'x');
    insert into public.dispo_gruppe_erledigt (nachricht_id, profil, erledigt_am) values ('dg-17', '${id("tom")}', now() - interval '300 hours'), ('dg-51', '${id("eva")}', now() - interval '300 hours');
    insert into public.dispo_gruppe_profil (id, name, beschreibung, bild) values ('gruppe:dispo', 'Ganzes Team', 'b', 'data:image/jpeg;base64,' || repeat('A', 28000))
      on conflict (id) do update set bild = excluded.bild;
    update public.dispo_gruppe_vermerke set gelesen_am = null where profil = '${id("eva")}' and nachricht_id in ('dg-5', 'dg-10', 'dg-15');   -- trois vieux messages qu'Eva n'a pas lus
    set session_replication_role = origin;
    analyze public.dispo_gruppe_nachrichten; analyze public.dispo_gruppe_vermerke;`);
  // un groupe Team de Tom avec Anna, sa photo, 300 messages
  G = await r1("tom", "select public.team_gruppe_anlegen('Kolonne', 'allgemein', $1) r", [[id("anna")]]);
  await r1("tom", "select public.team_gruppe_bild_setzen($1, $2) r", [G, "data:image/jpeg;base64," + "B".repeat(28000)]);
  await db.exec(`
    set session_replication_role = replica;
    insert into public.team_gruppen_nachrichten (id, gruppe, von, text, am, zurueckgezogen)
      select 'tg-msg-' || i, '${G}', case when i % 3 = 0 then '${id("tom")}'::uuid else '${id("anna")}'::uuid end, repeat('Text ', 20) || i,
             now() - ((400 - i) || ' hours')::interval, case when i % 29 = 0 then now() end from generate_series(1, ${N}) i;
    set session_replication_role = origin;`);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("① contrat : sans p_seit, la lecture complète d'origine + stand", () => {
  it("dispo_gruppe_seit_lesen(null) = dispo_gruppe_lesen_schlank(null) + { stand, teil: false }", async () => {
    const alt = await r1("tom", "select public.dispo_gruppe_lesen_schlank(null) r");
    const neu = await r1("tom", "select public.dispo_gruppe_seit_lesen(null) r");
    expect(alt.nachrichten.length).toBe(N);
    expect(alt.vermerke.length).toBe(N * (MITGLIEDER + 2));
    expect(neu.teil).toBe(false);
    expect(typeof neu.stand).toBe("string");
    expect(Number.isFinite(Date.parse(neu.stand))).toBe(true);
    expect(ohneMarken(neu)).toEqual(alt);
  });
});

describe("② fusion : complète d'avant + part depuis = complète de maintenant", () => {
  let voll0, teil, voll1, altSeit;
  beforeAll(async () => {
    voll0 = await r1("tom", "select public.dispo_gruppe_seit_lesen(null) r");
    // --- ce qui se passe ensuite, par les VRAIES fonctions d'écriture ---
    await tun("eva", "select public.dispo_gruppe_senden('neu-eva-1', $1) r", [{ art: "nachricht", text: "Neu von Eva" }]);
    await tun("tom", "select public.dispo_gruppe_zurueckziehen('dg-40') r");                       // un VIEUX message de Tom, retiré maintenant
    await db.query("update public.dispo_gruppe_nachrichten n set inhalt = jsonb_set(n.inhalt, '{text}', to_jsonb('geändert'::text)), bearbeitet_am = now() where n.id = 'dg-80'");   // = team_nachricht_bearbeiten (20261109112200), hors du délai de 15 min
    expect(await r1("tom", "select public.dispo_gruppe_erledigt_setzen('dg-34') r")).toBe(true);  // une VIEILLE Erinnerung, cochée maintenant
    await tun("tom", "select public.dispo_gruppe_vermerken($1, true) r", [["neu-eva-1"]]);
    await tun("eva", "select public.dispo_gruppe_vermerken($1, true) r", [["dg-5", "dg-10", "dg-15"]]);   // trois vieux messages, lus maintenant
    await tun("tom", "select public.dispo_gruppe_reagieren('dg-9', 'y') r");                        // posée
    await tun("tom", "select public.dispo_gruppe_reagieren('dg-7', 'x') r");                        // retirée
    teil = await r1("tom", "select public.dispo_gruppe_seit_lesen($1) r", [voll0.stand]);
    voll1 = await r1("tom", "select public.dispo_gruppe_lesen_schlank(null) r");
    altSeit = await r1("tom", "select public.dispo_gruppe_lesen($1) r", [voll0.stand]);
  });
  it("la part est une part : marquée, datée, et ne porte que ce qui a changé", () => {
    expect(teil.teil).toBe(true);
    expect(Date.parse(teil.stand)).toBeGreaterThan(Date.parse(voll0.stand));
    expect(teil.nachrichten.map((n) => n.id).sort()).toEqual(["dg-34", "dg-40", "dg-80", "neu-eva-1"]);
    expect(teil.vermerke.map((v) => v.n).sort()).toEqual(["dg-10", "dg-15", "dg-5", "neu-eva-1", "neu-eva-1"]);   // trois lus par Eva, deux Vermerke du message neuf
  });
  it("fusionnée par le code client, elle rend EXACTEMENT la lecture complète de maintenant", () => {
    const f = ohneMarken(gruppeFusion(ohneMarken(voll0), teil));
    expect(f.nachrichten).toEqual(voll1.nachrichten);                    // mêmes messages, même ordre, même contenu
    expect(sortiert(f.vermerke)).toEqual(sortiert(voll1.vermerke));
    expect(ohne(f, "nachrichten", "vermerke")).toEqual(ohne(voll1, "nachrichten", "vermerke"));                                       // réactions, membres, groupe, stumm
    const je = Object.fromEntries(f.nachrichten.map((n) => [n.id, n]));
    expect(je["dg-40"].zurueckgezogen_am).toBeTruthy(); expect(je["dg-40"].inhalt).toBeNull();
    expect(je["dg-80"].inhalt.text).toBe("geändert");
    expect(je["dg-34"].erledigt).toBe(true);
    expect(f.reaktionen.some((x) => x.n === "dg-9" && x.p === id("tom") && x.e === "y")).toBe(true);
    expect(f.reaktionen.some((x) => x.n === "dg-7" && x.p === id("tom"))).toBe(false);
  });
  it("l'ancien p_seit (dispo_gruppe_lesen) aurait perdu le retrait, la modification et le « erledigt »", () => {
    expect(altSeit.nachrichten.map((n) => n.id)).toEqual(["neu-eva-1"]);
  });
  it("deux parts de suite (la seconde vide de neuf) : toujours la lecture complète", async () => {
    const f1 = gruppeFusion(ohneMarken(voll0), teil);
    const teil2 = await r1("tom", "select public.dispo_gruppe_seit_lesen($1) r", [teil.stand]);
    const f2 = ohneMarken(gruppeFusion(ohneMarken(f1), teil2));
    const jetzt = await r1("tom", "select public.dispo_gruppe_lesen_schlank(null) r");
    expect(f2.nachrichten).toEqual(jetzt.nachrichten);
    expect(sortiert(f2.vermerke)).toEqual(sortiert(jetzt.vermerke));
  });
  it("⑤ mesure : la part pèse moins d'un dixième de la lecture complète", async () => {
    const v = await als(db, "tom", () => zeit(async () => (await db.query("select public.dispo_gruppe_lesen(null) r")).rows[0].r));
    const s = await als(db, "tom", () => zeit(async () => (await db.query("select public.dispo_gruppe_seit_lesen($1) r", [voll0.stand])).rows[0].r));
    console.log(`[serveur rapide 110900] groupe Dispo, ${N} messages, ${MITGLIEDER + 2} membres : lecture complète ${octets(v.r)} octets / ${v.ms} ms → part ${octets(s.r)} octets / ${s.ms} ms`);
    expect(octets(s.r) * 10).toBeLessThan(octets(v.r));
  });
});

describe("③ la marge : une écriture datée d'avant le stand, arrivée après", () => {
  it("un message dont le ts précède le stand d'une minute revient quand même", async () => {
    const v = await r1("tom", "select public.dispo_gruppe_seit_lesen(null) r");
    await db.query("insert into public.dispo_gruppe_nachrichten (id, von, ts, inhalt) values ('spaet-1', $1, $2::timestamptz - interval '1 minute', $3)", [id("eva"), v.stand, { art: "nachricht", text: "spät" }]);
    const t = await r1("tom", "select public.dispo_gruppe_seit_lesen($1) r", [v.stand]);
    expect(t.nachrichten.map((n) => n.id)).toContain("spaet-1");
  });
});

describe("④ droits : la porte de dispo_gruppe_lesen", () => {
  it.each([["anna (Mitarbeiter)", "anna", null], ["probe (Testkonto)", "probe", null], ["alt (désactivé)", "alt", null], ["anon", null, "42501"]])("%s : rien, avec et sans p_seit — comme l'origine", async (_t, wer, soll) => {
    expect(await r1(wer, "select public.dispo_gruppe_lesen(null) r")).toBe(soll);
    expect(await r1(wer, "select public.dispo_gruppe_seit_lesen(null) r")).toBe(soll);
    expect(await r1(wer, "select public.dispo_gruppe_seit_lesen(now() - interval '1 hour') r")).toBe(soll);
  });
  it("« erledigt » : le mien seulement (Eva ne voit pas la coche de Tom)", async () => {
    const e = await r1("eva", "select public.dispo_gruppe_seit_lesen(now() - interval '1 hour') r");
    const m = e.nachrichten.find((n) => n.id === "dg-34");
    expect(m).toBeUndefined();   // la coche de Tom n'est pas un changement pour Eva
    const voll = await r1("eva", "select public.dispo_gruppe_seit_lesen(null) r");
    expect(voll.nachrichten.find((n) => n.id === "dg-34").erledigt).toBe(false);
  });
});

describe("⑥ team_gruppe_schlank_lesen : le fil, la photo en moins", () => {
  it("tout pareil, `bild` → `bild_v` (md5) ; l'origine rend toujours la photo", async () => {
    for (const wer of ["tom", "anna"]) {
      const alt = await r1(wer, "select public.team_gruppe_lesen($1) r", [G]);
      const neu = await r1(wer, "select public.team_gruppe_schlank_lesen($1) r", [G]);
      const { bild, ...a } = alt; const { bild_v, ...n } = neu;
      expect(n).toEqual(a);
      expect("bild" in neu).toBe(false);
      expect(bild.length).toBeGreaterThan(28000);
      expect(bild_v).toBe((await db.query("select md5($1::text) r", [bild])).rows[0].r);
      if (wer === "tom") console.log(`[serveur rapide 110900] fil d'un groupe Team, ${N} messages : ${octets(alt)} octets → ${octets(neu)} octets`);
    }
    const fotos = await r1("anna", "select public.team_bilder_lesen($1, false, false) r", [[G]]);
    expect(fotos["g:" + G].bild.length).toBeGreaterThan(28000);   // la photo reste lisible par la lecture groupée
  });
  it.each([["ben (non-membre)", "ben"], ["cem (désactivé)", "cem"], ["anon", null]])("%s : le même refus que l'origine", async (_t, wer) => {
    const alt = await r1(wer, "select public.team_gruppe_lesen($1) r", [G]);
    expect(alt).toBe("42501");
    expect(await r1(wer, "select public.team_gruppe_schlank_lesen($1) r", [G])).toBe(alt);
  });
});

describe("⑧ sans 20261110111000 (team_bilder_lesen absente) : la photo reste dans la réponse", () => {
  it("les deux fonctions rendent `bild` comme l'origine — l'ordre de pose n'importe pas", async () => {
    await db.exec("begin");
    try {
      await db.exec("drop function public.team_bilder_lesen(uuid[], boolean, boolean)");
      const alt = await r1("tom", "select public.dispo_gruppe_lesen(null) r");
      const neu = await r1("tom", "select public.dispo_gruppe_seit_lesen(null) r");
      expect(ohneMarken(neu)).toEqual(alt);
      expect(neu.gruppe.bild.length).toBeGreaterThan(28000); expect("bild_v" in neu.gruppe).toBe(false);
      const teil = await r1("tom", "select public.dispo_gruppe_seit_lesen(now() - interval '1 hour') r");
      expect(teil.gruppe).toEqual(alt.gruppe); expect(teil.teil).toBe(true);
      expect(await r1("anna", "select public.team_gruppe_schlank_lesen($1) r", [G])).toEqual(await r1("anna", "select public.team_gruppe_lesen($1) r", [G]));
    } finally { await db.exec("rollback"); }
    expect("bild_v" in (await r1("tom", "select public.dispo_gruppe_seit_lesen(null) r")).gruppe).toBe(true);   // revenue : la forme sans photo
  });
  it("la migration n'appelle aucune fonction posée par une migration de numéro supérieur", () => {
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    const gerufen = [...new Set([...roh.matchAll(/public\.([a-z_0-9]+)\(/g)].map((m) => m[1]))].filter((n) => !["dispo_gruppe_seit_lesen", "team_gruppe_schlank_lesen"].includes(n));
    expect(gerufen.sort()).toEqual(["dispo_gruppe_lesen", "dispo_gruppe_mitglied", "team_gruppe_lesen"]);   // team_bilder_lesen : seulement sondée (pg_proc), jamais appelée
    for (const f of migrationsListe().filter((x) => x > MIG)) {
      const sp = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
      for (const n of gerufen) expect([f, n, new RegExp("create (or replace )?function public\\." + n + "\\(").test(sp)]).toEqual([f, n, false]);
    }
  });
});

describe("⑦ la migration", () => {
  const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
  it("ne supprime rien, ne redéfinit aucune fonction existante, rejouable", async () => {
    expect(sql).not.toMatch(/\b(drop|delete|truncate|alter\s+table)\b/i);
    expect([...sql.matchAll(/create or replace function public\.([a-z_]+)/g)].map((m) => m[1]).sort()).toEqual(["dispo_gruppe_seit_lesen", "team_gruppe_schlank_lesen"]);
    expect([...sql.matchAll(/create index if not exists ([a-z_]+)/g)].map((m) => m[1]).sort()).toEqual(["dispo_gruppe_vermerke_gelesen_idx", "dispo_gruppe_vermerke_zugestellt_idx"]);
    expect(sql).not.toMatch(/create index (?!if not exists)/i);
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8")));   // une seconde fois
    const f = await db.query(`select p.proname, p.prosecdef sd, p.provolatile v, p.proconfig::text cfg,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('dispo_gruppe_seit_lesen', 'team_gruppe_schlank_lesen') order by 1`);
    for (const x of f.rows) expect(x).toMatchObject({ sd: true, v: "s", cfg: '{"search_path=\\"\\""}', anon: false, auth: true });
    expect(f.rows.length).toBe(2);
  });
});
