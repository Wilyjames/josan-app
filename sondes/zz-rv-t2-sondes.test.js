// SONDES DE RELECTURE ADVERSE T2 (jetable, non versé). DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { basisAufbauen, als, code, KONTEN, DROLES, DF, DF_ALLE } from "./_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const ROT = process.env.DF_ROT === "1";
const VK = "state:verwaltung";
const OUT = process.env.RV_OUT || "/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/sondes.json";
const R = {};
const TYPEN = [
  { id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch", pflicht: true },
  { id: "t-sipo", name: "SiPo-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["SIPO"] },
];
const DOKS = [
  { id: "med-anna-g25", mitarbeiterId: "anna-a", typId: "t-g25", ablaufAm: "2026-12-24", createdAt: "2026-01-15T08:00:00Z" },
  { id: "med-bert-g25", mitarbeiterId: "bert-b", typId: "t-g25", ablaufAm: "2026-10-01", createdAt: "2026-01-15T08:00:00Z" },
  { id: "frei-anna-sipo", mitarbeiterId: "anna-a", typId: "t-sipo", ablaufAm: "2027-03-01" },
];
const MARK = ["med-anna-g25", "med-bert-g25", "G25-Untersuchung", "Diabetes", "med-purged", "2026-12-24"];
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const treffer = (s) => MARK.filter((m) => String(s || "").includes(m));
const ROLLEN = [...DROLES, "ma"];

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? Object.values(DF) : [] });
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] });
  await q("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify({ verwaltung: "an", verwaltung_dokumente: "an" })]);
  await setzen(VK, { dokumentTypen: TYPEN, maDokumente: DOKS, medizinischZugriffe: [] });
  await q("select public.kv_spiegel_angleichen('verwaltung', true)").catch(() => null);
  // journal : une ligne de CONTRÔLE (forme réelle : ref objet → ref_text JSON, sans details), comme repository.js:1312
  const ein = (aktion, ref, details, grund) => q(`insert into public.event_log (am, typ, domaene, aktion, ref_text, grund, payload, quelle_key)
      values (now(), 'verwaltung.' || $1, 'verwaltung', $1, $2, $4, $3::jsonb, 'verlauf')`,
  [aktion, ref, JSON.stringify({ id: `rv-${aktion}`, ...(details ? { details } : {}) }), grund]);
  await db.exec("set session_replication_role = replica");
  await ein("dokument_unklar", JSON.stringify({ dokumentId: "med-bert-g25", typId: "t-g25", mitarbeiterId: "bert-b" }), null, "Attest unleserlich (Diabetes)");
  await ein("dokument_endgueltig_geloescht", "med-purged", { mitarbeiterId: "bert-b", typId: "t-weg", kategorie: "medizinisch" }, "Art. 17");
  // cloches : dokument_geloescht (texte = nom du type, repository.js:1009), dokument_unklar (notiz), dok-ablauf d'une pièce purgée
  const g = (typ, qid, an, text) => q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id)
      values ($1, $2, $3, 'wichtig', $4, $4, $5, $1)`, [KONTEN.verwaltung.sub, an, typ, text, qid]);
  await g("dokument_geloescht", "dokument-endgueltig:med-x", "ma:bert-b", "G25-Untersuchung · Art. 17");
  await g("dokument_unklar", "dok-pruefung:med-bert-g25", "ma:bert-b", "Attest unleserlich (Diabetes)");
  await g("dokument_ablauf", "dok-ablauf:med-purged:2026-10-01:abgelaufen", "dispo:verwaltung", "Bert Brandt · G25-Untersuchung — seit 2026-10-01 abgelaufen");
  await db.exec("set session_replication_role = origin");
}, 1800000);
afterAll(async () => { fs.writeFileSync(OUT + (ROT ? ".rot" : ""), JSON.stringify(R, null, 1)); if (db) await db.close(); });

describe("sondes", () => {
  it("S1 planbar_medizinisch : code par rôle", async () => {
    const t = (await q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d;
    R.planbar = {};
    for (const n of ROLLEN) R.planbar[n] = await als(db, n, () => code(q("select public.planbar_medizinisch($1::jsonb)", [JSON.stringify([{ maId: "anna-a", datum: t }])])));
  });
  it("S2 fenêtre : bords", async () => {
    const f = (await q("select lower(public.planbar_medizinisch_fenster())::text lo, (upper(public.planbar_medizinisch_fenster()) - 1)::text hi"))[0];
    const d = async (x) => (await q(`select ($1::date + $2::int)::text r`, [x.split("|")[0], Number(x.split("|")[1])]))[0].r;
    R.fenster = { ...f };
    for (const [nom, x] of [["lo", `${f.lo}|0`], ["lo-1", `${f.lo}|-1`], ["hi", `${f.hi}|0`], ["hi+1", `${f.hi}|1`]]) {
      const dt = await d(x);
      R.fenster[nom] = [dt, await als(db, "lohn", () => code(q("select public.planbar_medizinisch($1::jsonb)", [JSON.stringify([{ maId: "anna-a", datum: dt }])])))];
    }
    // l'expression de la fenêtre, jour par jour, pour des « aujourd'hui » au changement d'année
    R.fensterJahr = (await q(`select t::text, least(t - 45, (date_trunc('month', t) - interval '1 month')::date)::text lo, (t + 62)::text hi
       from unnest(array['2026-12-31','2027-01-01','2027-01-15','2027-02-14','2027-03-01','2027-03-31','2028-03-01']::date[]) t`));
  });
  it("S3 cloches (glocke_meldungen)", async () => {
    R.glocke = {};
    for (const n of ROLLEN) {
      const r = await als(db, n, async () => { try { return JSON.stringify(await q("select quelle_id, titel, text from public.glocke_meldungen(null)")); } catch (e) { return "ERR " + e.code; } });
      R.glocke[n] = treffer(r);
    }
  });
  it("S4 journal (verlauf_seite + event_log direct)", async () => {
    R.journal = {};
    for (const n of ROLLEN) {
      const s = await als(db, n, async () => { try { return JSON.stringify(await q("select * from public.verlauf_seite(null, now() - interval '1 day', null, null, null, null, 500)")); } catch (e) { return "ERR " + e.code; } });
      const d = await als(db, n, async () => { try { return JSON.stringify(await q("select aktion, ref_text, grund, payload from public.event_log where am > now() - interval '1 day'")); } catch (e) { return "ERR " + e.code; } });
      R.journal[n] = { seite: treffer(s), direkt: treffer(d) };
    }
  });
  it("S5 balayage : toute relation lisible + app_state + parts", async () => {
    const rels = (await q(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r','v','m','p') and has_table_privilege('authenticated', c.oid, 'select') order by 1`)).map((r) => r.relname);
    const keys = (await q("select key from public.app_state order by 1")).map((r) => r.key);
    R.balayage = {};
    for (const n of ROLLEN) {
      const hit = {};
      await als(db, n, async () => {
        for (const rel of rels) {
          try { const t = (await q(`select coalesce(string_agg(to_jsonb(x)::text, ' '), '') s from (select * from public.${'"' + rel + '"'} limit 5000) x`))[0].s; const h = treffer(t); if (h.length) hit[rel] = h; } catch { /* refus */ }
        }
        for (const k of keys) {
          try { const t = JSON.stringify((await q("select public.app_state_eigen_lesen($1) r", [k]))[0].r); const h = treffer(t); if (h.length) hit["eigen:" + k] = h; } catch { /* refus */ }
        }
      });
      R.balayage[n] = hit;
    }
  });
  it("S6 rejeu deux fois + SECURITY DEFINER sans search_path + delete/drop", async () => {
    const sig = async () => (await q(`select md5(string_agg(p.oid::regprocedure::text || pg_get_functiondef(p.oid), '|' order by 1)) h
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'`))[0].h;
    const pol = async () => (await q("select md5(string_agg(tablename || policyname || coalesce(qual,''), '|' order by 1)) h from pg_policies where schemaname='public'"))[0].h;
    const vorher = [await sig(), await pol()];
    const fehler = [];
    for (let i = 0; i < 2; i++) for (const f of DF_ALLE) { try { await spielen(db, f); } catch (e) { fehler.push(String(e.message).slice(0, 200)); } }
    R.rejeu = { fehler, fonctionsIdentiques: vorher[0] === await sig(), policiesIdentiques: vorher[1] === await pol() };
    R.definerSansSP = (await q(`select p.oid::regprocedure::text f, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname='public' and p.prosecdef and (p.proconfig is null or not exists (select 1 from unnest(p.proconfig) c where c like 'search_path=%'))
         and p.proname in ('planbar_medizinisch','planbar_medizinisch_berechtigt','med_maske','verlauf_med_verdeckt_pruefen','glocke_med_verdeckt','glocke_zurueckziehen','glocke_meldungen',
           'app_state_ma_wochen_zellen','app_state_ma_wochen_kurz','app_state_ma_ist_sicht','app_state_ma_wkarte_sicht','app_state_zeile_nur_teil','team_kollege','dokumente_vor_ganzer_geste',
           'app_state_ma_projektion','app_state_eigen_schreiben','app_state_ma_verborgen','kv_zeilen_setzen','verlauf_seite','verlauf_richtigstellungen','verlauf_zu_refs','app_state_ma_schichten_sicht','event_log_partition_anlegen')`));
    R.spDesFonctions = (await q(`select p.proname, p.prosecdef, p.proconfig::text from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname='public' and p.proname in ('planbar_medizinisch','med_maske','glocke_meldungen','app_state_ma_ist_sicht','team_kollege','verlauf_seite','app_state_eigen_schreiben') order by 1`));
  });
  it("S7 écriture directe : la ligne entière et les miroirs (dernier : altère les données)", async () => {
    const kvs = (await q(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname='public' and c.relkind in ('r','p') and c.relname like 'kv%verwalt%'`)).map((r) => r.relname);
    R.kvVerwaltung = kvs;
    R.ecriture = {};
    for (const n of ["lohn", "qm", "einsatzleiter", "teamleiter", "fuhrpark", "ma"]) {
      const res = {};
      await als(db, n, async () => {
        try { res.update = (await q("update public.app_state set value = '{\"dokumentTypen\":[],\"maDokumente\":[]}', version = version + 1 where key = 'state:verwaltung' returning 1")).length; } catch (e) { res.update = "ERR " + e.code; }
        for (const t of kvs) { try { res["del:" + t] = (await q(`delete from public."${t}" returning 1`)).length; } catch (e) { res["del:" + t] = "ERR " + e.code; } }
        try { res.eigenSchreiben = JSON.stringify((await q("select public.app_state_eigen_schreiben('state:verwaltung', '{\"dokumentTypen\":[],\"maDokumente\":[]}'::text, null::bigint) r"))[0].r).slice(0, 80); } catch (e) { res.eigenSchreiben = "ERR " + e.code; }
      });
      res.medNoch = treffer((await q("select value from public.app_state where key = 'state:verwaltung'"))[0]?.value);
      R.ecriture[n] = res;
    }
  });
});
