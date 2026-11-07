// ============================================================
//  W1-i (Audit Business 30.10.2026, 03-H1 + 03-M4) — DIE STUNDEN DES
//  MITARBEITERS ZÄHLEN NUR BIS JETZT, ÜBER EINEN GENANNTEN ZEITRAUM.
//
//   03-H1 : eine bestätigte Schicht am 28. stand am 5. schon in „NETTO-
//           ARBEITSSTUNDEN“, „Gesamt“ und im Stundenkonto ; die Tag-Liste
//           schob mit künftigen Tagen die geleisteten hinaus.
//   03-M4 : „Gesamt“, Wochenliste und Stundenkonto summierten, was gerade
//           in `data.weeks` lag (−240/+420 Tage, nach vollem Nachladen alles).
//
//  ERFUNDENE DATEN : „Pia Prüfstand“, Baustelle „ZEITRAUM-PRÜFSTAND“.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { schichtEnde, istGeleistet, maStundenZeitraum, maStundenTeilen,
  wocheImZeitraum, MA_STUNDEN_WOCHEN } from "../maStundenZeitraum.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const V5 = readFileSync(new URL("../../ma/MaStundenV5.jsx", import.meta.url), "utf8") + readFileSync(new URL("../../ma/maStundenV5Logik.js", import.meta.url), "utf8");   // d-1 (07.11) : le rendu de MaStunden vit dans le module
const PIA = "Pia Prüfstand";

/** Eine Woche mit Pia an den Tagen `tage`, 07:00–15:00. */
function woche(montag, tage, uhrzeit = "07:00-15:00") {
  const b = emptyBlock();
  tage.forEach((d) => { b.titles[d] = "ZEITRAUM-PRÜFSTAND"; b.days[d] = { ...b.days[d], uhrzeit }; });
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({
    funktion: tage.includes(d) ? "100 SI" : "", gemeldet: tage.includes(d) ? PIA : "", abgerechnet: "", auto: "" })) }];
  const tag = `W-${montag.toISOString().slice(0, 10)}`;
  return { tag, monday: montag.toISOString(), blocks: [b] };
}
/** Die Einsätze wie MaStunden sie aufbaut (ohne Karte : Reflex = Plan). */
function einsaetze(data) {
  return allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }))
    .filter((e) => e.date && e.wirk.zaehlt)
    .map((e) => ({ ...e, sp: { echt: e.net, von: e.von, bis: e.bis } }));
}
const summe = (l) => l.reduce((s, e) => s + e.sp.echt, 0);
/** Netto einer Schicht 07:00–15:00 (Pause abgezogen, wie die Lohnabrechnung). */
const NET = einsaetze({ weeks: [woche(new Date(2026, 10, 2), [0])] })[0].net;

// Donnerstag 05.11.2026, 10:00 — die Woche vom 02.11. läuft.
const JETZT = new Date(2026, 10, 5, 10, 0, 0);
const MO = (y, m, d) => new Date(y, m, d);

describe("03-H1 · geleistet = Schicht vorbei, die Zukunft ist „geplant“", () => {
  // Mo, Mi, Do (läuft noch bis 15:00), Sa (Zukunft) in der laufenden Woche,
  // dazu eine Schicht am 28.11. (Zukunft im selben Monat).
  const data = { weeks: [woche(MO(2026, 10, 2), [0, 2, 3, 5]), woche(MO(2026, 10, 23), [5])] };
  const alle = einsaetze(data);

  it("VORHER (rot) : die alte Regel zählte jede Schicht des Plans", () => {
    const alt = alle.filter((e) => e.date && e.wirk.zaehlt);
    expect(summe(alt)).toBe(5 * NET);   // am 05.11. fünf Schichten — drei davon noch nicht geleistet
  });

  it("NACHHER : zwei Schichten geleistet (Mo, Mi), drei geplant (Do bis 15 Uhr, Sa, 28.11.)", () => {
    const t = maStundenTeilen(alle, JETZT);
    expect(summe(t.geleistet)).toBe(2 * NET);
    expect(summe(t.geplant)).toBe(3 * NET);
    expect(t.geplant.map((e) => e.date.getDate()).sort((a, b) => a - b)).toEqual([5, 7, 28]);
  });

  it("die laufende Schicht wird um 15:00 geleistet, nicht vorher", () => {
    const heute = alle.find((e) => e.date.getDate() === 5);
    expect(istGeleistet(heute, new Date(2026, 10, 5, 14, 59))).toBe(false);
    expect(istGeleistet(heute, new Date(2026, 10, 5, 15, 0))).toBe(true);
  });

  it("Nachtschicht endet am Folgetag ; ohne Endzeit um Mitternacht", () => {
    const d = new Date(2026, 10, 4);
    expect(schichtEnde({ date: d, von: "22:00", bis: "06:00" })).toEqual(new Date(2026, 10, 5, 6, 0));
    expect(schichtEnde({ date: d, von: "", bis: "" })).toEqual(new Date(2026, 10, 5, 0, 0));
    // der Reflex (Ist-Zeit) hat Vorrang vor dem Plan
    expect(schichtEnde({ date: d, von: "07:00", bis: "15:00", sp: { von: "07:00", bis: "17:30" } }))
      .toEqual(new Date(2026, 10, 4, 17, 30));
  });
});

describe("03-M4 · ein fester, genannter Zeitraum", () => {
  it("12 abgeschlossene Wochen plus die laufende, mit Namen", () => {
    const z = maStundenZeitraum(JETZT);
    expect(MA_STUNDEN_WOCHEN).toBe(12);
    expect(z.kontoBis).toEqual(MO(2026, 10, 2));
    expect(z.von).toEqual(MO(2026, 7, 10));
    expect(z.label).toMatch(/^seit 10\.08\.26$/);
    expect(z.kontoLabel).toMatch(/^12 abgeschlossene Wochen \(10\.08\.26–01\.11\.26\)$/);
  });

  it("der Zeitraum liegt immer im Start-Fenster (−240 Tage) : die Zahl springt nicht beim Nachladen", () => {
    const z = maStundenZeitraum(JETZT);
    expect((JETZT - z.von) / 86400000).toBeLessThan(240);
    // Start-Fenster vs. alles nachgeladen : gleiche Summe
    const fenster = { weeks: [woche(MO(2026, 7, 10), [0, 1]), woche(MO(2026, 9, 26), [0])] };
    const voll = { weeks: [woche(MO(2025, 10, 3), [0, 1, 2]), ...fenster.weeks] };
    const a = maStundenTeilen(einsaetze(fenster), JETZT), b = maStundenTeilen(einsaetze(voll), JETZT);
    expect(summe(b.geleistet)).toBeGreaterThan(summe(a.geleistet));   // VORHER : „Gesamt“ sprang
    expect(summe(b.imZeitraum)).toBe(summe(a.imZeitraum));            // NACHHER : fest
    expect(summe(a.imZeitraum)).toBe(3 * NET);
  });

  it("Stundenkonto : nur abgeschlossene Wochen, die laufende nicht", () => {
    const data = { weeks: [woche(MO(2026, 9, 26), [0, 1]), woche(MO(2026, 10, 2), [0, 2])] };
    const t = maStundenTeilen(einsaetze(data), JETZT);
    expect(summe(t.imZeitraum)).toBe(4 * NET);
    expect(summe(t.konto)).toBe(2 * NET);
    expect(new Set(t.konto.map((e) => e.weekTag)).size).toBe(1);
  });

  it("Wochenliste : nur Wochen im Zeitraum, keine künftigen", () => {
    const z = maStundenZeitraum(JETZT);
    expect(wocheImZeitraum(MO(2026, 7, 3).toISOString(), z)).toBe(false);
    expect(wocheImZeitraum(MO(2026, 7, 10).toISOString(), z)).toBe(true);
    expect(wocheImZeitraum(MO(2026, 10, 2).toISOString(), z)).toBe(true);
    expect(wocheImZeitraum(MO(2026, 10, 9).toISOString(), z)).toBe(false);
  });
});

describe("das Schirm liest die Teilung", () => {
  it("Kopf, Gesamt, Wochen, Monate, Tag-Liste und Konto gehen durch maStundenTeilen", () => {
    expect(APP).toContain("const teil=useMemo(()=>maStundenTeilen(all,new Date(jetztMin*60000)),[all,jetztMin]);");
    expect(APP).toContain("const qNet=teil.imZeitraum.reduce((s,e)=>s+e.sp.echt,0);");
    // d-1 (07.11.2026) : Kopf (mois), Tag-Liste et Monate sont rangés par MaStundenV5 depuis LE MÊME `teil`.
    expect(APP).toContain("return(<MaStundenV5 teil={teil} karte={befund} proWoche={proWoche} gesamt={{label:zr.label,net:qNet}}");
    expect(V5).toContain("stundenZeilen(teil, { karte, jetzt: nun })");
    expect(V5).toContain("const geleistet = (t.geleistet || []).map(");
    expect(V5).toContain("const sum = monatSumme(zeilen, mk, nun);");
    // MJ-D1 (C.rel-dt, 07.11) — l'équivalent de « proMonat … teil.imZeitraum.forEach( » : la vue Monat et la
    // navigation de mois ne lisent que le Zeitraum fixe (lignes marquées depuis teil.imZeitraum).
    expect(V5).toContain("const imZ = Array.isArray(t.imZeitraum) ? new Set(t.imZeitraum) : null;");
    expect(V5).toContain("for (const r of geleistet) if (r.imZeitraum && r.mk) { const o = m[r.mk]");   // monateImZeitraum
    expect(V5).toContain("for (const r of geleistet) if (r.imZeitraum && r.mk) s.add(r.mk);");          // monateFuer
    expect(V5).toContain("const ms = monateImZeitraum(zeilen);");
    expect(APP).toContain(".filter(r=>wocheImZeitraum(r.monday,teil.zeitraum));},[data,teil]);");
    expect(APP).toContain("const sk=stundenkontoSoll(sd,ma,teil.konto,ziel);");
    expect(APP).toContain("const soll=sk.sollMin;const saldo=kontoNet+gs.minuten-soll;");
  });
  it("der Zeitraum steht am Schirm, die Zukunft heißt „geplant“", () => {
    expect(APP).toContain("gesamt={{label:zr.label,net:qNet}}");
    expect(V5).toContain('{tt("Gesamt")} {gesamt.label}: {fmtH(gesamt.net)} h');
    expect(V5).toContain('data-testid="ma-stunden-geplant"');
    expect(V5).toContain('geplant: ["geplant", "p"]');
    expect(V5).toContain('if (geplant) return heute ? "heute" : "geplant";');
    expect(APP).toContain('+" · "+zr.kontoLabel;');
    expect(APP).not.toContain('{tt("Gesamt")} {fmtH(qNet)} h</div>');
    expect(V5).not.toContain('{tt("Gesamt")} {fmtH(gesamt.net)} h</div>');
  });
});
