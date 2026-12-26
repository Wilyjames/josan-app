// ZWILLING-SMART-4 · 26.12.2026 — was ein Kollege MIR schreibt : Auftrag, Wahl oder nichts (alles erfunden ; heute ist Samstag, der 26.12.2026).
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { alsAuftragFuerMich, hauptsatz, tagVon } from "../../modules/wilyChat1225/fuerMich.js";
import { satzFuerMich } from "../../modules/wilyChat1225/satz.js";
import { ergebnisText } from "../../modules/wilyChat1225/post.js";
import { ChatWahl } from "../../modules/wilyChat1225/ChatRueck.jsx";
import { bleibtSatz } from "../../lib/assistent/widerruf1224/ma.js";
import { bauSatz } from "../../modules/assistent/voll1224/maBau1225.js";
import { grundImSatz, textImSatz } from "../../modules/assistent/voll1224/zweiteChance1225.js";

const jetzt = new Date("2026-12-26T09:00:00Z"), f = (text, von = "Disposition") => alsAuftragFuerMich(text, { von, jetzt }), satz = (t, v) => (f(t, v) || {}).satz || null, wahl = (t) => ((f(t) || {}).wahl || []).map((w) => w.satz);
describe("der Tag", () => {
  it("ein Wochentag, der heute ist, meint den nächsten ; ein vergangenes Datum ohne Jahr das nächste Jahr", () => {
    expect(["heute", "morgen", "am Samstag", "Sonntag", "am Montag", "am 31.12.", "am 02.01.", "02.01.2027", "am 3.1.27"].map((w) => tagVon(w, jetzt))).toEqual(["2026-12-26", "2026-12-27", "2027-01-02", "2026-12-27", "2026-12-28", "2026-12-31", "2027-01-02", "2027-01-02", "2027-01-03"]);
    expect([tagVon("31.02.", jetzt), tagVon("irgendwann", jetzt)]).toEqual([null, null]);
  });
});
describe("die Person entscheidet", () => {
  it("« Kannst du am … arbeiten? » : Ja und Nein, je mit der Antwort für den Kollegen", () => {
    expect(f("Kannst du am Samstag arbeiten?").wahl).toEqual([
      { text: "Ja, ich kann am Samstag, 02.01.2027", satz: "Ich kann am 02.01.2027 arbeiten", chat: "Ja, ich kann am Samstag, 02.01.2027 arbeiten." },
      { text: "Nein, ich kann nicht", satz: "Ich bin am 02.01.2027 nicht verfügbar", chat: "Nein, am Samstag, 02.01.2027 kann ich nicht." }]);
    for (const t of ["Wer kann am Montag noch arbeiten?", "Kann jemand am Montag einspringen?", "Könntest du bitte am 28.12. die Schicht übernehmen?"]) expect([t, wahl(t)[0]]).toEqual([t, "Ich kann am 28.12.2026 arbeiten"]);
  });
  it("was keine solche Frage ist, bleibt stehen ; ein vergangener Tag auch", () => {
    for (const t of ["Wer kann am Freitag Suppe kochen?", "Kannst du kochen?", "Kannst du morgen für Linus einspringen?", "Kann am Montag arbeiten", "Kannst du am 20.12.2026 arbeiten?", ""]) expect([t, f(t)]).toEqual([t, null]);
  });
  it("der Aushang : ansehen, oder sagen, dass man ihn gelesen hat", () => { for (const t of ["Bitte alle den Aushang lesen", "Hast du den Aushang schon gelesen?", "Lest bitte alle den neuen Aushang"]) expect([t, wahl(t)]).toEqual([t, ["Zeig mir den Aushang", "Ich habe den Aushang gelesen"]]); });
  it("zwei Tasten mit ihrem Text, noch kein Auftrag", () => { const h = renderToStaticMarkup(<ChatWahl wahl={f("Kannst du am Montag arbeiten?").wahl} onWahl={() => {}} />); expect((h.match(/<button/g) || []).length).toBe(2); expect(h).toContain("Ja, ich kann am Montag, 28.12.2026"); });
});
describe("der Auftrag", () => {
  it("tauschen : « mir » ist, wer geschrieben hat ; ohne ganzen Namen rät niemand", () => {
    expect(satz("Kannst du am Montag mit mir tauschen?", "Alba Testmann")).toBe("Ich möchte die Schicht am 28.12.2026 mit Alba Testmann tauschen");
    expect(satz("Willst du mit mir am Montag tauschen?", "Alba Testmann")).toBe("Ich möchte die Schicht am 28.12.2026 mit Alba Testmann tauschen");
    expect([f("Kannst du am Montag mit mir tauschen?"), f("Kannst du am Montag mit mir tauschen?", "Alba")]).toEqual([null, null]);
  });
  it("sagen und melden, dass …", () => {
    expect(satz("Kannst du bitte melden, dass uns noch 4 Warnwesten fehlen?")).toBe("Uns fehlen noch 4 Warnwesten");
    expect(satz("Kannst du dem Büro sagen, dass die Absperrung umgefallen ist?")).toBe("Problem auf der Baustelle: Die Absperrung ist umgefallen");
    expect(satz("Könntest du der Disposition Bescheid geben, dass das Tor Nord offen ist?")).toBe("Problem auf der Baustelle: Das Tor Nord ist offen");
    expect(satz("Kannst du dem Büro sagen, dass du später kommst?")).toBe("Schreib der Disposition: Ich komme später");
    expect(satz("Kannst du bitte melden, dass der Zug nicht kommt?")).toBe("Sag dem Büro, dass der Zug nicht kommt");
    expect(f("Kannst du dem Büro sagen, dass dein Auto kaputt ist?")).toBe(null);
  });
  it("« … kann das jemand melden? », « wer braucht Tankgeld? »", () => {
    expect(satz("Am XX-UE 100 ist der Spiegel kaputt, kann das jemand melden?")).toBe("Am XX-UE 100 ist der Spiegel kaputt");
    expect(satz("Wer braucht noch Tankgeld für Montag?")).toBe("Ich brauche Tankgeld für 28.12.2026"); expect(satz("Brauchst du am Montag ein Auto?")).toBe(null);
  });
  it("der Hauptsatz : nur die Formen, die sicher sind", () => { expect(["hier die Beleuchtung fehlt", "der Zug zu spät ist und keiner da ist", "alles gut ist"].map(hauptsatz)).toEqual(["Hier fehlt die Beleuchtung", null, null]); });
});
describe("von der Nachricht bis zur Antwort", () => {
  const am = "2026-12-26T08:00:00Z";
  it("satzFuerMich : Wahl, Auftrag, oder wie bisher « ich »", () => {
    expect(satzFuerMich({ text: "Hallo Enno, kannst du am Montag arbeiten?", von: "Disposition", am, jetzt })).toMatchObject({ satz: null, wahl: [{}, {}] });
    expect(satzFuerMich({ text: "Kannst du am Montag mit mir tauschen?", von: "Alba Testmann", am, jetzt }).satz).toBe("Ich möchte die Schicht am 28.12.2026 mit Alba Testmann tauschen");
    expect(satzFuerMich({ text: "Wo arbeitest du am Dienstag?", von: "Disposition", am, jetzt })).toEqual({ satz: "Wo arbeite ich am Dienstag?", dazu: [] });
  });
  it("in den Chat gehen die Worte der Person, erst wenn es getan ist ; Wilys Rückfragen nie", () => {
    const q = { text: "Kannst du am Montag arbeiten?", ich: true, sagt: "Ja, ich kann am Montag, 28.12.2026 arbeiten." };
    expect(ergebnisText(q, { befehl: true, stand: "offen", titel: "Verfügbar" })).toBe(null); expect(ergebnisText(q, { befehl: true, stand: "getan", titel: "Verfügbar" })).toEqual({ text: q.sagt });
    expect(ergebnisText({ text: "Wo schläfst du?", ich: true }, { art: "antwort", text: "Am Montag ist dir keine Unterkunft zugeordnet.", weitere: ["Die Unterkunft teilt das Büro zu.", "Soll ich das Büro fragen?"] })).toEqual({ text: "Am Montag ist mir keine Unterkunft zugeordnet." });
    expect(ergebnisText({ text: "Wie wird das Wetter?", ich: true }, { art: "antwort", text: "Das Wetter steht nicht in der App. Hier ist die Vorhersage." })).toBe(null);
  });
  it("was bleibt, sagt die Karte vor dem Ja, einmal ; ein Unfall nicht", () => {
    expect(bleibtSatz([{ porte: "maPanne" }])).toBe("Das lässt sich nicht zurücknehmen."); expect(bleibtSatz([{ porte: "maProblem" }], ["Das lässt sich nicht zurückholen."])).toBe(null);
    for (const porte of ["maUnfall", "maVerfuegbar", "maMaterialFehlt"]) expect(bleibtSatz([{ porte }])).toBe(null); expect(bleibtSatz(undefined)).toBe(null);
  });
  it("« Wann habe ich nächste Woche frei? » wird nicht zum Feierabend ; « heute » schon", () => { expect(bauSatz("Wann habe ich nächste Woche frei")).toBe(null); expect(bauSatz("Wann habe ich heute frei").satz).toBe("Wie lange muss ich heute arbeiten?"); });
  it("der Punkt im Datum trennt keinen Grund ab", () => {
    expect(grundImSatz("Ich möchte die Schicht am 28.12. mit Alba Testmann tauschen")).toBe(null); expect(textImSatz("Ich tausche am 28.12. mit Alba Testmann")).toBe(null);
    expect(grundImSatz("Storno für Max Muster. Kind hat Fieber")).toEqual({ kopf: "Storno für Max Muster", grund: "Kind hat Fieber" });
  });
});
