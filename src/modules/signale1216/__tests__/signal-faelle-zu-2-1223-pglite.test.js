// C2-STUFE4 (23.12.2026) — 20261223147600 (PGlite, arbre entier) : un Gespräch répondu, un Ziel jugé, un Notfall lu et passé se ferment avec leur raison ; un Notfall
// que personne n'a lu reste ; l'inverse rend les noms et la liste d'avant. DONNÉES INVENTÉES, aucune base vraie.
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { OHNE_SCHLUSS } from "../signalErledigt.js";
import { antragGlockenId } from "../../antraege/logic.js";
import { ALLE_PROFILE } from "../../../lib/roles.js";

const N = "20261223147600_signale_faelle_zu_2_1223", KEY = "zwilling:meldungen_ablegen_1223", JETZT = "2026-12-23T13:28:00Z", J = JSON.stringify, sub = KONTEN.einsatzleiter.sub;
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const karte = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [J(o)]);
const kv = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : J(v)]);
const glocke = (id, typ, o = {}) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, ziel, created_at, gelesen_am) values ($1, $2, $3, 'wichtig', 'Banc', 'Banc', $4, $5::jsonb, $6, $7)", [sub, o.an || "dispo:chefin", typ, id, J(o.ziel || {}), o.am || "2026-12-22T08:00:00Z", o.gelesen || null]);
const lauf = async () => (await q("select public.signale_faelle_zu_2_1223($1::timestamptz) n", [JETZT]))[0].n;
const zu = async () => Object.fromEntries((await q("select quelle_id q, daten ->> 'zurueck_weil' w from public.notifications where zurueckgezogen_am is not null")).map((x) => [x.q, x.w]));
beforeAll(async () => { W = await weltAufbauen({ voll: true }); }, 600000); afterAll(async () => { if (W && W.close) await W.close(); });
beforeEach(async () => { await W.exec("reset role"); await q("delete from public.notifications"); });

describe("20261223147600", () => {
  it("clé AUS : rien ; AN : fermé avec sa raison, le reste demeure", async () => {
    await kv("chat:konv:bs:1", { messages: [{ id: "m1", ts: "2026-12-22T08:00:01Z", vonRolle: "x" }, { id: "m2", ts: "2026-12-22T09:00:00Z", vonRolle: "chefin" }] });
    await kv("chat:konv:bs:2", { messages: [{ id: "m1", ts: "2026-12-22T09:00:00Z", vonRolle: null }, { id: "m0", ts: "2026-12-21T09:00:00Z", vonRolle: "chefin" }] }); await kv("chat:konv:bs:3", "{kaputt");
    await kv("state:koordination", { ziele: [{ id: "a", status: "erreicht" }, { id: "b", status: "gemeldet" }, { id: "c", status: "unzureichend" }] });
    for (const i of [1, 2, 3]) await glocke(`chat:bs:${i}:m1:dispo:chefin`, "chat_nachricht", { ziel: { konvId: `bs:${i}` } });
    await glocke("chat:bs:1:m1:ma:x", "chat_nachricht", { ziel: { konvId: "bs:1" }, an: "ma:x" });
    for (const i of ["a", "b", "c", "d"]) await glocke(`ziel:${i}:rueckmeldung`, "ziel_rueckmeldung");
    await glocke("n:alt", "ma_notfall", { gelesen: "2026-12-22T09:00:00Z" }); await glocke("n:ungelesen", "ma_notfall", { am: "2026-11-01T08:00:00Z" }); await glocke("n:heute", "ma_notfall", { am: "2026-12-23T08:00:00Z", gelesen: "2026-12-23T09:00:00Z" });
    await karte({}); expect(await lauf()).toBe(0); await karte({ [KEY]: "an" }); expect(await lauf()).toBe(4);
    expect(await zu()).toEqual({ "chat:bs:1:m1:dispo:chefin": "du im Gespräch geantwortet hast", "ziel:a:rueckmeldung": "das Ziel geprüft ist", "ziel:c:rueckmeldung": "das Ziel geprüft ist", "n:alt": "das Büro ihn gesehen hat und die Schicht vorbei ist" });
    expect(await lauf()).toBe(0);
  });
  it("Gespräch : une relance du même auteur, ou la réponse d'un autre profil, ne ferme pas ma Meldung non lue (relevé de C2-PLAN-ABNAHME)", async () => {
    await karte({ [KEY]: "an" }); const ziel = { konvId: "bs:9" }, m = (id, h, vonRolle) => ({ id, ts: `2026-12-22T${h}:00:00Z`, vonRolle });
    for (const r of ["chefin", "einsatzleiter", "qm"]) await glocke(`chat:bs:9:m1:dispo:${r}`, "chat_nachricht", { ziel, an: `dispo:${r}` });
    await kv("chat:konv:bs:9", { messages: [m("m1", "07", "projektmanager"), m("m2", "09", "projektmanager"), m("m3", "10", null)] }); expect(await lauf()).toBe(0);
    await kv("chat:konv:bs:9", { messages: [m("m1", "07", "projektmanager"), m("m4", "11", "qm")] }); expect(await lauf()).toBe(1); expect(Object.keys(await zu())).toEqual(["chat:bs:9:m1:dispo:qm"]);
  });
  it("147700 : l'Antrag tranché ou à la corbeille se ferme chez CHAQUE profil, sous le vrai nom de sa cloche ; l'introuvable après sept jours ; l'ouvert reste", async () => {
    const profile = ALLE_PROFILE.filter((d) => d !== "lohn"), eins = async () => (await q("select public.signale_faelle_zu_1223($1::timestamptz) n", [JETZT]))[0].n; await karte({ [KEY]: "an" });
    for (const d of ALLE_PROFILE) for (const x of ["", ":sv2:chefin"]) expect((await q("select public.signal_antrag_sache($1) s", [antragGlockenId("mxy1-a", d) + x]))[0].s).toBe("antrag:mxy1-a");
    await kv("state:antraege", [{ id: "zu", typ: "urlaub", status: "genehmigt" }, { id: "auf", typ: "urlaub", status: "beantragt" }]); await kv("state:sonstige_antraege", { antraege: [{ id: "korb", typ: "tausch", status: "beantragt", geloescht: true }] });
    for (const id of ["zu", "auf", "korb", "weg", "neuweg"]) for (const d of ALLE_PROFILE) await glocke(antragGlockenId(id, d), "antrag_neu", { an: `dispo:${d}`, am: id === "neuweg" ? "2026-12-20T08:00:00Z" : "2026-11-20T08:00:00Z" });
    expect(await eins()).toBe(2 * profile.length); expect(await lauf()).toBe(profile.length);
    const w = await zu(); expect(w["antrag:zu:gf"]).toBe("der Antrag entschieden ist"); expect(w["antrag:korb:gf"]).toBe("der Antrag gelöscht ist"); expect(w["antrag:weg:gf"]).toBe("es den Antrag nicht mehr gibt"); for (const k of Object.keys(w)) expect(k).not.toMatch(/^antrag:(auf|neuweg)|:lohn$/);
    // jusqu'au 11.11.2026 : « antrag:<id>:<profil> », sans « p: » (relevé du 23.12. : 26 cloches de la direction). L'Antrag ouvert reste ouvert.
    await q("delete from public.notifications"); for (const id of ["zu", "auf", "weg"]) for (const d of profile) await glocke(`antrag:${id}:${d}`, "antrag_neu", { an: `dispo:${d}`, am: "2026-11-05T08:00:00Z" });
    expect(await eins()).toBe(profile.length); expect(await lauf()).toBe(profile.length); expect((await q("select distinct split_part(quelle_id, ':', 2) i from public.notifications where zurueckgezogen_am is null")).map((x) => x.i)).toEqual(["auf"]);
    for (const leer of ["[]", "{kaputt"]) { await q("update public.notifications set zurueckgezogen_am = null"); await kv("state:antraege", leer); expect(await lauf(), leer).toBe(0); }
  });
  it("147700 : un Notfall passé, lu par un collègue, se ferme ; un mot du bureau à la même personne ne prouve rien : non lu, il reste (147900) ; les mois anciens de la statistique", async () => {
    await karte({ [KEY]: "an" }); const am = "2026-12-10T08:00:00Z", d = (id, maId, mehr) => ({ id, maId, from: "dispo", von: "Muster B", topic: "problem", ts: "2026-12-10T09:00:00Z", ...mehr });
    await kv("state:msgs", [...["a", "b", "c", "e"].map((i) => ({ id: "m" + i, maId: "p" + i, from: "ma", ts: am })), d("1", "pb"), d("2", "pc", { topic: "ln" }), d("3", "pe", { ts: "2026-12-20T09:00:00Z" })]);
    for (const i of ["a", "b", "c", "e"]) await glocke(`ma-meldung:m${i}:dispo:chefin`, "ma_notfall", { am }); await glocke("ma-meldung:ma:dispo:einsatzleiter", "ma_notfall", { am, an: "dispo:einsatzleiter", gelesen: am });
    for (const k of ["2026-10", "2026-11", "2026-12", "2025-W51"]) { await glocke("s:" + k, "statistik_daten_unvollstaendig"); await q("update public.notifications set text = $1 where quelle_id = $2", [`[${k}] Banc: Datenqualität 40 % — 5 Schichten nicht bestätigt — Lohn vorläufig.`, "s:" + k]); }
    await lauf(); expect(Object.keys(await zu()).sort()).toEqual(["ma-meldung:ma:dispo:chefin", "ma-meldung:ma:dispo:einsatzleiter", "s:2026-10"]);
  });
  it("147700 : l'inverse rend 147400 et 147600, la reprise revient", async () => {
    const def = async () => (await q("select string_agg(prosrc, '|' order by proname) s from pg_proc where proname like 'signale_faelle_zu%'"))[0].s, lade = (p) => W.exec(__anwenden(() => fs.readFileSync(p, "utf8"))), V = "20261223147700_signale_faelle_genau_1223", neu = await def();
    const V9 = "20261223147900_notfall_nur_gelesen_1223"; await lade(`supabase/rollback/${V9}_inverse.sql`); expect(await def()).toContain("3 days"); await lade(`supabase/migrations/${V9}.sql`); expect(await def()).toBe(neu); await lade(`supabase/rollback/${V9}_inverse.sql`);
    const V8 = "20261223147800_signal_antrag_alter_name_1223", sache = async () => (await q("select public.signal_antrag_sache('antrag:x:chefin') s"))[0].s; expect(await sache()).toBe("antrag:x"); await lade(`supabase/rollback/${V8}_inverse.sql`); expect(await sache()).toBe("antrag:x:chefin");
    await lade(`supabase/rollback/${V}_inverse.sql`); expect(await def()).not.toContain("signal_antrag_sache"); await lade(`supabase/migrations/${V}.sql`); await lade(`supabase/migrations/${V8}.sql`); await lade(`supabase/migrations/${V9}.sql`); expect(await def()).toBe(neu);
    for (const f of ["signale_faelle_zu_1223(timestamptz)", "signale_faelle_zu_2_1223(timestamptz)", "signal_antrag_sache(text)"]) for (const r of ["anon", "authenticated"]) expect((await q(`select has_function_privilege('${r}', 'public.${f}', 'execute') x`))[0].x).toBe(false);
  });
  it("la liste = signalErledigt.js ; personne ne l'appelle depuis l'app ; l'inverse, puis la reprise", async () => {
    const liste = async () => (await q("select public.signal_ohne_schluss_typen() l"))[0].l, name = async () => (await q("select name, auskunft from public.signal_namen_1223() where typ = 'dokument_unterschrieben_zurueck'"))[0], lade = (p) => W.exec(__anwenden(() => fs.readFileSync(p, "utf8")));
    expect(await liste()).toEqual([...OHNE_SCHLUSS]); expect(await name()).toEqual({ name: "Unterschriebenes Dokument ist zurück", auskunft: true });
    for (const r of ["anon", "authenticated"]) expect((await q(`select has_function_privilege('${r}', 'public.signale_faelle_zu_2_1223(timestamptz)', 'execute') x`))[0].x).toBe(false);
    await W.exec("create or replace function cron.unschedule(job_name text) returns boolean language sql as $f$ with d as (delete from cron.job where jobname = job_name returning 1) select exists (select 1 from d) $f$");
    await lade(`supabase/rollback/${N}_inverse.sql`); expect(await liste()).not.toContain("chat_nachricht"); expect((await name()).auskunft).toBe(false); expect((await q("select 1 from cron.job where jobname = 'signale-faelle-zu-2'")).length).toBe(0);
    await lade(`supabase/migrations/${N}.sql`); expect(await liste()).toEqual([...OHNE_SCHLUSS]); expect((await q("select 1 from cron.job where jobname = 'signale-faelle-zu-2'")).length).toBe(1);
  });
});
