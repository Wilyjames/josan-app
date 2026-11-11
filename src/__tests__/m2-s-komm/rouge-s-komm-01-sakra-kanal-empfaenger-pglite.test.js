// ============================================================
//  11.11.2026 · M2.s-komm · S-KOMM-01 — BANC ROUGE (faute chez le propriétaire
//  du domaine ln : M2.s-chantier). Ne joue que sous M2_ROUGE=1.
//  supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:880-885
//  policy sakra_kanal_nachrichten_select :
//      exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = id …)
//  `id` sans qualificatif est capturé par e.id (sakra_kanal_empfaenger a une
//  colonne id) : la branche « destinataire nommé » est toujours fausse et la
//  branche « aucun destinataire = tout le canal » toujours vraie. Un message
//  adressé à UN Mitarbeiter est lisible par TOUS les Mitarbeiter.
//  Correction proposée : `e.nachricht_id = sakra_kanal_nachrichten.id` (2 fois),
//  derrière un interrupteur AUS (elle réduit ce qu'un Mitarbeiter lit).
//  Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN, ROUGE } from "./_welt.js";

let db;
const zahl = async (wer) => (await als(db, wer, () => db.query("select id from public.sakra_kanal_nachrichten"))).rows.length;

describe.runIf(ROUGE)("S-KOMM-01 · canal Sakra : un message nommé ne se lit que par son destinataire", () => {
  beforeAll(async () => {
    db = await weltAufbauen();
    const ma = async (n) => (await db.query("insert into public.mitarbeiter (name) values ($1) returning id", [n])).rows[0].id;
    const a = await ma("Anna Arndt"), b = await ma("Ben Bauer");
    await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [a, KONTEN.anna.sub]);
    await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [b, KONTEN.ben.sub]);
    const n = (await db.query("insert into public.sakra_kanal_nachrichten (text, von_name, autor_id) values ('nur für Anna', 'Tom', $1) returning id", [KONTEN.tom.sub])).rows[0].id;
    await db.query("insert into public.sakra_kanal_empfaenger (nachricht_id, mitarbeiter_id, name) values ($1, $2, 'Anna')", [n, a]);
  }, 600000);
  afterAll(async () => { await db?.close(); });

  it("la destinataire lit son message", async () => { expect(await zahl("anna")).toBe(1); });
  it("un AUTRE Mitarbeiter ne le lit pas (aujourd'hui : 1 → fuite)", async () => { expect(await zahl("ben")).toBe(0); });
  it("un compte Dispo sans ln.kanal.select ne le lit pas", async () => { expect(await zahl("lea")).toBe(0); });
});
