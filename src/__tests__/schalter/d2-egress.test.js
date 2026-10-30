// Bank K4-EGRESS-D2 (#43 6516519764 Punkt 3) : WAS DER CLIENT FÜR DIE DOKUMENTE
// ZIEHT, je read_from["kvs:dokumente"] = kv | dual | tables. Lokal, PGlite, alle
// Migrationen, die echten Server-Funktionen, eine Welt in Prod-Form (647 Fiches,
// 6,4 MB, KV-PLAN.md). Kein Netz, kein Prod-Wert. Hält die Verhältnisse fest :
// wird tables schwerer (Köpfe wachsen, eine Liste liest wieder die Zeile …),
// wird diese Bank rot. Skript : scripts/schalter/d2-egress.mjs.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  weltBauen, weltKennzahlen, kontext, SZENARIEN, MODI, PROD_BELEG, anteile,
  pgliteBasis, pgliteMessen, pgliteFuehren, stagingVerhaeltnis, STAGING_ABFRAGE,
} from "../../../scripts/schalter/d2-egress.mjs";

const B = PROD_BELEG[2610];

describe("d2-egress · die Welt (Prod-Form, belegt: n und Bytes)", () => {
  const doks = weltBauen({ n: B.n, zielBytes: B.bytes });
  const k = weltKennzahlen(doks);
  it("647 Fiches, ≈ 6,4 MB, Ketten, Unterschriften, tabellen ≈ 58 %", () => {
    expect(k.n).toBe(647);
    expect(Math.abs(k.bytes - B.bytes) / B.bytes).toBeLessThan(0.03);
    expect(k.versionen).toBeGreaterThan(100);
    expect(k.unterschrieben).toBeGreaterThan(80);   // nur aktuelle Versionen (Befund 4 : eine ersetzte bleibt archiviert)
    expect(doks.every((d) => ["Entwurf", "unterschrieben", "archiviert"].includes(d.zustand))).toBe(true);   // CHECK ausgangsdokumente_zustand
    expect(k.tabellenAnteil).toBeGreaterThanOrEqual(0.55);
    expect(k.tabellenAnteil).toBeLessThanOrEqual(0.62);
  });
  it("deterministisch ; der Kontext: eine Gruppe, die längste Kette", () => {
    expect(JSON.stringify(weltBauen({ n: B.n, zielBytes: B.bytes }))).toBe(JSON.stringify(doks));
    const c = kontext(doks);
    expect(c.gruppe.length).toBeGreaterThan(10);
    expect(doks.filter((d) => d.wurzel === c.offen.wurzel).length).toBe(3);
  });
});

describe("d2-egress · das Anfrage-Modell (aus dem Quelltext)", () => {
  const ctx = { gruppe: ["a", "b"], offen: { id: "a-v2", wurzel: "a" } };
  const arten = (s, m) => SZENARIEN[s].anfragen(m, ctx).map((a) => a.art);
  it("Boot: kv/dual Zeile + Köpfe, tables nur die Köpfe", () => {
    expect(arten("boot", "kv")).toEqual(["zeile", "koepfe"]);
    expect(arten("boot", "dual")).toEqual(["zeile", "koepfe"]);
    expect(arten("boot", "tables")).toEqual(["koepfe"]);
  });
  it("tables liest nie die Zeile ; dual liest beim Öffnen einer Fiche die Zeile dreimal", () => {
    for (const s of Object.keys(SZENARIEN)) expect(arten(s, "tables")).not.toContain("zeile");
    expect(arten("dokumentation", "dual").filter((a) => a === "zeile")).toHaveLength(3);
    expect(arten("lnTab", "tables").filter((a) => a === "lesen")).toHaveLength(2);
  });
  it("planFolger ist modus-unabhängig", () => {
    for (const m of MODI) expect(arten("planFolger", m)).toEqual(["kopf"]);
  });
});

describe("d2-egress · gemessen auf PGlite (Welt 26.10)", () => {
  let db, r;
  beforeAll(async () => {
    db = await pgliteBasis();
    r = await pgliteMessen({ n: B.n, zielBytes: B.bytes, db });
  }, 600000);
  afterAll(async () => { if (db) await db.close(); });

  it("der Spiegel trägt jede Fiche ; jede gemessene Tür-Lesung kommt aus dem Spiegel (kein KV-Rückfall)", async () => {
    // K3-PRÜFER-E Befund 1 (#36 6517429441) : ein ungültiger zustand ließ kv_spiegel_angleichen still Fiches auslassen.
    expect((await db.query("select count(*)::int n from public.ausgangsdokumente")).rows[0].n).toBe(B.n);
    const doks = weltBauen({ n: B.n, zielBytes: B.bytes });
    const c = kontext(doks);
    const f = pgliteFuehren(db);
    for (const id of [...c.gruppe, c.offen.id]) {
      const a = JSON.parse(await f({ art: "lesen", id }));
      expect(a.da, id).toBe(true);
      expect(a.quelle, id).toBe("spiegel");
    }
    const k = JSON.parse(await f({ art: "kette", id: c.offen.wurzel }));
    expect(k.quelle).toBe("spiegel");
    expect(k.kette).toHaveLength(3);
  });
  it("die Server-Türen antworten (keine leeren Lesungen)", () => {
    expect(r.mess.kv.boot.bytes).toBeGreaterThan(B.bytes);                    // die Zeile, mit JSON-Escapes
    expect(r.mess.tables.lnTab.bytes).toBeGreaterThan(r.ctx.gruppe * 5000);   // dokument_lesen findet jede Fiche
    expect(r.mess.tables.dokumentation.bytes).toBeGreaterThan(4 * 5000);      // Fiche + Kette (3)
  });
  it("tables ≤ 30 % von kv beim Boot und je Schreibung, ≤ 10 % im LN-Tab, ≤ 5 % in der Dokumentation, ≤ 15 % je Sitzung", () => {
    const a = anteile(r.mess, "tables");
    expect(a.boot).toBeLessThanOrEqual(30);
    expect(a.schreibung).toBeLessThanOrEqual(30);
    expect(a.lnTab).toBeLessThanOrEqual(10);
    expect(a.dokumentation).toBeLessThanOrEqual(5);
    expect(a.sitzung).toBeLessThanOrEqual(15);
    expect(r.mess.tables.planFolger.bytes).toBe(r.mess.kv.planFolger.bytes);
  });
  it("dual ist nie billiger als kv (die Listen bleiben, die Fiche liest doppelt)", () => {
    for (const s of Object.keys(SZENARIEN)) expect(r.mess.dual[s].bytes).toBeGreaterThanOrEqual(r.mess.kv[s].bytes);
    expect(r.mess.dual.sitzung.bytes).toBeGreaterThan(r.mess.kv.sitzung.bytes);
  });
});

describe("d2-egress · Staging nur lesend (optional, hier ohne Netz)", () => {
  it("die Abfrage liest nur ; das Verhältnis Boot tables/kv aus Zeile und Köpfen", () => {
    expect(STAGING_ABFRAGE).not.toMatch(/\b(insert|update|delete|truncate|alter|drop|grant)\b/i);
    expect(STAGING_ABFRAGE).not.toMatch(/dokumente_koepfe_stand/);   // die Tür ist dem Lese-Nutzer verwehrt : Regel in SQL
    expect(stagingVerhaeltnis({ zeile_draht: 300, koepfe_liste: 100 })).toEqual({ bootKv: 400, bootTables: 100, anteil: 25 });
  });
});
