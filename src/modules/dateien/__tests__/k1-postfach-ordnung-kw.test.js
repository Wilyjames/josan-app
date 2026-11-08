// ============================================================
//  BANK · BAUSTELLEN-POSTFACH — Ordnung Baustelle → KW, Kraftstoff als
//  Ausgabe/Rückgabe (K1-AUSGABE-RUECKGABE, 31.10.2026, Ziel r363.6).
//
//  Inhaber, 31.10.2026 (~09:30Z, laut Auftrag des Koordinators, diktiert) :
//  « Même le Kraftstoff, on doit avoir dans le Baustelle postfach, tout doit
//  être classé. … Tout doit être bien sortiert. »
//
//   ① die Auswahl ist nach Baustelle, darin nach KW geordnet, mit KW-Etikett ;
//   ② vorige/nächste KW DERSELBEN Baustelle, « Diese KW » nur, wenn es den
//     Kasten in der laufenden KW gibt ; andere Schreibweise = dieselbe ;
//   ③ der Schirm trägt die KW-Leiste, die Auswahl nutzt die Ordnung, der
//     Kraftstoff-Teil nennt Ausgabe und Rückgabe ; nichts entfernt.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { postfachGeordnet, postfachNachbarn } from "../postfachOrdnung.js";

const d = (s) => new Date(`${s}T10:00:00Z`);
const B = [
  { key: "w43|0", title: "Mannheim Rbf", von: d("2026-10-20") },
  { key: "w43|1", title: "Bf Landau", von: d("2026-10-21") },
  { key: "w44|0", title: "mannheim rbf", von: d("2026-10-27") },
  { key: "w45|2", title: "Mannheim Rbf", von: d("2026-11-03") },
  { key: "w44|1", title: "Bf Landau", von: d("2026-10-26") },
];

describe("① Baustelle → KW", () => {
  it("geordnet nach Baustelle, darin nach Datum, mit KW", () => {
    const g = postfachGeordnet(B);
    expect(g.map((b) => b.key)).toEqual(["w43|1", "w44|1", "w43|0", "w44|0", "w45|2"]);
    expect(g[0].kwText).toBe("KW 43 · 19.10.–25.10.2026");
    expect(g[4].kwSchluessel).toBe("2026-W45");
  });
});

describe("② Nachbarn derselben Baustelle", () => {
  it("Mannheim KW 44 : vorige KW 43, nächste KW 45, drei Wochen", () => {
    const n = postfachNachbarn(B, "w44|0", d("2026-10-31"));
    expect([n.vorige && n.vorige.key, n.naechste && n.naechste.key, n.anzahl]).toEqual(["w43|0", "w45|2", 3]);
    expect(n.dieseKw.key).toBe("w44|0");
  });
  it("am Rand gibt es keinen Nachbarn ; ohne Kasten in der laufenden KW kein « Diese KW »", () => {
    const n = postfachNachbarn(B, "w43|1", d("2026-11-04"));
    expect(n.vorige).toBeNull();
    expect(n.naechste.key).toBe("w44|1");
    expect(n.dieseKw).toBeNull();
  });
  it("unbekannter Schlüssel : nichts", () => {
    expect(postfachNachbarn(B, "x").hier).toBeNull();
  });
});

describe("③ der Schirm", () => {
  const q = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dateien/components/BaustellenPostfach.jsx"), "utf8");
  it("KW-Leiste und geordnete Auswahl", () => {
    expect(q).toContain('data-ordnung="postfach-kw"');
    expect(q).toContain("postfachGeordnet(gefiltert).map");
    expect(q).toContain('tt("Diese KW")');
  });
  it("Kraftstoff : Ausgabe und Rückgabe benannt, die Belege-Liste bleibt", () => {
    expect(q).toContain('data-ordnung="postfach-kraftstoff-ausgabe"');
    expect(q).toContain('data-ordnung="postfach-kraftstoff-rueckgabe"');
    expect(q).toContain('tt("Keine Tankbelege diesem Kasten zugeordnet.")');
    expect(q).toContain('t="KRAFTSTOFF & TANKBELEGE"');
  });
});
