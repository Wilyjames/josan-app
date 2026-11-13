import "../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  30.10.2026 · K3-FIX-W1G-NOTFALL, Leerlauf-Paket `fix/k3-ma-start-rest`
//  (Audit 01-B9, 01-B11, 01-B12 ; 01-B4 als FRAGE im RENDU).
//   ① 01-B9  : Ist-Zeit mit dem Datum gemessen — die Nacht der Zeitumstellung
//              ist kein „offen“ mehr (Plan 495 = Ist 495) ;
//   ② 01-B11 : die vier MA-Meldungen bauen auf dem frischen Stand auf
//              (`setMsgs(p=>…)`), nicht auf der Closure `[...msgs,…]` ;
//   ③ 01-B12 : die Schale sagt, dass die App lädt (role=status).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { netMinutes } from "../../lib/lohn.js";
import { dayDate } from "../../lib/dates.js";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();
const Z = APP.split("\n");
const zeileMit = (s) => Z.findIndex((l) => l.includes(s));

describe("① 01-B9 — Ist-Zeit in der Nacht der Zeitumstellung", () => {
  it("saveIst misst mit dem Tag der Schicht", () => {
    const i = zeileMit("const saveIst=async(e,dd,von,bis)=>");
    expect(Z.slice(i, i + 4).join("\n")).toMatch(/const istN=netMinutes\(von,bis,dd\);/);
  });
  // Die Uhr der Bank kann UTC sein : die Umstellung gibt es nur in Berlin.
  const tzVorher = globalThis.process.env.TZ;
  afterEach(() => { if (tzVorher === undefined) delete globalThis.process.env.TZ; else globalThis.process.env.TZ = tzVorher; });
  it("die Rechnung: Plan und Ist gleich, ohne Datum 60 min daneben", () => {
    globalThis.process.env.TZ = "Europe/Berlin";
    const so = dayDate("2026-10-19", 5);   // Samstag 24.10.2026, 22:00–06:00 über die Umstellung (Berlin, 25.10. 03:00)
    const plan = netMinutes("22:00", "06:00", so);
    expect(netMinutes("22:00", "06:00", so)).toBe(plan);
    expect(plan).toBe(495);
    expect(netMinutes("22:00", "06:00")).toBe(450);
  });
});

describe("② 01-B11 — die MA-Meldungen verlieren einander nicht", () => {
  it("Problem, Absage, Notfall und Ablehnung schreiben mit dem Funktions-Update", () => {
    for (const s of ["text:`⚠ PROBLEM · ${prob.baustelle}", "text:`✋ ABSAGE · ${e.baustelle}", "text:`🚨 NOTFALL-STANDORT von ${name}", "text:`✕ ABGELEHNT · ${e2.baustelle}"]) {
      const i = zeileMit(s);
      expect(i, s).toBeGreaterThan(0);
      const umgebung = Z.slice(i - 1, i + 2).join("\n");
      expect(umgebung, s).not.toMatch(/setMsgs\(\[\.\.\.msgs/);
      expect(umgebung, s).toMatch(/setMsgs\(p=>\[\.\.\.\(p\|\|\[\]\),/);
    }
  });
});

describe("③ 01-B12 — die Schale zeigt den Ladehinweis", () => {
  it("role=status mit „Wird geladen …“ unter der Reiterleiste", () => {
    const q = readFileSync(new URL("../../ma/MaSchlank.jsx", import.meta.url), "utf8");
    const nav = q.indexOf("</nav>");
    expect(nav).toBeGreaterThan(0);
    expect(q.slice(nav)).toMatch(/role="status"[^>]*>\{tt\("Wird geladen …"\)\}/);
  });
});
