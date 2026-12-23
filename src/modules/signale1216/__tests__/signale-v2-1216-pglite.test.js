// ============================================================
//  SIGNALE 16.12 — 20261216300000_signale_v2 (PGlite, arbre entier). TZ=UTC et Europe/Berlin. DONNÉES INVENTÉES.
//   ① clé AUS : chaque cloche est écrite exactement comme hier (copies, push, adresse) ; le digest ne fait rien ;
//     les tâches fondues refusent de s'appliquer
//   ② clé AN : la copie à un profil qui ne porte pas le pas ne part plus, le porteur la reçoit une fois ; ni Admin ni GF
//     en copie ; Lohn rien ; « still » et « digest » sans push ; adresse personnelle et type inconnu intacts
//   ③ le digest : une Sammelmeldung par compte et par jour
//   ④ les tâches fondues : appliquées puis remises EXACTEMENT ; ⑤ les paliers en Std. ; ⑥ l'inverse retire tout
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const SCHL = "concept:signale_v2_1216";
const J = (x) => JSON.stringify(x);
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const an = () => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [SCHL]: "an" })]);
const aus = () => q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHL]);
const sub = (k) => KONTEN[k].sub;
const glocke = (k, adr, typ, quelle) => q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id)
  values ($1, $2, $3, 'wichtig', 'Banc', 'Banc-Text', $4) on conflict do nothing`, [sub(k), adr, typ, quelle]);
const zeilen = (quelle) => q(`select n.an, p.drole, n.push_ergebnis, n.daten ->> 'signal_kanal' kanal from public.notifications n
  join public.profiles p on p.id = n.empfaenger_id where n.quelle_id like $1 order by 1, 2`, [quelle + "%"]);

beforeAll(async () => {
  W = await weltAufbauen();
  // la doublure pg_cron du décor n'a pas unschedule(text) (pg_cron l'a) : posée ici, pour ce banc seulement
  await W.exec(`create or replace function cron.unschedule(job_name text) returns boolean language sql as $f$
    with d as (delete from cron.job where jobname = job_name returning 1) select exists (select 1 from d) $f$`);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("SIGNALE v2 serveur", () => {
  it("la migration est la sortie du générateur", async () => {
    const { migrationSql, inverseSql } = await import("../../../../scripts/signale-1216/migration-schreiben.mjs");
    const { signalePlanNachDeltas } = await import("../../../../scripts/adapt-jumeau-1216/deltas-1218.mjs");   // ROUGES 1218 : 300000 posée (jamais réécrite) + les deltas = le générateur
    expect(signalePlanNachDeltas(fs.readFileSync("supabase/migrations/20261216300000_signale_v2.sql", "utf8"))).toBe(migrationSql());
    expect(fs.readFileSync("supabase/rollback/20261216300000_signale_v2_inverse.sql", "utf8")).toBe(inverseSql());
  });

  it("① AUS : la cloche d'hier, à l'octet (copie à Verwaltung, push en attente)", async () => {
    await aus();
    await glocke("verwaltung", "dispo:verwaltung", "kraftstoff_anfrage", "banc-aus-1");
    await glocke("master", "dispo:verwaltung", "kraftstoff_anfrage", "banc-aus-1");
    const r = await zeilen("banc-aus-1");
    expect(r.map((x) => [x.an, x.drole, x.push_ergebnis, x.kanal])).toEqual([["dispo:verwaltung", "master", null, null], ["dispo:verwaltung", "verwaltung", null, null]]);
    expect((await q("select public.signale_v2_digest_zustellen() n"))[0].n).toBe(0);
    await expect(q("select public.signale_v2_cron_anwenden()")).rejects.toThrow(/nicht an/);
  });

  it("② AN : la copie part au porteur (Kraftstoff), une fois ; ni Admin, ni GF, ni Lohn", async () => {
    await an();
    for (const k of ["verwaltung", "lnb", "master", "chefin"]) await glocke(k, `dispo:${k === "master" || k === "chefin" ? "verwaltung" : k}`, "kraftstoff_anfrage", "banc-an-1");
    await glocke("lohn", "dispo:lohn", "kraftstoff_freigabe", "banc-an-2");
    const r = await zeilen("banc-an-1");
    expect(r.length).toBeGreaterThan(0);
    expect(new Set(r.map((x) => x.drole))).toEqual(new Set(["kraftstoff"]));
    expect(r.every((x) => x.an === "dispo:kraftstoff" && x.kanal === "sofort" && x.push_ergebnis === null)).toBe(true);
    expect((await zeilen("banc-an-2")).filter((x) => x.drole === "lohn")).toEqual([]);
  });

  it("② AN : un profil sans titulaire actif (comme Kraftstoff en prod) : le signal n'est jamais perdu, il reste au compte qui le reçoit", async () => {
    await q("update public.profiles set aktiv = false where id = $1", [sub("kraftstoff")]);
    await glocke("verwaltung", "dispo:verwaltung", "kraftstoff_anfrage", "banc-ohne-halter");
    const r = await zeilen("banc-ohne-halter");
    await q("update public.profiles set aktiv = true where id = $1", [sub("kraftstoff")]);
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => x.an === "dispo:kraftstoff")).toBe(true);
  });

  it("② AN : dispo:master seulement pour une décision de l'Administrator ; copie d'un compte à plusieurs profils tombe", async () => {
    await glocke("master", "dispo:master", "aufgabe_eskaliert", "banc-master");
    expect(await zeilen("banc-master")).toEqual([]);
    await glocke("master", "dispo:master", "zwilling_kette_woche_fehlt", "banc-master-eigen");
    expect((await zeilen("banc-master-eigen")).length).toBe(1);
    await glocke("lohn", "dispo:teamleiter", "antrag_neu", "banc-antrag");
    await glocke("teamleiter", "dispo:teamleiter", "antrag_neu", "banc-antrag");
    expect((await zeilen("banc-antrag")).map((x) => x.drole)).toEqual(["teamleiter"]);
  });

  it("② AN : « still » et « digest » sans push ; adresse personnelle et type inconnu intacts", async () => {
    await glocke("kraftstoff", "dispo:kraftstoff", "tankbeleg_ergaenzt", "banc-still");
    expect((await zeilen("banc-still"))[0]).toMatchObject({ kanal: "still", push_ergebnis: "nur_glocke" });
    await glocke("ma", `ma:${KONTEN.ma.maId}`, "schicht_zuweisung", "banc-pers");
    expect((await zeilen("banc-pers"))[0]).toMatchObject({ drole: null, kanal: "sofort", push_ergebnis: null });
    await glocke("verwaltung", "dispo:verwaltung", "ein_unbekannter_typ", "banc-unbekannt");
    expect((await zeilen("banc-unbekannt"))[0]).toMatchObject({ an: "dispo:verwaltung", kanal: null });
    await glocke("lohn", "dispo:lohn", "ma_ist_lohn_korrigiert", "banc-paie");
    expect((await zeilen("banc-paie"))[0]).toMatchObject({ drole: "lohn", kanal: null });
  });

  it("③ le digest : une Sammelmeldung par compte, une fois par jour", async () => {
    await glocke("einsatzleiter", "dispo:einsatzleiter", "zuweisung_status", "banc-dg-1");
    await glocke("einsatzleiter", "dispo:einsatzleiter", "zuweisung_status", "banc-dg-2");
    expect((await zeilen("banc-dg-1"))[0]).toMatchObject({ kanal: "digest", push_ergebnis: "nur_glocke" });
    const n1 = (await q("select public.signale_v2_digest_zustellen() n"))[0].n;
    expect(n1).toBeGreaterThan(0);
    expect((await q("select public.signale_v2_digest_zustellen() n"))[0].n).toBe(0);
    const s = await q("select text from public.notifications where typ = 'signal_sammlung' and empfaenger_id = $1", [sub("einsatzleiter")]);
    expect(s.length).toBe(1);
    expect(s[0].text).toMatch(/2 × Antworten auf den Wochenplan/);   // 147300 (23.12.2026) : le nom, plus le code
  });

  it("④ les tâches fondues : appliquées, puis remises exactement", async () => {
    const vor = await q("select jobname, schedule, command from cron.job order by 1");
    await q(`select cron.schedule('fuhrpark-glocken', '0 4,5 * * *', 'select 1'), cron.schedule('fuhrpark-adac', '39 4,5 * * *', 'select 2'),
      cron.schedule('team-anforderung-auto-erinnern', '*/15 * * * *', 'select 3')`);
    const mit = await q("select jobname, schedule, command from cron.job order by 1");
    await q("select public.signale_v2_cron_anwenden()");
    const jobs = (await q("select jobname, schedule, command from cron.job")).reduce((o, j) => ({ ...o, [j.jobname]: j }), {});
    expect(jobs["fuhrpark-glocken"]).toBeUndefined();
    expect(jobs["signale-v2-fuhrpark"].command).toBe("select 1; select 2");
    expect(jobs["team-anforderung-auto-erinnern"].schedule).toBe("3 * * * *");
    await q("select public.signale_v2_cron_zurueck()");
    expect(await q("select jobname, schedule, command from cron.job order by 1")).toEqual(mit);
    await q("select cron.unschedule(j) from unnest(array['fuhrpark-glocken','fuhrpark-adac','team-anforderung-auto-erinnern']) j");
    expect(await q("select jobname, schedule, command from cron.job order by 1")).toEqual(vor);
  });

  it("⑤ paliers en Std. : porteur à la Frist, Vertretung +4 Std., GF +8 Std. ; Werktage → null", async () => {
    const st = async (typ, std) => (await q("select public.signale_v2_stufe($1, timestamptz '2026-12-16 08:00+00', timestamptz '2026-12-16 08:00+00' + make_interval(hours => $2)) s", [typ, std]))[0].s;
    expect([await st("fz_panne", 1), await st("fz_panne", 4), await st("fz_panne", 8), await st("fz_panne", 12)]).toEqual([null, 0, 1, 2]);
    expect(await st("zuweisung_status", 100)).toBeNull();
  });

  it("⑥ l'inverse retire tout, et la cloche redevient celle d'hier", async () => {
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261216300000_signale_v2_inverse.sql", "utf8")));
    expect((await q("select count(*)::int n from pg_proc where proname like 'signale_v2%'"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from cron.job where jobname like 'signale-v2%'"))[0].n).toBe(0);
    await glocke("verwaltung", "dispo:verwaltung", "kraftstoff_anfrage", "banc-inv");
    expect((await zeilen("banc-inv"))[0]).toMatchObject({ an: "dispo:verwaltung", drole: "verwaltung", kanal: null });
  });
});
