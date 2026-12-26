// Les mots d'un cas : où, quand, ce qui manque ; jamais un code, jamais un nombre deviné. Données inventées.
import { describe, it, expect } from "vitest";
import { berlinMinuten as b } from "../../../v2/kern/zeit.js";
import { antwortenVon, bedingungVon, fkt, satz, fristWort, griffWort, gruppeVon, klar, mittelVon, tageVon, verlustVon, zeitraumVon, schichtenVon, wegTitel, zieleVon } from "../worte.js";
const heute = "2026-12-23", min = b(heute, "09:30"), o = { min, minuteVon: b }, F = (sorte, was, extra = {}) => ({ sorte, baustelle: "Hafen", titel: "Hafen: x", folgen: was.map(([t, stunden]) => ({ was: t, stunden })), ...extra });
const wort = (f) => klar(f, schichtenVon(f, o), { min, heute });
describe("les mots d'un cas", () => {
  it("personne n'est inscrit : la semaine, les heures, ce qui court déjà", () => {
    expect(wort(F("Niemand eingeteilt", [["Hafen, Mi 23.12.2026, 06:00–18:00 Uhr: findet so nicht statt", 10], ["Hafen, Do 24.12.2026, 06:00–18:00 Uhr: findet so nicht statt", 7.5], ["Hafen, Di 22.12.2026, 06:00–18:00 Uhr: findet so nicht statt", 10]]))).toEqual({ titel: "Hafen: ab heute niemand eingeteilt", was: "2 Schichten (heute und morgen) haben keine Person. Die erste läuft seit 06:00 Uhr leer. Springt niemand ein, fallen 17,5 Std. aus." });
    expect(wort(F("Niemand eingeteilt", [["Hafen, Fr 25.12.2026, 07:00–15:00 Uhr: findet so nicht statt", null]]))).toEqual({ titel: "Hafen: am Fr 25.12.2026 niemand eingeteilt", was: "Für die Schicht am Fr 25.12.2026 ab 07:00 Uhr ist niemand eingeteilt." });
  });
  it("une place vide, un refus, un véhicule", () => {
    const was = [["Hafen, Do 24.12.2026, 07:00–15:00 Uhr: Team nicht vollständig", 8]];
    expect(wort(F("Stelle unbesetzt", was, { titel: "Hafen: eine 150 SA Sakra fehlt am 24.12.2026" })).titel).toBe("Hafen: Sakra fehlt morgen");
    expect(wort(F("Stelle unbesetzt", was, { titel: "Hafen: zwei 100 SI fallen am 24.12.2026 aus" })).titel).toBe("Hafen: zwei Sicherungsposten fallen morgen aus");
    expect(wort(F("Zusage abgelehnt", was, { titel: "Hafen: eine Schicht abgelehnt" })).titel).toBe("Hafen: Schicht morgen abgelehnt");
    expect(wort(F("Kein passendes Fahrzeug", [["Hafen, Do 24.12.2026, 07:00–15:00 Uhr", 8]]))).toMatchObject({ titel: "Hafen: Morgen um 07:00 Uhr fehlt ein Fahrzeug" });
  });
  it("illisible : le texte de l'app reste", () => { expect(wort(F("Niemand eingeteilt", [["Im Wochenplan steht keine Person.", 8]]))).toEqual({ titel: "", was: "" }); expect(wort(F("Antrag offen", []))).toEqual({ titel: "", was: "" }); });
  it("une Schicht de nuit court encore après minuit", () => { expect(schichtenVon(F("Niemand eingeteilt", [["Hafen, Di 22.12.2026, 22:00–10:00 Uhr: findet so nicht statt", 12]]), o)).toHaveLength(1); });
  it("l'état des moyens, en mots ; absent n'est pas inventé", () => {
    expect(mittelVon({ bedingungen: [{ titel: "Material", text: "kein Material eingetragen", zustand: "kein" }, { titel: "Person einsatzbereit", text: "1 von 2 abwesend", zustand: "fehlt" }, { titel: "Kraftstoff", text: "keine Tankanfrage", zustand: "kein" }, { titel: "Unterkunft", text: "nicht gelesen", zustand: "ng" }] })).toEqual([{ name: "Personal", text: "1 von 2 abwesend", zu: true }, { name: "Unterkunft", text: "nicht gelesen", zu: false }, { name: "Material", text: "keins eingetragen", zu: false }]);
    expect(mittelVon({})).toEqual([]);
  });
  it("des heures disent leurs jours", () => {
    expect([tageVon(["2026-12-24", heute], heute), tageVon([], heute)]).toEqual(["heute und morgen", ""]);
    expect(zeitraumVon({ folgen: [], stundenText: "3 Schichten, zuerst: Hafen, Mi 23.12.2026, 07:00–15:00 Uhr" }, o, heute)).toBe("3 Schichten ab heute");
    expect(zeitraumVon(F("Niemand eingeteilt", [["Hafen, Di 22.12.2026, 06:00–18:00 Uhr: x", 10], ["Hafen, Mi 23.12.2026, 06:00–18:00 Uhr: x", 10]]), o, heute)).toBe("Di 22.12.2026 und heute");
  });
  it("ce qui se perd a toujours ses jours", () => { expect([verlustVon(67.5, "3 Schichten ab heute"), verlustVon(15, ""), verlustVon(null, "heute")]).toEqual(["67,5 Std., 3 Schichten ab heute", "", ""]); });
  it("la condition d'un Weg est dite, courte", () => {
    expect([bedingungVon(false, []), bedingungVon(true, []), bedingungVon(false, ["Zusage", "Zusage"])]).toEqual(["", "Nur, wenn ein Bett gefunden wird.", "Noch zu klären: Zusage."]);
    expect(bedingungVon(true, ["Nachweis für 200 noch nicht geprüft", "a", "b", "c"])).toBe("Nur, wenn ein Bett gefunden wird. Noch zu klären: Nachweis für Helfer noch nicht geprüft, a und 2 weitere.");
  });
  it("avec un Vorschlag, le premier bouton fait ce qu'il dit", () => {
    const erst = (sorte, name, mit = true) => zieleVon({ sorte, gesten: [{ name, ziel: "/?ort=%2Fx" }] }, [], mit).map((z) => z.name);
    expect(erst("Unterkunft", "Neue Unterkunft anlegen")).toEqual(["Bett zuweisen", "Neue Unterkunft anlegen"]); expect(erst("Unterkunft", "Neue Unterkunft anlegen", false)).toEqual(["Neue Unterkunft anlegen"]);
    expect(erst("Absage gemeldet", "Schicht öffnen")).toEqual(["Ersatz einteilen"]); expect(zieleVon({ sorte: "Antrag offen" }, [], true)[0].name).toBe("Wochenplan öffnen");
    expect(zieleVon({ sorte: "Fahrzeug benötigt", gesten: [{ name: "Fahrer zuordnen", ziel: "/?ort=%2Ffzzuord" }] }, [], true).map((z) => z.name)).toEqual(["Fahrzeug zuordnen"]);
    expect(zieleVon({ sorte: "Pflicht vor dem Einsatz", gesten: [{ name: "Neuen Nachweis hinterlegen", ziel: "a" }, { name: "Ersatz einteilen", ziel: "b" }] }, [], true)[0].name).toBe("Ersatz einteilen");
    expect(wort(F("Absage gemeldet", [["Hafen, Do 24.12.2026, 07:00–15:00 Uhr: fällt aus", 8]], { person: "Tom Beispiel" })).titel).toBe("Hafen: Tom Beispiel kann morgen nicht kommen");
  });
  it("aucun véhicule : le bouton mène au Fuhrpark, il ne promet pas une affectation", () => {
    expect(zieleVon({ sorte: "Kein passendes Fahrzeug", gesten: [{ name: "Fahrzeug zuordnen", ziel: "a" }] }, [], false, false, true).map((z) => z.name)).toEqual(["Fuhrpark öffnen"]);
    expect(zieleVon({ sorte: "TÜV abgelaufen", gesten: [{ name: "Neues TÜV-Datum eintragen", ziel: "a" }] }, [], true, false).map((z) => z.name)).toEqual(["Neues TÜV-Datum eintragen"]);
  });
  it("ce qui coûte une Schicht d'abord", () => { expect([gruppeVon({ sorte: "TÜV abgelaufen" }, []), gruppeVon({ sorte: "TÜV abgelaufen" }, [{}]), gruppeVon({ sorte: "Antrag offen" }, [{}])]).toEqual([1, 0, 1]); });
  it("un code seul devient un mot ; une seule Schicht nommée suffit", () => {
    expect([fkt("Nachweis für 200 noch nicht geprüft"), fkt("Schicht (100) bleiben 100 Personen"), satz("Verlangt ist eine 200 HELFER, die Person ist abwesend.")]).toEqual(["Nachweis für Helfer noch nicht geprüft", "Schicht (Sicherungsposten) bleiben 100 Personen", "Verlangt ist eine Person als Helfer, die Person ist abwesend."]);
    expect(schichtenVon({ sorte: "TÜV abgelaufen", folgen: [], stundenText: "2 Schichten, zuerst: Hafen, Mi 23.12.2026, 07:00–15:00 Uhr" }, o)).toMatchObject([{ ort: "Hafen", std: null }]);
  });
  it("l'échéance, le titre d'un Weg, le bouton", () => {
    expect([fristWort("2026-12-23T06:00", { heute, vorbei: true }), fristWort("2026-12-20", { heute, vorbei: true }), fristWort("2026-12-24T07:00", { heute, vorbei: false }), fristWort("", { heute })]).toEqual(["überfällig seit 06:00 Uhr", "überfällig seit 20.12.2026", "bis morgen, 07:00 Uhr", ""]);
    expect([wegTitel("1 Person springt ein", [{ name: "Tom Beispiel" }], []), wegTitel("1 Fahrzeug wechselt", [], [{ name: "B-JO 123 · Bus (Hof)", fahrer: "Tom Beispiel" }], true), wegTitel("1 Person springt ein, 1 Fahrzeug wechselt, 1 Bett nötig", [{ name: "Mia Muster" }], [{ name: "B-JO 123" }]), wegTitel("Jan Probe übernimmt, mit Fahrzeug", [{ name: "Jan Probe" }], [])]).toEqual(["Tom Beispiel könnte einspringen", "B-JO 123 · Bus nehmen, Tom Beispiel fährt", "Mia Muster könnte einspringen, B-JO 123 käme dazu", "Jan Probe übernimmt, mit Fahrzeug"]);
    expect([griffWort("Schicht besetzen"), griffWort("Fahrzeug zuordnen"), fkt("Verlangt: 2 × 275 MO LF, 40,250 BE")]).toEqual(["Selbst einteilen", "Fahrzeug zuordnen", "Verlangt: 2 × Monteur / Lokführer, 40,250 BE"]);
  });
});
describe("die Antworten von INFO-STANDARD", () => {
  const S = (tag) => ({ tag, von: 1, uhr: "07:00" }), H = "2026-12-23";
  it("Verlust, seit wann, Ursache, wen es trifft, woher ; nur was der Fall schreibt", () => {
    expect(antwortenVon({ sorte: "TÜV abgelaufen", stunden: 45, stundenText: "2 Schichten, zuerst: x", ursache: "Der TÜV ist seit 17.12.2026 abgelaufen.", person: "Person A" }, [S("2026-12-24")], H))
      .toEqual({ kurz: "45 Std. in Gefahr", seit: "abgelaufen seit 6 Tagen", warum: "Der TÜV ist seit 17.12.2026 abgelaufen.", wen: "2 Schichten, ab morgen · Person A", woher: "aus dem Fuhrpark (TÜV-Datum) und dem Wochenplan" });
  });
  it("was fehlt, wird gesagt : nie eine leere Zeile, nie eine falsche 0", () => {
    expect(antwortenVon({ sorte: "Neue Sorte" }, [], H)).toEqual({ kurz: "", seit: "", warum: "nicht eingetragen", wen: "nicht gelesen", woher: "" });
    expect(antwortenVon({ sorte: "Material nicht bereit", stundenText: "Die Schicht selbst bleibt möglich, das Material fehlt." }, [], H)).toMatchObject({ kurz: "keine Schicht in Gefahr", wen: "keine Schicht fällt aus" });
  });
  it("ein abgelaufener Nachweis nennt die Person", () => {
    expect(klar({ sorte: "Nachweis abgelaufen", titel: "Abgelaufen: SiPo-Schein", person: "Person A", personen: [{}, {}] }, [], { min: 0, heute: H }).titel).toBe("Person A: SiPo-Schein abgelaufen, dazu 1 Person");
  });
});
