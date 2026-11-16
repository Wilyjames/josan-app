// ============================================================
//  r355 · EXT-30 (28.10.2026) — WAS TRÄGT DIE MEGABYTES VON `state:dokumente` ?
//  Entscheid A (Koordinator #20 6479167889) : die Unterschriften bleiben
//  inline ; geliefert wird eine REINE LESE-BANK der Zusammensetzung je Feld.
//   ① JS (`dokumenteAnteile`) : Bytes je Feld der Fiche, `unterschriften[].bild`
//     getrennt ; die Summe der Felder erklärt den Schlüssel bis auf die Klammern ;
//   ② SQL (`DOKUMENTE_ANTEILE_SQL`, nur SELECT) liefert in PGlite dieselben
//     Zahlen wie ① — sie läuft später über den Deploy-Agenten, nicht jetzt ;
//   ③ der Bericht nennt nur Feldnamen und Zahlen, nie einen Wert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Buffer } from "node:buffer";
import { PGlite } from "@electric-sql/pglite";
import { dokumenteAnteile, DOKUMENTE_ANTEILE_SQL } from "../../../scripts/r355/dokumente-anteile.mjs";

const BILD = "data:image/png;base64," + "A".repeat(5000);
const fiche = (i) => ({
  id: "dok-" + i, titel: "Testfiche " + i, zustand: "entwurf",
  tabellen: [{ zeilen: Array.from({ length: 8 }, (_, z) => ({ z, text: "x".repeat(300) })) }],
  verlauf: [{ von: "a", nach: "b", am: "2026-10-28" }],
  unterschriften: i % 2 ? [{ zone: "z1", name: "Test Person", zeit: "2026-10-28T10:00:00Z", bild: BILD }] : [],
});
const KATALOG = Array.from({ length: 6 }, (_, i) => fiche(i));
// Ränder : ein leerer Eintrag, eine Fiche ohne Unterschriften-Liste.
const ROH = JSON.stringify([...KATALOG, null, { id: "dok-x", unterschriften: null }]);

describe("r355 · Zusammensetzung von state:dokumente", () => {
  it("① Bytes je Feld, Bilder getrennt, Summe erklärt den Schlüssel", () => {
    const a = dokumenteAnteile(ROH);
    expect(a.fichen).toBe(8);
    expect(a.bytes).toBe(Buffer.byteLength(ROH));
    const tab = a.felder.find((f) => f.feld === "tabellen");
    expect(tab.bytes).toBe(KATALOG.reduce((s, d) => s + Buffer.byteLength(JSON.stringify(d.tabellen)), 0));
    expect(a.felder[0].feld).toBe("tabellen");   // absteigend sortiert
    expect(a.bilder).toEqual({ anzahl: 3, bytes: 3 * Buffer.byteLength(JSON.stringify(BILD)) });
    const summe = a.felder.reduce((s, f) => s + f.bytes, 0);
    expect(summe).toBeLessThan(a.bytes);
    expect(a.bytes - summe).toBeLessThan(a.bytes * 0.05);   // Klammern, Kommas, Feldnamen
  });

  it("① leer, kaputt oder kein Array : null statt einer erfundenen Zahl", () => {
    expect(dokumenteAnteile(null)).toBeNull();
    expect(dokumenteAnteile("{kaputt")).toBeNull();
    expect(dokumenteAnteile("{}")).toBeNull();
  });

  describe("② SQL in PGlite = JS", () => {
    let db;
    beforeAll(async () => {
      db = new PGlite();
      await db.exec("create table public.app_state (key text primary key, value text)");
      await db.query("insert into public.app_state values ('state:dokumente', $1), ('state:anderes', '[]')", [ROH]);
    });
    afterAll(async () => { await db?.close(); });

    it("nur SELECT, und dieselben Zahlen je Feld", async () => {
      expect(DOKUMENTE_ANTEILE_SQL.trim()).toMatch(/^(with|select)\b/i);   // nur Lesen (CTE erlaubt)
      expect(DOKUMENTE_ANTEILE_SQL).not.toMatch(/\b(insert|update|delete|drop|alter|create|truncate)\b/i);
      const { rows } = await db.query(DOKUMENTE_ANTEILE_SQL);
      const js = dokumenteAnteile(ROH);
      const sql = Object.fromEntries(rows.filter((r) => r.feld !== "unterschriften[].bild").map((r) => [r.feld, Number(r.bytes)]));
      expect(sql).toEqual(Object.fromEntries(js.felder.map((f) => [f.feld, f.bytes])));
      const bild = rows.find((r) => r.feld === "unterschriften[].bild");
      expect([Number(bild.n), Number(bild.bytes)]).toEqual([js.bilder.anzahl, js.bilder.bytes]);
    });
  });

  it("③ der Bericht nennt keinen Wert", () => {
    const a = JSON.stringify(dokumenteAnteile(ROH));
    expect(a).not.toMatch(/Test Person|Testfiche|base64/);
  });
});
