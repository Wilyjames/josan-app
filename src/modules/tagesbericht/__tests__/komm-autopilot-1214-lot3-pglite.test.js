// ============================================================
//  AUTO-KOMM (14.12.2026) lot 3 — 20261214190100_komm_autopilot_1214_lot3, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif, aucun DELETE, aucune paie, inverse sans effacement ; droits (service_role seul)
//   ② clés AUS : le tic ne touche à rien ; clé de la source absente : l'automatisme ne tourne pas
//   ③ K1 Koordination : Aufgabe née d'une mesure, fait absent depuis 14 jours → erledigt (« automatisch ») ;
//      fait revu récemment → reste ; tâche confiée par une personne → reste ; témoin muet → rien ; rejeu : rien de plus
//   ④ K2 Chat : « Problem melden » non lu → UN fait (einsatzleiter, sans texte ni nom) ; lu → fait fermé, jamais effacé ;
//      sous zwilling:q2_konzept_1213 (le navigateur publie déjà) → rien
//   ③b Projekte (LN, LV, Abrufe, Nachträge, Baustellen) et paie : une Aufgabe sur un tel fait n'est jamais close seule
//   ⑥ règles : un identifiant stable par automatisme, niveau et délai lus à un seul endroit
//   ⑤ inverse : tic neutre, trace et faits gardés
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261214190100_komm_autopilot_1214_lot3.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
let W;
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const tick = async () => {
  await db.exec("begin");
  try {
    await db.exec("set local role service_role");
    const r = (await q("select public.komm_autopilot_1214_lot3_ticken() r"))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const alsTeamleiter = async (sql) => {
  await db.exec("begin");
  try {
    await db.exec("set local role authenticated");
    const r = (await q(sql))[0];
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const tag = (minus) => new Date(Date.now() - minus * 86400000).toISOString().slice(0, 10);
const vor = (tage) => new Date(Date.now() - tage * 86400000).toISOString();
const kv = async (key, value) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = coalesce(public.app_state.version, 0) + 1`, [key, J(value)]);
const todos = async () => JSON.parse((await q("select value from public.app_state where key = 'state:koordination'"))[0].value).todos;
const status = async (id) => (await todos()).find((t) => t.id === id).status;
const spur = async (art) => Number((await q("select coalesce(sum(anzahl), 0) n from public.komm_autopilot_1214_spur where art = $1", [art]))[0].n);
const fakten = () => q("select id, offen, inhaber, titel, daten, objekt_ref from public.zwilling_fakten where herkunft = 'chat_problem' order by id");

const KOORD = (zeugeTag) => ({
  todos: [
    { id: "banc-k1-alt", titel: "Banc wiederkehr alt", quelle: "auto_vorschlag", refTabelle: "koordination_wiederkehr", refId: "banc:fakt:alt",
      status: "offen", besitzerRolle: "teamleiter", createdAt: vor(20), updatedAt: vor(20), statusVerlauf: [] },
    { id: "banc-k1-frisch", titel: "Banc wiederkehr frisch", quelle: "auto_vorschlag", refTabelle: "koordination_wiederkehr", refId: "banc:fakt:frisch",
      status: "in_arbeit", besitzerRolle: "teamleiter", createdAt: vor(20), updatedAt: vor(5) },
    { id: "banc-k1-jung", titel: "Banc wiederkehr jung", quelle: "auto_vorschlag", refTabelle: "koordination_wiederkehr", refId: "banc:fakt:jung",
      status: "offen", besitzerRolle: "teamleiter", createdAt: vor(3), updatedAt: vor(3) },
    { id: "banc-k1-ln", titel: "Banc wiederkehr LN", quelle: "auto_vorschlag", refTabelle: "koordination_wiederkehr", refId: "banc:fakt:ln",
      status: "offen", besitzerRolle: "teamleiter", createdAt: vor(20), updatedAt: vor(20) },
    { id: "banc-k1-mensch", titel: "Banc confiée", quelle: "zugewiesen", refTabelle: "koordination_wiederkehr", refId: "banc:fakt:alt",
      status: "offen", besitzerRolle: "teamleiter", createdAt: vor(30), updatedAt: vor(30) },
  ],
  faktenVerlauf: [
    { faktId: "banc:fakt:alt", text: "Banc", tage: [tag(18)], gemeldet: [vor(20)] },
    { faktId: "banc:fakt:ln", text: "Banc", ziel: "ln", tage: [tag(18)], gemeldet: [vor(20)] },
    { faktId: "banc:fakt:frisch", text: "Banc", tage: [tag(3)], gemeldet: [vor(20)] },
    { faktId: "banc:fakt:jung", text: "Banc", tage: [], gemeldet: [vor(3)] },
    { faktId: "banc:fakt:zeuge", text: "Banc", tage: [zeugeTag] },
  ],
});
const MSGS = (gelesen) => [
  { id: "banc-msg-1", from: "ma", maId: "banc-ma-1", name: "Banc Person", topic: "problem", text: "Banc Freitext geheim", rd: gelesen, ts: Date.now() - 3600000 },
  { id: "banc-msg-2", from: "ma", maId: "banc-ma-2", name: "Banc Person", topic: "allgemein", text: "Banc", rd: false, ts: Date.now() - 3600000 },
  { id: "banc-msg-3", from: "ma", maId: "banc-ma-3", name: "Banc Person", topic: "problem", text: "Banc alt", rd: false, ts: Date.now() - 30 * 86400000 },
];

beforeAll(async () => {
  W = await weltAufbauen();
  db = W.db || W;
}, 600000);
afterAll(async () => { if (W && W.close) await W.close(); });

describe("① le fichier", () => {
  it("additif, aucun DELETE, aucune paie, inverse sans effacement, service_role seul", async () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\s+(table|function|policy|column)/i);
    expect(code).not.toMatch(/public\.lohn|lohnsaetze|kvs:|abwesenheiten\b/i);
    for (const k of ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "planung:arbzg_streng", "gf:profil_v2"]) expect(code).not.toContain(k);
    expect([...code.matchAll(/security definer set search_path = ''/g)].length).toBe([...code.matchAll(/create or replace function/g)].length);
    expect(code).not.toMatch(/'text',\s*m ->> 'text'|m ->> 'name'/);   // jamais le texte libre, jamais un nom
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
    expect(await alsTeamleiter("select public.komm_autopilot_1214_lot3_ticken() r")).toBe("42501");
  });
});

describe("② clés AUS", () => {
  it("le tic ne touche à rien ; sans la clé de la source, l'automatisme ne tourne pas", async () => {
    await kv("state:koordination", KOORD(tag(1)));
    await kv("state:msgs", MSGS(false));
    expect(await tick()).toEqual({ an: false });
    await schalter({ "autopilot:kommunikation_1214": "an" });
    expect(await tick()).toEqual({ an: false });   // clé maîtresse absente
    await schalter({ "zwilling:autopilot_1214": "an" });
    const r = await tick();
    expect(r.an).toBe(true);
    expect(r.aufgaben).toEqual({ gelaufen: false });
    expect(r.chat).toEqual({ gelaufen: false });
    expect(await status("banc-k1-alt")).toBe("offen");
    expect(await fakten()).toEqual([]);
  });
});

describe("③ K1 Koordination", () => {
  it("témoin muet → rien", async () => {
    await kv("state:koordination", KOORD(tag(9)));
    await schalter({ "koordination:befund_wiederkehr": "an" });
    const r = await tick();
    expect(r.aufgaben).toMatchObject({ gelaufen: true, geschlossen: 0, grund: "zeuge_still" });
    expect(await status("banc-k1-alt")).toBe("offen");
  });
  it("fait absent depuis 14 jours → erledigt ; le reste ne bouge pas ; rejeu sans effet", async () => {
    await kv("state:koordination", KOORD(tag(1)));
    const v0 = Number((await q("select version from public.app_state where key = 'state:koordination'"))[0].version);
    const r = await tick();
    expect(r.aufgaben).toEqual({ gelaufen: true, geschlossen: 1 });
    const t = (await todos()).find((x) => x.id === "banc-k1-alt");
    expect(t.status).toBe("erledigt");
    expect(t.erledigtAm).toBeTruthy();
    expect(t.statusVerlauf.at(-1)).toMatchObject({ von: "offen", nach: "erledigt", wer: "automatisch" });
    expect(t.nachweis).toMatch(/^Automatisch/);
    expect(await status("banc-k1-frisch")).toBe("in_arbeit");
    expect(await status("banc-k1-jung")).toBe("offen");
    expect(await status("banc-k1-mensch")).toBe("offen");
    expect(await status("banc-k1-ln")).toBe("offen");   // Projekte / LN : jamais seul (propriétaire, 14.12)
    expect(Number((await q("select version from public.app_state where key = 'state:koordination'"))[0].version)).toBe(v0 + 1);
    expect(await spur("aufgabe_geschlossen")).toBe(1);
    expect((await tick()).aufgaben).toEqual({ gelaufen: true, geschlossen: 0 });
    expect(await spur("aufgabe_geschlossen")).toBe(1);
  });
});

describe("④ K2 Chat", () => {
  it("sous Q2 (le navigateur publie déjà) → rien", async () => {
    await schalter({ "zwilling:ein_zustand_1213": "an", "zwilling:q2_konzept_1213": "an" });
    expect((await tick()).chat).toEqual({ gelaufen: false });
    expect(await fakten()).toEqual([]);
    await ohne("zwilling:q2_konzept_1213");
  });
  it("non lu → un fait à l'Einsatzleitung, sans texte ni nom ; rejeu sans doublon", async () => {
    const r = await tick();
    expect(r.chat).toMatchObject({ gelaufen: true, offen: 1, neu: 1, geschlossen: 0 });
    const f = await fakten();
    expect(f.length).toBe(1);
    expect(f[0]).toMatchObject({ offen: true, inhaber: ["einsatzleiter"], objekt_ref: "banc-ma-1" });
    expect(f[0].id).toMatch(/^komm:chat_problem:[0-9a-f]{32}$/);
    expect(J(f[0])).not.toMatch(/geheim|Banc Person/);
    expect((await tick()).chat).toMatchObject({ offen: 1, neu: 0, geschlossen: 0 });
    expect(await spur("chat_problem_fakt")).toBe(1);
  });
  it("lu → le fait se ferme, jamais effacé", async () => {
    await kv("state:msgs", MSGS(true));
    await q("update public.chat_kv_nachrichten set daten = daten || '{\"rd\": true}'::jsonb where quelle = 'state:msgs' and eintrag_id = 'banc-msg-1'").catch(() => null);
    const r = await tick();
    expect(r.chat).toMatchObject({ offen: 0, geschlossen: 1 });
    const f = await fakten();
    expect(f.length).toBe(1);
    expect(f[0].offen).toBe(false);
    expect(await spur("chat_problem_fakt_geschlossen")).toBe(1);
  });
});

describe("⑥ règles", () => {
  it("identifiant, classe, niveau, délai : une seule source", async () => {
    await db.exec("begin"); await db.exec("set local role service_role");
    const r = (await q(`select public.komm_autopilot_1214_regel('komm:weitergabe_uebernehmen') a, public.komm_autopilot_1214_regel('komm:aufgabe_schliessen') b,
      public.komm_autopilot_1214_regel('komm:unbekannt') c, public.komm_autopilot_1214_regel_an('komm:unbekannt') d`))[0];
    await db.exec("commit");
    expect(r.a).toMatchObject({ id: "komm:weitergabe_uebernehmen", klasse: "plan", stufe: 2, stunden: 72, takt_stunden: 24, glocken_pro_tag: 3 });
    expect(r.b).toMatchObject({ stufe: 3, stunden: 336 });
    expect(r.c).toMatchObject({ stufe: 1 });
    expect(r.d).toBe(false);
    const sql = lies("supabase/migrations/20261214190000_komm_autopilot_1214.sql") + MIG;
    const code = sql.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/interval '(24|48|72) hours'|make_interval\(hours => (24|48|72)\)/);
  });
});

describe("⑤ inverse", () => {
  it("tic neutre, trace et faits gardés", async () => {
    const n = Number((await q("select count(*) n from public.komm_autopilot_1214_spur"))[0].n);
    await db.exec(INV);
    expect(await tick()).toEqual({ an: false });
    expect(Number((await q("select count(*) n from public.komm_autopilot_1214_spur"))[0].n)).toBe(n);
    expect((await fakten()).length).toBe(1);
  });
});
