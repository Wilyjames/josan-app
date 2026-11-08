// ============================================================
//  HOTFIX 03.11.2026 (audit serveur) — state:tankbelegzuordnung et
//  state:fuelwk ENTRENT DANS LES MATRICES (20261103160000).
//
//  Joue les migrations jusqu'à 20261103160000 (exclue), MESURE le rouge
//  d'avant, puis la suite. Par la porte REST (rôle authenticated) et les deux
//  RPC de part :
//   ① avant : le MA lit les deux clés et le miroir kraftstoff_kv_eintraege ;
//     le statistiker écrit state:fuelwk ;
//   ② après : le MA ne lit plus la ligne ni le miroir ; sa part de
//     tankbelegzuordnung = les entrées de SES Belege ; de fuelwk, rien ;
//   ③ la Dispo (kraftstoff.daten_lesen : tous les profils) lit la ligne
//     (cascade du plan, Baustellen-Postfach : ils écrivent la carte) ;
//     fuelwk : kraftstoff.select|kosten.select|schreiben.kraftstoff — qui écrit
//     lit (décision coordinateur 03.11 : l'einsatzleiter de prod a
//     schreiben.kraftstoff sans kraftstoff.select ni kosten.select) ; sans
//     aucun des trois (statistiker privé de kosten.select et kraftstoff.select, fuhrpark) : rien ;
//     le MA n'a jamais schreiben.kraftstoff ;
//   ④ fuelwk : le statistiker n'écrit plus, le profil kraftstoff écrit ;
//   ⑤ le MA range SON Beleg par sa part (rien d'étranger ne bouge) et ne
//     touche pas le Beleg d'un autre ;
//   ⑥ rejouer la migration ne change rien.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261103160000_kraftstoff_lesematrix_luecken.sql";
const TB = "state:tankbelegzuordnung";
const FW = "state:fuelwk";
const U = (n) => `00000000-0000-4000-8000-00000311a${String(n).padStart(3, "0")}`;
const MA1 = U(1), MA2 = U(2);
const DISPO = ["chefin", "kraftstoff", "lnb", "statistiker", "einsatzleiter", "fuhrpark"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));

const FUEL = {
  anfragen: [{ id: "a1", maId: "ma-1", name: "Anna Muster", status: "angenommen" },
    { id: "a2", maId: "ma-2", name: "Bert Beispiel", status: "angenommen" }],
  transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 40 }, { id: "t2", anfrageId: "a2", betrag: 30 }],
  belege: [{ id: "b1", transaktionId: "t1", status: "eingereicht" }, { id: "b2", transaktionId: "t2", status: "eingereicht" },
    { id: "b3", transaktionId: "t1", status: "eingereicht" }],
  chats: [], bewegungen: [], konten: {}, rueckzahlungen: [], lohnabzuege: [], verbrauchRegeln: {},
};
const ZUORDNUNG = {
  b1: { ziele: [{ baustelleKey: "02.11-08.11.26|0", baustelle: "NORD" }], note: "", modus: "automatisch", von: "Anna Muster", ts: "2026-11-02T06:00:00.000Z" },
  b2: { baustelleKey: "02.11-08.11.26|1", baustelle: "SUED", note: "Bert privat", von: "LN-Management", ts: "2026-11-02T07:00:00.000Z" },
};
const WOCHE = { "02.11-08.11.26": { km: 412, l: 31.2, eur: 54.6, n: 9 } };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const liest = (sub, key) => als(sub, async () => (await q("select key from public.app_state where key = $1", [key])).length === 1);
const spiegelZeilen = (sub) => als(sub, async () =>
  (await q("select count(*)::int n from public.kraftstoff_kv_eintraege where quelle = $1", [TB]))[0].n);
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibtEigen = (sub, key, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]));
const schreibtRest = (sub, key, wert) => als(sub, async () =>
  (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key", [key, JSON.stringify(wert)])).length === 1);
const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
const setze = (key, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(v)]);

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  expect(dateien.includes(NEU), "la migration est dans le dossier").toBe(true);
  for (const f of dateien.filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, ref, name] of [[MA1, "ma-1", "Anna Muster"], [MA2, "ma-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@h0311.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, ref + "@h0311.test", ref, name]);
  }
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@h0311.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@h0311.test", d]);
  }
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"tankbelegzuordnung": "an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await setze("app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "ma-1", name: "Anna Muster", email: "ma-1@h0311.test" }, { id: "ma-2", name: "Bert Beispiel", email: "ma-2@h0311.test" }] });
  await setze("state:fuelreq", FUEL);
  await setze(TB, ZUORDNUNG);
  await setze(FW, WOCHE);

  vorher.maTb = await liest(MA1, TB);
  vorher.maFw = await liest(MA1, FW);
  vorher.maSpiegel = await spiegelZeilen(MA1);
  vorher.statistikerSchreibtFw = await schreibtRest(DU.statistiker, FW, { ...WOCHE, x: { km: 1 } });
  await setze(FW, WOCHE);

  for (const f of dateien.filter((x) => x >= NEU)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Hotfix 03.11 · tankbelegzuordnung et fuelwk dans les matrices", () => {
  it("① le rouge d'avant : le MA lisait les deux clés et le miroir ; le statistiker écrivait fuelwk", () => {
    expect(vorher).toEqual({ maTb: true, maFw: true, maSpiegel: 2, statistikerSchreibtFw: true });
  });

  it("② le MA ne lit plus la ligne ni le miroir ; sa part = SES Belege ; fuelwk : rien", async () => {
    for (const ma of [MA1, MA2]) {
      expect(await liest(ma, TB), "ligne tankbelegzuordnung").toBe(false);
      expect(await liest(ma, FW), "ligne fuelwk").toBe(false);
      expect(await spiegelZeilen(ma), "miroir kraftstoff_kv_eintraege").toBe(0);
      expect(await eigen(ma, FW), "pas de part fuelwk").toBe(null);
    }
    expect((await eigen(MA1, TB)).value).toEqual({ b1: ZUORDNUNG.b1 });
    expect((await eigen(MA2, TB)).value).toEqual({ b2: ZUORDNUNG.b2 });
  });

  it("③ la Dispo : toute la Dispo lit la ligne de tankbelegzuordnung (la cascade et le Postfach l'écrivent) ; fuelwk : Kraftstoff / Kosten", async () => {
    for (const d of DISPO) {
      expect(await liest(DU[d], TB), d).toBe(true);
      expect(await spiegelZeilen(DU[d]), d).toBe(2);
      expect(await eigen(DU[d], TB), `${d} : pas de part, la ligne`).toBe(null);
    }
    for (const d of ["chefin", "kraftstoff", "statistiker"]) expect(await liest(DU[d], FW), d).toBe(true);
    for (const d of ["einsatzleiter", "fuhrpark"]) expect(await liest(DU[d], FW), `${d} : ni kraftstoff.select, ni kosten.select, ni schreiben.kraftstoff`).toBe(false);
  });

  it("③b fuelwk : qui écrit lit (schreiben.kraftstoff seul suffit) ; sans aucun des trois droits, rien ; le MA jamais", async () => {
    const recht = (r, p) => q("select count(*)::int n from public.role_permissions where rolle::text = $1 and permission = $2", [r, p]).then((x) => x[0].n);
    // l'einsatzleiter de prod : schreiben.kraftstoff, ni kraftstoff.select ni kosten.select
    expect(await recht("einsatzleiter", "kraftstoff.select")).toBe(0);
    expect(await recht("einsatzleiter", "kosten.select")).toBe(0);
    await q("insert into public.role_permissions (rolle, permission) values ('einsatzleiter', 'schreiben.kraftstoff') on conflict do nothing");
    try {
      expect(await liest(DU.einsatzleiter, FW), "einsatzleiter + schreiben.kraftstoff").toBe(true);
      expect(await schreibtRest(DU.einsatzleiter, FW, WOCHE), "et il écrit, en voyant ce qu'il écrit").toBe(true);
    } finally {
      await q("delete from public.role_permissions where rolle::text = 'einsatzleiter' and permission = 'schreiben.kraftstoff'");
    }
    expect(await liest(DU.einsatzleiter, FW), "retiré : plus de lecture").toBe(false);
    // le statistiker privé de kosten.select et kraftstoff.select (il n'a pas schreiben.kraftstoff) ne lit plus
    expect(await recht("statistiker", "schreiben.kraftstoff")).toBe(0);
    const weg = ["kosten.select", "kraftstoff.select"];
    const hatte = [];
    for (const p of weg) if (await recht("statistiker", p)) hatte.push(p);
    expect(hatte.length, "la Saat lui donne au moins un des deux").toBeGreaterThan(0);
    await q("delete from public.role_permissions where rolle::text = 'statistiker' and permission = any($1::text[])", [hatte]);
    try {
      expect(await liest(DU.statistiker, FW), "statistiker sans kosten.select ni kraftstoff.select").toBe(false);
    } finally {
      for (const p of hatte) await q("insert into public.role_permissions (rolle, permission) values ('statistiker', $1) on conflict do nothing", [p]);
    }
    expect(await liest(DU.statistiker, FW)).toBe(true);
    // le MA n'a jamais schreiben.kraftstoff : il ne lit pas
    expect(await recht("mitarbeiter", "schreiben.kraftstoff")).toBe(0);
    for (const ma of [MA1, MA2]) expect(await liest(ma, FW)).toBe(false);
  });

  it("④ fuelwk : le statistiker n'écrit plus, le profil kraftstoff écrit, le MA non", async () => {
    const e = await fehler(schreibtRest(DU.statistiker, FW, { ...WOCHE, s: { km: 2 } }).then((ok) => { if (ok) throw new Error("geschrieben"); }));
    expect(e === null || /42501|Berechtigung|row-level/i.test(e), String(e)).toBe(true);
    expect(await voll(FW)).toEqual(WOCHE);
    expect(await schreibtRest(DU.kraftstoff, FW, { ...WOCHE, k: { km: 3 } })).toBe(true);
    expect((await voll(FW)).k).toEqual({ km: 3 });
    expect(await schreibtRest(MA1, FW, { m: 1 })).toBe(false);
    expect((await q("select bereich from public.app_state_schreibmatrix where grundschluessel = $1", [FW])).map((r) => r.bereich))
      .toEqual(["kraftstoff"]);
  });

  it("⑤ le MA range SON Beleg par sa part, sans toucher l'étranger ; le Beleg d'un autre : refusé", async () => {
    const p = await eigen(MA1, TB);
    const b3 = { ziele: [{ baustelleKey: "02.11-08.11.26|0", baustelle: "NORD" }], note: "", modus: "manuell", von: "Anna Muster", ts: "2026-11-03T06:00:00.000Z" };
    await schreibtEigen(MA1, TB, { ...p.value, b3 }, p.version);
    expect(await voll(TB)).toEqual({ ...ZUORDNUNG, b3 });
    const p2 = await eigen(MA1, TB);
    expect(p2.value).toEqual({ b1: ZUORDNUNG.b1, b3 });
    const e = await fehler(schreibtEigen(MA1, TB, { ...p2.value, b2: { baustelleKey: "x|0", baustelle: "X" } }, p2.version));
    expect(e, "le Beleg de Bert").toMatch(/Berechtigung|42501|eigene/i);
    expect((await voll(TB)).b2).toEqual(ZUORDNUNG.b2);
  });

  it("⑥ rejouer la migration ne change rien", async () => {
    const lese = () => q("select grundschluessel, permission, scharf from public.app_state_lesematrix where grundschluessel in ($1, $2) order by 1", [TB, FW]);
    const vor = { l: await lese(), s: await q("select * from public.app_state_schreibmatrix where grundschluessel = $1", [FW]),
      e: await q("select spec from public.app_state_eigen_spec where grundschluessel = $1", [TB]) };
    await spielen(db, NEU);
    expect({ l: await lese(), s: await q("select * from public.app_state_schreibmatrix where grundschluessel = $1", [FW]),
      e: await q("select spec from public.app_state_eigen_spec where grundschluessel = $1", [TB]) }).toEqual(vor);
    expect(vor.l).toEqual([
      { grundschluessel: FW, permission: "kraftstoff.select|kosten.select|schreiben.kraftstoff", scharf: true },
      { grundschluessel: TB, permission: "ln.select|kraftstoff.select|kraftstoff.daten_lesen", scharf: true }]);
  });
});
