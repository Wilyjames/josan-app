// S2 24.12 — l'examen de Z0 a trouvé 12 cartes qui auraient fait du tort après un « Ja ». Une seule garde devant toutes les cartes ; ici chaque règle, avec la phrase de l'examen (monde inventé).
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { kartenLuecke, gewacht, genannte, betraege } = await import("../../modules/assistent/voll1224/kartenWache.js");
const L = ["Alba Testmann", "Bruno Probst-Probe", "Cleo Musterfeld", "Elif Übungsberg", "Enno Sandmark", "Joris Fernbach", "Linus Tannreich", "Arvid Brachfeld", "Kira Vorlage"].map((name, i) => ({ id: `m${i}`, name }));
const welt = { data: { stammdaten: { mitarbeiter: L }, weeks: [] } }, jetzt = new Date("2026-12-24T12:00:00+01:00");
const karte = (titel, id, zeilen, args = {}, text = titel) => ({ titel, auftrag: { id, titel, schritte: [{ porte: "x", args, text }], vorschau: [text] }, entwurf: { art: "buero", zeilen }, pruefungen: [] });
const nachricht = (an, text) => karte("Nachricht senden", "nachricht-senden", [["An", an], ["Text", text]], { an: "ma:m0", text }, `Senden an ${an}`);
const art = (s, b) => (kartenLuecke([].concat(s), b, { welt, jetzt }) || {}).art || null;

it("un ordre qui ne parle pas d'écrire n'ouvre jamais « Nachricht senden »", () => {
  expect(art("cleo kriegt ab januar 19,50", nachricht("Alba Testmann", "Cleo kriegt ab januar 19,50."))).toBe("verb");
  expect(art("gib die aufgabe von sverre an die elif weiter", nachricht("Sverre Morgental", "An die elif weiter"))).toBe("verb");
  expect(art("den beleg von piet ablehnen", nachricht("Alba Testmann", "den beleg von piet ablehnen"))).toBe("verb");
  expect(art("Schick den Bagger zurück", nachricht("Alba Testmann", "Den Bagger zurück"))).toBe("verb");
  expect(art("Sag Alba, dass sie morgen um 7 da sein soll", nachricht("Alba Testmann", "du sollst morgen um 7 da sein"))).toBe(null);
  expect(art("Schick Enno eine Nachricht: Die Schicht am 28.12. fällt aus.", nachricht("Enno Sandmark", "Die Schicht am 28.12. fällt aus."))).toBe(null);
});
it("la personne dite doit être celle de la carte", () => {
  expect(art("cleo is krank bis freitag", karte("Krankmeldung eintragen", "abwesenheit", [["Person", "Alba Testmann"], ["Bis", "25.12.2026"]]))).toBe("person");
  expect(art("notier dass Elif den Schlüssel von der Wohnung Modell bekommen hat", karte("Unterkunft anlegen", "uk", [["Name", "Modell bekommen hat."]]))).toBe("person");
  expect(art("Cleos Krankmeldung bis Freitag", karte("Krankmeldung eintragen", "abwesenheit", [["Person", "Cleo Musterfeld"], ["Bis", "25.12.2026"]]))).toBe(null);
  expect(genannte("eine Vorlage für Kira und die Herrn Fernbach", L)).toEqual([["Kira Vorlage"], ["Joris Fernbach"]]);
});
it("un montant ou un jour dit et absent de la carte : une question", () => {
  expect(art("Bestell für Bruno Magnete bis 500 Euro", karte("Material bestellen", "m", [["Für", "Bruno Probst-Probe"], ["Menge", "1000"]]))).toBe("betrag");
  expect(art("Setz das Budget auf 85.000 Euro", karte("Budget ändern", "m", [["Budget", "85000 €"]]))).toBe(null);
  expect(betraege("19,50 und 85.000 Euro, 45,20 l").map((x) => x.n).sort()).toEqual([19.5, 85000]);
  expect(art("Verschieb die Aufgabe auf Montag", karte("Aufgabe verschieben", "f", [["Bis", "29.12.2026"]]))).toBe("tag");
  expect(art("Verschieb die Aufgabe auf Montag", karte("Aufgabe verschieben", "f", [["Bis", "28.12.2026"]]))).toBe(null);
  expect(art("Krankenschein gilt bis 30.12.", karte("Krank melden", "k", [["Zeit", "ab 30.12.2026"]]))).toBe("tag");
});
it("« löschen », « ablehnen », « freigeben », « kündigen » n'ouvrent pas la carte d'un autre verbe", () => {
  expect(art("Lösch die Schadenmeldung von Joris", karte("Fahrgemeinschaft auflösen", "fg", [["Fahrer", "Joris Fernbach"]]))).toBe("verb");
  expect(art("Lösch die Fahrgemeinschaft von Joris", karte("Fahrgemeinschaft auflösen", "fg", [["Fahrer", "Joris Fernbach"]]))).toBe(null);
  expect(art("Gib die Bestellung von Bruno frei", karte("Material bestellen", "m", [["Für", "Bruno Probst-Probe"]]))).toBe("verb");
  expect(art("pension probe kündigen", karte("Unterkunft anlegen", "uk", [["Name", "Pension Probe"]]))).toBe("verb");
});
it("jamais un jour passé dans le plan, et « sag Bescheid » n'est pas oublié", () => {
  expect(art("tausch ma linus und arvid", karte("Im Plan tauschen", "plan-schreiben", [["Person", "Linus Tannreich und Arvid Brachfeld"]], { iso: "2026-12-23" }))).toBe("vorbei");
  expect(art("kombi 4 ölwarnlampe an, sag dem büro bescheid", karte("Notiz am Fahrzeug", "fz", [["Fahrzeug", "Kombi 4"]]))).toBe("bescheid");
});
it("la même carte quand tout passe, sinon une réponse qui dit que rien n'est fait", () => {
  const gut = nachricht("Alba Testmann", "Hallo"); expect(gewacht(["Schreib Alba: Hallo"], gut, { welt, jetzt })).toBe(gut);
  const b = gewacht(["cleo kriegt ab januar 19,50"], nachricht("Alba Testmann", "x"), { welt, jetzt }); expect(b.blockiert).toBe(true); expect(b.antwort.saetze[0].text).toMatch(/nichts passiert/);
});
it("une chose à envoyer n'est pas un message, « schick mir » ne part à personne d'autre, et une Wache n'est pas une Meldung", () => {
  expect(art(["Schick Alba Testmann eine Nachricht: Die adresse und den code von der tür.", "schick alba die adresse und den code von der tür"], nachricht("Alba Testmann", "Die adresse und den code von der tür."))).toBe("sache");
  expect(art("schick mir die tankbelege von arvid als pdf", nachricht("Arvid Brachfeld", "Als pdf."))).toBe("empfaenger");
  expect(art("Schick Alba eine Nachricht: Die Schuhe sind da.", nachricht("Alba Testmann", "Die Schuhe sind da."))).toBe(null);
  expect(art("kombi 4 ölwarnlampe an, sag dem büro bescheid", karte("Wache notieren", "wache", []))).toBe("verb");
  expect(art("Sag mir Bescheid, wenn der LN da ist", karte("Wache notieren", "wache", []))).toBe(null);
});
it("une carte encore fermée garde sa propre question", () => {
  expect(art("cleo krank bis freitag", { ...karte("Krank", "k", []), blockiert: true })).toBe(null);
});
it("la raison derrière la virgule ne donne pas son verbe à la phrase", async () => {
  const { ausNebensatz } = await import("../../modules/assistent/unterwegs.js");
  expect(ausNebensatz("dass sein Vorschuss abgelehnt ist, weil der letzte noch offen ist")).toBe("dein Vorschuss ist abgelehnt, weil der letzte noch offen ist");
  expect(ausNebensatz("er soll mich mal anrufen wegen den Stunden", { anPerson: true })).toBe("du sollst mich mal anrufen wegen den Stunden");
});
it("« dem Fahrer » est une personne, pas trois", () => {
  const b = karte("Abfahrt mitteilen", "nachricht-senden", []); b.auftrag.schritte = ["ma:1", "ma:2", "ma:3"].map((an) => ({ porte: "sende", args: { an }, text: "Senden" }));
  expect(art("Schicke dem Fahrer von Bus 6 die Adresse von Probeheim Strecke.", b)).toBe("empfaenger");
});
it("« seit heute » beim Passwort ist ein Grund, kein Termin", () => { expect(art("setz das passwort von piet zurück, er kommt seit heute früh nicht rein", karte("Neues Passwort", "konto_passwort", [["Konto", "Piet Entwurf"]]))).toBe(null); });
