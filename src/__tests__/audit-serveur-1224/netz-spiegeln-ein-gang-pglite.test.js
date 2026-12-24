// ============================================================
//  AUDIT-SERVEUR V2 (24.12.2026, compte 4, SRV2) · 20261224004900_netz_spiegeln_ein_gang_1224 (PGlite, arbre entier, monde de banc).
//   ① 40 mondes tirés au sort × 4 passages (dossiers des deux familles, pas partagés, profils, rôles et titulaires, dates fausses, états, ids
//      cités deux fois, ids qui ne diffèrent que par la casse, entrées mal formées, dossiers abandonnés, heure avancée entre deux passages) :
//      l'ancien corps puis le neuf : même nombre rendu, mêmes lignes à la colonne près, même signal ; clé echo_still « an » et « aus » ;
//   ② la lecture zwilling_fakten_lesen de trois comptes : même réponse ; ③ pose, rejeu, inverse au caractère ; corps inattendu : la pose s'arrête.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224004900_netz_spiegeln_ein_gang_1224.sql");
const INV = lies("supabase/rollback/20261224004900_netz_spiegeln_ein_gang_1224_inverse.sql");
const AN = { "tagesbericht:modul": "an", "zwilling:ein_zustand_1213": "an", "zwilling:echo_still_1216": "an", "concept:v2_ueberwachung_1218": "an", "fix:nur_hauptprofil_1213": "an" };
let db; let FUNK; let KAT;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
let saat; const zufall = (n) => { saat = (saat * 1103515245 + 12345) % 2147483648; return (saat >> 8) % n; };
const wahl = (l) => l[zufall(l.length)];
const MODELL = ["probe_a", "probe_b", "probe_c", "Falsch", "probe_d"];
const STATUS = ["offen", "offen", "offen", "in_arbeit", "erledigt", "geprueft", "storniert", "verworfen", null];
const ROLLE = ["einsatzleiter", "lohn", "material", "mitarbeiter", "unbekannt", null];
const dossier = (i) => {
  const m = wahl(MODELL), id = `funktion_folge:${m}:${wahl(["d", "D"])}${zufall(9)}`;
  return wahl([
    ...Array(6).fill(() => ({ id, kette: "funktion_folge", ...(zufall(8) ? {} : { abgebrochen: { am: "x" } }), kontext: { folge: { modell: zufall(4) ? { id: m, name: `Ablauf ${m}` } : null, schritte: Array.from({ length: 1 + zufall(6) }, (_, k) => (zufall(12) ? { nr: wahl([k + 1, k + 1, k + 1, String(k + 1), 99]), titel: wahl([`Schritt ${k}`, "", null, "l".repeat(400)]), funktion_id: wahl([...FUNK, null, ""]), ...(zufall(3) ? {} : { profil: wahl(ROLLE) }), ...(zufall(3) ? {} : { teile: [{}, {}] }) } : wahl([null, 5, "x"]))) } } })),
    ...Array(4).fill(() => ({ id: `dossier-${zufall(12)}`, kette: wahl(["abwesenheit", "baustellenende", "neuer_auftrag", "aufnahme", "erneuerung_tuev", "fremd"]), ...(zufall(8) ? {} : { abgebrochen: { am: "x" } }), schritte: Array.from({ length: 1 + zufall(4) }, () => (zufall(10) ? { stand: wahl(["offen", "erledigt", "erledigt", "fehlgeschlagen", "blockiert", null]) } : 7)) })),
    () => ({ id: "", kette: "aufnahme", schritte: [{}] }), () => null, () => "text", () => ({ id, kette: "funktion_folge" })])(i);
};
const welt = () => {
  const ketten = Array.from({ length: 6 + zufall(20) }, (_, i) => dossier(i)); const todos = [];
  for (const d of ketten) if (d?.kontext) for (const s of d.kontext.folge.schritte) if (s?.nr && zufall(6)) for (const teil of s.teile && zufall(4) ? ["", ":teil_1", ":teil_2", ":teil_12"].filter(() => zufall(3)) : [""]) todos.push({ id: `kette:${d.id}:folge_${s.nr}${teil}`, status: wahl(STATUS), titel: "Aufgabe", deadline: wahl(["2026-12-30", "2027-01-02T10:00", "bald", "", null]), besitzerRolle: wahl(ROLLE), besitzerId: wahl([...KONTEN.map((k) => k.id), null, "kein-uuid"]) });
  todos.push(null, 3, { id: "frei-1", titel: "Andere Aufgabe" }, { titel: "ohne id" });
  return [JSON.stringify(ketten), JSON.stringify({ todos: todos.sort(() => zufall(3) - 1) })];
};
const SPALTEN = "to_jsonb(z) - 'letzte_am' - 'erste_am' - 'geschlossen_am' - 'nachweis_nr' r, z.geschlossen_am is null gz, extract(epoch from now() - z.letzte_am)::int alter";
const lauf = async () => {
  saat = 1224; const out = []; await db.exec("begin");
  try {
    for (let w = 0; w < 40; w++) {
      if (w === 30) await karte({ "zwilling:echo_still_1216": "aus" });
      for (let p = 0; p < 4; p++) {
        const [k, t] = welt();
        if (p % 2 === 0) await q("insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, t]);
        await q("select set_config('josan.zwilling_echo', '', true)"); await q("update public.zwilling_fakten set letzte_am = letzte_am - interval '4 minutes'");
        const n = (await q("select public.zwilling_netz_spiegeln() n, coalesce(current_setting('josan.zwilling_echo', true), '') e"))[0];
        out.push([w, p, n, (await q("select coalesce(current_setting('josan.zwilling_echo', true), '') e"))[0].e, await q(`select ${SPALTEN} from public.zwilling_fakten z order by z.id`)]);
      }
      if (w % 8 === 3) for (const kto of ["chefin", "einsatzleiter", "lohn"]) {
        await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.find((x) => x.drole === kto).id, role: "authenticated" })]);
        const r = (await q("select public.zwilling_fakten_lesen() r"))[0].r; await q("select set_config('request.jwt.claims', '', true)");
        out.push([w, kto, r.netz_gelesen, r.ich, r.vertreten, r.fakten.map((f) => JSON.stringify({ ...f, erste_am: 0, letzte_am: 0, nachweis_nr: 0, nr: 0 })).sort()]);
      }
    }
  } finally { await db.exec("rollback"); }
  return out;
};
const defs = async () => (await q("select md5(pg_get_functiondef(oid)) m, proacl::text a from pg_proc where oid = 'public.zwilling_netz_spiegeln()'::regprocedure"))[0];

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV); await karte(AN);
  await db.exec("set session_replication_role = replica");
  FUNK = (await q("select id from public.tagesbericht_funktionen order by id limit 6")).map((r) => r.id); KAT = (await q("select id from public.zwilling_katalog order by id limit 3")).map((r) => r.id);
  for (const [i, e] of ["probe_a", "probe_b"].entries()) if (KAT[i]) await q("insert into public.zwilling_anker (art, element, katalog_id) values ('modell', $1, $2) on conflict do nothing", [e, KAT[i]]);
  await db.exec("set session_replication_role = origin");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224004900 : le miroir du Netz écrit ses faits en une fois", () => {
  it("①② 40 mondes × 4 passages, puis la lecture de trois comptes : mêmes lignes, même réponse, même signal", async () => {
    const vor = await lauf(); await db.exec(MIG); const nach = await lauf();
    expect(nach.length).toBe(vor.length);
    for (const [i, z] of vor.entries()) expect(nach[i], `Zug ${i} (${z[0]}, ${z[1]})`).toEqual(z);
    const zeilen = vor.filter((z) => z.length === 5).flatMap((z) => z[4]);
    expect(zeilen.length).toBeGreaterThan(1500); expect(new Set(vor.filter((z) => z.length === 5).map((z) => z[3])).size).toBe(2);
    expect(zeilen.filter((z) => z.r.inhaber.length > 1).length).toBeGreaterThan(5); expect(zeilen.filter((z) => z.r.inhaber.length === 1).length).toBeGreaterThan(50);
    expect(zeilen.filter((z) => !z.r.offen).length).toBeGreaterThan(50);
  }, 300000);
  it("③ pose, rejeu, inverse ; un corps inattendu arrête la pose", async () => {
    await db.exec(INV); const alt = await defs(); await db.exec(MIG); const neu = await defs(); expect(neu.m).not.toBe(alt.m); expect(neu.a).toBe(alt.a);
    await db.exec(MIG); expect(await defs()).toEqual(neu); await db.exec(INV); await db.exec(INV); expect(await defs()).toEqual(alt);
    await db.exec("begin; create or replace function public.zwilling_netz_spiegeln() returns integer language sql security definer set search_path = '' as $$ select 1 $$");
    await expect(db.exec(MIG)).rejects.toThrow(/Anker/); await db.exec("rollback");
  }, 300000);
});
