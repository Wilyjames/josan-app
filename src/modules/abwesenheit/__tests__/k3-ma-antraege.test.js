// ============================================================
//  K3-MA-AU-2 (Audit 30.10.2026) — la liste « Anträge » du Mitarbeiter.
//  RÉÉCRIT sur le gel 39 (e0744362ca) : il ne reste de la source que ce que
//  le gel n'a pas. 02-K1 (mot du statut) est porté par LA table de la maison
//  modules/gemeinsam/statusWort.js, et 02-M1 (zurückziehen) par la porte
//  `abwesenheitTor.zurueckziehen` + MaAntragZurueckziehen.jsx — tous deux
//  prouvés par leurs propres bancs. Restent ici :
//   · 02-M2 le motif et « Antworten » ; · 02-K2 « Bis » min={von} ;
//   · 02-K4 le formulaire sans pop-up.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import * as liste from "../maAntragListe.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("02-M2 · Grund und Rückfrage", () => {
  const a = { id: "u1", typ: "urlaub", status: "eingereicht", grund: "Familienfeier" };
  it("bei abgelehnt, rueckfrage, storniert steht der Grund; sonst nicht", () => {
    expect(liste.maGrundText({ ...a, status: "abgelehnt", grund: "Betriebsurlaub" })).toBe("Betriebsurlaub");
    expect(liste.maGrundText({ ...a, status: "rueckfrage", grund: "Welche Tage?" })).toBe("Welche Tage?");
    expect(liste.maGrundText({ ...a, status: "eingereicht" })).toBe("");
    expect(liste.maGrundText({ ...a, status: "genehmigt" })).toBe("");
    expect(liste.maGrundText(null)).toBe("");
  });
  it("storniert : le motif de la reprise (zurueckGrund de la porte du gel), pas celui de la demande", () => {
    expect(liste.maGrundText({ ...a, status: "storniert", zurueckGrund: "Doch gearbeitet" })).toBe("Doch gearbeitet");
    expect(liste.maGrundText({ ...a, status: "storniert" })).toBe("Familienfeier");
  });
  it("MaAntraege trägt MaAntragAktionen, und « Antworten » öffnet den Chat zur Disposition", () => {
    expect(APP).toMatch(/<MaAntragAktionen antrag=\{a\}[^>]*zumChat=\{zumChat\}/);
    expect(APP).toMatch(/zumChat=\{\(\)=>\{setChatStart\(\{seg:"dispo"[^}]*\}\);setTab\("chat"\);\}\}/);
    expect(APP).toMatch(/<MaChat [^>]*start=\{chatStart\}/);
    expect(APP).toMatch(/useEffect\(\(\)=>\{if\(start&&start\.seg==="dispo"\)setSeg\("dispo"\);\},\[start\]\)/);
    expect(APP).toMatch(/useEffect\(\(\)=>\{if\(tab!=="chat"\)setChatStart\(null\);\},\[tab\]\)/);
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
    expect(r.meldung).toBe("");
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
