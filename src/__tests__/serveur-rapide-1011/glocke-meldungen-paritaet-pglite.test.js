// ============================================================
//  10.11.2026 · SERVEUR RAPIDE — 20261110110700 sous un vrai Postgres (PGlite) :
//  glocke_meldungen, l'ANCIEN corps à côté du NOUVEAU.
//   ① la migration remplace bien le corps de prod (garde md5) et ne touche ni la signature,
//      ni le retour, ni STABLE / SECURITY DEFINER / search_path, ni les grants ;
//   ② PARITÉ : 12 000 avis (retirés, sans `an`, sans quelle_id, push_probe, avis de pièce
//      masqués ou non, `daten.anrufen`), 7 comptes (bureau avec et sans droit médical, Testkonto, désactivés, Mitarbeiter)
//      × 5 listes de types : mêmes lignes, même ordre, mêmes valeurs ;
//   ③ mêmes refus : anon 42501 (pas de grant), session sans profil → comme avant ; plus de 500 types : 22023 ;
//   ④ MESURE : avant / après, bureau et Mitarbeiter ;
//   ⑤ la migration ne supprime rien ; rejouable ; un monde dont le corps diffère n'est pas touché.
//  Tout est INVENTÉ.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261110110700_serveur_rapide_glocke_meldungen.sql";
const PROD_MD5 = "709f1552227775aa9a46b6258ecb8c4f";   // md5(prosrc) de glocke_meldungen au staging, 10.11.2026
const WER = ["tom", "eva", "alt", "probe", "anna", "ben", "cem"];
const TYPEN = [null, ["nachricht", "lohn"], ["dokument_ablauf", "dokument_angefordert"], [], ["gibt_es_nicht"]];
const id = (n) => KONTEN[n].sub;
const META = `select pg_get_function_identity_arguments(p.oid) args, pg_get_function_result(p.oid) ret, p.provolatile v, p.prosecdef sd,
                     p.proconfig::text cfg, p.proacl::text acl, p.proretset srf, md5(p.prosrc) md5, p.prosrc src
                from pg_proc p where p.oid = to_regprocedure($1)`;

let db, vorher, nachher;
const lesen = (fn, wer, typen) => als(db, wer, () => db.query(`select * from public.${fn}($1)`, [typen])).then((x) => x.rows, (e) => e.code);
const zeit = async (fn, n = 5) => { let best = Infinity; for (let i = 0; i < n; i++) { const a = performance.now(); await fn(); best = Math.min(best, performance.now() - a); } return Math.round(best * 10) / 10; };

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG] });
  await db.query("update public.profiles set drole = 'verwaltung' where id = $1", [id("eva")]);   // Eva : le droit médical (dokumente.medizinisch.select) — elle voit les pièces, Tom (teamleiter) non
  vorher = (await db.query(META, ["public.glocke_meldungen(text[])"])).rows[0];
  // l'ancien corps, gardé sous un autre nom (mêmes attributs)
  const def = (await db.query("select pg_get_functiondef(to_regprocedure('public.glocke_meldungen(text[])')) d")).rows[0].d;
  await db.exec(def.replace("FUNCTION public.glocke_meldungen(", "FUNCTION public.glocke_meldungen_alt("));
  await db.exec("grant execute on function public.glocke_meldungen_alt(text[]) to authenticated");
  await spielen(db, MIG);
  nachher = (await db.query(META, ["public.glocke_meldungen(text[])"])).rows[0];
  // les pièces : une connue non médicale, une médicale — le masque des profils sans droit médical en dépend
  await db.exec(`
    set session_replication_role = replica;
    insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id, an, zurueckgezogen_am, daten, ziel, created_at, push_gesendet_am)
      select (array['${WER.map(id).join("','")}'])[1 + (i % 7)]::uuid,
             (array['nachricht','plan_geaendert','dokument_ablauf','lohn','urlaub','push_probe','material','dokument_angefordert'])[1 + (i % 8)],
             (array['info','wichtig','kritisch'])[1 + (i % 3)]::public.notification_prioritaet,
             'Titel ' || (i % 300), repeat('Text ', 18) || i,
             case when i % 130 = 0 then null
                  when i % 8 = 2 then 'dok-ablauf-ma:d' || (i % 400) || ':x'
                  when i % 8 = 7 then 'dokument-angefordert:ma' || (i % 9) || ':typ' || (i % 5)
                  when i % 97 = 0 then 'dokument-zurueck-d' || (i % 50)
                  else 'q-' || (i % 3800) end,
             case when i % 18 = 0 then null when i % 5 = 0 then 'ma:*' when i % 5 = 1 then 'ma:anna-a' when i % 5 = 2 then 'ma:ben-b'
                  when i % 5 = 3 then 'dispo:verwaltung' else 'konto:${id("eva")}' end,
             case when i % 14 = 0 then now() end,
             case when i % 9 = 0 then jsonb_build_object('anrufen', '+4900000', 'k', i) when i % 9 = 1 then jsonb_build_object('anrufen_ma', 'x') end,
             jsonb_build_object('view', 'dokumente'),
             now() - ((i % 5000) || ' minutes')::interval, now()
        from generate_series(1, 12000) i
      on conflict do nothing;
    set session_replication_role = origin;
    analyze public.notifications;`);
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("① la migration remplace le corps de prod, et rien d'autre", () => {
  it("avant : le corps de prod/staging ; après : le nouveau", () => {
    expect(vorher.md5).toBe(PROD_MD5);
    const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase", "baseline", "manifest-produktion.json"), "utf8"));
    const koerper = prod.schema.koerper["glocke_meldungen(p_typen text[])"];   // l'empreinte de Production (espaces normalisés)
    expect(fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8")).toContain("= '" + koerper + "'");
    expect(nachher.src).toContain("SERVEUR-RAPIDE 110700");
    expect(nachher.md5).not.toBe(PROD_MD5);
  });
  it("signature, retour, STABLE, SECURITY DEFINER, search_path, grants : inchangés", () => {
    const { md5: _a, src: _b, ...v } = vorher; const { md5: _c, src: _d, ...n } = nachher;
    expect(n).toEqual(v);
    expect(n).toMatchObject({ args: "p_typen text[]", v: "s", sd: true, cfg: '{"search_path=\\"\\""}', srf: true });
    expect(n.acl).toContain("authenticated=X"); expect(n.acl).not.toContain("anon="); expect(n.acl).not.toMatch(/[{,]=X/);
  });
  it("toutes les gardes de droits de l'ancien corps sont dans le nouveau", () => {
    for (const garde of ["raise exception 'Nicht angemeldet' using errcode = '28000'", "public.app_state_lesbar('state:notifv2')", "public.glocke_buero()",
      "n.quelle_id is not null", "n.zurueckgezogen_am is null", "n.typ <> 'push_probe'", "p_typen is null or n.typ = any (p_typen)",
      "public.glocke_ist_stueck(", "public.glocke_med_verdeckt(", "public.glocke_meine_ids()", "- 'anrufen' - 'anrufen_ma'", "p.role <> 'mitarbeiter'"]) {
      expect(vorher.src.includes(garde) || garde === "public.glocke_meine_ids()").toBe(true);
      expect(nachher.src).toContain(garde);
    }
    // glocke_ist_meine écrite dans la requête : ses quatre branches, mot pour mot
    expect(nachher.src).toMatch(/n\.empfaenger_id is not null and n\.empfaenger_id = v_uid\)\s+or n\.an = 'ma:\*'\s+or n\.an = 'konto:' \|\| v_uid::text\s+or \(n\.an like 'ma:%' and substr\(n\.an, 4\) = any \(v_ids\)\)/);
  });
});

describe("② parité : mêmes lignes, même ordre, mêmes valeurs", () => {
  const bilan = {};
  it.each(WER.flatMap((w) => TYPEN.map((t, i) => [w, i, t])))("%s · types n° %i", async (wer, i, typen) => {
    const alt = await lesen("glocke_meldungen_alt", wer, typen);
    const neu = await lesen("glocke_meldungen", wer, typen);
    expect(neu).toEqual(alt);
    if (i === 0) bilan[wer] = alt;
  });
  it("le jeu est varié : bureau ≠ Mitarbeiter, pièces masquées ET visibles, `anrufen` ôté hors bureau", async () => {
    const stueck = (l) => l.filter((m) => /^dok|^dokument-/.test(m.quelle_id)).length;
    const alle = (await db.query("select count(distinct quelle_id) n from public.notifications where quelle_id is not null and zurueckgezogen_am is null and typ <> 'push_probe'")).rows[0].n;
    const alleStueck = (await db.query("select count(distinct quelle_id) n from public.notifications where quelle_id ~ '^dok' and zurueckgezogen_am is null and typ <> 'push_probe'")).rows[0].n;
    expect(bilan.tom.length).toBeGreaterThan(2000);
    expect(bilan.anna.length).toBeGreaterThan(200); expect(bilan.anna.length).toBeLessThan(bilan.tom.length);   // G39 : les siennes
    expect(bilan.anna.map((m) => m.quelle_id)).not.toEqual(bilan.ben.map((m) => m.quelle_id));
    expect(bilan.alt.length).toBeLessThan(bilan.tom.length); expect(bilan.cem.length).toBeGreaterThan(0);   // un compte désactivé n'est pas « bureau » : les siennes seulement
    const masken = WER.map((w) => stueck(bilan[w]));
    console.log(`[serveur rapide 110700] avis vivants ${alle} (dont pièces ${alleStueck}) ; rendus ${WER.map((w) => w + " " + bilan[w].length).join(", ")} ; pièces rendues ${WER.map((w, k) => w + " " + masken[k]).join(", ")}`);
    expect(stueck(bilan.eva)).toBe(Number(alleStueck));           // droit médical : toutes les pièces
    expect(stueck(bilan.tom)).toBe(0);                             // bureau sans droit médical : pièces inconnues masquées
    expect(bilan.eva.length).toBe(Number(alle)); expect(bilan.tom.length).toBe(Number(alle) - Number(alleStueck));
    expect(stueck(bilan.anna)).toBeGreaterThan(0); expect(stueck(bilan.anna)).toBeLessThan(Number(alleStueck));   // la porteuse : les siennes
    expect(bilan.tom.some((m) => m.daten && m.daten.anrufen)).toBe(true);
    expect(bilan.anna.some((m) => m.daten && (m.daten.anrufen || m.daten.anrufen_ma))).toBe(false);
  });
});

describe("③ les refus", () => {
  it("anon : 42501 (aucun grant), comme avant", async () => {
    expect(await lesen("glocke_meldungen", null, null)).toBe("42501");
  });
  it("une session sans uid : 28000, ancien et nouveau", async () => {
    const ohne = async (fn) => {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "authenticated" })]);
      await db.exec("set role authenticated");
      try { await db.query(`select * from public.${fn}(null)`); return "ok"; } catch (e) { return e.code; }
      finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    };
    expect(await ohne("glocke_meldungen_alt")).toBe("28000");
    expect(await ohne("glocke_meldungen")).toBe("28000");
  });
  it("plus de 500 types : 22023 (garde d'entrée neuve) ; 500 passent", async () => {
    expect(await lesen("glocke_meldungen", "tom", Array.from({ length: 501 }, (_, i) => "t" + i))).toBe("22023");
    expect(await lesen("glocke_meldungen", "tom", Array.from({ length: 500 }, (_, i) => "t" + i))).toEqual([]);
  });
});

describe("④ mesure", () => {
  it("le Mitarbeiter lit sa cloche nettement plus vite ; le bureau pas plus lentement", async () => {
    const m = {};
    for (const wer of ["tom", "anna"]) for (const fn of ["glocke_meldungen_alt", "glocke_meldungen"]) {
      m[wer + ":" + fn] = await als(db, wer, () => zeit(() => db.query(`select count(*) from public.${fn}(null)`)));
    }
    console.log(`[serveur rapide 110700] glocke_meldungen, 12 000 avis (PGlite) : Mitarbeiter ${m["anna:glocke_meldungen_alt"]} ms → ${m["anna:glocke_meldungen"]} ms ; bureau ${m["tom:glocke_meldungen_alt"]} ms → ${m["tom:glocke_meldungen"]} ms`);
    expect(m["anna:glocke_meldungen"]).toBeLessThan(m["anna:glocke_meldungen_alt"] * 0.6);
    expect(m["tom:glocke_meldungen"]).toBeLessThan(m["tom:glocke_meldungen_alt"] * 1.15);
  });
});

describe("⑤ la migration", () => {
  const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
  const sql = roh.replace(/--[^\n]*/g, "");
  it("ne supprime rien, ne crée ni table ni index, une seule fonction", () => {
    expect(sql).not.toMatch(/\b(drop|delete|truncate|alter\s+table|create\s+(unique\s+)?index|create\s+table)\b/i);
    expect([...sql.matchAll(/create or replace function public\.([a-z_]+)/g)].map((m) => m[1])).toEqual(["glocke_meldungen"]);
  });
  it("rejouable : une seconde pose laisse le même corps", async () => {
    await db.exec(roh);
    expect((await db.query(META, ["public.glocke_meldungen(text[])"])).rows[0].md5).toBe(nachher.md5);
  });
  it("un monde dont le corps n'est pas celui de prod n'est pas touché", async () => {
    await db.exec("begin");
    try {
      const def = (await db.query("select pg_get_functiondef(to_regprocedure('public.glocke_meldungen_alt(text[])')) d")).rows[0].d;
      await db.exec(def.replace("FUNCTION public.glocke_meldungen_alt(", "FUNCTION public.glocke_meldungen(").replace("v_buero boolean;", "v_buero boolean; -- autre monde"));
      const davor = (await db.query(META, ["public.glocke_meldungen(text[])"])).rows[0].md5;
      await db.exec(roh);
      expect((await db.query(META, ["public.glocke_meldungen(text[])"])).rows[0].md5).toBe(davor);
    } finally { await db.exec("rollback"); }
  });
});
