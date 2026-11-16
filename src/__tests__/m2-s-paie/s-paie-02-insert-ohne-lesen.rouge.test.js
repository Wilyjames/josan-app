// ============================================================
//  M2.s-paie · S-PAIE-02 (11.11.2026) — BANC .ROUGE (faute chez un autre
//  propriétaire : la policy générale app_state_einfuegen → M2.s-droits).
//
//  Un profil qui ÉCRIT une clé de paie sans la LIRE ne peut pas la changer
//  (UPDATE : 0 ligne, la policy SELECT joue) — mais il peut la CRÉER tant
//  qu'elle n'existe pas : INSERT ne demande que app_state_schreibbar(key).
//  Droits de production : le Teamleiter porte schreiben.lohn sans lohn.select.
//  Clés mesurées : state:azkkorrektur, state:azkeinstellungen (corrections et
//  réglages du compte d'heures), state:monatsabschluss.
//
//  Ne joue que sur demande : S_PAIE_ROUGE=1 (sinon sauté — il est ROUGE tant
//  que la faute est ouverte et ne doit pas rougir un train).
//  ATTENDU APRÈS CORRECTION (derrière interrupteur AUS, c'est un droit
//  réduit) : INSERT refusé (42501) à qui ne lit pas la clé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const AN = process.env.S_PAIE_ROUGE === "1";
const KEYS = { "state:azkkorrektur": [{ id: "k1", maId: "carl-c", monat: "2026-09", stunden: 99 }], "state:azkeinstellungen": { standard: { soll: 1 } }, "state:monatsabschluss": { "2026-09": { status: "offen" } } };
let db;

describe.skipIf(!AN)("S-PAIE-02 .rouge — créer une clé de paie qu'on ne lit pas", () => {
  beforeAll(async () => { db = await basisAufbauen(); }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  for (const [k, v] of Object.entries(KEYS)) {
    it(`Teamleiter : ${k} — ne lit pas, UPDATE 0 ligne, et INSERT d'une clé absente doit être refusé`, async () => {
      await db.query("delete from public.app_state where key = $1", [k]);
      const r = await als(db, "teamleiter", async () => (await db.query("select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s", [k])).rows[0]);
      expect(r.l).toBe(false);   // il ne lit pas la clé
      let code = "ok";
      try { await als(db, "teamleiter", () => db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [k, JSON.stringify(v)])); } catch (e) { code = e.code; }
      // ROUGE aujourd'hui : code = "ok" (la ligne est créée par qui ne la lit pas)
      expect(code).toBe("42501");
      expect((await db.query("select count(*)::int n from public.app_state where key = $1", [k])).rows[0].n).toBe(0);
    }, 60000);
  }
});
