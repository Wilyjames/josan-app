// C2-KONZEPT-RESTE P6d (22.12.2026, concept 4.1) — banc PGlite de 20261222140000 sur l'arbre ENTIER des migrations :
// une réponse retire tout de suite les rappels devenus inutiles ; clé AUS : rien ne bouge. DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261222140000_v2_erinnerung_antwort_1222.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const ohneKomm = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
const KEY = "concept:v2_erinnerung_antwort_1222";
const REF = "21.12-27.12.26:0:1:m1", REF2 = "21.12-27.12.26:0:1:m3";
const FUNKTIONEN = ["v2_erinnerung_antwort_an", "v2_erinnerung_antwort_anforderung", "v2_erinnerung_antwort_checkin", "v2_erinnerung_antwort_meldung", "v2_erinnerung_antwort_nachfass"];

let W, q, ver = 91000;
const sub = (k) => KONTEN[k].sub;
const kv = (key, wert) => { ver += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, typeof wert === "string" ? wert : J(wert), ver]); };
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [KEY]: an ? "an" : "aus" })]);
const glocke = (wer, typ, id, ziel = {}) => q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id, ziel, created_at)
  values ($1, $2, 'wichtig', 'Erinnerung', 'x', $3, $4::jsonb, now() - interval '1 hour')`, [sub(wer), typ, id, J(ziel)]);
const offen = async () => (await q("select quelle_id from public.notifications where titel = 'Erinnerung' and zurueckgezogen_am is null order by 1")).map((x) => x.quelle_id);
const anforderung = async (id, wer) => {
  await q("insert into public.team_anforderung (id, typ, von, frist) values ($1, 'checkliste', $2, now() + interval '1 day')", [id, sub("teamleiter")]);
  for (const w of wer) {
    await q("insert into public.team_anforderung_empfaenger (anforderung_id, profil) values ($1, $2)", [id, sub(w)]);
    await glocke(w, "team_anforderung", `anf:${id}:neu:${sub(w)}`, { anforderung: id });
  }
  for (const a of ["absender", "schliessen"]) await glocke("teamleiter", "team_anforderung", `auto-terrain:anf-${a}:${id}`, { anforderung: id });
};
const antworten = (id, wer, status = "erledigt") => q("update public.team_anforderung_empfaenger set status = $3, beantwortet_am = now() where anforderung_id = $1 and profil = $2", [id, sub(wer), status]);
const checkin = (wer, ref, feld) => q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, ${feld}) values ($1, $2, now())
  on conflict (profile_id, zuweisung_ref) do update set ${feld} = now()`, [sub(wer), ref]);

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
}, 600000);
afterAll(async () => { if (W) await W.close(); });
beforeEach(async () => {
  await schalter(false);
  for (const t of ["notifications", "team_anforderung_empfaenger", "team_anforderung", "ma_checkin_status"]) await q(`delete from public.${t}`);
  await kv("state:antraege", []); await kv("state:fuelreq", { anfragen: [] });
  await schalter(true);
});

describe("le fichier", () => {
  it("additif : aucune table, aucun effacement, aucune cloche posée, aucune paie ; clé lue avant tout le reste", () => {
    const code = ohneKomm(MIG);
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|create\s+table|alter\s+table|notification_upsert|insert into/i);
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1]).sort()).toEqual([...FUNKTIONEN].sort());
    expect([...new Set(code.match(/update public\.\w+/g))]).toEqual(["update public.notifications"]);
    expect(code).not.toMatch(/lohn|zeitbefund|state:ist|state:anwesen/i);
    for (const teil of code.split("create or replace function ").slice(2)) expect(teil).toMatch(/v2_erinnerung_antwort_an\(\) then return null;/);
  });
});

describe("AUS : rien ne bouge", () => {
  it("réponse, check-in, retrait, décision : toutes les cloches restent", async () => {
    await schalter(false);
    await anforderung("a1", ["ma"]);
    await glocke("ma", "ma_checkin_erinnerung", `auto-terrain:checkin-ma:${REF}`);
    await glocke("einsatzleiter", "ma_absage", "ma-meldung:x1:dispo:einsatzleiter");
    await glocke("chefin", "ma_absage", "auto-terrain:meldung:x1");
    await glocke("verwaltung", "qm_nachfass", "qm-nachfass:antrag:u1:verwaltung");
    const vor = await offen();
    await antworten("a1", "ma"); await checkin("ma", REF, "vor_ort_am");
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'ma-meldung:x1:dispo:einsatzleiter'");
    await kv("state:antraege", [{ id: "u1", typ: "urlaub", status: "genehmigt" }]);
    expect(await offen()).toEqual(vor.filter((x) => !x.startsWith("ma-meldung:")));
  });
});

describe("AN", () => {
  it("Anforderung : la personne qui répond perd ses rappels ; l'émetteur seulement quand tous ont répondu ; une autre Anforderung reste", async () => {
    await anforderung("a1", ["ma", "ma2"]); await anforderung("a2", ["ma"]);
    await antworten("a1", "ma", "offen");
    expect((await offen()).length).toBe(7);
    await antworten("a1", "ma");
    expect(await offen()).toEqual([`anf:a1:neu:${sub("ma2")}`, `anf:a2:neu:${sub("ma")}`,
      "auto-terrain:anf-absender:a1", "auto-terrain:anf-absender:a2", "auto-terrain:anf-schliessen:a1", "auto-terrain:anf-schliessen:a2"].sort());
    await antworten("a1", "ma2");
    expect(await offen()).toEqual([`anf:a2:neu:${sub("ma")}`, "auto-terrain:anf-absender:a2", "auto-terrain:anf-schliessen:a2"].sort());
  });

  it("Check-in : « vor Ort » retire les trois rappels de cette Schicht et de cette personne ; Feierabend le sien", async () => {
    await glocke("ma", "ma_checkin_erinnerung", `auto-terrain:checkin-ma:${REF}`);
    await glocke("ma2", "ma_checkin_fehlt", `auto-terrain:checkin-sakra:${REF}`);
    await glocke("einsatzleiter", "ma_checkin_fehlt", `auto-terrain:checkin-einsatzleitung:${REF}`);
    await glocke("ma", "ma_feierabend_erinnerung", `auto-terrain:feierabend-ma:${REF}`);
    await glocke("ma2", "ma_checkin_erinnerung", `auto-terrain:checkin-ma:${REF2}`);
    await checkin("ma", REF, "unterwegs_am");
    expect((await offen()).length).toBe(5);
    await checkin("ma", REF, "vor_ort_am");
    expect(await offen()).toEqual([`auto-terrain:checkin-ma:${REF2}`, `auto-terrain:feierabend-ma:${REF}`]);
    await checkin("ma", REF, "feierabend_am");
    expect(await offen()).toEqual([`auto-terrain:checkin-ma:${REF2}`]);
  });

  it("transfert : lire le message ne suffit pas, le retirer oui", async () => {
    await glocke("einsatzleiter", "ma_absage", "ma-meldung:x1:dispo:einsatzleiter");
    await glocke("chefin", "ma_absage", "auto-terrain:meldung:x1");
    await glocke("chefin", "ma_absage", "auto-terrain:meldung:x2");
    await q("update public.notifications set gelesen_am = now() where quelle_id like 'ma-meldung:%'");
    expect(await offen()).toContain("auto-terrain:meldung:x1");
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id like 'ma-meldung:%'");
    expect(await offen()).toEqual(["auto-terrain:meldung:x2"]);
  });

  it("QM-Nachfass : décidé → parti (rang compris) ; Rückfrage, inconnu, absent, illisible → reste", async () => {
    const A = "qm-nachfass:antrag:", T = "qm-nachfass:tankanfrage:";
    for (const x of ["u1:verwaltung", "u1#2:verwaltung", "u11:verwaltung", "u2:verwaltung", "u3:verwaltung", "weg:verwaltung"]) await glocke("verwaltung", "qm_nachfass", A + x);
    for (const x of ["t1:kraftstoff", "t2:kraftstoff"]) await glocke("kraftstoff", "qm_nachfass", T + x);
    await q("update public.app_state set value = 'kaputt' where key = 'state:antraege'").catch(() => {});
    expect((await offen()).length).toBe(8);
    await kv("state:antraege", [{ id: "u1", status: "genehmigt" }, { id: "u11", status: "eingereicht" }, { id: "u2", status: "rueckfrage" }, { id: "u3", status: "neuwort" }]);
    await kv("state:fuelreq", { anfragen: [{ id: "t1", status: "abgelehnt" }, { id: "t2", status: "eingereicht" }] });
    expect(await offen()).toEqual([A + "u11:verwaltung", A + "u2:verwaltung", A + "u3:verwaltung", A + "weg:verwaltung", T + "t2:kraftstoff"].sort());
  });

  it("un échec du retrait n'empêche jamais la réponse, et rien n'est effacé", async () => {
    await anforderung("a1", ["ma"]);
    const n = (await q("select count(*)::int n from public.notifications"))[0].n;
    await W.exec("create function public._bruch() returns trigger language plpgsql as $$ begin raise exception 'bruch'; end $$; create trigger _bruch before update on public.notifications for each row execute function public._bruch()");
    try {
      await antworten("a1", "ma"); await checkin("ma", REF, "vor_ort_am");
    } finally { await W.exec("drop trigger _bruch on public.notifications; drop function public._bruch()"); }
    expect((await q("select status from public.team_anforderung_empfaenger"))[0].status).toBe("erledigt");
    expect((await q("select count(*)::int n from public.ma_checkin_status"))[0].n).toBe(1);
    expect((await q("select count(*)::int n from public.notifications"))[0].n).toBe(n);
  });

  it("fonctions fermées aux comptes ; inverse propre, puis rejeu de la migration", async () => {
    for (const f of FUNKTIONEN) for (const r of ["anon", "authenticated"])
      expect((await q("select has_function_privilege($1, $2, 'execute') r", [r, `public.${f}()`]))[0].r).toBe(false);
    const zahl = async () => (await q("select (select count(*) from pg_proc where proname like 'v2_erinnerung_antwort%')::int f, (select count(*) from pg_trigger where tgname = 'v2_erinnerung_antwort')::int t"))[0];
    expect(await zahl()).toEqual({ f: 5, t: 4 });
    expect(ohneKomm(INV)).not.toMatch(/\bdelete\b|\btruncate\b|drop table/i);
    await W.exec(INV); expect(await zahl()).toEqual({ f: 0, t: 0 });
    await W.exec(MIG); await W.exec(MIG); expect(await zahl()).toEqual({ f: 5, t: 4 });
  });
});
