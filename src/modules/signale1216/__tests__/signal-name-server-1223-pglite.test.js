// C2-STUFE4 (23.12.2026) — 20261223147300 (PGlite, arbre entier). La Sammelmeldung dit des noms, jamais un code ; le serveur porte les noms
// de signalName.js ; l'inverse rend la fonction d'avant. DONNÉES INVENTÉES, aucune base vraie.
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { alleNamen } from "../signalName.js";
import { namenSql } from "../../../../scripts/signale-1216/namen-schreiben.mjs";

const M = "supabase/migrations/20261223147300_sammelmeldung_namen_1223.sql", R = "supabase/rollback/20261223147300_sammelmeldung_namen_1223_inverse.sql";
let W; const q = async (s, p) => (await W.query(s, p)).rows, sub = KONTEN.einsatzleiter.sub;
const def = async () => (await q("select prosrc s from pg_proc where proname = 'signale_v2_digest_zustellen'"))[0].s;
beforeAll(async () => {
  W = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('read_from', '{\"concept:signale_v2_1216\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

// Namen, die eine spätere Migration dazugesetzt hat (20261224015100, 20261224015700, 20261224016700) : die alte Datei kennt sie nicht, der Server wohl (nächste Zeile)
const NEU = ["dokument_ablauf_liste", "eskalation_dokument_ablauf_liste", "krank_tag_gearbeitet", "ersatz_eilt"];
describe("20261223147300 Sammelmeldung", () => {
  it("les noms du serveur = signalName.js, sans code ni doublon", async () => {
    expect(fs.readFileSync("supabase/migrations/20261223147600_signale_faelle_zu_2_1223.sql", "utf8")).toContain(namenSql().split("\n").filter((z) => !NEU.some((n) => z.includes(`('${n}'`))).join("\n"));
    const r = await q("select typ, name, auskunft from public.signal_namen_1223() order by typ collate \"C\"");
    expect(r).toEqual(alleNamen()); expect(r.length).toBeGreaterThan(400);
    for (const x of r) { expect(x.name, x.typ).toMatch(/^\p{Lu}[^_×]+$/u); expect(x.typ).not.toMatch(/lohn|vorschuss|gehalt/); }
  });
  it.each([["20261224015700_signal_name_krank_tag_1224", "krank_tag_gearbeitet"], ["20261224016700_signal_name_ersatz_eilt_1225", "ersatz_eilt"]])("%s : l'inverse retire le nom, la reprise le rend, même sur un corps aux fins de ligne Windows", async (datei, typ) => {
    const lies = (p) => __anwenden(() => fs.readFileSync(`supabase/${p}`, "utf8")), koerper = async () => (await q("select replace(pg_get_functiondef('public.signal_namen_1223()'::regprocedure), e'\\r', '') d"))[0].d, neu = await koerper();
    const MN = lies(`migrations/${datei}.sql`), IN = lies(`rollback/${datei}_inverse.sql`);
    expect(neu).toContain(typ); await W.exec(IN); expect(await koerper()).toBe(neu.replace(new RegExp(`.*${typ}.*\n`), "")); await W.exec(IN);
    await W.exec((await koerper()).replace(/\n/g, "\r\n")); await W.exec(MN); expect(await koerper()).toBe(neu); await W.exec(MN); expect(await koerper()).toBe(neu);
  });
  it("tout type que le plan du serveur met en Sammelmeldung a un nom", async () => {
    expect(await q("select distinct p.neu_typ from public.signale_v2_plan p left join public.signal_namen_1223() n on n.typ = p.neu_typ where p.kanal = 'digest' and n.typ is null")).toEqual([]);
  });
  it("le texte : noms, les plus nombreux d'abord ; un type inconnu n'est jamais un code", async () => {
    const g = (typ, id, d) => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, daten) values ($1, 'dispo:einsatzleiter', $2, 'info', 'Banc', 'Banc', $3, $4::jsonb)", [sub, typ, id, JSON.stringify(d)]);
    await g("zuweisung_status", "b1", {}); await g("zuweisung_status", "b2", {});
    await g("ganz_neu_erfunden", "b4", { signal_kanal: "digest", signal_typ: "ganz_neu_erfunden" });
    await q("select public.signale_v2_digest_zustellen()");
    const t = (await q("select titel, text from public.notifications where typ = 'signal_sammlung' and empfaenger_id = $1", [sub]))[0];
    expect(t.text).toMatch(/^2 × Antworten auf den Wochenplan, /); expect(t.text).toMatch(/1 × Weitere Meldung/); expect(t.text).not.toMatch(/[a-z]_[a-z]/); expect(t.titel).toBe("Deine Sammelmeldung: 3 offen");
  });
  it("personne ne lit la liste ni ne lance l'envoi depuis l'app ; l'inverse rend le corps d'avant, la reprise le nouveau", async () => {
    for (const f of ["signal_namen_1223()", "signale_v2_digest_zustellen()"]) for (const r of ["anon", "authenticated"]) expect((await q(`select has_function_privilege('${r}', 'public.${f}', 'execute') x`))[0].x).toBe(false);
    await W.exec("create or replace function cron.unschedule(job_name text) returns boolean language sql as $f$ with d as (delete from cron.job where jobname = job_name returning 1) select exists (select 1 from d) $f$");
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261223147600_signale_faelle_zu_2_1223_inverse.sql", "utf8")));
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261223147500_signal_abgelaufen_1223_inverse.sql", "utf8")));
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261223147400_signale_erledigt_1223_inverse.sql", "utf8")));   // 147400, posée après, part d'abord
    const neu = await def(); await W.exec(__anwenden(() => fs.readFileSync(R, "utf8"))); const alt = await def();
    expect(alt).toMatch(/string_agg\(k \|\| ' × ' \|\| t, ', ' order by t\)/); expect((await q("select 1 from pg_proc where proname = 'signal_namen_1223'")).length).toBe(0);
    await W.exec(__anwenden(() => fs.readFileSync(M, "utf8"))); expect(await def()).toBe(neu); await W.exec(__anwenden(() => fs.readFileSync(M, "utf8"))); expect(await def()).toBe(neu);
  });
});
