// K2 · 23.12.2026 — le Zahlungseingang dans la maison Finanzen (fix:haus_finanzen_zahlung_1223). Données inventées.
import { describe, it, expect, vi, beforeEach } from "vitest";
const an = new Set(); let zuordnung = {}, fehler = false, gelesen = 0;
vi.mock("../../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => an.has(k) }));
vi.mock("../../../ln/useRechnregEineQuelle1213.js", () => ({ eineQuelleAn: () => an.has("statistik") }));
vi.mock("../../../ln/rechnungRepository.js", () => ({ RECHNUNG_ZUORDNUNG_KEY: "z", rechnungRepository: { list: async () => { gelesen += 1; return zuordnung; } } }));
vi.mock("../../../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: () => fehler }));
const { mitZahlungseingang, HAUS_ZAHLUNG_SCHALTER } = await import("../rechnregZahlung1223.js");
const REG = () => ({ stand: "s", rows: [{ nr: "R-1", netto: 100, brutto: 119, eingB: 0, offen: 119, faellig: "2026-12-01", status: "offen" }, { nr: "R-2", netto: 50, brutto: 59.5, offen: 59.5, faellig: "2026-12-30" }, { nr: "R-3", netto: 5, offen: 5, status: "storniert" }] });
beforeEach(() => { an.clear(); an.add(HAUS_ZAHLUNG_SCHALTER); an.add("statistik"); fehler = false; gelesen = 0; zuordnung = { "w|0": { bestaetigt: true, nr: "R-1", bezahltAm: "2026-12-20" }, "w|1": { bestaetigt: true, nr: "R-3", bezahltAm: "2026-12-20" } }; });

describe("Zahlungseingang im Haus Finanzen", () => {
  it("clé AUS, ou règle de la Statistik éteinte : le même objet, la Zuordnung n'est pas lue", async () => {
    const r = REG(); an.delete(HAUS_ZAHLUNG_SCHALTER); expect(await mitZahlungseingang(r)).toBe(r);
    an.add(HAUS_ZAHLUNG_SCHALTER); an.delete("statistik"); expect(await mitZahlungseingang(r)).toBe(r); expect(gelesen).toBe(0);
  });
  it("payée : reste 0, encaissé = brutto ; les autres et la stornée ne bougent pas", async () => {
    const r = REG(), n = await mitZahlungseingang(r);
    expect(n.rows[0]).toMatchObject({ offen: 0, eingB: 119, status: "bezahlt" }); expect(n.rows.slice(1)).toEqual(r.rows.slice(1)); expect(r).toEqual(REG());
  });
  it("Zuordnung non lue : null, jamais « unbezahlt » au hasard ; registre absent : null", async () => {
    fehler = true; expect(await mitZahlungseingang(REG())).toBe(null); expect(await mitZahlungseingang(null)).toBe(null);
  });
  it("la source ne fait que lire : une seule méthode du dépôt, `list`", async () => {
    const src = (await import("node:fs")).readFileSync(new URL("../rechnregZahlung1223.js", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
    expect([...src.matchAll(/rechnungRepository\.(\w+)/g)].map((m) => m[1])).toEqual(["js", "list"]);
    expect(src).not.toMatch(/\b(sSet|sDel|rpc|fetch|setQueryData)\(|lohn/i);
  });
});
