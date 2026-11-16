// ============================================================
//  r35 W1 (27.10.2026, Écran-Tester, KW 44, Oktober geschlossen) —
//  JEDE PLAN-GESTE FRAGT DIE MONATSSPERRE, BEVOR SIE SCHREIBT.
//
//  Gemessen : « + Baustelle », Name, Adresse und Tag wurden ANGENOMMEN und
//  gespeichert ; Uhrzeit, Kunde, A-Nr und Personal verweigert, und
//  « 🗑 Baustelle » ebenfalls — zurück blieb eine leere Zeile, die sich nicht
//  mehr löschen ließ. Jetzt : addB, addForDay, setTitle (Name), setAddr
//  (Adresse), toggleDay (Tag) und delB verweigern im gesperrten Monat, bevor
//  irgendetwas geschrieben wird.
//  Gespielt werden die ECHTEN Helfer aus App.jsx (kastenTage / kastenSperrt /
//  wocheSperrt / kastenUrteil), aus dem Quelltext geschnitten.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

/** Der Körper einer `const name=(…)=>{…}`-Geste bis zum ersten Schreiben (mut / updateWeek / setStammdaten). */
function vorDemSchreiben(name) {
  const i = APP.indexOf(`const ${name}=`);
  expect(i, name).toBeGreaterThan(-1);
  const rest = APP.slice(i);
  const w = rest.search(/\bmut\(|updateWeek\(|setStammdaten\(|loeschLaeuft\.current\.add/);
  expect(w, `${name} schreibt`).toBeGreaterThan(-1);
  return rest.slice(0, w);
}

/** Die vier Helfer, aus der Quelle — mit einer Woche, deren Tage 0–5 im Oktober (zu) und 6 im November liegen. */
function helfer(week, gesperrt) {
  const zeile = APP.split("\n").find((l) => l.includes("const kastenTage=(bi)=>"));
  const code = zeile.slice(zeile.indexOf("const kastenTage="));
  const toasts = [];
  const f = new Function("week", "tagGesperrt", "monatSperrt", "monatUrteil", "tagGeplant",
    code + "\nreturn { kastenTage, kastenUrteil, kastenSperrt, wocheSperrt };");
  const tagGesperrt = (d) => gesperrt.includes(d);
  const monatSperrt = (d) => { if (!tagGesperrt(d)) return false; toasts.push(d); return true; };
  const monatUrteil = (d) => (tagGesperrt(d) ? "Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich." : "");
  const tagGeplant = (D) => !!(D && D.uhrzeit);
  return { ...f(week, tagGesperrt, monatSperrt, monatUrteil, tagGeplant), toasts };
}
const leer = () => ({ titles: Array(7).fill(""), days: Array.from({ length: 7 }, () => ({})), pers: [] });

describe("r35 W1 · jede Plan-Geste prüft die Monatssperre vor dem Schreiben", () => {
  for (const [geste, probe] of [
    ["addB", /wocheSperrt\(\)/],
    ["addForDay", /monatSperrt\(d\)/],
    ["setTitle", /kastenSperrt\(bi\)/],
    ["setAddr", /kastenSperrt\(bi\)/],
    ["toggleDay", /monatSperrt\(d\)/],
    ["delB", /planMonatsStopp\(/],
  ]) {
    it(`${geste} : die Sperre steht VOR dem ersten Schreiben`, () => {
      expect(vorDemSchreiben(geste)).toMatch(probe);
    });
  }

  it("Name und Adresse : der Schirm sagt es vorher (readOnly + Motiv, Adresse urteilt mit kastenUrteil)", () => {
    // 30.10.2026 · 06-K3 : le motif du mois clos garde la priorité ; sinon le lecteur lit pourquoi.
    expect(APP).toContain("readOnly={nurLesen||!!kastenUrteil(bi)} title={kastenUrteil(bi)||(nurLesen?tt(NUR_LESEN_PLAN):undefined)}");
    expect(APP).toContain('ankerName="kasten-adresse" value={b.addr||""} pruefen={()=>kastenUrteil(bi)}');
  });

  it("die Helfer : gesperrte Woche → + Baustelle, Name, Adresse verweigert (mit Toast) ; offene → durch", () => {
    const b = leer(); b.titles[2] = "Mannheim"; b.days[2] = { uhrzeit: "07:00-15:00" };
    const week = { blocks: [b, leer()] };
    const zu = helfer(week, [0, 1, 2, 3, 4, 5]);
    expect(zu.wocheSperrt()).toBe(true);
    expect(zu.kastenSperrt(0)).toBe(true);           // Tag 2 geplant, Oktober zu
    expect(zu.kastenSperrt(1)).toBe(true);           // leerer Kasten : die ganze Woche zählt
    expect(zu.kastenUrteil(0)).toMatch(/Monat abgeschlossen/);
    expect(zu.toasts.length).toBe(3);
    const auf = helfer(week, []);
    expect(auf.wocheSperrt()).toBe(false);
    expect(auf.kastenSperrt(0)).toBe(false);
    expect(auf.kastenUrteil(1)).toBe("");
    expect(auf.toasts).toEqual([]);
  });

  it("ein Kasten nur auf offenen Tagen bleibt bearbeitbar, auch wenn die Woche einen gesperrten Tag hat", () => {
    const b = leer(); b.titles[6] = "Nord"; b.days[6] = { uhrzeit: "07:00-15:00" };
    const h = helfer({ blocks: [b] }, [0, 1, 2, 3, 4, 5]);
    expect(h.kastenSperrt(0)).toBe(false);
    expect(h.wocheSperrt()).toBe(true);              // aber kein neuer Kasten in dieser Woche (delB sperrt ihn auch)
  });
});
