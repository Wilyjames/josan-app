// MA-2 · 23.12.2026 — INFO-STANDARD : was, seit wann, wer ist dran, was passiert sonst. Welt erfunden.
import { it, expect } from "vitest"; import fs from "node:fs";
import * as S from "../../modules/ma/infoSatz.js";
const J = new Date("2026-12-23T13:00:00Z"); const lies = (f) => fs.readFileSync(f, "utf8");
it("Zeiten : Ende der Schicht, auch über Mitternacht ; Meldezeit in Berliner Zeit ; Differenz zum Plan", () => {
  expect(S.istFehltSatz({ datum: "2026-12-18", von: "07:00", bis: "15:00" })).toBe("Deine Ist-Zeit fehlt seit Fr., 18.12., 15:00 Uhr. Bis du sie einträgst, zählt der Plan. Ist der Monat abgeschlossen, kannst du sie nicht mehr eintragen.");
  expect(S.schichtEnde("2026-12-31", "22:00", "06:00")).toBe("Fr., 01.01., 06:00 Uhr");
  expect(S.istPruefSatz({ seit: "2026-12-22T15:20:00Z", istMin: 525, planMin: 450 })).toBe("Gemeldet am 22.12. um 16:20 Uhr, 1:15 Std. mehr als geplant. Das Büro ist dran. Bis zur Prüfung zählt der Plan.");
  expect(S.istPruefSatz({ istMin: 450, planMin: 450 })).toBe("Das Büro ist dran. Bis zur Prüfung zählt der Plan."); });
it("Nachweis, PSA, Unterweisung, Meldung : Tage stimmen, Unbekanntes fällt weg", () => {
  expect(S.nachweisSatz("2026-12-01", J)).toBe("Seit 22 Tagen abgelaufen. Lade den neuen unten hoch."); expect(S.nachweisSatz("2027-01-08", J)).toBe("Kümmere dich bis Fr., 08.01. um den neuen.");
  expect(S.nachweisSatz("2027-08-30", J)).toBe(""); expect(S.nachweisSatz(null, J)).toBe(""); expect(S.nachweisSatz("2026-12-23", J)).toMatch(/nur noch heute/);
  expect(S.psaSatz("2026-12-21", J)).toMatch(/^Wartet seit 2 Tagen auf dich\./); expect(S.psaSatz("", J)).toMatch(/^Wartet auf dich\./);
  expect(S.unterweisungSatz("2026-11-02", J)).toMatch(/^Seit 51 Tagen abgelaufen/); expect(S.unterweisungSatz("2027-03-02", J)).toBe("");
  expect(S.meldungSatz({ typ: "nachmeldung", erstellt: "2026-12-23T13:50:00Z" })).toBe("Gesendet am 23.12. um 14:50 Uhr. Die Disposition ist dran. Der Tag zählt erst nach ihrer Freigabe.");
  expect(S.meldungSatz({ typ: "reklamation" })).toMatch(/^Die Lohnbuchhaltung ist dran/); expect(S.fehltTage(["2026-12-21", "2026-12-18"])).toBe("Mo., 21.12. und Fr., 18.12."); expect(S.fehltTage(["2026-12-21", "2026-12-18", "2026-12-17"])).toBe("Mo., 21.12. und 2 weitere"); });
it("die Schirme zeigen die Sätze", () => {
  const std = lies("src/modules/maDesign2/stunden/Stunden.jsx"); for (const f of ["istFehltSatz", "istPruefSatz", "fehltTage"]) expect(std).toMatch(new RegExp(`${f}\\(`));
  expect(std).toContain("Dein Urlaubsanspruch ist nicht eingetragen. Frag die Verwaltung im Team.");
  expect(lies("src/modules/maDesign2/plan/Plan.jsx")).toMatch(/lnFehltSatz\(/); expect(lies("src/modules/zeitMeldung/ZeitMeldung.jsx")).toMatch(/meldungSatz\(a\)/);
  expect(lies("src/modules/ma/PsaAusgabeUnterschreiben.jsx")).toMatch(/psaSatz\(/); const p = lies("src/modules/ma-profil/ProfilMaquette.jsx"); expect(p).toMatch(/nachweisSatz\(/); expect(p).toMatch(/unterweisungSatz\(/); });
it("Bautagebuch : leer oder schon da, und was ohne Eintrag passiert", () => {
  expect(S.bautagebuchSatz(null, { datum: "2026-12-22", von: "07:00", bis: "15:00" })).toBe("Für diesen Tag steht noch nichts, Schichtende Di., 22.12., 15:00 Uhr. Du bist dran: Wetter und Leistung reichen. Ohne Eintrag fehlt der Tag in der Dokumentation.");
  expect(S.bautagebuchSatz({ geaendert_am: "2026-12-22T15:20:00Z" })).toBe("Für diesen Tag gibt es schon einen Eintrag, zuletzt geändert am 22.12. um 16:20 Uhr. Was du hier änderst, ersetzt ihn.");
  expect(lies("src/modules/bautagebuch/components/BautagebuchEintrag.jsx")).toMatch(/da !== undefined && !wartet && !abg && !lesFehler/); });
it("Leistungsnachweise : seit wann, wer wartet, fehlender Grund gesagt ; « Nicht möglich » mit Ursache", () => {
  expect(S.lnListeSatz({ status: "angefordert", datum: "2026-12-22", uhrzeit: "22:00-06:00", foto: true })).toBe("Das LN-Management wartet seit Mi., 23.12., 06:00 Uhr darauf. Du bist dran: ein Foto vom Blatt genügt.");
  expect(S.lnListeSatz({ status: "angefordert" })).toBe("Das LN-Management wartet darauf. Du bist dran: das Blatt als PDF genügt.");
  expect(S.lnListeSatz({ status: "abgelehnt" })).toMatch(/^Das LN-Management hat keinen Grund eingetragen/); expect(S.lnListeSatz({ status: "abgelehnt", motiv: "x" })).toMatch(/^Der Tag ist erst/); expect(S.lnListeSatz({ status: "eingereicht" })).toBe("");
  expect(S.gruendeZeile([{ text: "A" }, { text: "A" }])).toBe("A"); expect(S.gruendeZeile([{ text: "A" }, { text: "B" }, { text: "A" }, {}])).toBe("2× A · 1× B · 1× Grund nicht eingetragen"); });
