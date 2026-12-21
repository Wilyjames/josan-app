// ============================================================
//  NETZ — « Vorschläge des Netzes » : LES DROITS, par le dépôt CLIENT (netzRepository) contre la vraie base.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations), chaque appel dans la session REST du compte.
//   ① clé tagesbericht:netz absente : lesen → 42501 pour tous ; l'écran ne rend rien (code 42501 = silence) ;
//   ② allumée : la Leitung (chefin) et le Büro (lnb) lisent la même liste ; un Mitarbeiter, un compte inactif : 42501 ;
//   ③ entscheiden : la Leitung seule ; le Büro et le Mitarbeiter reçoivent 42501, rien ne change ;
//   ④ annehmen (départ) : sans le geste de départ, aucune décision n'est écrite ; verwerfen écrit « verworfen » ;
//   ⑤ un appel du Büro ne décide jamais, même par le dépôt client.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzRepository, _bancNetzClientSetzen, annehmen, verwerfen } from "../netzVorschlaege.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** Un client supabase minimal : rpc(name, args) dans la session REST du compte `k`. */
const client = (k) => ({
  async rpc(name, args) {
    const keys = Object.keys(args || {});
    const sql = `select public.${name}(${keys.map((a, i) => `${a} => $${i + 1}`).join(", ")}) r`;
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, keys.map((a) => args[a])))[0].r;
      await db.exec("commit");
      return { data: r, error: null };
    } catch (e) { await db.exec("rollback"); return { data: null, error: { code: e.code, message: e.message } }; }
  },
});
const als = (k) => { _bancNetzClientSetzen(client(k)); return netzRepository; };
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`,
[JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": an ? "an" : "aus" })]);
const stand = async (id) => (await q("select stand from public.tagesbericht_netz_vorschlaege where id = $1", [id]))[0].stand;
let IDS;

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(false);
  IDS = (await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe) values
    ('starten', 'arbeitsunfall', null, 'arbeitsunfall:u1', 'glocke:arbeitsunfall', 'S07', 1),
    ('melden', 'arbeitsunfall', 2, 'arbeitsunfall:u2', 'glocke:arbeitsunfall', null, 1),
    ('starten', 'ust_bwa', null, 'monatlich:2026-12', 'kalender:monatlich', 'S48', 1) returning id`)).map((r) => r.id);
}, 900_000);
afterAll(async () => { _bancNetzClientSetzen(null); await db?.close(); });

describe("NETZ · droits de l'écran, par le dépôt client", () => {
  it("① clé éteinte : 42501 pour tous", async () => {
    for (const k of ["chefin", "lnb", "ma"]) expect((await als(k).lesen()).code, k).toBe("42501");
  });

  it("② allumée : Leitung et Büro lisent la même liste ; Mitarbeiter et compte inactif : 42501", async () => {
    await schalter(true);
    const l = await als("chefin").lesen();
    expect(Array.isArray(l) && l.map((v) => v.id).sort()).toEqual([...IDS].sort());
    expect(await als("lnb").lesen()).toEqual(l);
    for (const k of ["ma", "inaktiv"]) expect((await als(k).lesen()).code, k).toBe("42501");
    expect(Object.keys(l[0]).sort()).toEqual(["ablauf_id", "anlass", "draht_id", "erstellt_am", "id", "nr", "quelle", "stufe", "tun"]);
  });

  it("③ entscheiden : la Leitung seule", async () => {
    for (const k of ["lnb", "ma"]) {
      const r = await als(k).entscheiden({ id: IDS[1], stand: "angenommen" });
      expect(r.code, k).toBe("42501");
    }
    expect(await stand(IDS[1])).toBe("offen");
    expect(await als("chefin").entscheiden({ id: IDS[1], stand: "angenommen" })).toEqual({ id: IDS[1], stand: "angenommen" });
    expect(await stand(IDS[1])).toBe("angenommen");
  });

  it("④ annehmen d'un départ sans geste de départ : aucune décision ; verwerfen : « verworfen »", async () => {
    const repo = als("chefin");
    const v = (await repo.lesen()).find((x) => x.id === IDS[0]);
    const r = await annehmen({ vorschlag: v, modelle: [{ id: "arbeitsunfall", name: "A", schritte: [] }], gesten: { starten: async () => ({ refus: { code: "leer", text: "x" } }) }, repo });
    expect(r.refus).toBeTruthy();
    expect(await stand(IDS[0])).toBe("offen");
    expect(await verwerfen({ vorschlag: v, repo })).toEqual({ verworfen: true });
    expect(await stand(IDS[0])).toBe("verworfen");
  });

  it("⑤ le Büro ne décide jamais, même par les gestes du client", async () => {
    const repo = als("lnb");
    const v = { id: IDS[2], tun: "melden" };
    const r = await annehmen({ vorschlag: v, repo });
    expect(r.code).toBe("42501");
    expect((await verwerfen({ vorschlag: v, repo })).code).toBe("42501");
    expect(await stand(IDS[2])).toBe("offen");
  });
});
