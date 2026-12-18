// ============================================================
//  V2-SELBST LOT 2 (plan 1217) — 20261218160000 v2_selbst_faelle (delta) : Verwaltung, Ressourcen, « beantwortet » en
//  Kommunikation, depuis les traces réelles. Monde INVENTÉ.
//  ① delta additif : 150000 intouchée, lecture seule, ni paie ni argent ; ② Leitung seule ; ③ Kommunikation : 3 Weitergaben,
//  une décidée par la personne (beantwortet), une tranchée automatiquement, une ouverte → 3 dossiers, 5 tentatives, 1, 2 ; ④ Verwaltung :
//  2 alarmes, 1 fait fermé par un titulaire → 2 / 1 / null ; démo ignorée ; ⑤ Ressourcen : 2 cas, 3 gestes ; ⑥ le reste
//  comme 150000 (Netz 4/6/3/1) ; Leistungsnachweise absent ; ⑦ l'inverse remet 150000 (ni Verwaltung ni Ressourcen).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import { weltAufbauen, KONTEN } from "../../../../../__tests__/m2-s-droits/_welt.js";
import { faelleLesen } from "../faelle.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "supabase/migrations/20261218160000_v2_selbst_faelle_2.sql";
const INV = "supabase/rollback/20261218160000_v2_selbst_faelle_2_inverse.sql";
const ALT = "supabase/migrations/20261218150000_v2_selbst_faelle.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const J = (x) => JSON.stringify(x);
const als = async (k, sql) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const W = ["a1111111-1111-4111-8111-111111111111", "a2222222-2222-4222-8222-222222222222", "a3333333-3333-4333-8333-333333333333"];
const T = "b1111111-1111-4111-8111-111111111111";
const P1 = "c1111111-1111-4111-8111-111111111111", P2 = "c2222222-2222-4222-8222-222222222222", P3 = "c3333333-3333-4333-8333-333333333333";

// MINUIT BERLIN (pose m, 18.12) : la fonction compte le JOUR de Berlin ; « now() - 30 minutes » tombait la veille entre 23:00 et 24:00 UTC
// (00:00-01:00 Berlin) → ③ versuche 2. Les actions datées partent de MIDI Berlin du jour courant (jamais près d'une borne, changement d'heure compris).
beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
  await db.exec("set session_replication_role = replica");   // monde inventé : sans clés étrangères ni déclencheurs
  // Netz, comme le banc de 150000 : V1 (3 tentatives, « erledigt »), V2 (réponse humaine), V3 (seul), V4 (« abgebrochen »)
  const vg = (id, nr, stand, grund) => q(`insert into public.netz_motor_vorgaenge (id, ablauf_id, nr, anlass, herkunft, stand, geschlossen_am, geschlossen_von, grund)
    values ($1, 'banc_selbst', $2, 'banc', 'motor', $3, case when $3 = 'geschlossen' then now() end, case when $3 = 'geschlossen' then 'motor' end, $4)`, [id, nr, stand, grund]);
  const V = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", "33333333-3333-4333-8333-333333333333", "44444444-4444-4444-8444-444444444444"];
  await vg(V[0], 1, "geschlossen", "erledigt"); await vg(V[1], 2, "offen", null); await vg(V[2], 3, "offen", null); await vg(V[3], 4, "geschlossen", "abgebrochen");
  let n = 0;
  const ak = (v, aktion = "starten", von = "motor", vor = "30 minutes") => { n += 1; return q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, stufe, simuliert, zustand, erledigt_am, erledigt_von)
    values ($1, $2, $3, 'banc_selbst', 1, 'banc', 3, false, 'ausgefuehrt', ((now() at time zone 'Europe/Berlin')::date + time '12:00') at time zone 'Europe/Berlin' - $4::interval, $5)`, [`banc:s2:${n}`, aktion, v, vor, von]); };
  await ak(V[0]); await ak(V[0], "erinnern", "motor", "20 minutes"); await ak(V[0], "erinnern", "motor", "10 minutes");
  await ak(V[1]); await ak(V[1], "schliessen", "77777777-7777-4777-8777-777777777777", "5 minutes"); await ak(V[2]); await ak(V[3]);
  // Kommunikation : W0 relancée deux fois puis décidée par la personne ; W1 relancée puis tranchée automatiquement ; W2 relancée, ouverte
  await q(`insert into public.tagesbericht_weitergaben (id, thema_id, datum, von, an, status, client_id, entschieden_am) values
    ($1, $4, current_date, $5, $6, 'angenommen', 'banc-s2-0', now()), ($2, $4, current_date, $6, $5, 'angenommen', 'banc-s2-1', now()),
    ($3, $4, current_date, $7, $5, 'angeboten', 'banc-s2-2', null)`, [W[0], W[1], W[2], T, P1, P2, P3]);
  await q(`insert into public.komm_autopilot_1214_spur (art, grund, anzahl, bezug) values
    ('weitergabe_erinnerung', 'banc', 1, $1), ('weitergabe_erinnerung', 'banc', 1, $1), ('weitergabe_erinnerung', 'banc', 1, $2),
    ('weitergabe_angenommen', 'banc', 1, $2), ('weitergabe_erinnerung', 'banc', 1, $3), ('glocke_erloschen', 'banc', 9, null)`, W);
  // Verwaltung : deux alarmes (faits f1, f2), f1 fermé par un titulaire ; une ligne de démo (ignorée)
  await q(`insert into public.zwilling_fakten (id, quelle, herkunft, titel, offen, geschlossen_am) values
    ('banc:f1', 'ereignis', 'sicherheitsrisiko', 'banc', false, now()), ('banc:f2', 'ereignis', 'sicherheitsrisiko', 'banc', true, null)`);
  const el = (aktion, akteurName, ref, payload, quelleKey, demo = false) => q(`insert into public.event_log (am, typ, domaene, aktion, akteur_name, ref_text, payload, demo, quelle_key)
    values (now(), 'banc', $1, $2, $3, $4, $5::jsonb, $6, $7)`, [aktion === "sicherheitsrisiko_gemeldet" ? "verwaltung" : "material", aktion, akteurName, ref, J(payload), demo, quelleKey]);
  await el("sicherheitsrisiko_gemeldet", "automatisch", null, { fakt: "banc:f1" }, "autopilot_verwaltung_1214");
  await el("sicherheitsrisiko_gemeldet", "automatisch", null, { fakt: "banc:f2" }, "autopilot_verwaltung_1214");
  await el("sicherheitsrisiko_gemeldet", "automatisch", null, { fakt: "banc:demo" }, "autopilot_verwaltung_1214", true);
  // Ressourcen : deux cas, trois gestes ; un geste humain (pas « automatisch ») ignoré
  await el("autopilot_ressourcen", "automatisch", "fg:baustelle-a:2026-12-19", {}, "verlauf");
  await el("autopilot_ressourcen", "automatisch", "fg:baustelle-a:2026-12-19", {}, "verlauf");
  await el("autopilot_ressourcen", "automatisch", "psa:artikel-7", {}, "verlauf");
  await el("autopilot_ressourcen", "jemand", "psa:artikel-8", {}, "verlauf");
  await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261218160000 v2_selbst_faelle (delta)", () => {
  it("① delta : 150000 intouchée depuis sa pose ; lecture seule ; ni paie ni argent ; inverse ; liste NACH", () => {
    expect(execFileSync("git", ["log", "--format=%h", "origin/reprise/pose-1217-k..HEAD", "--", ALT], { encoding: "utf8" }).trim()).toBe("");
    const s = lies(MIG).replace(/^--.*$/gm, "").replace(/comment on function[\s\S]*?';/, "");
    expect(/\b(delete\s+from|drop\s|truncate|insert\s+into|update\s+public|alter\s+table)\b/i.test(s)).toBe(false);
    expect(s).toMatch(/returns jsonb language plpgsql stable security definer set search_path = ''/);
    expect(s).not.toMatch(/lohn|geld_autopilot|lexoffice|autopilot:ln/i);
    expect(lies(INV)).toContain(lies(ALT).slice(lies(ALT).indexOf("create or replace function public.v2_selbst_faelle")));
    expect(lies("src/modules/tagesbericht/__tests__/vertretung-pglite.test.js")).toContain('"20261218160000_v2_selbst_faelle_2.sql"');
  });
  it("② Leitung seule : hors Leitung 42501", async () => {
    expect(await als("material", "select public.v2_selbst_faelle(1) r")).toBe("42501");
  });
  it("③ Kommunikation : 3 dossiers, 5 tentatives, 1 beantwortet par la personne, 2 mit Nachweis geschlossen", async () => {
    const r = await als("chefin", "select public.v2_selbst_faelle(1) r");
    expect(r.bereiche.kommunikation).toEqual({ losgeschickt: 3, versuche: 5, beantwortet: 1, geschlossen: 2 });
  });
  it("④ Verwaltung : 2 alarmes (démo ignorée), 1 fait fermé par un titulaire, « mit Nachweis » null", async () => {
    const r = await als("chefin", "select public.v2_selbst_faelle(1) r");
    expect(r.bereiche.konformitaet).toEqual({ losgeschickt: 2, versuche: 2, beantwortet: 1, geschlossen: null });
  });
  it("⑤ Ressourcen : 2 cas, 3 gestes automatiques ; réponse et preuve null", async () => {
    const r = await als("chefin", "select public.v2_selbst_faelle(1) r");
    expect(r.bereiche.ressourcen).toEqual({ losgeschickt: 2, versuche: 3, beantwortet: null, geschlossen: null });
  });
  it("⑥ le reste comme 150000 ; Leistungsnachweise absent ; ni Lohn ni Geld ; le module client relit tout", async () => {
    const r = await als("chefin", "select public.v2_selbst_faelle(1) r");
    expect(r.bereiche.ablaeufe).toEqual({ losgeschickt: 4, versuche: 6, beantwortet: 3, geschlossen: 1 });
    expect(Object.keys(r.bereiche).sort()).toEqual(["ablaeufe", "kommunikation", "konformitaet", "planung", "ressourcen", "terrain"]);
    const f = faelleLesen(r);
    expect(f.je.konformitaet).toMatchObject({ losgeschickt: 2, beantwortet: 1, geschlossen: null, stimmig: true });
    expect(f.je.kommunikation).toMatchObject({ beantwortet: 1, geschlossen: 2, stimmig: true });
  });
  it("⑦ l'inverse remet 150000 : ni Verwaltung ni Ressourcen, Kommunikation sans « beantwortet »", async () => {
    await db.exec(lies(INV));
    const r = await als("chefin", "select public.v2_selbst_faelle(1) r");
    expect(Object.keys(r.bereiche).sort()).toEqual(["ablaeufe", "kommunikation", "planung", "terrain"]);
    expect(r.bereiche.kommunikation.beantwortet).toBeNull();
  });
});
