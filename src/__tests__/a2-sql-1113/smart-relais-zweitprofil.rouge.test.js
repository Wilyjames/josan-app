// ============================================================
//  M2.a2-sql (13.11.2026) — AUDIT MÉTIER SQL, BANC ROUGE (aucune correction).
//  FAUTE-A2-sql-05 : smart_relais_mein_profil ne connaît que profiles.drole.
//    Un compte qui tient le profil destinataire en profil SECONDAIRE
//    (profiles.droles) reçoit la cloche « dispo:<profil> » (glocke_adressen
//    livre aussi les droles : « les droles sont des droits déjà donnés »,
//    20261029180800 l.17-20) mais sa réponse est refusée (42501) ; le client
//    l'avale (src/modules/smart/relaisRepository.js:50, catch → null) : la
//    question reste « wartet » et le demandeur ne voit jamais la réponse.
//  Interrupteur read_from["smart.staffelstab_lage"] = "ein" (AUS par défaut).
//  Attendu (le juste) : beantwortet = 1. Rouge aujourd'hui : 42501.
//  DONNÉES INVENTÉES. PGlite locale seulement.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, KONTEN } from "../droits-fuites/_basis.js";

let db;
describe("A2-sql smart_relais : le profil secondaire répond", () => {
  beforeAll(async () => {
    db = await basisAufbauen();
    await db.query(`update public.app_config set value = value || '{"smart.staffelstab_lage":"ein"}'::jsonb where key = 'read_from'`);
    await db.query("update public.profiles set droles = array['verwaltung'] where id = $1", [KONTEN.lohn.sub]);
    for (const [id, an] of [["a2-relais-1", "verwaltung"], ["a2-relais-2", "lohn"]])
      await db.query("insert into public.smart_relais (id, von_konto, von_profil, an_profil, frage) values ($1, $2, 'teamleiter', $3, 'Frage erfunden?')", [id, KONTEN.teamleiter.sub, an]);
  }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  it("témoin (vert) : le profil PRINCIPAL répond", async () => {
    const r = await als(db, "lohn", () => db.query("select public.smart_relais_beantworten('a2-relais-2', 'Antwort erfunden') r"));
    expect(r.rows[0].r.beantwortet).toBe(1);
  });

  it("FAUTE-A2-sql-05 : le profil SECONDAIRE (droles) répond à la question qui lui est adressée", async () => {
    let r = null;
    const c = await code(als(db, "lohn", async () => { r = await db.query("select public.smart_relais_beantworten('a2-relais-1', 'Antwort erfunden') r"); }));
    expect({ c, beantwortet: r && r.rows[0].r.beantwortet }).toEqual({ c: "ok", beantwortet: 1 });
  });
});
