// AUDIT A3 (30.11) — banc de CONSTAT, rouge attendu : la cloche d'un message du groupe « Dispo » (dispo_gruppe_senden,
// typ dispo_nachricht, quelle dg:<id>:konto:<p>) et celle d'une Unterweisung de groupe Team (team_gruppe_senden,
// bestaetigung = true, typ team_unterweisung) naissent avec an = NULL : le panneau les écarte. HF-GLOCKE-AN
// (20261118120000) n'a corrigé que team_gruppe_glocke_nach / team_alle_glocke_nach. Monde Team (team-t2k). INVENTÉ.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { wirdGeliefert } from "../../modules/notifications/logic.js";
import { zeileAlsMeldung } from "../../modules/notifications/repository.js";

const id = (n) => KONTEN[n].sub;
const wer = (n) => (KONTEN[n].role === "mitarbeiter" ? { art: "ma", id: KONTEN[n].maId, kontoId: id(n) } : { art: "dispo", drole: KONTEN[n].drole || "master", kontoId: id(n) });
let db, rpc, g;
const zeilen = async (n, praefix) => (await db.query(
  "select quelle_id, an, typ, prioritaet::text prioritaet, titel, text, ziel, created_at from public.notifications where empfaenger_id = $1 and quelle_id like $2",
  [id(n), praefix + "%"])).rows;

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
    [JSON.stringify({ "glocke:team_gruppe": "an", "glocke:team_alle": "an" })]);
  rpc = (n, sql, p = []) => als(db, n, () => db.query(sql, p));
  g = (await rpc("tom", "select public.team_gruppe_anlegen('Halle Nord', 'allgemein', $1) r", [[id("eva"), id("anna")]])).rows[0].r;
}, 600000);
afterAll(async () => { await db?.close?.(); });

describe("AUDIT A3 · cloches de groupe sans adresse", () => {
  it("groupe Dispo : la cloche du collègue est livrée à son panneau", async () => {
    await rpc("tom", "select public.dispo_gruppe_senden('dg-a3-0001', '{\"text\":\"Hallo Dispo\"}'::jsonb)");
    const z = await zeilen("eva", "dg:dg-a3-0001");
    expect(z).toHaveLength(1);                       // la ligne existe en table
    expect(wirdGeliefert(zeileAlsMeldung(z[0]), wer("eva"))).toBe(true);
  });

  // ── 30.11 HF-GLOCKE-AN-ZENTRAL : les fonctions SOUPÇONNÉES, toutes couvertes par notification_upsert ──
  it("groupe Dispo, Erwähnung (dispo_erwaehnung) : livrée au panneau du collègue nommé", async () => {
    await rpc("tom", "select public.dispo_gruppe_senden('dg-a3-0002', $1::jsonb)", [JSON.stringify({ text: "Hallo Eva", erwaehnt: [id("eva")] })]);
    const z = (await zeilen("eva", "dg:dg-a3-0002")).filter((x) => x.typ === "dispo_erwaehnung");
    expect(z).toHaveLength(1);
    expect(z[0].an).toBe("konto:" + id("eva"));
    expect(wirdGeliefert(zeileAlsMeldung(z[0]), wer("eva"))).toBe(true);
  });

  it("message d'un groupe Team (HF-GLOCKE-AN, non-régression avec le correctif central) : livré, une seule ligne", async () => {
    await rpc("tom", "select public.team_gruppe_senden($1, 'grp-a3-0001', 'Hallo Halle', false)", [g]);
    const z = (await zeilen("anna", "tgn:" + g)).filter((x) => x.typ === "team_nachricht");
    expect(z).toHaveLength(1);
    expect(z[0].an).toBe("konto:" + id("anna"));
    expect(wirdGeliefert(zeileAlsMeldung(z[0]), wer("anna"))).toBe(true);
  });

  it("Unterweisung d'un groupe Team (team_gruppe_senden, bestaetigung) : livrée au Mitarbeiter et au bureau", async () => {
    const u = (await rpc("tom", "select public.team_gruppe_anlegen('Sicherheit', 'unterweisung', $1) r", [[id("eva"), id("anna")]])).rows[0].r;
    await rpc("tom", "select public.team_gruppe_senden($1, 'unt-a3-0001', 'Helm', true)", [u]);
    for (const n of ["eva", "anna"]) {
      const z = (await zeilen(n, "")).filter((x) => x.typ === "team_unterweisung");
      expect(z, n).toHaveLength(1);
      expect(z[0].an).toBe("konto:" + id(n));
      expect(wirdGeliefert(zeileAlsMeldung(z[0]), wer(n)), n).toBe(true);
    }
  });

  it("Anforderung (team_anforderung_stellen, _erinnern, _auto_erinnern) : chaque cloche livrée au Mitarbeiter", async () => {
    const frist = new Date(Date.now() + 20 * 3600e3).toISOString();
    await rpc("eva", "select public.team_anforderung_stellen('anf-a3-1', 'ln_anfordern', $1::timestamptz, $2::text[])", [frist, [id("anna")]]);
    await rpc("eva", "select public.team_anforderung_erinnern(array['anf-a3-1'])");
    await db.query("update public.team_anforderung set frist = now() - interval '1 minute' where id = 'anf-a3-1'");
    await db.query("select public.team_anforderung_auto_erinnern()");
    const z = await zeilen("anna", "anf:anf-a3-1");
    expect(z.length).toBeGreaterThanOrEqual(3);          // neu, erinnert, abgelaufen
    for (const x of z) {
      expect(x.an, x.quelle_id).toBe("konto:" + id("anna"));
      expect(wirdGeliefert(zeileAlsMeldung(x), wer("anna")), x.quelle_id).toBe(true);
    }
  });
});
