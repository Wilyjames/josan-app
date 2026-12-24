// ============================================================
//  V2-SELBST (plan 1217) — 20261218150000 v2_selbst_faelle : DOSSIERS, pas tentatives (concept 14.7, R56). Monde INVENTÉ.
//  ① additif, lecture seule ; ② Leitung seule (42501 sinon) ; ③ Netz : 4 dossiers / 6 tentatives, 3 beantwortet,
//  1 mit Nachweis (« abgebrochen » n'est pas une preuve), simulation ignorée, 7 Tage voit l'avant-hier ; ④ Planung, Terrain,
//  Kommunikation ; jamais Lohn ni Geld ; ⑤ l'inverse retire la fonction.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../../__tests__/m2-s-droits/_welt.js";
import { faelleLesen } from "../faelle.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = "supabase/migrations/20261218150000_v2_selbst_faelle.sql";
const INV = "supabase/rollback/20261218150000_v2_selbst_faelle_inverse.sql";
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
const V = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", "33333333-3333-4333-8333-333333333333",
  "44444444-4444-4444-8444-444444444444", "55555555-5555-4555-8555-555555555555", "66666666-6666-4666-8666-666666666666"];
const MENSCH = "77777777-7777-4777-8777-777777777777";
let n = 0;
const aktion = (vorgang, { aktion = "starten", von = "motor", sim = false, vor = "0 minutes" } = {}) => {
  n += 1;
  return q(`insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, stufe, simuliert, zustand, erledigt_am, erledigt_von)
    values ($1, $2, $3, 'banc_selbst', 1, 'banc', 3, $4, $5, ((now() at time zone 'Europe/Berlin')::date + time '12:00') at time zone 'Europe/Berlin' - $6::interval, $7)`,
  [`banc:selbst:${n}`, aktion, vorgang, sim, sim ? "simuliert" : "ausgefuehrt", vor, sim ? null : von]);
};

// MINUIT BERLIN (pose m, 18.12) : la fonction compte le JOUR de Berlin ; « now() - 30 minutes » tombait la veille entre 23:00 et 24:00 UTC
// (00:00-01:00 Berlin) → ③ versuche 2. Les actions datées partent de MIDI Berlin du jour courant (jamais près d'une borne, changement d'heure compris).
beforeAll(async () => {
  db = await weltAufbauen({ ohne: ["20261218160000_v2_selbst_faelle_2.sql", "20261219650000_selbst_recht_1219.sql", "20261219660000_selbst_eigene_1219.sql", "20261219670000_selbst_stopp_deckel_1219.sql", "20261223149100_planspiel_alles_lesen_1_1223.sql", "20261223659100_planspiel_alles_lesen_schluessel_1223.sql"] });   // 150000 seule (le delta a son banc : selbst-faelle-2-1218-pglite) ; 650000 (AUDIT-SELBST D1) refait v2_selbst_faelle sur le corps de 160000 : exclue, avec 660000 et 670000 qui la suivent
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" });
  const vorgang = (id, nr, stand, grund) => q(`insert into public.netz_motor_vorgaenge (id, ablauf_id, nr, anlass, herkunft, stand, geschlossen_am, geschlossen_von, grund)
    values ($1, 'banc_selbst', $2, 'banc', 'motor', $3, case when $3 = 'geschlossen' then now() end, case when $3 = 'geschlossen' then 'motor' end, $4)`, [id, nr, stand, grund]);
  await vorgang(V[0], 1, "geschlossen", "erledigt");
  await vorgang(V[1], 2, "offen", null);
  await vorgang(V[2], 3, "offen", null);
  await vorgang(V[3], 4, "geschlossen", "abgebrochen");
  await vorgang(V[4], 5, "offen", null);
  await vorgang(V[5], 6, "offen", null);
  // V1 : un départ + deux relances (3 tentatives, 1 dossier), fermé « erledigt » → beantwortet, geschlossen
  await aktion(V[0], { vor: "30 minutes" }); await aktion(V[0], { aktion: "erinnern", vor: "20 minutes" }); await aktion(V[0], { aktion: "erinnern", vor: "10 minutes" });
  // V2 : un départ puis une réponse humaine → beantwortet ; V3 : départ seul ; V4 : fermé « abgebrochen » → beantwortet, sans preuve
  await aktion(V[1], { vor: "30 minutes" }); await aktion(V[1], { aktion: "schliessen", von: MENSCH, vor: "5 minutes" });
  await aktion(V[2], { vor: "30 minutes" });
  await aktion(V[3], { vor: "30 minutes" });
  await aktion(V[4], { sim: true });                    // simulation : jamais comptée
  await aktion(V[5], { vor: "3 days" });                 // avant-hier : seulement sur 7 Tage
  // Planung : un Tausch (dossier T1), 4 cloches sans objet (tentatives seulement)
  await q("insert into public.autopilot_planung_spur (art, grund, profil, anzahl, objekt) values ('tausch_umgesetzt', 'banc', 'dispo:einsatzleiter', 1, 'T1')");
  await q("insert into public.autopilot_planung_spur (art, grund, profil, anzahl) values ('planungsfall_erinnert', 'banc', 'dispo:einsatzleiter', 4)");
  // Terrain : 2 erledigt, 1 en opposition
  await q("insert into public.autopilot_terrain_1214_journal (art, ref, grund, stand, erledigt_am) values ('checkin_ma', 'banc:1', 'banc', 'erledigt', now()), ('checkin_ma', 'banc:2', 'banc', 'erledigt', now())");
  await q("insert into public.autopilot_terrain_1214_journal (art, ref, grund, stand) values ('checkin_ma', 'banc:3', 'banc', 'einspruch')");
  // Kommunikation : W1 relancé deux fois puis tranché ; 3 cloches sans bezug ; une cloche éteinte (ignorée)
  await q(`insert into public.komm_autopilot_1214_spur (art, grund, anzahl, bezug) values ('weitergabe_erinnerung', 'banc', 1, 'W1'), ('weitergabe_erinnerung', 'banc', 1, 'W1'),
    ('weitergabe_angenommen', 'banc', 1, 'W1'), ('vertretung_glocke', 'banc', 3, null), ('glocke_erloschen', 'banc', 5, null)`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261218150000 v2_selbst_faelle", () => {
  it("① additif, lecture seule : ni DELETE, ni DROP, ni TRUNCATE, ni écriture ; stable ; inverse et liste NACH", () => {
    const s = lies(MIG).replace(/^--.*$/gm, "");
    expect(/\b(delete\s+from|drop\s|truncate|insert\s+into|update\s+public|alter\s+table)\b/i.test(s)).toBe(false);
    expect(s).toMatch(/returns jsonb language plpgsql stable security definer set search_path = ''/);
    expect(lies(INV)).toMatch(/drop function if exists public\.v2_selbst_faelle\(int\)/);
    expect(lies("src/modules/tagesbericht/__tests__/vertretung-pglite.test.js")).toContain('"20261218150000_v2_selbst_faelle.sql"');
    expect(s.replace(/comment on function[\s\S]*?';/, "")).not.toMatch(/lohn|geld_autopilot|lexoffice/i);   // le code ne lit ni la paie ni l'argent
  });
  it("② Leitung seule : hors Leitung 42501", async () => {
    expect(await als("material", "select public.v2_selbst_faelle(1) r")).toBe("42501");
  });
  it("③ Abläufe & Netz : 4 dossiers, 6 tentatives, 3 beantwortet, 1 mit Nachweis ; 7 Tage : 5 dossiers", async () => {
    const r = await als("chefin", "select public.v2_selbst_faelle(1) r");
    expect(r.tage).toBe(1);
    expect(r.bereiche.ablaeufe).toEqual({ losgeschickt: 4, versuche: 6, beantwortet: 3, geschlossen: 1 });
    const w = await als("chefin", "select public.v2_selbst_faelle(7) r");
    expect(w.bereiche.ablaeufe).toMatchObject({ losgeschickt: 5, versuche: 7 });
    expect((await als("chefin", "select public.v2_selbst_faelle(999) r")).tage).toBe(31);
    expect((await als("chefin", "select public.v2_selbst_faelle(-3) r")).tage).toBe(1);
  });
  it("④ Planung 1 dossier / 5 tentatives ; Terrain 2 ; Kommunikation 1 dossier / 6 tentatives / 1 geschlossen ; ni Lohn ni Geld", async () => {
    const r = await als("chefin", "select public.v2_selbst_faelle(1) r");
    expect(r.bereiche.planung).toEqual({ losgeschickt: 1, versuche: 5, beantwortet: null, geschlossen: null });
    expect(r.bereiche.terrain).toEqual({ losgeschickt: 2, versuche: 2, beantwortet: null, geschlossen: null });
    expect(r.bereiche.kommunikation).toEqual({ losgeschickt: 1, versuche: 6, beantwortet: null, geschlossen: 1 });
    expect(Object.keys(r.bereiche).sort()).toEqual(["ablaeufe", "kommunikation", "planung", "terrain"]);
    const f = faelleLesen(r);
    expect(f.gelesen).toBe(true);
    expect(f.je.ablaeufe).toMatchObject({ losgeschickt: 4, beantwortet: 3, geschlossen: 1, stimmig: true });
  });
  it("⑤ l'inverse retire la fonction (42883 ensuite)", async () => {
    await db.exec(lies(INV));
    expect(await als("chefin", "select public.v2_selbst_faelle(1) r")).toBe("42883");
  });
});
