// ============================================================
//  EXT-28 · Teil 2 vorbereiten — WAS DIE INLINE-UNTERSCHRIFTEN VON
//  `state:dokumente` WIEGEN (Koordinator, #36 : « ≈ 8 MB beim Boot, welcher
//  Anteil sind die Unterschriften ? »).
//
//  `scripts/w4-storage/messung.mjs` zählte die Bilder (`signaturen_inline`),
//  nicht ihre Bytes. Neu : `dokumente_anteile` — je Schlüssel
//  (`state:dokumente`, `demo:state:dokumente`) die Gesamtbytes, die Zahl der
//  `"bild":"data:…"` und deren Bytes. Nur Zähler, kein Wert.
//  Das Skript läuft beim Import NICHT mehr los (es braucht Token und --ref) :
//  der Banc lit die Abfrage und spielt sie auf PGlite.
// ============================================================
import { describe, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";

describe("EXT-28 · messung.mjs — dokumente_anteile", () => {
  it("importierbar ohne Lauf ; die Abfrage zählt Bilder und ihre Bytes je Schlüssel, ohne Werte", async () => {
    const { ABFRAGEN } = await import("../../../scripts/w4-storage/messung.mjs");
    expect(typeof ABFRAGEN.dokumente_anteile).toBe("string");

    const db = new PGlite();
    try {
      await db.exec("create table public.app_state (key text primary key, value text)");
      const b1 = "data:image/png;base64," + "A".repeat(1000);
      const b2 = "data:image/png;base64," + "B".repeat(500);
      const doks = [
        { id: "d1", titel: "x", unterschriften: [{ rolle: "kunde", bild: b1 }, { rolle: "bauueberwacher", bild: b2 }] },
        { id: "d2", titel: "y", unterschriften: [] },
      ];
      const wert = JSON.stringify(doks);
      await db.query("insert into public.app_state values ('state:dokumente', $1), ('demo:state:dokumente', '[]'), ('file:a', $2)",
        [wert, JSON.stringify({ bild: b1 })]);
      const rows = (await db.query(ABFRAGEN.dokumente_anteile)).rows;
      const z = Object.fromEntries(rows.map((r) => [r.schluessel, r]));
      expect(Object.keys(z).sort()).toEqual(["demo:state:dokumente", "state:dokumente"]);
      expect(Number(z["state:dokumente"].bytes)).toBe(new TextEncoder().encode(wert).length);
      expect(Number(z["state:dokumente"].bilder)).toBe(2);
      expect(Number(z["state:dokumente"].bilder_bytes)).toBe(b1.length + b2.length);
      expect(Number(z["demo:state:dokumente"].bilder)).toBe(0);
      expect(Number(z["demo:state:dokumente"].bilder_bytes)).toBe(0);
      expect(JSON.stringify(rows)).not.toMatch(/AAAA|kunde|d1/);
    } finally { await db.close(); }
  });
});
