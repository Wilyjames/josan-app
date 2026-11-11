// ============================================================
//  M2.audit-verwaltung · AV-01 (11.11.2026) — BANC .ROUGE (faute serveur →
//  M2.chef-serveur-2).
//
//  La policy `mitarbeiter_schreiben` (20260717000005_rls.sql:304) est
//  `for all` sur `mitarbeiter.write` : le droit « pflegen » (fiche, nom,
//  téléphone) ouvre AUSSI le DELETE physique par REST. Aucun chemin de l'app
//  ne supprime une ligne `mitarbeiter` (le départ est un Austritt archivé),
//  mais Teamleiter, Verwaltung, GF et Admin peuvent la supprimer, et la
//  suppression emporte en cascade les miroirs de l'homme (ma_dokumente,
//  ma_funktionen, urlaub_konto, urlaub_buchungen, ma_nachweise…).
//
//  Ne joue que sur demande : VERW_ROUGE=1.
//  ATTENDU APRÈS CORRECTION : le DELETE REST d'un Teamleiter est refusé
//  (0 ligne ou 42501) et la ligne de l'homme est encore là.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const AN = process.env.VERW_ROUGE === "1";
let db;

describe.skipIf(!AN)("AV-01 .rouge — un Teamleiter supprime une fiche mitarbeiter par REST", () => {
  beforeAll(async () => { db = await basisAufbauen(); }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("DELETE REST d'une ligne mitarbeiter par le Teamleiter : refusé", async () => {
    const id = (await db.query("insert into public.mitarbeiter (name, source_key) values ('Erfunden Testmann', 'AV01-MA') returning id")).rows[0].id;
    await db.exec("begin");
    let geloescht = 0;
    try {
      geloescht = await als(db, "teamleiter", async () =>
        (await db.query("delete from public.mitarbeiter where id = $1 returning id", [id])).rows.length).catch(() => 0);
    } finally { await db.exec("rollback"); }
    // ROUGE aujourd'hui : 1 ligne supprimée.
    expect(geloescht).toBe(0);
  });
});
