// ============================================================
//  M1.ba-18 · 13.11.2026 — t03 v2 : state:unterkunft_probleme, CLÉ NEUVE, DROITS NÉS AVEC ELLE.
//  Décision M2 (…b9le, …ou0f ; relecture M2.chef-serveur-2 …ode4) : option (b), moindre droit DÈS la
//  création (ce n'est pas un retrait : la clé n'a jamais été en prod).
//  - LECTURE : une ligne app_state_lesematrix propre à la clé, armée, sur « schreiben.unterkunft ».
//    Mesure (sonde 13.11) : « unterkunft.daten_lesen » est tenu par les 15 profils Dispo (W4 27.10),
//    il ne restreint rien ; « unterkunft.write » (5) laisse lnb aveugle, donc son écriture tombe à 0 ligne,
//    contre la décision « lnb écrit » ; « schreiben.unterkunft » (6) = exactement les écrivains.
//  - ÉCRITURE : schreibmatrix « unterkunft » telle qu'en prod (lnb compris). Pas de projection Dispo.
//  - MA : sa part seulement (lecture), ajout du sien (écriture) ; anon : 42501.
//  Rouge tant que la migration de t03 ne pose pas la ligne de lesematrix. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES, KONTEN } from "../droits-fuites/_basis.js";

const K = "state:unterkunft_probleme";
const LESEN = ["master", "chefin", "einsatzleiter", "unterkunft", "verwaltung", "lnb"];
const SCHREIBEN = ["master", "chefin", "einsatzleiter", "unterkunft", "verwaltung", "lnb"];
// résultat attendu de CHAQUE profil (16) : [lit la ligne entière, écrit la ligne]
const ERWARTET = Object.fromEntries([...DROLES, "ma"].map((r) => [r, [LESEN.includes(r), SCHREIBEN.includes(r)]]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const WERT = { probleme: [
  { id: "p1", maId: "anna-a", von: "Anna Arndt", haus: "Haus Alpha", text: "Anna Arndt: Heizung kalt", status: "offen", ts: "2026-11-10T08:00:00.000Z" },
  { id: "p2", maId: "bert-b", von: "Bert Brandt", haus: "Haus Beta", text: "Bert Brandt: Fenster klemmt", status: "offen", ts: "2026-11-09T08:00:00.000Z" }] };

beforeAll(async () => {
  db = await basisAufbauen({});
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ firma: "Erfunden", schreibrechte: {}, mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] })]);
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [K, JSON.stringify(WERT)]);
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("t03 v2 · state:unterkunft_probleme × 16 profils, lecture ET écriture", () => {
  it("le décor porte 16 comptes, et la clé existe (non-vacuité)", async () => {
    expect(Object.keys(KONTEN).length).toBe(16);
    expect((await q("select count(*)::int n from public.app_state where key = $1", [K]))[0].n).toBe(1);
  });

  it("la clé a SA ligne de lesematrix, armée, sur schreiben.unterkunft (pas le joker state:unterkunft*)", async () => {
    expect(await q("select permission, scharf from public.app_state_lesematrix where grundschluessel = $1", [K]))
      .toEqual([{ permission: "schreiben.unterkunft", scharf: true }]);
  });

  it("chaque profil : lit / écrit exactement ce qui est attendu (6 lecteurs = 6 écrivains ; 9 profils Dispo et le MA : rien par REST)", async () => {
    const ist = {};
    for (const r of [...DROLES, "ma"]) {
      const l = (await als(db, r, () => q("select key from public.app_state where key = $1", [K]))).length === 1;
      await db.exec("begin");
      let s;
      try { s = (await als(db, r, () => q("update public.app_state set value = value, version = version + 1 where key = $1 returning 1", [K]))).length === 1; }
      finally { await db.exec("rollback"); }
      ist[r] = [l, s];
    }
    console.log("[t03 v2 · 16] [lit, écrit] :", JSON.stringify(ist));
    expect(ist).toEqual(ERWARTET);
  });

  it("personne ne supprime la ligne (DELETE : 0 ligne pour les 16)", async () => {
    for (const r of [...DROLES, "ma"]) {
      await db.exec("begin");
      try { expect((await als(db, r, () => q("delete from public.app_state where key = $1 returning 1", [K]))).length, r).toBe(0); }
      finally { await db.exec("rollback"); }
    }
  });

  it("le MA garde SA part : ses signalements seulement, rien de Bert", async () => {
    const r = await als(db, "ma", () => q("select public.app_state_eigen_lesen($1) r", [K]));
    const text = r[0].r.value;
    expect(JSON.parse(text).probleme.map((p) => p.id)).toEqual(["p1"]);
    expect(text.includes("Bert")).toBe(false);
  });

  it("pas de projection Dispo : un profil hors domaine (lohn, kraftstoff, qm) n'a pas de part par app_state_eigen_lesen", async () => {
    for (const r of ["lohn", "kraftstoff", "qm", "teamleiter"]) {
      const x = await als(db, r, async () => { try { return (await q("select public.app_state_eigen_lesen($1) r", [K]))[0].r; } catch (e) { return e.code; } });
      const text = x && typeof x === "object" ? String(x.value || "") : String(x || "");
      expect(text.includes("Heizung"), r).toBe(false);
    }
  });

  it("les greffes ② et ③ de 20261113432200 ONT PRIS sur la base « prod après le 36 » (toutes les migrations du dépôt, ee18deeb2c + t03) : elles ne lèvent pas si le motif manque, elles font une NOTICE — on lit donc le corps", async () => {
    const proj = (await q("select pg_get_functiondef('public.app_state_ma_projektion(text,text,jsonb)'::regprocedure) d"))[0].d;
    expect(proj).toContain("'uk_probleme'");
    expect(proj).toContain("app_state_ma_uk_probleme_sicht");
    const verb = (await q("select pg_get_functiondef('public.app_state_ma_verborgen(text)'::regprocedure) d"))[0].d;
    expect(verb).toContain("'state:unterkunft_probleme'");
    // et elles AGISSENT, au nom du MA : la ligne lui est cachée (verborgen), sa part passe par la projection
    const ma = await als(db, "ma", async () => ({
      rest: (await q("select key from public.app_state where key = $1", [K])).length,
      teil: JSON.parse((await q("select public.app_state_eigen_lesen($1) r", [K]))[0].r.value).probleme.map((p) => p.id) }));
    expect(ma).toEqual({ rest: 0, teil: ["p1"] });
  });

  it("anon : 42501 en lecture et en écriture", async () => {
    const code = async (sql) => { await db.exec("begin"); try { await db.exec("set local role anon"); await q(sql, [K]); return "ok"; } catch (e) { return e.code; } finally { await db.exec("rollback"); } };
    expect(await code("select key from public.app_state where key = $1")).toBe("42501");
    expect(await code("update public.app_state set version = version where key = $1")).toBe("42501");
  });
});
