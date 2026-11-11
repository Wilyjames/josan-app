// ============================================================
//  M2.s-droits · S-DROITS-02 (11.11.2026) — 9 tables MIROIR du KV : plus d'écriture REST directe.
//  Migration 20261111424200, porte e42_42 de app_state_c15_schalter, AUS.
//    AVANT/AUS : un profil qui a le droit nommé insère, modifie, SUPPRIME des lignes miroir (rouge).
//    EIN       : aucune écriture directe pour aucun compte ; la LECTURE identique ; le déclencheur
//                remplit toujours le miroir (state:verf → ma_verfuegbarkeit).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, SPALTEN } from "./_welt.js";
import { katalog, saeen, messen } from "./_matrice.js";

const T = ["ma_dokumente", "dokument_typen", "urlaub_konto", "medizinisch_zugriffe", "ma_verfuegbarkeit",
  "einsatz_kontrollen", "psa_quittungen", "wochenplan_versand", "bestaetigung_erinnerungen"];
const M = { aus: {}, ein: {} };
let db;
const schreibt = (z) => z.split("/").slice(1).some((c) => /(^|→)(T|P)/.test(c));

async function messeAlle(ziel) {
  const kat = (await katalog(db)).filter((r) => T.includes(r.t));
  for (const r of kat) { ziel[r.t] = {}; for (const sp of SPALTEN) { const z = await messen(db, r, sp); ziel[r.t][sp] = `${z.L}/${z.I}/${z.M}/${z.S}`; } }
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set max_stack_depth = '400MB'");
  await saeen(db, await katalog(db));
  await messeAlle(M.aus);
  await db.exec("update public.app_state_c15_schalter set scharf = true where tuer = 'e42_42'");
  await messeAlle(M.ein);
  // le déclencheur, porte EIN : un MA connu, la clé state:verf écrite par l'Administrator
  await db.exec(`set session_replication_role = replica;
    insert into public.mitarbeiter (id, name, source_key) values ('00000000-0000-4000-8000-0000000a0001', 'Anna Arndt', 'anna-a');
    set session_replication_role = origin;
    insert into public.app_config (key, value) values ('kv_spiegel', '{"verf":"an"}') on conflict (key) do update set value = excluded.value;`);
  M.fehlerVorher = (await db.query("select count(*)::int n from public.kv_spiegel_fehler")).rows[0].n;   // la ligne de synthèse de saeen()
  M.vorher = (await db.query("select count(*)::int n from public.ma_verfuegbarkeit where mitarbeiter_id = '00000000-0000-4000-8000-0000000a0001'")).rows[0].n;
  await db.exec("begin");
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.master.sub, role: "authenticated" })]);
  await db.exec("set local role authenticated");
  await db.query("insert into public.app_state (key, value, version, updated_at) values ('state:verf', $1, 1, now()) on conflict (key) do update set value = excluded.value, version = app_state.version + 1",
    [JSON.stringify({ "anna-a": { "2026-11-03": "ja", "2026-11-04": "nein" } })]);
  await db.exec("reset role");
  M.nachher = (await db.query("select count(*)::int n from public.ma_verfuegbarkeit where mitarbeiter_id = '00000000-0000-4000-8000-0000000a0001'")).rows[0].n;
  M.fehler = (await db.query("select count(*)::int n from public.kv_spiegel_fehler")).rows[0].n;
  await db.exec("commit");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("S-DROITS-02 · porte AUS : la fuite (rouge)", () => {
  it("des profils écrivent ou suppriment des lignes miroir en REST", () => {
    const offen = T.flatMap((t) => Object.entries(M.aus[t]).filter(([, z]) => schreibt(z)).map(([s]) => `${t}×${s}`));
    expect(offen.length).toBeGreaterThan(0);
    for (const s of ["master", "verwaltung"]) expect(schreibt(M.aus.ma_dokumente[s]), `ma_dokumente × ${s}`).toBe(true);
  });
});

describe("S-DROITS-02 · porte EIN", () => {
  it("aucun compte n'écrit plus en direct", () => {
    const offen = T.flatMap((t) => Object.entries(M.ein[t]).filter(([, z]) => schreibt(z)).map(([s, z]) => `${t}×${s}=${z}`));
    expect(offen).toEqual([]);
  });
  it("la LECTURE est identique pour chaque compte", () => {
    for (const t of T) for (const s of SPALTEN) expect(M.ein[t][s].split("/")[0], `${t} × ${s}`).toBe(M.aus[t][s].split("/")[0]);
  });
  it("le déclencheur remplit toujours le miroir (state:verf → ma_verfuegbarkeit)", () => {
    expect(M.vorher).toBe(0);
    expect(M.nachher).toBe(2);
    expect(M.fehler).toBe(M.fehlerVorher);
  });
});
