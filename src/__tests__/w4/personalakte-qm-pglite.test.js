// ============================================================
//  W4 · 27.10.2026 (R3.2) — LA PERSONALAKTE POUR LE QM, SANS € NI SANTÉ
//  (Inhaber, Rollen-Prüfung ④b ; 20261027040820).
//
//  Joue les migrations jusqu'à 20261027040820 (exclue), MESURE le rouge
//  d'avant (personal.akte_lesen ne donne rien), puis joue la suite :
//   ① personal.select lit la ligne ENTIÈRE, par la table et par la part ;
//   ② personal.akte_lesen seul : la part sans documents médicaux (jointure
//     state:verwaltung, type inconnu = médical), sans typ « au » ni
//     medizinisch:true, sans betrag, sans medizinischZugriffe ;
//   ③ ni l'un ni l'autre : rien (ni table, ni part) ;
//   ④ le QM n'écrit pas par la part (42501) ; la ligne reste intacte ;
//   ⑤ demo: suit sa propre verwaltung.
//  Le droit est semé par la Rechte-Einheit : le banc le pose lui-même, et
//  retire au QM personal.select (20261028030300 le lui donne avec tout droit
//  « lesen » du catalogue : ligne entière, santé comprise — signalé à la
//  Rechte-Einheit le 27.10.2026).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261027040820";
const U = (n) => `00000000-0000-4000-8000-0000000c8${String(n).padStart(3, "0")}`;
const QM = U(1), VW = U(2), MAT = U(3);

const VERWALTUNG = {
  dokumentTypen: [{ id: "t-vertrag", kategorie: "personal" }, { id: "t-gesund", kategorie: "medizinisch" },
                  { id: "t-leer", kategorie: "" }],
  maDokumente: [{ id: "d1", typId: "t-vertrag" }, { id: "d2", typId: "t-gesund" }, { id: "d3", typId: "t-weg" },
                { id: "d4", typId: "t-leer" }, { id: "d5", typId: "t-vertrag" }, { id: "d6", typId: "t-vertrag" },
                { id: "d7", typId: "t-vertrag" }],
};
const AKTE = {
  dokumente: {
    d1: { dateiId: "f1", fname: "vertrag.pdf", notiz: "ok" },
    d2: { dateiId: "f2", fname: "attest.pdf" },                                   // kategorie medizinisch
    d3: { dateiId: "f3", fname: "x.pdf" },                                        // type introuvable
    d4: { dateiId: "f4", fname: "y.pdf" },                                        // kategorie vide
    d5: { dateiId: "f5", fname: "au.pdf", typ: "au" },                            // banc ④b
    d6: { dateiId: "f6", fname: "m.pdf", medizinisch: true },                     // banc ④b
    d7: { dateiId: "f7", fname: "kosten.pdf", betrag: 120 },                      // banc ④b
    d8: { dateiId: "f8", fname: "ohne-typ.pdf" },                                 // hors verwaltung
  },
  medizinischZugriffe: [{ id: "z1", dokumentId: "d2", mitarbeiterId: "ma-1", akteur: "V", ts: "2026-10-26" }],
};
const SICHTBAR = ["d1", "d7"];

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
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const liest = (sub, key) => als(sub, async () => (await q("select key from public.app_state where key = $1", [key])).length === 1);
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibt = (sub, key, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]));
const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
const setze = (key, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = 1`, [key, JSON.stringify(v)]);

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [sub, d] of [[QM, "qm"], [VW, "verwaltung"], [MAT, "material"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, d + "@w4p.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [sub, d + "@w4p.test", d]);
  }
  // la Saat de la Rechte-Einheit (QM), posée ici
  await q(`insert into public.role_permissions (rolle, permission) values ('qualitaetsmanagement', 'personal.akte_lesen')
           on conflict do nothing`);
  await setze("state:verwaltung", VERWALTUNG);
  await setze("state:personalakte", AKTE);
  await setze("demo:state:verwaltung", { dokumentTypen: [{ id: "t-p", kategorie: "personal" }], maDokumente: [{ id: "d2", typId: "t-p" }] });
  await setze("demo:state:personalakte", AKTE);

  vorher.qmTabelle = await liest(QM, "state:personalakte");
  vorher.qmTeil = await eigen(QM, "state:personalakte");
  vorher.vwTabelle = await liest(VW, "state:personalakte");

  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
  // la Saat visée (Rechte-Einheit) : le QM lit par personal.akte_lesen, pas par personal.select
  await q("delete from public.role_permissions where rolle = 'qualitaetsmanagement' and permission = 'personal.select'");
  await q(`insert into public.role_permissions (rolle, permission) values ('qualitaetsmanagement', 'personal.akte_lesen')
           on conflict do nothing`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · Personalakte pour personal.akte_lesen (QM)", () => {
  it("le rouge d'avant : le QM, même avec personal.akte_lesen, ne lit rien ; la Verwaltung lit la ligne", () => {
    expect(vorher.qmTabelle).toBe(false);
    expect(vorher.qmTeil).toBeNull();
    expect(vorher.vwTabelle).toBe(true);
  });

  it("① personal.select : la ligne entière, par la table et par la part", async () => {
    expect(await liest(VW, "state:personalakte")).toBe(true);
    expect((await eigen(VW, "state:personalakte")).value).toEqual(AKTE);
  });

  it("② personal.akte_lesen seul : sans santé, sans €", async () => {
    expect(await liest(QM, "state:personalakte")).toBe(false);          // la table reste fermée
    const v = (await eigen(QM, "state:personalakte")).value;
    expect(Object.keys(v.dokumente).sort()).toEqual(SICHTBAR);
    expect(v.dokumente.d1).toEqual(AKTE.dokumente.d1);
    expect(v.dokumente.d7).toEqual({ dateiId: "f7", fname: "kosten.pdf" });
    expect(v.medizinischZugriffe).toBeUndefined();
    expect(JSON.stringify(v)).not.toMatch(/betrag|attest|au\.pdf|"z1"/);
  });

  it("③ sans l'un ni l'autre : rien", async () => {
    expect(await liest(MAT, "state:personalakte")).toBe(false);
    expect(await eigen(MAT, "state:personalakte")).toBeNull();
  });

  it("④ le QM n'écrit pas par la part ; la ligne reste intacte", async () => {
    const p = await eigen(QM, "state:personalakte");
    expect((await fehler(schreibt(QM, "state:personalakte", p.value, p.version)))?.code).toBe("42501");
    p.value.dokumente.d1.notiz = "geändert";
    expect((await fehler(schreibt(QM, "state:personalakte", p.value, p.version)))?.code).toBe("42501");
    expect(await voll("state:personalakte")).toEqual(AKTE);
  });

  it("⑤ demo: suit sa propre verwaltung", async () => {
    const v = (await eigen(QM, "demo:state:personalakte")).value;
    // seul d2 y est un type connu non médical ; le reste est introuvable = médical
    expect(Object.keys(v.dokumente).sort()).toEqual(["d2"]);
    expect(v.medizinischZugriffe).toBeUndefined();
  });
});
