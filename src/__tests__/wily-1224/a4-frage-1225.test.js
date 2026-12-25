// A4, 25.12.2026 — Une question courte, sans « ? », n'ouvre jamais une carte ; un ordre court ouvre la bonne. Lu comme dans l'app (lauf, app: true).
import { it, expect, vi, beforeAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const K = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { lauf, laden, KARTE, welt } = await import("../ma2-sprache-1224/_lauf.js");
beforeAll(async () => { Object.assign(K, KARTE); schalterLeserSetzen(() => K); await laden(); });
const U = "unterkunft", F = "fahrgemeinschaft", P = "projektmanager";
const FRAGEN = [[U, "freie betten"], [U, "in welchem haus wohnt anna"], [U, "läuft ein mietvertrag aus"], [U, "kündigungsfrist haus muster"], [F, "mit wem fährt max morgen"], [F, "bei wem fährt Max mit"], [F, "abfahrt donnerstag"], [F, "uhrzeit abfahrt morgen"], [F, "abfahrt morgen früh wann und wo"], [F, "kann noch wer bei max mitfahren"], [F, "kann bei anna noch einer mitfahrn"], [F, "passt anna noch bei ben rein"], [F, "passen da alle rein morgen früh oder brauchen wir ein zweites auto"], [F, "kriegen wir alle mit nach gleis beispiel"], [P, "nachtrag überfällig"], [P, "schaffen wir den auftrag halle klein"], [P, "haben wir genug leute für das klein-projekt"], [P, "die Probe GmbH will was im märz, kriegen wir den auftrag überhaupt gestemmt"]];
const ORDRES = [[P, "mach nen nachtrag", "g:nachtrag"], [P, "nachtrag schreiben", "g:nachtrag"], [U, "steck den ben ins haus beispiel bis freitag", "g:uk_buchen"], [U, "bring die Anna Musterfrau für zwei nächte im haus muster unter", "g:uk_buchen"], [F, "plan die fahrten für morgen", "g:fg_autos"], [F, "max nimmt donnerstag anna mit", "g:fg_dazu"]];
const kam = (d, s) => (lauf(s, d, welt(), 0, { app: true }).ziel || []);
it("eine kurze Frage bekommt eine Antwort, keine Karte", () => { expect(FRAGEN.filter(([d, s]) => kam(d, s).some((z) => z.startsWith("g:"))).map(([, s]) => s)).toEqual([]); });
it("ein kurzer Auftrag öffnet die richtige Karte", () => { expect(ORDRES.filter(([d, s, soll]) => !kam(d, s).includes(soll)).map(([d, s]) => [s, kam(d, s)])).toEqual([]); });
it("wer nicht fahren kann, wird nicht zum Fahrer : Wily fragt, wer statt ihm fährt", async () => {
  const { klartext } = await import("../../modules/assistent/voll1224/klartext1225.js"), z = { welt: welt(), kontext: { drole: F }, jetzt: new Date("2026-12-16T09:00:00Z"), faden: [] };
  expect(klartext("Max kann morgen net ans steuer", z)).toBe("Setz einen anderen als Fahrer ein am 17.12.2026 statt Max Muster");
  expect(klartext("prüf ma nen anderen fahrer statt anna", z)).toBe("Setz einen anderen als Fahrer ein statt Anna Musterfrau");
});
it("nach einer offenen Karte ist eine kurze Frage eine neue Frage, kein fehlender Wert", async () => {
  const { neuerAuftragHaus } = await import("../../modules/assistent/voll1224/neuerAuftragHaus1225.js"), o = { welt: welt(), kontext: { drole: U }, jetzt: new Date("2026-12-16T09:00:00Z"), ordre: () => false };
  expect(["freie betten", "in welchem haus wohnt anna"].map((s) => neuerAuftragHaus(s, o))).toEqual([true, true]);
  expect(["bis Freitag", "Haus Muster", "1.800 Euro"].map((s) => neuerAuftragHaus(s, o))).toEqual([false, false, false]);
});
it("« Vom 28.12. bis 30.12. » nachgereicht : « Vom » ist kein Name", async () => {
  const { fremdesWort } = await import("../../modules/assistent/voll1224/haus-hilfe.js"), P1 = [{ name: "Max Muster" }];
  for (const s of ["Vom 28.12. bis 30.12.", "Ab Montag", "Bis Freitag", "Für drei Nächte"]) expect([s, fremdesWort(`Buche eine Unterkunft für Max Muster in , : ${s}`, P1)]).toEqual([s, null]);
  expect(fremdesWort("Buche eine Unterkunft für Max Muster und Xaver", P1)).toBe("Xaver");
});
