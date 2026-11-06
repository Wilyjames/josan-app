// SONDES DE RELECTURE ADVERSE T3 (jetable, non versé). DONNÉES INVENTÉES.
import { describe, it, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { basisAufbauen, als, code, KONTEN, DROLES, DF, DF_ALLE } from "./_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const ROT = process.env.DF_ROT === "1";
const VK = "state:verwaltung";
const OUT = process.env.RV_OUT || "/tmp/claude-0/-home-user-josan-app/924d47fe-9cef-56dd-8315-ab7e5fe27af1/scratchpad/sondes-t3.json";
const R = {};
const TYPEN = [
  { id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch", pflicht: true },
  { id: "t-sipo", name: "SiPo-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["SIPO"] },
];
const DOKS = [
  { id: "med-anna-g25", mitarbeiterId: "anna-a", typId: "t-g25", ablaufAm: "2026-12-24", createdAt: "2026-01-15T08:00:00Z" },
  { id: "med-bert-g25", mitarbeiterId: "bert-b", typId: "t-g25", ablaufAm: "2026-10-01", createdAt: "2026-01-15T08:00:00Z" },
  { id: "frei-anna-sipo", mitarbeiterId: "anna-a", typId: "t-sipo", ablaufAm: "2027-03-01" },
  { id: "frei-bert-sipo", mitarbeiterId: "bert-b", typId: "t-sipo", ablaufAm: "2027-03-02" },
];
const MARK = ["med-bert-g25", "G25-Untersuchung", "Diabetes", "med-purged", "MEDX", "Ruecken", "2026-10-01", "ZZAUDIT", "Gutachten-Lunge", "AUDITG25"];
const FREI = ["FREIOK"];
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const treffer = (s, m = MARK) => m.filter((x) => String(s || "").includes(x));
const ROLLEN = [...DROLES, "ma"];

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? DF_ALLE : [] });
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }], dokumentRegel: "nur_abgelaufen" });
  await setzen(VK, { dokumentTypen: TYPEN, maDokumente: DOKS, medizinischZugriffe: [] });
  const ein = (aktion, ref, details, grund) => q(`insert into public.event_log (am, typ, domaene, aktion, ref_text, grund, payload, quelle_key)
      values (now(), 'verwaltung.' || $1, 'verwaltung', $1, $2, $4, $3::jsonb, 'verlauf')`,
  [aktion, ref, JSON.stringify({ id: `rv3-${aktion}-${Math.random()}`, ...(details ? { details } : {}) }), grund]);
  await db.exec("set session_replication_role = replica");
  // journal
  await ein("dokument_unklar", JSON.stringify({ dokumentId: "med-bert-g25", typId: "t-g25", mitarbeiterId: "bert-b" }), null, "Attest unleserlich (Diabetes)");
  await ein("dokument_ungueltig", JSON.stringify({ dokumentId: "med-purged", typId: "t-weg", mitarbeiterId: "bert-b" }), null, "Ruecken");
  await ein("dokument_geprueft", JSON.stringify({ typId: "t-g25", mitarbeiterId: "bert-b" }), null, "MEDX geprueft");
  await ein("dokument_endgueltig_geloescht", "med-purged", { mitarbeiterId: "bert-b", typId: "t-weg", kategorie: "medizinisch" }, "Art. 17");
  await ein("dokument_wiederhergestellt", "med-bert-g25", { mitarbeiterId: "bert-b", typId: "t-g25" }, "Diabetes wieder");
  await ein("dokument_geprueft", JSON.stringify({ dokumentId: "frei-bert-sipo", typId: "t-sipo", mitarbeiterId: "bert-b" }), null, "FREIOK");
  // ref objet malformé / tableau
  await ein("dokument_unklar", "[\"med-bert-g25\"]", null, "MEDX tableau");
  await ein("dokument_unklar", "{malformé", null, "MEDX malforme");
  // cloches
  const g = (typ, qid, an, text) => q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id)
      values ($1, $2, $3, 'wichtig', $4, $4, $5, $1)`, [KONTEN.verwaltung.sub, an, typ, text, qid]);
  await g("dokument_geloescht", "dokument-geloescht:med-bert-g25", "ma:bert-b", "G25-Untersuchung · durch X · grund");
  await g("dokument_geloescht", "dokument-endgueltig:med-x", "ma:bert-b", "G25-Untersuchung · Art. 17");
  await g("dokument_geloescht", "dokument-endgueltig-vw:med-x", "dispo:verwaltung", "MEDX grund");
  await g("dokument_unklar", "dok-pruefung:med-bert-g25", "ma:bert-b", "Attest unleserlich (Diabetes)");
  await g("dokument_ungueltig", "dok-pruefung:med-purged", "ma:bert-b", "Ruecken");
  await g("dokument_ablauf", "dok-ablauf:med-purged:2026-10-01:abgelaufen", "dispo:verwaltung", "Bert Brandt · G25-Untersuchung — seit 2026-10-01 abgelaufen");
  await g("dokument_ablauf", "dok-ablauf-ma:med-bert-g25:2026-10-01:abgelaufen", "ma:bert-b", "G25-Untersuchung abgelaufen 2026-10-01");
  await g("dokument_angefordert", "dokument-angefordert:bert-b:t-g25", "ma:bert-b", "Gutachten-Lunge bitte");
  await g("dokument_wiederhergestellt", "dokument-zurueck-med-bert-g25", "dispo:verwaltung", "Diabetes Attest wieder gueltig");
  await g("info", "dok-ablauf:", "dispo", "MEDX leer");
  await g("dokument_ablauf", "DOK-ABLAUF:med-bert-g25:x:y", "dispo", "MEDX casse");
  // non médicales : doivent rester lisibles
  await g("dokument_ablauf", "dok-ablauf:frei-anna-sipo:2027-03-01:bald", "dispo:verwaltung", "FREIOK sipo anna");
  await g("dokument_angefordert", "dokument-angefordert:anna-a:t-sipo", "ma:anna-a", "FREIOK sipo anfordern");
  await db.exec("set session_replication_role = origin");
  // tables relationnelles : ma_dokumente (audit trg_99) + dokumente_ablauf_pruefen (J-30)
  try {
    const m = (await q("insert into public.mitarbeiter (name, source_key) values ('Bert Brandt', 'ma:bert-b') returning id"))[0].id;
    const t = (await q("insert into public.dokument_typen (name, kategorie, voraussetzung_fuer_funktionen) values ('AUDITG25', 'medizinisch', '{}') returning id"))[0].id;
    await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am, notiz) values ($1, $2, current_date + 30, 'ZZAUDIT')", [m, t]);
    await q("update public.ma_dokumente set ablauf_am = current_date + 30, notiz = 'ZZAUDIT2' where typ_id = $1", [t]);
    R.pruefen = (await q("select public.dokumente_ablauf_pruefen() r"))[0].r;
  } catch (e) { R.relErr = String(e.message).slice(0, 300); }
}, 1800000);
afterAll(async () => { fs.writeFileSync(OUT + (ROT ? ".rot" : ""), JSON.stringify(R, null, 1)); if (db) await db.close(); });

describe("sondes T3", () => {
  it("S1 planbar + régime + fenêtre p_heute", async () => {
    const t = (await q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d;
    R.planbar = {};
    for (const n of ROLLEN) R.planbar[n] = await als(db, n, () => code(q("select public.planbar_medizinisch($1::jsonb)", [JSON.stringify([{ maId: "anna-a", datum: t }])])));
    const pm = (fr) => als(db, "lohn", async () => { try { return JSON.stringify((await q("select public.planbar_medizinisch($1::jsonb) r", [JSON.stringify(fr)]))[0].r); } catch (e) { return "ERR " + e.code; } });
    R.regel = { ohne: await pm([{ maId: "bert-b", datum: t }]), auch: await pm([{ maId: "bert-b", datum: t, regel: "auch_fehlend" }]), nur: await pm([{ maId: "bert-b", datum: t, regel: "nur_abgelaufen" }]) };
    try {
      R.fensterFix = await q(`select h::text, lower(public.planbar_medizinisch_fenster(h))::text lo, (upper(public.planbar_medizinisch_fenster(h)) - 1)::text hi
        from unnest(array['2026-11-06','2026-11-20','2026-12-31','2027-01-01']::date[]) h`);
    } catch (e) { R.fensterFix = "ERR " + e.code; }
    try { R.fensterArgs = (await q("select pg_get_function_identity_arguments(p.oid) a from pg_proc p where proname = 'planbar_medizinisch_fenster'")).map((r) => r.a); } catch { /* */ }
  });
  it("S3 cloches", async () => {
    R.glocke = {};
    for (const n of ROLLEN) {
      const r = await als(db, n, async () => { try { return JSON.stringify(await q("select quelle_id, titel, text from public.glocke_meldungen(null)")); } catch (e) { return "ERR " + e.code; } });
      R.glocke[n] = { med: treffer(r), frei: treffer(r, FREI).length, n: (r.match(/quelle_id/g) || []).length };
    }
    // bertma : porteuse
  });
  it("S4 journal", async () => {
    R.journal = {};
    for (const n of ROLLEN) {
      const s = await als(db, n, async () => { try { return JSON.stringify(await q("select * from public.verlauf_seite(null, now() - interval '1 day', null, null, null, null, 500)")); } catch (e) { return "ERR " + e.code; } });
      const d = await als(db, n, async () => { try { return JSON.stringify(await q("select typ, tabelle, aktion, ref_text, grund, payload from public.event_log where am > now() - interval '1 day'")); } catch (e) { return "ERR " + e.code; } });
      R.journal[n] = { seite: treffer(s), direkt: treffer(d), freiSeite: treffer(s, FREI).length };
    }
  });
  it("S5 balayage", async () => {
    const rels = (await q(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r','v','m','p') and has_table_privilege('authenticated', c.oid, 'select') order by 1`)).map((r) => r.relname);
    const keys = (await q("select key from public.app_state order by 1")).map((r) => r.key);
    R.nRels = rels.length; R.nKeys = keys.length;
    R.balayage = {};
    for (const n of ROLLEN) {
      const hit = {};
      await als(db, n, async () => {
        for (const rel of rels) {
          try { const t = (await q(`select coalesce(string_agg(to_jsonb(x)::text, ' '), '') s from (select * from public.${'"' + rel + '"'} limit 5000) x`))[0].s;
            const h = treffer(t); const da = /ablauf_am|"tage"/.test(t) && /ma_dokumente/.test(t); if (h.length || (da && rel !== "dokument_typen")) hit[rel] = [...h, ...(da ? ["ablauf?"] : [])]; } catch { /* refus */ }
        }
        for (const k of keys) {
          try { const t = JSON.stringify((await q("select public.app_state_eigen_lesen($1) r", [k]))[0].r); const h = treffer(t); if (h.length) hit["eigen:" + k] = h; } catch { /* refus */ }
        }
      });
      R.balayage[n] = hit;
    }
  });
  it("S6 rejeu deux fois", async () => {
    const sig = async () => (await q(`select md5(string_agg(p.oid::regprocedure::text || pg_get_functiondef(p.oid), '|' order by 1)) h
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'`))[0].h;
    const pol = async () => (await q("select md5(string_agg(tablename || policyname || coalesce(qual,''), '|' order by 1)) h from pg_policies where schemaname='public'"))[0].h;
    const trg = async () => (await q("select md5(string_agg(tgname || tgrelid::regclass::text, '|' order by 1)) h from pg_trigger where not tgisinternal"))[0].h;
    const vorher = [await sig(), await pol(), await trg()];
    R.rejeuPolVor = await q("select tablename, policyname, md5(coalesce(qual,'')) h from pg_policies where schemaname='public' and policyname='event_log_select' order by 1");
    R.fnVor = Object.fromEntries((await q("select p.oid::regprocedure::text k, md5(pg_get_functiondef(p.oid)) h from pg_proc p where pronamespace='public'::regnamespace and prokind='f'")).map((r) => [r.k, r.h]));
    const fehler = [];
    for (let i = 0; i < 2; i++) for (const f of DF_ALLE) { try { await spielen(db, f); } catch (e) { fehler.push(f + ": " + String(e.message).slice(0, 200)); } }
    R.rejeu = { fehler, fonctions: vorher[0] === await sig(), policies: vorher[1] === await pol(), triggers: vorher[2] === await trg() };
    const fnN = Object.fromEntries((await q("select p.oid::regprocedure::text k, md5(pg_get_functiondef(p.oid)) h from pg_proc p where pronamespace='public'::regnamespace and prokind='f'")).map((r) => [r.k, r.h]));
    R.fnDiff = [...new Set([...Object.keys(R.fnVor), ...Object.keys(fnN)])].filter((k) => R.fnVor[k] !== fnN[k]); delete R.fnVor;
    R.rejeuPol = await q("select tablename, policyname, md5(coalesce(qual,'')) h from pg_policies where schemaname='public' and policyname='event_log_select' order by 1");
  });
  it("S7 notifv2 garde serveur", async () => {
    const v = [{ id: "dok-ablauf:med-bert-g25:2026-10-01:abgelaufen", typ: "dokument_ablauf", text: "MEDX G25" },
      { id: "x1", typ: "dokument_unklar", text: "MEDX" }, { id: "dokument-angefordert:bert-b:t-g25", typ: "dokument_angefordert", text: "MEDX" },
      { id: "dokument-angefordert:anna-a:t-sipo", typ: "dokument_angefordert", text: "FREIOK" }, { id: "y", typ: "nachricht", text: "FREIOK2" },
      { id: "dokument-zurueck-med-bert-g25", typ: "dokument_wiederhergestellt", text: "Diabetes" }];
    await setzen("state:notifv2", v);
    R.notifv2 = (await q("select value from public.app_state where key = 'state:notifv2'"))[0].value;
  });
});
