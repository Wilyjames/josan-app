// ============================================================
//  LAUF 4 · APRÈS — scripts/recette/surveillance-comptes.mjs sur PGlite (toutes les migrations),
//  EN LECTURE SEULE. Le script n'est pas lancé (aucun réseau) : on joue ses parties pures.
//   ① chaque requête passe `nurLesen` (un seul SELECT, aucun mot d'écriture) ;
//   ② chaque requête est valide sur le schéma migré, DANS une transaction read only ;
//   ③ elles ne rendent que des comptes (aucune colonne de texte libre, d'e-mail ou d'id) ;
//   ④ les comptes suivent des données inventées (client_fehler, zugriff_verweigert, demo exclue, fenêtre) ;
//   ⑤ ref et jeton sont refusés AVANT tout appel réseau (gardes réutilisées de notif-kv-messung).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { abfragen, lesungNehmen, zeilen, fenster, versatz } from "../../../scripts/recette/surveillance-comptes.mjs";
import { nurLesen, zugangPruefen, PRODUKTION } from "../../../scripts/k4/notif-kv-messung.mjs";

let db;
const lesen = async (sql) => {
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("surveillance-comptes · comptes seulement, lecture seule", () => {
  it("① toutes les requêtes passent nurLesen, pour toute fenêtre bornée", () => {
    for (const [f, v] of [[1, 0], [15, 0], [60, 10080], [240, 20160]]) for (const q of Object.values(abfragen(f, v))) expect(() => nurLesen(q)).not.toThrow();
    expect(fenster(["--fenster", "9999"])).toBe(240);
    expect(fenster(["--fenster", "x"])).toBe(15);
    expect(versatz(["--versatz", "-5"])).toBe(0);
  });

  it("② ③ valides sur le schéma migré en read only, et rien que des comptes ou des catégories", async () => {
    const l = await lesungNehmen(lesen, abfragen(60, 0));
    const erlaubt = new Set(["n", "push", "schreibungen", "domaene", "rolle", "aktion"]);
    for (const rows of Object.values(l)) for (const r of rows) for (const k of Object.keys(r)) expect(erlaubt.has(k)).toBe(true);
    expect(zeilen(l)).toHaveLength(6);
  });

  it("④ les comptes suivent les données (demo et hors fenêtre exclus)", async () => {
    const ins = (aktion, domaene, min, demo = false) => db.query(
      `insert into public.event_log (am, typ, domaene, aktion, rolle, demo, akteur) values (now() - ($1 || ' minutes')::interval, 'verlauf', $2, $3, 'mitarbeiter', $4, gen_random_uuid())`,
      [String(min), domaene, aktion, demo]);
    const vorher = await lesungNehmen(lesen, abfragen(15, 0));
    await ins("client_fehler", "system", 2);
    await ins("client_fehler", "system", 3, true);       // démo : exclu
    await ins("client_fehler", "system", 90);            // hors fenêtre : exclu
    await ins("zugriff_verweigert", "tank", 4);
    const nachher = await lesungNehmen(lesen, abfragen(15, 0));
    const n = (l, k) => Number(l[k][0] ? l[k][0].n : 0);
    expect(n(nachher, "client_fehler") - n(vorher, "client_fehler")).toBe(1);
    const sum = (l) => l.verweigert.reduce((s, r) => s + Number(r.n), 0);
    expect(sum(nachher) - sum(vorher)).toBe(1);
    expect(nachher.verweigert.some((r) => r.domaene === "tank" && r.rolle === "mitarbeiter")).toBe(true);
    expect(n(nachher, "aktive_akteure") - n(vorher, "aktive_akteure")).toBe(2);
    // la même fenêtre décalée de 60 min voit le client_fehler d'il y a 90 min
    const alt = await lesungNehmen(lesen, abfragen(45, 60));
    expect(n(alt, "client_fehler")).toBeGreaterThanOrEqual(1);
  });

  it("⑤ ref inconnue → exit 2, jeton absent → exit 1, avant tout réseau", () => {
    expect(zugangPruefen(["--ref", "abcdefghijklmnopqrst"], { SUPABASE_ACCESS_TOKEN: "x" }).exit).toBe(2);
    expect(zugangPruefen(["--ref", PRODUKTION], {}).exit).toBe(1);
  });
});
