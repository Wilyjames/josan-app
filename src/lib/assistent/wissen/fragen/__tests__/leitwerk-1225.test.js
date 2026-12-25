// Z1 · 25.12.2026 — 35 Fragen gegen die Schirme gelesen, sieben antworteten daneben. Erfundene Namen ; heute ist der 16.12.2026.
import { describe, it, expect, vi } from "vitest";
import { frag, jede, id, text, mit } from "./hilfe-neu-1224.js";
import { tagesberichte, vertretungsplan } from "./welt-koordination.js";
import { quellenSchluessel } from "../index.js";
import { LESER } from "../leser/index.js";
import { nurAmSchirm } from "../../../../../modules/assistent/voll1224/verwaltungSaetze1225.js";
import { teamKennzahlen } from "../../../../../modules/tagesbericht/logic.js";

let karte = {}; vi.mock("../../../../schalterKarte.js", async (o) => { const m = await o(); return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), ...karte }), schalterAn: (d) => ({ ...m.readFromKarte(), ...karte })[d] === "an" }; });

describe("Tagesberichte : die Zahl des Leitwerks", () => {
  jede("chefin", [
    ["Wie viele Tagesberichte fehlen im Dezember?", "koo-f22", "Dezember 2026: 3 Tagesberichte fehlen, bei 2 Personen. 1 davon ist überfällig, 2 noch von heute."],
    ["Wer hat seinen Tagesbericht heute nicht geschrieben?", "koo-f22", "Bei 3 Personen fehlt der Tagesbericht noch".replace("3", "2")],
    ["Wie hoch ist die Erfassungsquote?", "koo-f22", "Erfassungsquote: 83 %."],
    ["wer hat noch keinen tagesbericht abgegeben", "koo-f22", "fehlt der Tagesbericht noch"],
    ["Bei wem fehlen diese Woche Tagesberichte?", "koo-f22", "KW 51"],
  ]);
  it("nicht gelesen ist nie « alles geschrieben » ; nichts fällig ist nicht « geschrieben »", () => {
    const f = "Wie viele Tagesberichte fehlen im Dezember?"; expect(frag("chefin", f, mit("tagesberichte", null)).antwort.gemessen).toBe(false);
    expect(text(frag("chefin", f, mit("tagesberichte", tagesberichte([], 0))))).toContain("Es ist kein Tagesbericht fällig."); expect(text(frag("chefin", f, mit("tagesberichte", tagesberichte([{ name: "Muster Büro", offen: 0, offeneTage: [] }], 3))))).toContain("Alle Tagesberichte sind geschrieben.");
  });
  it("nur die Leitung ; der eigene Bericht und « schreib … » bleiben, wo sie waren", () => {
    const L = LESER["koo-f22"]; expect(["chefin", "master"].every(L.darf)).toBe(true); expect(["qm", "lohn", "teamleiter"].some(L.darf)).toBe(false);
    for (const t of ["Fehlt mein Tagesbericht?", "Schreib meinen Tagesbericht", "Erinnere alle an den Tagesbericht"]) expect(id(frag("chefin", t)), t).not.toBe("koo-f22");
  });
  it("die Zeit der Frage steht im Schlüssel der Quelle ; offen zählt heute mit, wie im Leitwerk", () => {
    expect(quellenSchluessel("tagesberichte", { text: "", zeit: { heute: "2026-12-16", genannt: "monat", monat: "2026-12" } })).toBe("tagesberichte|2026-12-01|2026-12-31");
    const g = teamKennzahlen({ personen: [{ profil_id: "p1", tage: [], funktionen: [{ gueltig_ab: "2026-12-14" }] }] }, "2026-12-14", "2026-12-20", "2026-12-16").gesamt; expect(g.offen).toBeGreaterThanOrEqual(2);
  });
});
describe("Vertretung und Abläufe : was das Leitwerk zeigt", () => {
  jede("chefin", [
    ["Welche Funktion ist nicht gedeckt?", "koo-f23", "1 Tag ist ungedeckt, bei 1 Funktion. An 1 Tag vertritt jemand."], ["Wer vertritt Material?", "koo-f23", "1 Tag ist ungedeckt"], ["Wer trägt die Funktion Einsatzleitung diese Woche?", "koo-f23", "Einsatzleitung ist gedeckt."],
    ["Welche Abläufe laufen gerade?", "koo-f24", "1 Ablauf läuft gerade."], ["Welche Weitergaben warten?", "koo-f24", "2 Weitergaben warten."], ["Was hat das Netz heute automatisch erledigt?", "koo-f24", "Heute automatisch erledigt: 6."],
  ]);
  it("die Zeilen nennen Funktion, Tag und Person ; ein ungedeckter Tag von gestern zählt nicht mehr", () => {
    const t = text(frag("chefin", "Welche Funktion ist nicht gedeckt?")); expect(t).toContain("Material: niemand, Donnerstag, 17.12.2026"); expect(t).toContain("Material: vertreten von Probe Lohn, Mittwoch, 16.12.2026"); expect(text(frag("chefin", "Wer trägt die Funktion Einsatzleitung diese Woche?"))).toContain("Einsatzleitung: Muster Büro");
    expect(text(frag("chefin", "Welche Funktion ist nicht gedeckt?", mit("vertretungsplan", vertretungsplan({ "2026-12-14": { art: "ungedeckt", wer: "" }, "2026-12-17": { art: "gehalten", wer: "Beispiel Leitung" } }))))).toContain("Jede Funktion ist gedeckt.");
  });
  it("nicht gelesen ist nie « gedeckt » und nie « läuft nichts »", () => { expect(frag("chefin", "Welche Funktion ist nicht gedeckt?", mit("vertretungsplan", null)).antwort.gemessen).toBe(false); expect(frag("chefin", "Welche Abläufe laufen gerade?", mit("netzAblaeufe", null)).antwort.gemessen).toBe(false); });
  it("Ersatz für eine Schicht und ablaufende Nachweise bleiben bei ihrem Leser", () => { for (const t of ["Wer kann morgen für Max Muster einspringen?", "Welche Nachweise laufen bald ab?", "Wer hat die Funktion 150?", "Welche Schicht ist nicht gedeckt?"]) expect(["koo-f23", "koo-f24"], t).not.toContain(id(frag("chefin", t))); });
});
describe("Sätze, die neben ihrem Schirm landeten", () => {
  jede("chefin", [
    ["Was fehlt für das Audit?", "qm-f5", "Ein Prüfer würde"], ["Welche Lücken hat das Audit noch?", "qm-f5", "Ein Prüfer würde"],
    ["Wann muss welches Fahrzeug zum TÜV?", "fz-f3", "TÜV"], ["Welches LV-Budget ist fast ausgeschöpft?", "pro-f14", "Projekt"], ["Wie viele Abwesenheiten sind ungeklärt?", "pers-f6", "Antr"],
  ]);
  jede("chefin", [["Welche Maßnahmen laufen noch?", "qm-f12", "Maßnahme ist offen"], ["Wie viele Erste-Hilfe-Einträge gibt es im Verbandbuch?", "qm-f10", "Arbeitsunf"], ["Wer hat Schreibrechte für den Lohn?", "nb-f13", "bearbeiten"]]);
  it("« Wie viele … im Verbandbuch? » ist eine Frage der Leitung, « Unfall … bearbeitet » bleibt am Schirm", () => {
    const K = (drole) => ({ kontext: { drole } }); expect(nurAmSchirm("Wie viele Erste-Hilfe-Einträge gibt es im Verbandbuch?", K("chefin"))).toBe(null); expect(nurAmSchirm("Wie viele Einträge gibt es im Verbandbuch?", K("verwaltung"))).toBeTruthy();
    expect(nurAmSchirm("Der Unfall von gestern ist bearbeitet", K("chefin")).kopf).toContain("Verbandbuch");
  });
  jede("master", [["Gibt es Fehler in der App?", "sys-f1", ""]]);
  jede("chefin", [["Welche Stammdaten fehlen bei einem Mitarbeiter?", "pers-f15", "fehlen Pflichtangaben in der Akte"]]);
  jede("chefin", [["Wie viele Stunden hat ein Vollzeitvertrag?", "koo-f7", "168 Stunden im Monat"], ["Welches Kundenlogo fehlt?", "koo-f7", "Ein Logo je Kunde führt die App nicht"], ["Welche Aufträge habe ich verschickt?", "plan-f24", "Schicht"], ["Welche Aufträge sind schon verschickt?", "plan-f24", "Schicht"]]);
  it("der Vertrag einer Person und verschickte Rechnungen bleiben bei ihrem Leser", () => { for (const t of ["Wie viele Stunden hat Max Muster im Vertrag?", "Wer hat einen Vollzeitvertrag?"]) expect(id(frag("chefin", t)), t).not.toBe("koo-f7"); expect(id(frag("chefin", "Welche Rechnungen sind verschickt?"))).not.toBe("plan-f24"); });
  it("höchstens planbare Stunden : was in den Stammdaten eingestellt ist", () => {
    const f = "Wie viele Stunden pro Woche darf jemand höchstens geplant werden?"; karte = {}; expect(id(frag("chefin", f))).toBe("plan-f48"); expect(text(frag("chefin", f))).toContain("Die Planung nach Vertrag ist aus");
    karte = { "planung:vertrag_kontingent_1119": "an", "planung:vertrag_kontingent_sperre_1119": "an", "planung:vertrag_kontingent_durchgehend_1120": "an", "planung:vertrag_kontingent_toleranz_1120": 10 };
    const t = text(frag("chefin", f)); expect(t).toContain("Höchstens die Stunden des Vertrags plus 10 %. Darüber sperrt die App"); expect(t).toContain("geplant werden dürfen 44 Std.");
    karte["planung:vertrag_kontingent_sperre_1119"] = "aus"; expect(text(frag("chefin", f))).toContain("Darüber warnt die App nur"); karte = {};
  });
  it("eine Person oder ein Tag bleibt bei ihrem Leser", () => { for (const t of ["Wie viele Stunden darf Max Muster maximal arbeiten?", "Wie viele Stunden ist Max Muster diese Woche geplant?", "Wann ist das nächste Audit?", "Was hat das Audit ergeben?"]) expect(["plan-f48", "qm-f5"], t).not.toContain(id(frag("chefin", t))); });
});
