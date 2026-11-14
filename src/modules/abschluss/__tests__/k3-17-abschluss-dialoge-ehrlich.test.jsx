// ============================================================
//  30.10.2026 · Bereich 17 (Business-Audit), Befunde 17-M1, 17-M2, 17-M3 —
//  die Abschluss-Dialoge sagen, was der Code tut ; « trotzdem » braucht einen Grund.
//  ① die reinen Funktionen (dialogTexte.js) ; ② der Schirm benutzt sie, und die
//  alten falschen Sätze stehen nicht mehr in ihm ; ③ das Depot hält den Grund.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { wiederOeffnenText, grundBeiErzwungen, schliessenNotiz } from "../dialogTexte.js";
import { schreibRollen, DROLE_LABEL } from "../../../lib/roles.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const SRC = readFileSync(join(HIER, "..", "components", "MonatsAbschluss.jsx"), "utf8");
const REPO = readFileSync(join(HIER, "..", "repository.js"), "utf8");
const schliessenKoerper = SRC.slice(SRC.indexOf("const schliessen = async"), SRC.indexOf("const oeffnen = async"));
const oeffnenKoerper = SRC.slice(SRC.indexOf("const oeffnen = async"), SRC.indexOf("const oeffnen = async") + 900);

describe("17-M1 · wer wieder öffnen kann, steht im Dialog — aus der wirklichen Rechte-Liste", () => {
  it("der Text nennt die Profile von schreibRollen('abschluss'), im Standard auch die Lohnbuchhaltung", () => {
    const namen = schreibRollen("abschluss", null).map((r) => DROLE_LABEL[r] || r);
    const text = wiederOeffnenText(namen);
    for (const n of namen) expect(text).toContain(n);
    expect(text).not.toMatch(/nur die Geschäftsführung/);
  });
  it("eine Überschreibung der Liste ändert den Text mit", () => {
    expect(wiederOeffnenText(["Geschäftsführung"])).toContain("Geschäftsführung");
    expect(wiederOeffnenText([])).toMatch(/Recht zum Monatsabschluss/);
  });
  it("der Schirm benutzt die Funktion, der falsche Satz ist weg", () => {
    expect(SRC).not.toMatch(/nur die Geschäftsführung kann den Monat wieder öffnen/);
    expect(schliessenKoerper).toMatch(/wiederOeffnenText\(schreibRollen\("abschluss", schreibRechte\)/);
  });
});

describe("17-M2 · der Öffnen-Dialog verspricht nur, was das Depot meldet", () => {
  it("kein « der Mitarbeiter wird benachrichtigt » mehr ; genannt sind die beiden Empfänger des Depots", () => {
    expect(oeffnenKoerper).not.toMatch(/der Mitarbeiter wird benachrichtigt/);
    expect(oeffnenKoerper).toMatch(/Geschäftsführung und Lohnbuchhaltung werden benachrichtigt/);
    expect(REPO).toMatch(/LOHN_GLOCKE_AUS = Object\.freeze\(\["dispo:chefin", "dispo:lohn"\]\)/); expect(REPO).toMatch(/for \(const an of lohnGlocke\(\)\)/);   // D1 (13.11) : sous AUS de lohn:glocken_nur_lohn, toujours chefin + lohn (ligne remplacée)
  });
  it("der Anfang des Satzes bleibt (seiten-abdeckung zitiert ihn)", () => {
    expect(oeffnenKoerper).toContain("Die Stunden und Sätze dieses Monats werden wieder änderbar. Der Vorgang ste");
  });
});

describe("17-M3 · « Trotzdem schließen » nur mit Grund", () => {
  it("die Frage verlangt bei erzwungen einen Pflichtgrund, sonst nicht", () => {
    expect(grundBeiErzwungen(true).eingabe).toMatchObject({ pflicht: true });
    expect(grundBeiErzwungen(false)).toEqual({});
  });
  it("die Antwort : ohne Grund wird nicht geschlossen, mit Grund geht er als Notiz", () => {
    expect(schliessenNotiz({ ok: true, text: "  Ist-Zeiten kommen nach  " }, true)).toBe("Ist-Zeiten kommen nach");
    expect(schliessenNotiz({ ok: true, text: "   " }, true)).toBe(false);
    expect(schliessenNotiz({ ok: false, text: "" }, true)).toBe(false);
    expect(schliessenNotiz(true, true)).toBe(false);
    expect(schliessenNotiz(true, false)).toBe(null);
    expect(schliessenNotiz(false, false)).toBe(false);
  });
  it("der Schirm fragt mit grundBeiErzwungen und gibt die Notiz an schliessen", () => {
    expect(schliessenKoerper).toMatch(/grundBeiErzwungen\(erzwungen\)/);
    expect(schliessenKoerper).toMatch(/schliessenNotiz\(ja, erzwungen\)/);
    expect(schliessenKoerper).toMatch(/notiz[,:]/);
    // die Frage steht weiter VOR der Schreibung
    expect(schliessenKoerper.indexOf("frage(")).toBeLessThan(schliessenKoerper.indexOf("abschlussRepository.schliessen"));
  });

  describe("das Depot hält den Grund fest (notiz → Abschluss und Verlauf)", () => {
    beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
    it("schliessen({ erzwungen, notiz }) speichert den Grund", async () => {
      const r = await abschlussRepository.schliessen({ monat: "2026-08", akteur: "Erfunden", rolle: "master",
        erzwungen: true, notiz: "Ist-Zeiten kommen nach", schnappschuss: { offenBeimSchliessen: 2 } });
      expect(r.notiz).toBe("Ist-Zeiten kommen nach");
      expect(r.erzwungen).toBe(true);
    }, 60000); // K4-PRÜFER-SG : unter Last > 20 s (Depot-Import kalt)
  });
});
