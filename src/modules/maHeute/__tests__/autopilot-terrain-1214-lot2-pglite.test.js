// ============================================================
//  AUTO-TERRAIN lot 2 (14.12.2026) — 20261214140100_autopilot_terrain_lot2, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif, aucune table neuve, aucune paie ni Zeiterfassung lue, inverse sans effacement
//   ② clés AUS (aucune, une seule) : lauf B { aus: true }, rien écrit
//   ③ A3 : Absage ungelesen 2 Std. → le profil Geschäftsführung seul (ses comptes, jamais un master hors profil), une fois ;
//          lue, trop jeune ou trop vieille (> 24 h) → rien ; le Notfall jamais
//   ③b A3 : Einsatzleiter absent avec Vertretung → d'abord la Vertretung, la Geschäftsführung 2 Std. plus tard
//   ④ A4 : check-in « vor Ort » manquant : 15 min → le Mitarbeiter ; 45 min → le Sakra de la Schicht ; sans Sakra,
//          l'Einsatzleitung (son profil seul) ; « vor Ort » annoncé ou Schicht stornée → rien
//   ④b A4 : le Mitarbeiter a dit « kann nicht » pour cette Schicht (KV state:msgs ou mitteilungen) → aucun rappel
//   ④c A5 : Schicht finie, vor Ort sans Feierabend → un rappel au Mitarbeiter (aucune heure lue)
//   ④d le Takt : le job existant appelle autopilot_terrain_1214_takt ; aucun pg_cron propre
//   ⑤ écran : heute_automatisch = mes gestes ; tout le domaine pour qui écrit le plan
//   ⑥ droits : lauf B service_role seulement
//   ⑦ inverse : les 7 fonctions du lot 2 retirées (g6 N3), heute() au corps de naissance, lot 1 et journal intacts
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261214140100_autopilot_terrain_lot2.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const MIG2_HEUTE = MIG;   // heute() est née dans 140000 : ici, l'inverse la RÉTABLIT (corps de naissance), il ne la retire pas
const ohneKomm = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
// L'inverse (garde g6 N3, FUSION 14.12) : aucune donnée effacée ; seuls des « drop function », EXACTEMENT les fonctions nées ici.
const geboren = (sql) => [...ohneKomm(sql).matchAll(/create or replace function public\.(autopilot_terrain_1214_\w+)\(/g)].map((m) => m[1]);
const gedroppt = (sql) => [...ohneKomm(sql).matchAll(/drop function if exists public\.(\w+)\(/g)].map((m) => m[1]);
function inverseStreng(inv, mig) {
  const code = ohneKomm(inv);
  expect(code).not.toMatch(/\b(delete|truncate)\b/i);
  expect(code.match(/\bdrop\s+\w+/gi) || []).toEqual(gedroppt(inv).map(() => "drop function"));   // jamais drop table / index / policy
  expect([...new Set(gedroppt(inv))].sort()).toEqual([...new Set(geboren(mig))].filter((n) => !(mig === MIG2_HEUTE && n === "autopilot_terrain_1214_heute")).sort());
}
const sub = (k) => KONTEN[k].sub;
let W;
let q;
const T0 = Date.now();
const um = (min) => new Date(T0 + min * 60e3).toISOString();

async function als(k, sql, p) {
  await W.exec("begin");
  try {
    if (k === "service") await W.exec("set local role service_role");
    else {
      await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
      await W.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
    }
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const laufB = (jetzt) => als("service", "select public.autopilot_terrain_1214_lauf_b($1::timestamptz) r", [jetzt]);
const BEIDE = { "zwilling:autopilot_1214": "an", "autopilot:terrain_1214": "an" };
const glocken = (prefix) => q("select empfaenger_id::text e, typ, titel from public.notifications where quelle_id like $1 order by empfaenger_id", [`${prefix}%`]);
const journal = (art) => q("select ref, empfaenger::text e, stand, grund from public.autopilot_terrain_1214_journal where art = $1 order by ref", [art]);

/** Une Meldung du Mitarbeiter, comme glocke_senden la pose : une ligne par compte de l'adresse, il y a `vorMin` minutes. */
async function meldung(msg, typ, an, vorMin) {
  for (const k of ["einsatzleiter", "master"]) {
    await q(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id, created_at)
             values ($1, $2, 'wichtig', 'Meldung', 'Text der Meldung', $3, now() - make_interval(mins => $4))`,
      [sub(k), typ, `ma-meldung:${msg}:${an}`, vorMin]);
  }
}

let WOCHE;
let BS;
/** Une Schicht du plan commencée il y a `vorMin` minutes ; zeilen = [[kvId, funktion]]. */
async function schicht(bi, vorMin, zeilen, status = "geplant") {
  const s = (await q(`insert into public.schichten (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
      values ($1, ((now() - make_interval(mins => $2)) at time zone 'Europe/Berlin')::date,
              ((now() - make_interval(mins => $2)) at time zone 'Europe/Berlin')::time(0), null, 'Tag', $3::public.schicht_status, $4, $5, 2) returning id`,
    [BS, vorMin, status, WOCHE, bi]))[0].id;
  let i = 0;
  for (const [kv, fn] of zeilen) {
    await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_kv_id) values ($1, $2, $3, $4, $5)",
      [s, i, fn, `Probe ${kv}`, kv]);
    i += 1;
  }
  return s;
}
const ref = (bi, kv) => `14.12-20.12.26:${bi}:2:${kv}`;

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
  WOCHE = (await q("insert into public.plan_wochen (tag, monday) values ('14.12-20.12.26', date '2026-12-14') returning id"))[0].id;
  BS = (await q("insert into public.baustellen (name) values ('BS Banc Terrain') returning id"))[0].id;
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, aucune table neuve, aucune paie ni Zeiterfassung lue, inverse sans effacement", async () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/create\s+table/i);
    expect(code).not.toMatch(/lohn|lohnsaetze|kvs:|state:ist|state:anwesen|zeitbefund|abwesenheit\b|vorschuss/i);
    // la seule clé KV lue : state:msgs (les Absagen), en lecture
    expect(code.match(/app_state[^;]*/g)).toEqual(["app_state s where s.key = 'state:msgs'"]);
    expect(code).not.toMatch(/(update|insert into)\s+public\.(app_state|mitteilungen)/i);
    inverseStreng(INV, MIG);
    expect(gedroppt(INV)).toHaveLength(7);
    const sd = await q(`select prosecdef, proconfig from pg_proc where proname = 'autopilot_terrain_1214_lauf_b'`);
    expect(sd).toEqual([{ prosecdef: true, proconfig: ['search_path=""'] }]);
  });
});

describe("② clés AUS", () => {
  it("aucune clé, ou une seule : lauf B { aus: true }, rien écrit", async () => {
    await meldung("banc-aus", "ma_absage", "dispo:einsatzleiter", 180);
    await schicht(9, 30, [["anna-a", "SAS"]]);
    for (const o of [{}, { "autopilot:terrain_1214": "an" }, { "zwilling:autopilot_1214": "an" }]) {
      await ohne("autopilot:terrain_1214"); await ohne("zwilling:autopilot_1214");
      if (Object.keys(o).length) await schalter(o);
      expect(await laufB(um(0))).toEqual({ aus: true });
    }
    expect(await q("select count(*)::int n from public.autopilot_terrain_1214_journal")).toEqual([{ n: 0 }]);
    expect(await glocken("auto-terrain:")).toEqual([]);
    // ménage du banc : la Schicht 9 ne doit pas peser sur la suite
    await q("update public.schichten set status = 'storniert' where block_index = 9");
    await q("update public.notifications set gelesen_am = now() where quelle_id like 'ma-meldung:banc-aus:%'");
  });
});

describe("③ A3 — Absage / Problem ungelesen 2 Std.", () => {
  it("interrupteur GF éteint (défaut) : aucune montée ; la Geschäftsführung seule l'allume", async () => {
    await schalter(BEIDE);
    await meldung("banc-aus-gf", "ma_absage", "dispo:einsatzleiter", 150);
    expect((await laufB(um(0))).aus).toBe(false);
    expect(await glocken("auto-terrain:meldung:")).toEqual([]);
    expect(await journal("meldung_eskalation")).toEqual([]);
    for (const k of ["einsatzleiter", "master", "teamleiter", "ma"]) expect(await als(k, "select public.autopilot_terrain_1214_meldung_gf_setzen(true) r")).toBe("42501");
    expect(await als("anon", "select public.autopilot_terrain_1214_meldung_gf_setzen(true) r")).toBe("42501");
    expect(await als("chefin", "select public.autopilot_terrain_1214_meldung_gf_lesen() r")).toBe(false);
    expect(await als("einsatzleiter", "select public.autopilot_terrain_1214_meldung_gf_lesen() r")).toBe(false);
    expect(await als("anon", "select public.autopilot_terrain_1214_meldung_gf_lesen() r")).toBe("42501");
    expect(await laufB(um(0))).toMatchObject({ glocken: 0 });
    await q("update public.notifications set gelesen_am = now() where quelle_id like 'ma-meldung:banc-aus-gf:%'");
  });
  it("allumé : monte au profil Geschäftsführung seul, une fois ; lue, jeune, vieille ou Notfall : rien", async () => {
    expect(await als("chefin", "select public.autopilot_terrain_1214_meldung_gf_setzen(true) r")).toBe(true);
    expect(await als("einsatzleiter", "select public.autopilot_terrain_1214_meldung_gf_lesen() r")).toBe(true);
    await meldung("banc-alt2h", "ma_absage", "dispo:einsatzleiter", 150);
    await meldung("banc-prob", "ma_problem", "dispo:einsatzleiter", 130);
    await meldung("banc-jung", "ma_absage", "dispo:einsatzleiter", 60);
    await meldung("banc-uralt", "ma_absage", "dispo:einsatzleiter", 30 * 60);
    await meldung("banc-gelesen", "ma_absage", "dispo:einsatzleiter", 150);
    await q("update public.notifications set gelesen_am = now() where quelle_id = $1 and empfaenger_id = $2", ["ma-meldung:banc-gelesen:dispo:einsatzleiter", sub("master")]);
    await meldung("banc-notfall", "ma_notfall", "dispo:einsatzleiter", 150);
    const r = await laufB(um(0));
    expect(r.aus).toBe(false);
    expect(await glocken("auto-terrain:meldung:banc-alt2h")).toEqual([
      { e: sub("chefin"), typ: "ma_absage", titel: "Automatisch weitergeleitet: Absage einer Schicht" }]);
    expect(await glocken("auto-terrain:meldung:banc-prob")).toEqual([
      { e: sub("chefin"), typ: "ma_problem", titel: "Automatisch weitergeleitet: Problem auf der Baustelle" }]);
    for (const m of ["banc-jung", "banc-uralt", "banc-gelesen", "banc-notfall"]) expect(await glocken(`auto-terrain:meldung:${m}`)).toEqual([]);
    expect((await journal("meldung_eskalation")).map((j) => [j.ref, j.e, j.stand])).toEqual([
      [`banc-alt2h@gf@${sub("chefin")}`, sub("chefin"), "erledigt"], [`banc-prob@gf@${sub("chefin")}`, sub("chefin"), "erledigt"]]);
    await laufB(um(20));
    expect((await glocken("auto-terrain:meldung:")).length).toBe(2);
    expect((await journal("meldung_eskalation")).length).toBe(2);
    await q("update public.notifications set gelesen_am = now() where quelle_id like 'ma-meldung:banc-%'");   // ménage du banc
  });
});

describe("③b A3 — d'abord la Vertretung de l'Einsatzleiter absent", () => {
  it("Vertretung à 2 Std., Geschäftsführung 2 Std. plus tard ; jamais le master", async () => {
    await q("insert into public.zwilling_vertretung (profil, vertretung) values ('einsatzleiter', 'teamleiter') on conflict (profil) do update set vertretung = excluded.vertretung");
    await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, current_date - 1, current_date + 1, 'selbst')", [sub("einsatzleiter")]);
    await meldung("banc-vertr", "ma_absage", "dispo:einsatzleiter", 130);
    await laufB(um(0));
    expect((await glocken("auto-terrain:meldung:banc-vertr")).map((g) => g.e)).toEqual([sub("teamleiter")]);
    await laufB(um(60));   // 3 Std. 10 : la Vertretung l'a, la Geschäftsführung pas encore
    expect((await glocken("auto-terrain:meldung:banc-vertr")).map((g) => g.e)).toEqual([sub("teamleiter")]);
    await laufB(um(120));  // 4 Std. 10 : la Geschäftsführung
    expect((await glocken("auto-terrain:meldung:banc-vertr")).map((g) => g.e).sort()).toEqual([sub("chefin"), sub("teamleiter")].sort());
    expect((await journal("meldung_eskalation")).filter((j) => j.ref.startsWith("banc-vertr@")).map((j) => j.ref.split("@")[1]).sort()).toEqual(["gf", "vertretung"]);
    // lue chez la Vertretung avant la Geschäftsführung : rien ne monte
    await meldung("banc-vertr-gelesen", "ma_problem", "dispo:einsatzleiter", 130);
    await laufB(um(0));
    await q("update public.notifications set gelesen_am = now() where quelle_id = 'auto-terrain:meldung:banc-vertr-gelesen'");
    await laufB(um(130));
    expect((await glocken("auto-terrain:meldung:banc-vertr-gelesen")).map((g) => g.e)).toEqual([sub("teamleiter")]);
    // ménage : l'Einsatzleiter est de retour
    await q("update public.tagesbericht_fenster set archiviert_am = now() where profil_id = $1", [sub("einsatzleiter")]);
    await q("update public.notifications set gelesen_am = now() where quelle_id like 'ma-meldung:banc-vertr%'");
  });
});

describe("④ A4 — check-in « vor Ort » manquant", () => {
  it("15 min → le Mitarbeiter ; 45 min → le Sakra ; sans Sakra → l'Einsatzleitung ; vor Ort ou stornée → rien", async () => {
    await schicht(1, 20, [["anna-a", "SAS"], ["bernd-b", "SA-UV"]]);   // anna sans check-in, bernd Sakra
    await schicht(2, 20, [["bernd-b", "SAS"]]);                         // bernd seul : pas de Sakra
    await schicht(3, 20, [["anna-a", "SAS"]], "storniert");
    await schicht(4, 5, [["anna-a", "SAS"]]);                          // 5 min : trop tôt
    // bernd a annoncé « vor Ort » sur la Schicht 1
    await q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am) values ($1, $2, 'bernd-b', now())`,
      [sub("ma2"), ref(1, "bernd-b")]);
    await laufB(um(0));
    expect((await journal("checkin_ma")).map((j) => [j.ref, j.e])).toEqual([[ref(1, "anna-a"), sub("ma")], [ref(2, "bernd-b"), sub("ma2")]]);
    expect(await glocken(`auto-terrain:checkin-ma:${ref(1, "anna-a")}`)).toEqual([
      { e: sub("ma"), typ: "ma_checkin_erinnerung", titel: "Automatisch: Bist du vor Ort?" }]);
    expect(await journal("checkin_sakra")).toEqual([]);
    // anna annonce « vor Ort » sur la Schicht 4 avant ses 15 min : rien ne sonne pour elle
    await q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am) values ($1, $2, 'anna-a', now())`,
      [sub("ma"), ref(4, "anna-a")]);
    // 30 min plus tard (50 min après le début) : le Sakra de la Schicht 1, l'Einsatzleitung pour la Schicht 2
    await laufB(um(30));
    expect(await glocken(`auto-terrain:checkin-sakra:${ref(1, "anna-a")}`)).toEqual([
      { e: sub("ma2"), typ: "ma_checkin_fehlt", titel: "Automatisch: Check-in fehlt" }]);
    const el = (await glocken(`auto-terrain:checkin-einsatzleitung:${ref(2, "bernd-b")}`)).map((g) => g.e).sort();
    expect(el).toEqual([sub("einsatzleiter")]);
    expect((await journal("checkin_ma")).length).toBe(2);   // pas de seconde cloche au Mitarbeiter
    await laufB(um(45));
    expect(await glocken(`auto-terrain:checkin-ma:${ref(4, "anna-a")}`)).toEqual([]);
    expect(await glocken(`auto-terrain:checkin-ma:${ref(3, "anna-a")}`)).toEqual([]);
    expect((await glocken(`auto-terrain:checkin-sakra:${ref(1, "anna-a")}`)).length).toBe(1);
  });
});

describe("④b A4 — « kann nicht » : aucun rappel", () => {
  it("Absage dans state:msgs (date de la Schicht) ou dans mitteilungen → ni Mitarbeiter ni Sakra", async () => {
    const S5 = await schicht(5, 20, [["anna-a", "SAS"], ["bernd-b", "SA-UV"]]);
    const datum = (await q("select to_char(datum, 'DD.MM.YY') d from public.schichten where id = $1", [S5]))[0].d;
    const vorher = (await q("select value from public.app_state where key = 'state:msgs'"))[0];
    await q(`insert into public.app_state (key, value) values ('state:msgs', $1)
             on conflict (key) do update set value = excluded.value`,
      [J([{ id: "m-banc-abs", maId: "anna-a", name: "Probe", from: "ma", topic: "allgemein",
            text: `✋ ABSAGE · BS Banc Terrain · Mo ${datum}: krank`, ts: new Date().toISOString(), rd: false, rm: true },
          { id: "m-banc-anders", maId: "anna-a", from: "ma", text: "Guten Morgen", ts: new Date().toISOString() }])]);
    const S6 = await schicht(6, 20, [["bernd-b", "SAS"]]);
    await q(`insert into public.mitteilungen (source_id, mitarbeiter_source_id, richtung, text, gesendet_am)
             values ('m-banc-abs-2', 'bernd-b', 'ma', $1, now())`, [`✋ ABSAGE · BS Banc Terrain · Mo ${datum}: Auto kaputt`]);
    await laufB(um(0));
    await laufB(um(40));
    expect(await glocken(`auto-terrain:checkin-ma:${ref(5, "anna-a")}`)).toEqual([]);
    expect(await glocken(`auto-terrain:checkin-sakra:${ref(5, "anna-a")}`)).toEqual([]);
    expect(await glocken(`auto-terrain:checkin-ma:${ref(6, "bernd-b")}`)).toEqual([]);
    expect(await glocken(`auto-terrain:checkin-einsatzleitung:${ref(6, "bernd-b")}`)).toEqual([]);
    await q("update public.schichten set status = 'storniert' where id in ($1, $2)", [S5, S6]);
    // une valeur KV illisible ne casse rien
    await q("update public.app_state set value = '{kaputt' where key = 'state:msgs'");
    expect((await laufB(um(41))).aus).toBe(false);
    if (vorher) await q("update public.app_state set value = $1 where key = 'state:msgs'", [vorher.value]);
  });
});

describe("④c A5 — Feierabend nicht gemeldet", () => {
  it("Schicht finie depuis 1 Std., vor Ort sans Feierabend → un rappel au Mitarbeiter ; Feierabend gemeldet → rien ; aucune heure lue", async () => {
    const S8 = (await q(`insert into public.schichten (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
        values ($1, ((now() - interval '6 hours') at time zone 'Europe/Berlin')::date,
                ((now() - interval '6 hours') at time zone 'Europe/Berlin')::time(0),
                ((now() - interval '2 hours') at time zone 'Europe/Berlin')::time(0), 'Tag', 'geplant', $2, 8, 2) returning id`, [BS, WOCHE]))[0].id;
    await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, funktion, gemeldet_name, gemeldet_kv_id) values ($1, 0, 'SAS', 'Probe a', 'anna-a'), ($1, 1, 'SAS', 'Probe b', 'bernd-b')", [S8]);
    await q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am) values ($1, $2, 'anna-a', now() - interval '6 hours')`, [sub("ma"), ref(8, "anna-a")]);
    await q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am, feierabend_am) values ($1, $2, 'bernd-b', now() - interval '6 hours', now() - interval '2 hours')`, [sub("ma2"), ref(8, "bernd-b")]);
    await laufB(um(0));
    expect(await glocken(`auto-terrain:feierabend-ma:${ref(8, "anna-a")}`)).toEqual([{ e: sub("ma"), typ: "ma_feierabend_erinnerung", titel: "Automatisch: Feierabend melden" }]);
    expect(await glocken(`auto-terrain:feierabend-ma:${ref(8, "bernd-b")}`)).toEqual([]);
    await laufB(um(10));
    expect((await glocken("auto-terrain:feierabend-ma:")).length).toBe(1);
    await q("update public.schichten set status = 'storniert' where id = $1", [S8]);
  });
});

describe("④d le Takt : la relance existante, pas de deuxième moteur", () => {
  it("team_anforderung_auto_erinnern = l'original à l'octet + une ligne ; takt lance les deux laufs ; aucun pg_cron propre", async () => {
    const t = await als("service", "select public.autopilot_terrain_1214_takt() r");
    expect(t.lauf).toMatchObject({ aus: false });
    expect(t.lauf_b).toMatchObject({ aus: false });
    expect(await als("master", "select public.autopilot_terrain_1214_takt() r")).toBe("42501");
    const ORIG = lies("supabase/migrations/20261108203000_team_anforderungen.sql").split("\n").slice(492, 533).join("\n");
    const M140 = lies("supabase/migrations/20261214140000_autopilot_terrain.sql");
    const ZEILE = "  perform public.autopilot_terrain_1214_takt();\n";
    expect(M140).toContain(ORIG.replace("  return v_zahl;\n", ZEILE + "  return v_zahl;\n"));
    expect(lies("supabase/rollback/20261214140000_autopilot_terrain_inverse.sql")).toContain(ORIG);
    expect(M140 + MIG).not.toMatch(/cron\.schedule/);
    // la relance d'origine marche comme avant (valeur rendue = ses propres relances)
    expect(await als("service", "select public.team_anforderung_auto_erinnern() r")).toEqual(expect.any(Number));
  });
});

describe("⑤ écran", () => {
  it("le Mitarbeiter voit ses gestes ; qui écrit le plan voit le domaine", async () => {
    const ma = await als("ma", "select public.autopilot_terrain_1214_heute() r");
    expect(ma).toEqual({ heute_automatisch: 2, wartet: [] });   // check-in + Feierabend
    const alle = (await q("select count(*)::int n from public.autopilot_terrain_1214_journal where stand = 'erledigt'"))[0].n;
    expect((await als("einsatzleiter", "select public.autopilot_terrain_1214_heute() r")).heute_automatisch).toBe(alle);
  });
});

describe("⑥ droits", () => {
  it("lauf B : service_role seulement", async () => {
    expect(await als("master", "select public.autopilot_terrain_1214_lauf_b() r")).toBe("42501");
    expect(await als("ma", "select public.autopilot_terrain_1214_lauf_b() r")).toBe("42501");
    expect(await als("anon", "select public.autopilot_terrain_1214_lauf_b() r")).toBe("42501");
  });
});

describe("⑥b la ligne de réglage et le niveau d'AUTO", () => {
  it("un identifiant stable par geste, son niveau requis ; le niveau vient d'autopilot_darf('terrain', n) d'AUTO", async () => {
    const ids = ["terrain:anforderung_absender", "terrain:anforderung_schliessen", "terrain:meldung_eskalation", "terrain:checkin_ma", "terrain:checkin_sakra", "terrain:feierabend_ma"];
    const r = await q("select g, public.autopilot_terrain_1214_regel(g) ->> 'noetig' n, public.autopilot_terrain_1214_regel(g) ->> 'klasse' k from unnest($1::text[]) g", [ids]);
    expect(r.map((x) => [x.g, x.n, x.k])).toEqual([[ids[0], "1", "person"], [ids[1], "4", "unumkehrbar"], [ids[2], "1", "plan"], [ids[3], "1", "person"], [ids[4], "1", "person"], [ids[5], "1", "person"]]);
    // le réglage unique d'AUTO (zwilling_selbststaendigkeit, bereich « terrain ») : niveau 1 = proposer → les cloches partent
    const niveau = (n, v) => q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) values ('terrain', $1, $2, 'Banc AUTO-TERRAIN')", [n, v]);
    await niveau(1, 960);
    await schicht(7, 20, [["anna-a", "SAS"]]);
    await laufB(um(50));
    expect((await glocken(`auto-terrain:checkin-ma:${ref(7, "anna-a")}`)).length).toBe(1);
    // niveau 3 (préparer, attendre un Ja) : le retrait A2 (niveau requis 4) n'est pas annoncé
    await niveau(3, 961);
    await q(`insert into public.team_anforderung (id, typ, von, erstellt_am, frist) values ('banc-niveau3', 'checkliste', $1, now() - interval '10 days', now() - interval '9 days')`, [sub("einsatzleiter")]);
    await q("insert into public.team_anforderung_empfaenger (anforderung_id, profil) values ('banc-niveau3', $1)", [sub("ma2")]);
    await als("service", "select public.autopilot_terrain_1214_lauf($1::timestamptz) r", [um(50)]);
    expect(await q("select count(*)::int n from public.autopilot_terrain_1214_journal where ref = 'banc-niveau3'")).toEqual([{ n: 0 }]);
    // niveau 4 : le retrait est annoncé (Einspruch 24 Std.)
    await niveau(4, 962);
    await als("service", "select public.autopilot_terrain_1214_lauf($1::timestamptz) r", [um(50)]);
    expect(await q("select art, stand from public.autopilot_terrain_1214_journal where ref = 'banc-niveau3'")).toEqual([{ art: "anforderung_schliessen", stand: "einspruch" }]);
    await q("update public.schichten set status = 'storniert' where block_index = 7");
  });
});

describe("⑦ inverse", () => {
  it("inverse posé : les 7 fonctions du lot 2 retirées, heute() au corps de 140000 à l'octet, lot 1 intact, journal intact", async () => {
    const vor = (await q("select count(*)::int n from public.autopilot_terrain_1214_journal"))[0].n;
    await W.exec(INV);
    expect(await q("select proname from pg_proc where proname = any($1::text[])", [gedroppt(INV)])).toEqual([]);
    const M140 = lies("supabase/migrations/20261214140000_autopilot_terrain.sql");
    const i = M140.indexOf("create or replace function public.autopilot_terrain_1214_heute()");
    const geburt = M140.slice(M140.indexOf("as $$", i) + 5, M140.indexOf("$$;", i));
    expect((await q("select prosrc from pg_proc where proname = 'autopilot_terrain_1214_heute'"))[0].prosrc).toBe(geburt);
    expect((await q("select count(*)::int n from pg_proc where proname like 'autopilot_terrain_1214_%'"))[0].n).toBe(8);
    await meldung("banc-inv", "ma_absage", "dispo:einsatzleiter", 150);
    const t = await als("service", "select public.autopilot_terrain_1214_takt() r");   // le Takt tourne sans le lot 2
    expect(t.lauf).toEqual(expect.objectContaining({ aus: false }));
    expect(t).not.toHaveProperty("lauf_b");
    expect((await q("select count(*)::int n from public.autopilot_terrain_1214_journal"))[0].n).toBe(vor);
  });
});
