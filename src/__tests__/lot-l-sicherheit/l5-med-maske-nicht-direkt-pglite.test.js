// ============================================================
//  LOT L · 5 (11.11.2026) — med_maske() rendait à tout compte connecté les
//  identifiants de toutes les pièces médicales ; med_stueck_verdeckt() servait
//  d'oracle. 20261111111400 leur retire EXECUTE pour authenticated : seuls les
//  juges SECURITY DEFINER les appellent encore.
//  `LOTL_OHNE=1` : sans la migration, ① est rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, code, schalter } from "./_welt.js";

const MIGRATION = "20261111111400_lot_l_med_maske_nicht_direkt.sql";
let db;
beforeAll(async () => {
  db = await welt([MIGRATION]);
  await db.query("insert into public.app_state (key, value) values ('state:verwaltung', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ dokumentTypen: [{ id: "t-g25", name: "G25", kategorie: "medizinisch" }], maDokumente: [{ id: "dok-ben-g25", maId: "ben-b", typId: "t-g25" }] })]);
}, 600000);
afterAll(async () => { await db?.close(); });

const anna = (sql) => code(als(db, "anna", () => db.query(sql)));

describe("lot L 5 · interrupteur AUS (défaut) : rien ne change", () => {
  it("⓪ Anna appelle encore med_maske() et med_stueck_verdeckt(), comme avant", async () => {
    expect(await anna("select public.med_maske()")).toBe("ok");
    expect(await anna("select public.med_stueck_verdeckt('dok-ben-g25', null, null, null, null)")).toBe("ok");
  });
});

describe("lot L 5 · le masque médical ne sort plus (interrupteur EIN)", () => {
  beforeAll(async () => { await schalter(db, "med_maske_nicht_direkt", true); });
  it("① Anna (Mitarbeiter) n'appelle plus med_maske() ni med_stueck_verdeckt()", async () => {
    expect(await code(als(db, "anna", () => db.query("select public.med_maske()")))).toBe("42501");
    expect(await code(als(db, "anna", () => db.query("select public.med_stueck_verdeckt('dok-ben-g25', null, null, null, null)")))).toBe("42501");
  });

  it("② les juges qui s'en servent répondent comme avant (ils tournent en DEFINER)", async () => {
    for (const wer of ["anna", "tom"]) {
      const r = (await als(db, wer, () => db.query("select public.glocke_med_verdeckt('dok-ablauf:dok-ben-g25:2026-12-01:30', 'dispo:verwaltung') g, public.erinnerung_med_verdeckt('ma_dokumente', null) e"))).rows[0];
      expect(typeof r.g, wer).toBe("boolean");
      expect(typeof r.e, wer).toBe("boolean");
    }
  });

  it("③ le serveur garde le masque (les juges le lisent)", async () => {
    expect((await db.query("select public.med_maske() r")).rows[0].r).toMatch(/^(V|M\|)/);
  });

  it("④ bascule arrière : AUS rend l'appel direct (rollback)", async () => {
    await schalter(db, "med_maske_nicht_direkt", false);
    expect(await anna("select public.med_maske()")).toBe("ok");
    await schalter(db, "med_maske_nicht_direkt", true);
    expect(await anna("select public.med_maske()")).toBe("42501");
  });
});
