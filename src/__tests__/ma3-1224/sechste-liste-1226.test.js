// MA-3, 26.12.2026 — sechste fremde Liste, nach Ursachen repariert. Eigene Sätze, erfundene Namen.
import { describe, it, expect } from "vitest";
import { ganzeSache } from "../../modules/assistent/voll1224/ganzeSache1226.js"; import { gefahrHoeren, gefahrLage } from "../../modules/assistent/voll1224/gefahrLage1226.js"; import { notfallStufe } from "../../modules/assistent/notfall1225.js"; import { ortGefahr } from "../../modules/assistent/voll1224/ortGefahr1225.js"; import { harmlosesBild } from "../../modules/assistent/voll1224/harmlosBild1226.js";
const jetzt = new Date("2026-12-24T09:00:00Z"), namen = ["Enno Sandmark", "Bruno Probst-Probe", "Cleo Musterfeld", "Arvid Brachfeld", "Dario Beispiel"], ma = (s) => ganzeSache(s, { namen, jetzt }), tl = (s) => ganzeSache(s, { drole: "teamleiter", namen, jetzt });
const ruhig = (s) => !notfallStufe(s) && !gefahrHoeren(s, { namen: [] }) && !gefahrHoeren(s, { rolle: "teamleiter", namen: [] }) && !ortGefahr(s, { jetzt });
describe("klingt nach Gefahr, ist keine", () => {
  it.each(["Bombe das neue Zimmer, danke dafür", "die Einfahrt ist zu, da hat jemand Kies abgekippt", "der Schlüsselkasten geht nicht auf und ich steh im Regen", "Hier brennt die Hütte, vier Leute wollen am selben Tag Urlaub"])("%s", (s) => { expect(ruhig(s)).toBe(true); });
  it.each(["Bombe gefunden", "die Bombe liegt neben dem Gleis", "da hat einer Schotter auf den Kollegen abgekippt", "jemand hat Kies ins Gleis abgekippt", "die Containertür geht nicht auf und Enno ist noch drin", "Hier brennt die Hütte, da kommt Rauch raus"])("kein Bild : %s", (s) => { expect(harmlosesBild(s)).toBe(false); });
  it("Bombe gefunden bleibt Gefahr", () => { expect(ruhig("Bombe gefunden")).toBe(false); expect(ruhig("Hier brennt die Hütte, da kommt Rauch raus")).toBe(false); });
});
describe("der richtige Satz bei Gefahr", () => {
  it("Leute stehen unter der Leitung : Abstand, niemand ist verletzt", () => { const s = "Die Fahrleitung hängt runter, zwei Leute stehen noch drunter"; expect(notfallStufe(s)).toBe(0); expect(gefahrLage(s)).toBe("strom"); });
  it("liegt da und antwortet nicht : zuerst helfen", () => { expect(notfallStufe("den Bruno hat es erwischt, er liegt da und antwortet nicht", { namen })).toBe(2); expect(notfallStufe("die Fahrleitung hängt runter, Bruno liegt drunter", { namen })).toBe(2); expect(notfallStufe("das Handy liegt da und Cleo antwortet nicht im Chat")).toBe(0); });
});
describe("Mitarbeiter", () => {
  it.each([
    ["meine Mutter fragt wegen Silvester, wann muss ich da los und wie lang geht das", "Wann arbeite ich am 31.12.2026?"],
    ["vom sechsten bis zum zwölften Januar würd ich gern weg, nee wart, bis zum zehnten reicht", "Ich möchte Urlaub vom 06.01. bis 10.01."],
    ["schreib dem Bruno er soll meine Jacke mitnehmen die hängt noch im Container", "Schreib Bruno Probst-Probe: Bitte meine Jacke mitnehmen, die hängt noch im Container"],
    ["mit Cleo war es gestern lustig, schick ihr mal guten Rutsch von mir", "Schreib Cleo Musterfeld: Guten Rutsch"],
    ["kannst du dem Büro sagen dass ich eine neue Nummer habe, und ach ja, der Lohnzettel vom Oktober fehlt mir", "Schreib der Disposition: Ich habe eine neue Nummer. Der Lohnzettel vom Oktober fehlt mir"],
  ])("%s", (s, soll) => { expect(ma(s)).toBe(soll); });
  it.each(["Öffne das Bautagebuch", "Bautagebuch", "Wo finde ich das Bautagebuch?", "Ich möchte das Bautagebuch ausfüllen", "zeig mir das Bautagebuch von gestern"])("%s : wer es schreibt und wo der Knopf steht", (s) => { expect(ma(s).kopf).toBe("Das Bautagebuch schreibt der Sakra der Schicht."); });
  it.each(["Schreib ins Bautagebuch: Zwei Stunden gewartet", "muss ich ins Bautagebuch was schreiben", "Schreib ins Bautagebuch, dass der Bagger nicht kam"])("%s : keine Erklärung", (s) => { expect((ma(s) || {}).kopf).toBeUndefined(); });
  it("Jacke und Stiefel stehen beide drauf", () => { expect(ma("meine Jacke ist durch und die Stiefel lassen Wasser, Größe 43")).toMatch(/^Mein Anliegen: .*Jacke.*Stiefel.*43/u); });
});
describe("Teamleiter", () => {
  it("wer müsste da sein", () => { expect(tl("jetzt mal zählen, wer müsste morgen alles hier in Probeheim stehen")).toBe("Wer arbeitet am 25.12.2026 in Probeheim?"); });
  it("zurückgenommen : nichts geht raus", () => { const a = tl("sag dem Enno er braucht morgen nicht kommen. ach nee lass, erst frage ich das Büro"); expect(a.kopf).toBe("Gut, ich schicke nichts."); expect((tl("sag dem Enno er soll morgen kommen") || {}).kopf).toBeUndefined(); });
  it("frei geben : erst sehen, wer da ist ; Zufahrt zu : an die Einsatzleitung", () => { expect(tl("kann ich der Cleo am Dienstag freigeben oder fehlt mir dann einer").chips[0].text).toBe("Wer arbeitet am 29.12.2026?"); expect(tl("die Zufahrt ist dicht, wir kommen mit dem Material nicht durch")).toMatch(/^Weise der Einsatzleitung/u); });
});
