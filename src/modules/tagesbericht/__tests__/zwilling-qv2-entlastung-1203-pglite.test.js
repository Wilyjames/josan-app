// ============================================================
//  ZWILLING · QV-2 + ENTLASTUNG — LES LECTURES SERVEUR DU LOT, MESURÉES (M10, 03.12 ; clé client zwilling:qv2_entlastung_1203).
//  Aucune migration neuve : « Mein Teil des Netzes » relit netz_leitstand (20261201002000, filtre serveur du Q-V) et
//  « Entlastung Einsatzleitung » relit netz_messung(30) (20261203000100). Ce banc les passe contre la vraie base (monde de la
//  matrice RLS, droits de PRODUCTION, toutes les migrations) à un volume réaliste : les 48 Abläufe du catalogue du 28.11,
//  300 dossiers en cours, ~3 000 tâches.
//   ① chaque passage < 1 s, mesuré (GF, Einsatzleitung, Abteilung Fuhrpark ; netz_messung pour la Leitung) ;
//   ② le filtre est celui du serveur : l'EL ne voit que les Abläufe où l'Einsatzleitung a une étape, le Fuhrpark que ses étapes ;
//   ③ Büro sans fonction 42501 ; clé serveur netz:leitstand_1201 éteinte : 55000 (le client montre « nicht gelesen ») ;
//      netz_messung hors Leitung : 42501 ; clé zwilling:messung_1203 éteinte : 55000 ;
//   ④ rien n'est écrit : app_state, propositions et app_config identiques avant / après.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import G from "../../../lib/zwilling/katalogModelle.gen.json";

let db;
let H;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const tag = (n) => { const d = new Date(`${H}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const zeit = (n) => `${tag(n)}T09:00:00.000Z`;
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(werte)]);

async function rufen(k, sql) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const t0 = performance.now();
    const r = (await q(sql))[0].r;
    const ms = performance.now() - t0;
    await db.exec("commit");
    return { r, ms };
  } catch (e) { await db.exec("rollback"); return { r: { code: e.code, message: e.message }, ms: null }; }
}
const leitstand = (k) => rufen(k, "select public.netz_leitstand(null::date) r");
const messung = (k) => rufen(k, "select public.netz_messung(30) r");
const MODELLE = G.modelle.filter((m) => !m.archiviert && Array.isArray(m.schritte) && m.schritte.length);
const EL_ABLAEUFE = new Set(MODELLE.filter((m) => m.schritte.some((s) => s.funktion_id === "einsatzleitung")).map((m) => m.id));
const abdruck = async () => (await q(`select md5(coalesce((select string_agg(key || value::text, '|' order by key) from public.app_state), '')) a,
  md5(coalesce((select string_agg(t::text, '|' order by t::text) from public.tagesbericht_netz_vorschlaege t), '')) v,
  md5(coalesce((select string_agg(key || value::text, '|' order by key) from public.app_config), '')) c`))[0];
const ZEITEN = {};

beforeAll(async () => {
  db = await weltAufbauen();
  H = (await q("select to_char(public.tagesbericht_heute(), 'YYYY-MM-DD') h"))[0].h;
  let pos = 0;
  for (const f of G.funktionen) {
    pos += 1;
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, $3) on conflict (id) do nothing", [f.id, `F${pos}`, pos]);
    if (f.abteilung) await q("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ($1, $2) on conflict do nothing", [f.id, f.abteilung]);
  }
  for (const [f, k] of [["einsatzleitung", "einsatzleiter"], ["fuhrpark_uebergabe", "fuhrpark"]]) {
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01')`, [KONTEN[k].sub, f]);
  }
  for (const m of MODELLE) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict (id) do nothing",
      [m.id, m.id, JSON.stringify(m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, titel: `T${s.nr}`, frist_werktage: s.frist_werktage || 1 })))]);
  }
  const ketten = []; const todos = [];
  for (let i = 0; i < 300; i += 1) {
    const m = MODELLE[i % MODELLE.length];
    const st = m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, funktion_name: s.funktion_id, titel: `T${s.nr}`, frist_werktage: s.frist_werktage || 1 }));
    const k = i % st.length;   // étape ouverte
    const id = `funktion_folge:${m.id}:v${i}`;
    ketten.push({ id, kette: "funktion_folge", kontext: { folge: { modell: { id: m.id, version: 1, name: m.id }, schritte: st }, anlass: "x" },
      schritte: st.map((s, j) => ({ code: `folge_${s.nr}`, stand: j < k ? "erledigt" : "offen", rang: 0, freigabe: null })), abgebrochen: null, eroeffnetAm: zeit(-20) });
    st.slice(0, k + 1).forEach((s, j) => todos.push({ id: `kette:${id}:folge_${s.nr}`, status: j < k ? "erledigt" : (i % 5 === 0 ? "offen" : "in_arbeit"),
      titel: "x", refTabelle: "ketten", refId: id, deadline: tag(j < k ? -10 + j : (i % 7) - 3), createdAt: zeit(-15 + j), ...(j < k ? { erledigtAm: zeit(-12 + j) } : {}) }));
  }
  for (let i = todos.length; i < 3000; i += 1) todos.push({ id: `t-${i}`, status: i % 3 ? "offen" : "erledigt", titel: "x", deadline: tag(i % 9 - 4) });
  await q(`insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(ketten), JSON.stringify({ todos })]);
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "netz:leitstand_1201": "an", "zwilling:messung_1203": "an" });
}, 900_000);
afterAll(async () => { await db?.close(); console.log("QV2-ZEITEN", JSON.stringify(ZEITEN)); });

describe("ZWILLING QV-2 + Entlastung · lectures serveur (volume réaliste)", () => {
  it("① < 1 s chacune (3 passages, le plus lent compte) ; ② filtre serveur ; ④ rien n'est écrit", async () => {
    const vorher = await abdruck();
    for (const k of ["chefin", "einsatzleiter", "fuhrpark"]) {
      let max = 0; let r;
      for (let n = 0; n < 3; n += 1) { const x = await leitstand(k); r = x.r; expect(r.code, `${k} ${r.message}`).toBeUndefined(); max = Math.max(max, x.ms); }
      ZEITEN[`netz_leitstand ${k}`] = Math.round(max);
      expect(max, k).toBeLessThan(1000);
      const ids = new Set(r.netz.laeufe.map((l) => l.ablauf_id));
      if (k === "chefin") { expect(r.profil).toBe("gf"); expect(r.netz.laeufe.length).toBe(300); }
      if (k === "einsatzleiter") {
        expect(r.profil).toBe("einsatzleitung");
        expect(r.netz.laeufe.length).toBeGreaterThan(0);
        for (const id of ids) expect(EL_ABLAEUFE.has(id), id).toBe(true);
      }
      if (k === "fuhrpark") {
        expect(r.profil).toBe("abteilung");
        expect(r.netz.laeufe.length).toBeGreaterThan(0);
        for (const l of r.netz.laeufe) expect(l.funktion_id).toBe("fuhrpark_uebergabe");
      }
    }
    let max = 0;
    for (let n = 0; n < 3; n += 1) { const x = await messung("chefin"); expect(x.r.code, x.r.message).toBeUndefined(); max = Math.max(max, x.ms); }
    ZEITEN["netz_messung(30) chefin"] = Math.round(max);
    expect(max).toBeLessThan(1000);
    expect(await abdruck()).toEqual(vorher);
  }, 300_000);

  it("③ Büro sans fonction 42501 ; clés serveur éteintes 55000 ; netz_messung hors Leitung 42501", async () => {
    expect((await leitstand("statistiker")).r.code).toBe("42501");
    for (const k of ["einsatzleiter", "fuhrpark"]) expect((await messung(k)).r.code, k).toBe("42501");
    await schalter({ "netz:leitstand_1201": "aus", "zwilling:messung_1203": "aus" });
    for (const k of ["chefin", "einsatzleiter", "fuhrpark"]) expect((await leitstand(k)).r.code, k).toBe("55000");
    expect((await messung("chefin")).r.code).toBe("55000");
    await schalter({ "netz:leitstand_1201": "an", "zwilling:messung_1203": "an" });
  }, 120_000);
});
