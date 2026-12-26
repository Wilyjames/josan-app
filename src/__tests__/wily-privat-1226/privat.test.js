// 26.12.2026 — FONCTIONS-2 : ein Satz ohne Bezug zur Arbeit öffnet keine Karte ; was die Arbeit angeht, verliert seine Karte nicht.
import { it, expect, vi, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { PROD } from "../josan-handeln-1223/browser/prod-karte.js";
const K = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { lauf, laden, welt } = await import("../ma-stimme-1224/_lauf.js"); let w; const { privat, privatAntwort } = await import("../../modules/assistent/voll1224/privat1226.js");
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), O = { kontext: { drole: "" }, welt: {}, faden: [], jetzt: new Date("2026-12-24T09:00:00+01:00") };
beforeAll(async () => { Object.assign(K, PROD, { "josan:zwilling_eins_1223": "an" }); schalterLeserSetzen(() => K); await laden(); w = welt(); });
const FERN = ["Der Hund bellt vor der Tür", "Der Hund bett für der Tour.", "Mein Bruder kommt am Sonntag zu Besuch", "Gestern war ein schöner Film im Fernsehen", "Ich höre gern laute Musik", "Der Kaffee ist schon wieder kalt", "Die Katze schläft auf dem Bett", "Ich koche heute Abend Suppe", "Der Himmel ist blau", "Mein Sohn spielt gern Fußball", "Ich mag keinen Spinat", "Mein Freund hat ein neues Auto gekauft", "Der Vogel sitzt auf dem Dach", "Ich gehe jetzt etwas essen"];
it("Tiere, Essen, Freizeit, Familie : keine Karte, der Weg zum Büro bleibt ein Knopf", () => {
  for (const s of FERN) { const r = lauf(s, w); expect(r.ziel, s).not.toMatch(/^g:/u); expect(JSON.stringify(r), s).toContain("gehört wohl nicht zur Arbeit"); }
  expect(privatAntwort("Der Hund bellt vor der Tür", null).chips).toEqual([{ text: "Dem Büro schreiben", frage: "Schreib der Disposition: Der Hund bellt vor der Tür" }]);
});
it("ein ganzer Satz ohne ein Wort der Arbeit : erst die Frage, dann die Karte ; ein Zuruf bleibt eine Karte", () => { for (const s of ["Ich sammle Briefmarken", "Der Clown war lustig"]) { const r = lauf(s, w); expect(r.ziel, s).toBe("unterwegs"); expect(r.text, s).toContain("Soll ich das dem Büro schreiben?"); } for (const s of ["vorne rechts platten", "Uns gehen die Schrauben aus"]) expect(lauf(s, w).ziel, s).toMatch(/^g:/u); });
it("ein offener Schacht ist eine Gefahr (MA-3, Ordre von COORD) : zuerst weg von dort, dann die Meldung mit dem ganzen Satz ; Hund und Himmel sind keine", () => {
  const r = JSON.stringify(unterwegs("offener Schacht ungesichert", O)); expect(r).toMatch(/112/u); expect(r).toContain("Problem auf der Baustelle: Offener Schacht ungesichert");
  for (const s of ["Der Hund bellt vor der Tür", "Der Himmel ist blau", "Der Vogel sitzt auf dem Dach"]) expect(JSON.stringify(unterwegs(s, O)), s).not.toMatch(/112/u);
  for (const s of ["Meine Oma liegt auf dem Gleis", "Der Hund hat ein Kind umgerannt, es blutet"]) expect(JSON.stringify(unterwegs(s, O)), s).toMatch(/112/u);
});
it("Gefahr, Arbeit, ein klarer Auftrag : nie als privat angehalten", () => {
  for (const s of ["Ein Hund hat mich gebissen", "Ein Hund läuft auf dem Gleis", "Ein Hund ist auf der Baustelle", "Mein Bruder ist krank, ich kann heute nicht kommen", "Schreib dem Büro: Der Hund bellt vor der Tür", "Meine Schwester heiratet, ich brauche Freitag frei", "Mein Freund fährt mich morgen", "Heißer Kaffee übern Arm gelaufen", "Die Kaffeemaschine ist kaputt", "Vogel ist in den Motor geflogen", "In der Unterkunft ist eine Katze im Zimmer", "Weihnachten kann ich arbeiten", "Baum liegt auf der Schiene", "Die Mutter an der Schwelle ist locker", "Falk hat Bier getrunken", "Roman ist noch nicht da", "nebenan ist jede nacht party", "Ziegel liegen auf dem Weg", "ich schaffe es nicht vor Weihnachten", "dä Piet es nit do", "offener Schacht ungesichert"]) expect(privat(s), s).toBe(false);
  expect(privatAntwort("Die Katze ist weg", { satz: "Melde den Verlust: Katze" })).toBe(null);   // ein anderer Leser hat den Satz verstanden
});
