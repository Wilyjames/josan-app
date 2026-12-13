// ============================================================
//  INV (13.12.2026, ordre Z1) — n3_ereignis_starts_lesen RESSERRÉE (20261213661000, corrigée en place, non posée) :
//  clé netz:qv_vorschlaege_1203 AN → l'Einsatzleitung ne voit que les départs des Abläufe de ses fonctions (la règle de
//  tagesbericht_netz_vorschlaege_lesen, 20261203000200) ; la Leitung (Geschäftsführung, Administrator) garde tout.
//  Clé AUS : tout, comme avant. PGlite, arbre ENTIER des migrations. DONNÉES INVENTÉES (aucun nom, aucune santé, aucune paie).
//   ① clé qv AUS : Einsatzleitung, GF, Administrator voient les trois départs
//   ② clé qv AN : GF et Administrator voient les trois ; l'Einsatzleitung voit l'Ablauf de sa fonction et l'étape tenue par
//      une fonction de ses Abteilungen, PAS l'Ablauf tenu par la seule Lohnbuchhaltung
//   ③ la garde d'entrée ne bouge pas : les autres profils → 42501, clé n3 AUS → 55000
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const CLE = "n3:q2_reste_1213";
const QV = "netz:qv_vorschlaege_1203";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (k, sql) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const ablaeufe = async (k) => { const r = await als(k, "select public.n3_ereignis_starts_lesen() r"); return typeof r === "string" ? r : r.starts.map((s) => s.ablauf).sort(); };
const S = (nr, f) => ({ nr, funktion_id: f, titel: `Schritt ${nr}`, frist_werktage: 2 });
const ALLE = ["inv_el", "inv_lohn", "inv_misch"];

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [id, rolle] of [["inv_f_el", "einsatzleiter"], ["inv_f_lohn", "lohn"]]) {
    await q("insert into public.tagesbericht_funktionen (id, name) values ($1, $1) on conflict (id) do update set archiviert_am = null", [id]);
    await q("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ($1, $2) on conflict (funktion_id) do update set rolle = excluded.rolle", [id, rolle]);
  }
  // inv_el : tenu par la fonction de l'Einsatzleitung ; inv_lohn : par la seule Lohnbuchhaltung ;
  // inv_misch : étape 1 Lohn, étape 2 Einsatzleitung (le départ porte sur l'étape 2 → vu par l'Einsatzleitung)
  for (const [id, schritte] of [["inv_el", [S(1, "inv_f_el"), S(2, "inv_f_el")]], ["inv_lohn", [S(1, "inv_f_lohn"), S(2, "inv_f_lohn")]],
    ["inv_misch", [S(1, "inv_f_lohn"), S(2, "inv_f_el")]]]) {
    await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ($1, $1, $2::jsonb) on conflict (id) do update set schritte = excluded.schritte, archiviert_am = null", [id, J(schritte)]);
  }
  for (const [ablauf, nr] of [["inv_el", 1], ["inv_lohn", 1], ["inv_misch", 2]]) {
    await q("insert into public.n3_ereignis_start (fakt_id, tun, ablauf_id, nr, art, anlass, stufe) values ($1, 'starten', $2, $3, 'neuer_auftrag', $4, 1)",
      [`ereignis:neuer_auftrag:projekt:${ablauf}`, ablauf, nr, `zwilling:neuer_auftrag:${ablauf}`]);
  }
  await schalter({ [CLE]: "an" });
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("n3_ereignis_starts_lesen · la règle qv du Netz", () => {
  it("① clé qv AUS : Einsatzleitung, GF, Administrator voient les trois départs", async () => {
    await ohne(QV);
    for (const k of ["einsatzleiter", "chefin", "master"]) expect(await ablaeufe(k), k).toEqual(ALLE);
  });
  it("② clé qv AN : la Leitung voit tout ; l'Einsatzleitung seulement les Abläufe de ses fonctions", async () => {
    await schalter({ [QV]: "an" });
    for (const k of ["chefin", "master"]) expect(await ablaeufe(k), k).toEqual(ALLE);
    expect(await ablaeufe("einsatzleiter")).toEqual(["inv_el", "inv_misch"]);
    await ohne(QV);
  });
  it("③ la garde d'entrée ne bouge pas : autres profils 42501 (clé qv AN ou AUS), clé n3 AUS → 55000", async () => {
    for (const qv of [false, true]) {
      if (qv) await schalter({ [QV]: "an" }); else await ohne(QV);
      for (const k of ["lohn", "verwaltung", "teamleiter", "ma", "inaktiv"]) expect(await ablaeufe(k), `${k} qv=${qv}`).toBe("42501");
    }
    await ohne(QV);
    await ohne(CLE);
    expect(await ablaeufe("einsatzleiter")).toBe("55000");
    await schalter({ [CLE]: "an" });
  });
});
