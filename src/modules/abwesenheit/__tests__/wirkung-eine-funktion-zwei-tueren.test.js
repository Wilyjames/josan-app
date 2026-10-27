// ============================================================
//  27.10.2026 — KOORDINATOR : « Abwesenheit aus der Zeiterfassung muss
//  dieselben Wirkungen auslösen wie der Telefon-Antrag (urlaubGenehmigtWirkung
//  / krankImUrlaubWirkung / MA-Nachricht) — eine gemeinsame Funktion, beide
//  Pfade rufen sie, idempotent. »
//
//  Gemessen vorher : die Wirkungen lebten als Closures in App.jsx ; die
//  Zeiterfassung (`zeitbefundRepository.abwesenheitEintragen`) löste keine
//  aus — ein dort erfasster Urlaub verließ das Konto nicht, niemand erfuhr
//  « krank im Urlaub », der Mitarbeiter bekam keine Nachricht.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { abwesenheitGenehmigtWirkungen } from "../wirkung.js";

const MA = { id: "ma-wirkung", name: "Muster, Max", sprache: "de" };
const DATA = { stammdaten: { mitarbeiter: [MA] }, weeks: [] };
const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const warten = () => new Promise((r) => setTimeout(r, 30));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null);
  _resetDemo();
});

/** Un hôte : il garde les messages comme App les garde (setter qui reçoit la liste). */
function hote() {
  const h = { msgs: [], toasts: [] };
  h.setMsgs = (n) => { h.msgs = n; };
  h.toast = (t, art) => h.toasts.push([t, art]);
  return h;
}

describe("eine Funktion, zwei Türen — die Wirkungen einer genehmigten Abwesenheit", () => {
  it("Urlaub : vom Konto abgezogen, der Mitarbeiter benachrichtigt", async () => {
    const h = hote();
    const a = { id: "antrag-u1", typ: "urlaub", name: MA.name, von: "2026-11-02", bis: "2026-11-04", status: "genehmigt" };
    abwesenheitGenehmigtWirkungen(a, { data: DATA, antraege: [a], drole: "lohn", toast: h.toast, msgs: h.msgs, setMsgs: h.setMsgs });
    await warten();
    const konto = (await verwaltungRepository.uebersicht()).urlaubKonto[MA.id];
    expect(konto.genommen).toBe(3);
    expect(h.msgs).toHaveLength(1);
    expect(h.msgs[0]).toMatchObject({ id: "abw-erfasst:antrag-u1", maId: MA.id, rd: false });
  });

  it("idempotent : beide Türen für dasselbe Antrag — einmal abgezogen, eine Nachricht", async () => {
    const h = hote();
    const a = { id: "antrag-u2", typ: "urlaub", name: MA.name, von: "2026-11-02", bis: "2026-11-04", status: "genehmigt" };
    for (let i = 0; i < 2; i++) {
      abwesenheitGenehmigtWirkungen(a, { data: DATA, antraege: [a], drole: "lohn", toast: h.toast, msgs: h.msgs, setMsgs: h.setMsgs });
      await warten();
    }
    expect((await verwaltungRepository.uebersicht()).urlaubKonto[MA.id].genommen).toBe(3);
    expect(h.msgs).toHaveLength(1);
  });

  it("Krank im genehmigten Urlaub : Verwaltung und Lohn werden benachrichtigt, je einmal", async () => {
    const h = hote();
    const urlaub = { id: "antrag-u3", typ: "urlaub", name: MA.name, von: "2026-11-02", bis: "2026-11-06", status: "genehmigt" };
    const krank = { id: "antrag-k1", typ: "krank", name: MA.name, von: "2026-11-04", bis: "2026-11-04", status: "genehmigt" };
    for (let i = 0; i < 2; i++) {
      abwesenheitGenehmigtWirkungen(krank, { data: DATA, antraege: [urlaub, krank], drole: "einsatzleiter", toast: h.toast, msgs: h.msgs, setMsgs: h.setMsgs });
      await warten();
    }
    for (const rolle of ["verwaltung", "lohn"]) {
      const n = (await notificationsRepository.list({ art: "dispo", drole: rolle }))
        .filter((x) => x.id === `krank-im-urlaub:${rolle}:antrag-k1`);
      expect(n, rolle).toHaveLength(1);
    }
    expect(h.msgs).toHaveLength(1);
  });

  it("die Zeiterfassung ruft die Wirkungen nach der Tür, und alle Gastgeber geben sie mit", () => {
    expect(lies("src/modules/zeitbefund/components/Zeiterfassung.jsx"))
      .toMatch(/if \(e && e\.id && nachAbwesenheit\) nachAbwesenheit\(e\);/);
    const app = lies("src/legacy/App.jsx");
    expect(app.split("nachAbwesenheit={(e)=>abwesenheitGenehmigtWirkungen(e,").length - 1,
      "Durchführung, Lohn (Woche), Lohn (Monat)").toBe(3);
    expect(lies("src/modules/ln/components/LnManagementView.jsx"))
      .toMatch(/nachAbwesenheit=\{\(e\) => abwesenheitGenehmigtWirkungen\(e,/);
  });

  it("der Telefon-Antrag ruft dieselbe Funktion — die Closures sind nur noch Weiterleitungen", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toMatch(/if\(sofort\)abwesenheitGenehmigtWirkungen\(neu,/);
    expect(app).toContain("const urlaubGenehmigtWirkung=(a)=>urlaubWirkungGeteilt(a,{data,drole,toast});");
    expect(app).toContain("const krankImUrlaubWirkung=(a)=>krankWirkungGeteilt(a,{antraege,toast});");
    expect(app, "kein zweiter Körper in App.jsx").not.toContain("verwaltungRepository.urlaubVerbuchen({maId:m.id");
  });
});
