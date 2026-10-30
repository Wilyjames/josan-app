// ============================================================
//  K3-MA-AU-2 (Audit 30.10.2026) — la liste « Anträge » du Mitarbeiter :
//  02-M1 zurückziehen, 02-M2 Grund/Rückfrage sichtbar, 02-K1 Status-Wort,
//  02-K2 « Bis » min={von}, 02-K4 Formular ohne Pop-up. Rouge sur c051df0b0
//  (ni règle, ni porte, ni geste), vert après.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import * as repo from "../repository.js";
import * as liste from "../maAntragListe.js";
import { aktionLabel } from "../../verlauf/aktionen.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const K = repo.ABWESENHEIT_KEY;
const schreibe = async (l) => { await sSet(K, l); return true; };
const urlaub = (id, extra = {}) => ({ id, typ: "urlaub", name: "Anna Arndt", status: "eingereicht",
  von: "2026-11-10", bis: "2026-11-12", ...extra });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(K, []);
});

describe("02-M1 · die Tür zurueckziehen (relit, juge, écrit)", () => {
  it("sein offener Antrag wird storniert, mit Grund und Stempel; der fremde bleibt", async () => {
    await sSet(K, [urlaub("u1"), urlaub("u2", { name: "Bert Brandt" })]);
    expect(typeof repo.abwesenheitTor.zurueckziehen).toBe("function");
    const r = await repo.abwesenheitTor.zurueckziehen({ id: "u1", akteur: "Anna Arndt",
      jetzt: "2026-10-30T16:00:00.000Z", schreibe });
    expect(r.ok).toBe(true);
    const l = await sGet(K, []);
    expect(l.find((a) => a.id === "u1")).toMatchObject({ status: "storniert",
      grund: "Vom Mitarbeiter zurückgezogen", entschieden: "2026-10-30T16:00:00.000Z",
      zurueckgezogen: { am: "2026-10-30T16:00:00.000Z", von: "Anna Arndt" } });
    expect(l.find((a) => a.id === "u2").status).toBe("eingereicht");
  });
  it("Rückfrage ist zurückziehbar; entschieden (genehmigt, abgelehnt, in Prüfung, storniert) nicht", async () => {
    expect(liste.maDarfZurueckziehen(urlaub("a", { status: "rueckfrage" }))).toBe(true);
    for (const status of ["genehmigt", "abgelehnt", "in_pruefung", "storniert"])
      expect(liste.maDarfZurueckziehen(urlaub("a", { status })), status).toBe(false);
  });
  it("inzwischen genehmigt (Liste am Schirm veraltet) : nichts geschrieben, deutscher Grund", async () => {
    await sSet(K, [urlaub("u1", { status: "genehmigt" })]);
    const w = vi.fn(schreibe);
    const r = await repo.abwesenheitTor.zurueckziehen({ id: "u1", akteur: "Anna Arndt", schreibe: w });
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/schon entschieden/);
    expect(w).not.toHaveBeenCalled();
    expect((await sGet(K, []))[0].status).toBe("genehmigt");
  });
  it("unbekannte Kennung : nichts geschrieben", async () => {
    const w = vi.fn(schreibe);
    const r = await repo.abwesenheitTor.zurueckziehen({ id: "x", schreibe: w });
    expect(r.ok).toBe(false);
    expect(w).not.toHaveBeenCalled();
  });
  it("der Verlauf-Code hat ein deutsches Label", () => {
    expect(aktionLabel("antrag_zurueckgezogen")).toBe("Antrag vom Mitarbeiter zurückgezogen");
  });
});

describe("02-M2 · Grund und Rückfrage", () => {
  it("bei abgelehnt, rueckfrage, storniert steht der Grund; sonst nicht", () => {
    for (const status of ["abgelehnt", "rueckfrage", "storniert"])
      expect(liste.maGrundText(urlaub("a", { status, grund: " Zu viele im Team " })), status).toBe("Zu viele im Team");
    expect(liste.maGrundText(urlaub("a", { status: "genehmigt", grund: "x" }))).toBe("");
  });
  it("MaAntraege trägt MaAntragAktionen, und « Antworten » öffnet den Chat zur Disposition", () => {
    expect(APP).toMatch(/<MaAntragAktionen antrag=\{a\}[^>]*zumChat=\{zumChat\}/);
    expect(APP).toMatch(/zumChat=\{\(\)=>\{setChatStart\(\{seg:"dispo"[^}]*\}\);setTab\("chat"\);\}\}/);
    expect(APP).toMatch(/<MaChat [^>]*start=\{chatStart\}/);
    expect(APP).toMatch(/useEffect\(\(\)=>\{if\(start&&start\.seg==="dispo"\)setSeg\("dispo"\);\},\[start\]\)/);
    expect(APP).toMatch(/useEffect\(\(\)=>\{if\(tab!=="chat"\)setChatStart\(null\);\},\[tab\]\)/);   // Hinweis K3-PRÜFER-H : einmalig
  });
});

describe("02-K1 · Status-Chip sagt Wörter", () => {
  it("jeder Status hat ein Wort, keins ist ein Maschinenwort", () => {
    expect(liste.maStatusWort("in_pruefung")).toBe("In Prüfung");
    expect(liste.maStatusWort("eingereicht")).toBe("Eingereicht");
    expect(liste.maStatusWort("storniert")).toBe("Storniert");
    expect(liste.maStatusWort("rueckfrage")).toBe("Rückfrage");
    expect(liste.maStatusWort("neu_art")).toBe("Neu art");
    expect(liste.maStatusWort("")).toBe("—");
  });
  it("der Chip in MaAntraege nimmt maStatusWort", () => {
    expect(APP).toContain('<span className={"st-chip "+a.status} data-testid="ma-antrag-status">{tt(maStatusWort(a.status))}</span>');
    expect(APP).not.toContain('{tt(a.status==="rueckfrage"?"Rückfrage":a.status)}');
  });
});

describe("02-K2 · « Bis » hat min={von}", () => {
  it("Urlaub und Krankmeldung im MA-Formular", () => {
    expect(APP).toContain('{tt("Bis")}</label><DatumFeld className="inp" value={bis} min={von||undefined}');
    expect(APP).toContain('{tt("Bis (voraussichtlich)")}</label><DatumFeld className="inp" value={bis} min={von||undefined}');
  });
});

describe("02-K4 · Formular ohne Pop-up", () => {
  it("Fenster offen : geschrieben, keine Meldung", () => {
    const doc = { write: vi.fn(), close: vi.fn() };
    const r = liste.formularAusgeben("<p>x</p>", { oeffnen: () => ({ document: doc }), herunterladen: vi.fn() });
    expect(r.weg).toBe("fenster");
    expect(doc.write).toHaveBeenCalledWith("<p>x</p>");
  });
  it("window.open gibt null (WebView/PWA) : Datei herunterladen und sagen", () => {
    const dl = vi.fn();
    const r = liste.formularAusgeben("<p>x</p>", { oeffnen: () => null, herunterladen: dl });
    expect(r.weg).toBe("datei");
    expect(dl).toHaveBeenCalledWith("Urlaubsantrag.html", "<p>x</p>", "text/html");
    expect(r.meldung).toMatch(/als Datei heruntergeladen/);
  });
  it("auch der Download scheitert : eine Meldung, nie Stille", () => {
    const r = liste.formularAusgeben("<p>x</p>", { oeffnen: () => { throw new Error("blockiert"); },
      herunterladen: () => { throw new Error("nein"); } });
    expect(r.weg).toBe("fehler");
    expect(r.meldung).toMatch(/weder geöffnet noch heruntergeladen/);
  });
  it("der Knopf im Formular nimmt formularAusgeben und zeigt die Meldung", () => {
    expect(APP).not.toContain('const w2=window.open("","_blank");if(w2){');
    expect(APP).toMatch(/formularAusgeben\(html,\{oeffnen:[^}]*herunterladen:downloadText\}\);if\(aus\.meldung\)setFehler\(tt\(aus\.meldung\)\)/);
  });
});
