// ============================================================
//  R3.5.4 · 28.10.2026 — EXT-25 « Lesen schreibt nie » (master).
//  Prod-Sweep 3.5.3: master schreibt beim bloßen Öffnen von ~20 Ansichten
//  `state:lohnkosten`, `state:eventlog`, `state:eventlog_stand` (Start bei
//  `rentab`). Ursache: `useRentabilitaet` (StatistikBereich.jsx, läuft in JEDER
//  Statistik-Ansicht) legte das Lohn-Aggregat im Effekt ab — mit Verlauf-Zeile
//  `lohnkosten_hinterlegt` ; gesperrt ging der PATCH in die Warteschlange und
//  `OfflineLeiste.automatischSenden` spielte ihn in den Folge-Ansichten nach.
//   ① vormerken schreibt nichts (rot ohne Fix: lohnkostenVormerken fehlte) ;
//   ② eine synthetische Geste (isTrusted false) schreibt nichts ;
//   ③ die erste echte Geste legt ab — Aggregat + Verlauf, wie zuvor ; eine
//     zweite Geste nichts ;
//   ④ der Schirm merkt vor und hängt die Geste an den Inhalt (main.main).
//  Boot-Bank: `--waechter --rollen master --lohnkosten-veraltet [--durchlassen]`.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import * as lk from "../lohnkosten.js";

const flush = () => new Promise((r) => setTimeout(r, 0));
const lauf = () => lk.lohnkostenAblegen("2026-10", { "Baustelle A": 10000 });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); lk._ablageVersuchtLeeren();
  if (typeof lk.lohnkostenVormerken === "function") lk.lohnkostenVormerken(null);
  setVerlaufAkteur({ name: "Master", rolle: "Administrator", drole: "master" });
});

describe("R3.5.4 · Lohn-Aggregat erst mit Geste", () => {
  it("① + ② vormerken und synthetische Geste: 0 Schreibungen", async () => {
    expect(typeof lk.lohnkostenVormerken).toBe("function");
    const vor = JSON.stringify(MEM);
    expect(lk.lohnkostenVormerken(lauf)).toBe(true);
    lk.lohnkostenVormerken(lauf);   // Neuberechnung
    expect(lk.lohnkostenGeste({ isTrusted: false })).toBe(null);
    await flush(); await flush();
    expect(JSON.stringify(MEM)).toBe(vor);
  });
  it("③ die echte Geste legt ab, mit Verlauf ; eine zweite nichts", async () => {
    lk.lohnkostenVormerken(lauf);
    const r = await lk.lohnkostenGeste({ isTrusted: true });
    expect(r.geschrieben).toBe(true);
    expect(JSON.stringify(MEM)).toMatch(/Baustelle A/);
    expect(JSON.stringify(MEM)).toMatch(/lohnkosten_hinterlegt/);
    const nach = JSON.stringify(MEM);
    expect(lk.lohnkostenGeste({ isTrusted: true })).toBe(null);
    await flush();
    expect(JSON.stringify(MEM)).toBe(nach);
  });
  it("④ StatistikBereich: der Effekt merkt vor, der Inhalt trägt die Geste", () => {
    const SB = readFileSync("src/modules/statistik/components/StatistikBereich.jsx", "utf8");
    const i = SB.indexOf("const [ablageFehler, setAblageFehler] = useState(null);");
    const block = SB.slice(i, SB.indexOf("}, [ankerKey, roh.lohnDatenFehlen, roh.res, fertig.lohnSeaue]);", i));
    expect(block).toContain("lohnkostenVormerken(() => lohnkostenAblegen(ankerKey, agregat)");
    expect(block).not.toMatch(/^\s*lohnkostenAblegen\(/m);
    expect(block).toContain('t.closest("main.main")) lohnkostenGeste(ev)');
    expect(block).toContain("lohnkostenVormerken(null)");
  });
});
