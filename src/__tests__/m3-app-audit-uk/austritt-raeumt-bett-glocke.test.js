// ============================================================
//  M3 · audit app 28.11.2026 (lot UK) — L'AUSTRITT LIBÈRE LE LIT, LA CLOCHE « Bett doppelt belegt » RESTAIT.
//  `unterkunftRepository.mitarbeiterEntfernt` borne (ou retire) les séjours du MA sorti, mais ne passait
//  jamais par `raeumeBettDoppelt` / le retrait du double loyer, contrairement à `freigeben` et
//  `belegungAendern` : la cloche du conflit de lit survivait au conflit (n°315, « l'avis meurt avec son
//  problème »). Monde inventé, backend démo, prod : clés comme en prod (bett_glocke_ein_traeger_1121 = an).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
const { MEM, setDemo } = await import("../../lib/storage.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const { unterkunftRepository: U, UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } = await import("../../modules/unterkunft/repository.js");

const A = "M3-Banc";
const PROD = { "unterkunft:bett_glocke_ein_traeger_1121": "an", "unterkunft:austritt_monat_zu": "an" };
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });
afterEach(() => { _readFromFuerBank(null); });
async function glocken(typ) {
  const out = new Map();
  for (const drole of new Set(["unterkunft", ...UNTERKUNFT_BELEGUNG_EMPFAENGER]))
    for (const n of await notificationsRepository.list({ art: "dispo", drole })) if (n && n.typ === typ) out.set(n.id, n);
  return [...out.values()];
}
const ruhe = async () => { await _ukGlockenRuhe(); await new Promise((r) => { setTimeout(r, 30); }); await _ukGlockenRuhe(); };

describe("Austritt × Bett doppelt belegt", () => {
  for (const [name, schalter] of [["clés comme en prod", PROD], ["clés absentes", {}]])
    it(`${name} : le séjour du MA sorti est borné avant le conflit → la cloche du lit part`, async () => {
      _readFromFuerBank(schalter);
      const u = await U.anlegen({ name: "Haus Austritt", adresse: "Weg 1", plaetze: 2 }, A); await ruhe();
      await U.belegen(u.id, { maId: "ma-weg", name: "Gast Weg", von: "2099-05-01", bis: "", bett: "B1" }, A); await ruhe();
      await U.belegen(u.id, { maId: "ma-bleibt", name: "Gast Bleibt", von: "2099-05-10", bis: "2099-05-20", bett: "B1" }, A); await ruhe();
      expect((await glocken("unterkunft_bett_doppelt")).length, "le conflit sonne").toBe(1);
      await U.mitarbeiterEntfernt("ma-weg", A, "2099-05-05"); await ruhe();
      const weg = (await U.liste())[0].belegungen.find((b) => b.maId === "ma-weg");
      expect(weg.bis).toBe("2099-05-05");
      expect(await glocken("unterkunft_bett_doppelt"), "plus de conflit, plus de cloche").toEqual([]);
    });

  it("séjour FUTUR retiré à l'Austritt : la cloche de son lit part aussi", async () => {
    _readFromFuerBank(PROD);
    const u = await U.anlegen({ name: "Haus Futur", adresse: "Weg 2", plaetze: 2 }, A); await ruhe();
    await U.belegen(u.id, { maId: "ma-bleibt", name: "Gast Bleibt", von: "2099-06-01", bis: "2099-06-20", bett: "B2" }, A); await ruhe();
    await U.belegen(u.id, { maId: "ma-weg", name: "Gast Weg", von: "2099-06-10", bis: "2099-06-12", bett: "B2" }, A); await ruhe();
    expect((await glocken("unterkunft_bett_doppelt")).length).toBe(1);
    await U.mitarbeiterEntfernt("ma-weg", A, "2099-05-05"); await ruhe();
    expect((await U.liste())[0].belegungen.some((b) => b.maId === "ma-weg")).toBe(false);
    expect(await glocken("unterkunft_bett_doppelt")).toEqual([]);
  });

  it("le conflit qui DEMEURE après la borne garde sa cloche", async () => {
    _readFromFuerBank(PROD);
    const u = await U.anlegen({ name: "Haus Bleibt", adresse: "Weg 3", plaetze: 2 }, A); await ruhe();
    await U.belegen(u.id, { maId: "ma-weg", name: "Gast Weg", von: "2099-05-01", bis: "", bett: "B1" }, A); await ruhe();
    await U.belegen(u.id, { maId: "ma-bleibt", name: "Gast Bleibt", von: "2099-05-03", bis: "2099-05-20", bett: "B1" }, A); await ruhe();
    await U.mitarbeiterEntfernt("ma-weg", A, "2099-05-05"); await ruhe();
    expect((await glocken("unterkunft_bett_doppelt")).length, "03.–05.05 : toujours deux sur B1").toBe(1);
  });
  it("« zweimal Miete » : le MA sorti logé dans deux maisons après sa date — l'avis part avec le doublon", async () => {
    _readFromFuerBank(PROD);
    const h1 = await U.anlegen({ name: "Haus Eins", adresse: "Weg 4", plaetze: 2 }, A); await ruhe();
    const h2 = await U.anlegen({ name: "Haus Zwei", adresse: "Weg 5", plaetze: 2 }, A); await ruhe();
    await U.belegen(h1.id, { maId: "ma-weg", name: "Gast Weg", von: "2099-05-01", bis: "" }, A); await ruhe();
    await U.belegen(h2.id, { maId: "ma-weg", name: "Gast Weg", von: "2099-05-10", bis: "2099-05-20" }, A); await ruhe();
    expect((await glocken("unterkunft_haus_doppelt")).length, "le doublon sonne").toBe(1);
    await U.mitarbeiterEntfernt("ma-weg", A, "2099-05-05"); await ruhe();
    expect(await glocken("unterkunft_haus_doppelt")).toEqual([]);
  });
});
