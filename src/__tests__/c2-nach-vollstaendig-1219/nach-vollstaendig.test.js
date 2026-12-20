// ============================================================
//  C2 · NACH VOLLSTÄNDIG (compte 2, lot I139 NACH-TETE, 19.12.2026) — la liste NACH de
//  src/modules/tagesbericht/__tests__/vertretung-pglite.test.js doit nommer TOUTES les migrations posées après D1
//  (20261125200000_tagesbericht_vertretung.sql), dans l'ordre de migrationsListe() : ni manquante, ni en trop, ni doublon.
//  Pourquoi : une migration nouvelle sans sa ligne NACH fait tomber vertretung-pglite tout entier (24 tests « skipped »,
//  message « expected […(527)] to deeply equal […(526)] ») ; ce banc nomme la migration fautive, sans PGlite, en 1 s.
//  Lecture seule : aucun fichier écrit, aucune base. Rejoué en UTC et Europe/Berlin (le fuseau ne compte pas).
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "src/modules/tagesbericht/__tests__/vertretung-pglite.test.js";
const D1 = "20261125200000_tagesbericht_vertretung.sql";

/** Les noms de la liste NACH, lus dans le texte du banc (entre « const NACH = [ » et « const liste = migrationsListe() »). */
function nachLesen() {
  const s = fs.readFileSync(DATEI, "utf8");
  const a = s.indexOf("const NACH = ["), b = s.indexOf("const liste = migrationsListe()");
  if (a < 0 || b < a) return null;
  return [...s.slice(a, b).matchAll(/"(\d{14}_[^"]+\.sql)"/g)].map((m) => m[1]);
}

describe("C2 · NACH de vertretung-pglite = toutes les migrations après D1", () => {
  const nach = nachLesen();
  const liste = migrationsListe();
  const soll = liste.slice(liste.indexOf(D1) + 1);
  it("la liste se lit", () => {
    expect(nach).not.toBe(null);
    expect(liste).toContain(D1);
    expect(nach.length).toBeGreaterThan(500);
  });
  it("aucune migration ne manque à NACH", () => {
    expect(soll.filter((f) => !nach.includes(f)), "manquantes : ajouter la ligne à NACH").toEqual([]);
  });
  it("aucune ligne NACH en trop, aucun doublon", () => {
    expect(nach.filter((f) => !soll.includes(f)), "en trop : fichier absent de supabase/migrations").toEqual([]);
    expect(nach.length - new Set(nach).size).toBe(0);
  });
  it("même ordre que migrationsListe()", () => {
    expect(nach).toEqual(soll);
  });
});
