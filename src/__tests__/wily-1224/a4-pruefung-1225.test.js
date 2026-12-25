// A4, 25.12.2026 — Les phrases de l'examen de Z0 et leurs voisines : ici, c'est le CONTENU de la carte qui compte (le bon véhicule, la bonne maison, le bon sens), pas seulement son nom. Tout est inventé.
import { it, expect, vi } from "vitest";
import * as A from "./a4-welt-1225.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "smart.staffelstab_lage": "ein" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js");
const F = "fahrgemeinschaft", U = "unterkunft", P = "projektmanager";
/** [ Profil, gesagt, das muss im gelesenen Satz stehen, das darf nie darin stehen ] */
const FAELLE = [
  [F, "nimm statt kombi 3 den bus 6 für die fahrt am mittwoch nach modellingen", /Fahrt nach Modellingen.*30\.12\.2026.*Bus 6/u, /Kombi 3/u],
  [F, "anstelle vom bus 6 am mittwoch den kombi 3 für die fahrt nach modellingen", /Fahrt nach Modellingen.*Kombi 3/u, /Bus 6/u],
  [F, "die von arvid fahren mit bus 5 nicht mit kombi", /Bus 5/u, /Nimm Arvid/u],
  [F, "die abfahrt nach probeheim am 29. a halbe stund früher", /29\.12\.2026 um 30 Minuten früher/u],
  [F, "fahr ma a stund später weg am mittwoch, beim Piet seim bus", /Abfahrt von Piet Entwurf am 30\.12\.2026 um 60 Minuten später/u],
  [F, "ab montag lenkt die Oda und der Sverre sitzt nur mit drin", /Mach Oda Leerstein.*zum Fahrer/u, /Sverre/u],
  [F, "ich schaff's erst um halb acht statt um sieben, sag das meinen Mitfahrern", /Verspätung/u, /Zwischenstopp/u],
  [U, "Cleo zieht am 30. aus dem Haus Übungsblick aus.", /Auszug von Cleo Musterfeld aus Haus Übungsblick am 30\.12\.2026/u],
  [U, "kaution 900 für haus übungsblick eintragen, bezahlt am 1.12., und die quittung dazu legen", /gezahlt: 900 Euro, am 01\.12\.2026/u],
  [U, "Ich seh Oda ist gestern heimgefahren und kommt nicht wieder, beende Odas Unterkunft", /Auszug von Oda Leerstein am 24\.12\.2026/u, /Storn/iu],
  [U, "Die Vermieterin fragt, ob Sverre noch drin ist, ja ist er", /Sverre Morgental ist noch in der Unterkunft/u, /Miet/u],
  [U, "März-Zahlung Unterkunft Modellingen erledigt, Haken dran", /Miete.*März als bezahlt/u, /Klärung/u],
  [U, "Kommentar an die Unterkunft in Probeheim: Hausmeister heißt Herr Muster", /^Notier.*Hausmeister heißt Herr Muster/u, /Buche/u],
  [P, "neues projekt für fwd, nenn es projekt übung vier, start 1. februar", /Projekt Übung Vier/u, /Übung 4/u],
  [P, "Lehn den Nachtrag bei P-9003 ab, viel zu billig kalkuliert.", /P-9003 ablehnen/u, /Erfasse/u],
  [P, "Ich hab grad den Kontoauszug vor mir, 500 Euro für N-004 sind da", /N-004 ist bezahlt: 500 Euro/u],
  [P, "Die Sperrpause ging drei Stunden länger, das stellen wir zusätzlich in Rechnung, erfass es", /^Erfasse einen Nachtrag/u, /Sperr den Kunden/u],
  // Wer sich verbessert, meint das Zweite ; was « statt » und « nicht » nennt, ist nicht gemeint
  [P, "Das Budget vom Projekt, äh, Übungstal auf 50000, nein 55000", /auf 55\.000 Euro/u],
  [P, "Der Nachtrag, äh, N-006, nein 007, ist bezahlt", /N-007 ist bezahlt/u, /N-006/u],
  [P, "Die in Probeheim sind erst Mittwoch fertig statt Montag, Laufzeit anpassen", /bis 30\.12\.2026/u],
  [P, "Übungstal geht weiter, nicht Freitag Ende, erst der 16.", /bis 16\.01\.2027/u],
  [P, "Der Bauleiter hat mir grad erzählt, ab km 12 wird erst im Februar gestopft, halt das beim Projekt fest", /ab km 12 wird erst im Februar gestopft/u, /Projekt Fest/u],
  ["verwaltung", "Der Nachname von Max ist nicht Muster sondern Mustermann", /Max Muster (?:heißt jetzt|auf) Max Mustermann/u],
  [F, "Könntest du bitte veranlassen, dass Frau Musterfeld morgen anstelle von Herrn Beispiel den Wagen führt", /Mach Cleo Musterfeld am 26\.12\.2026/u, /Dario/u],
  [F, "fahrer tauschen: statt arvid fährt cleo die ganze woche", /Mach Cleo Musterfeld/u, /Arvid/u],
  [F, "alba fährt statt linus morgen", /Mach Alba Testmann/u, /Linus/u],
  [F, "die Abfahrt nach, äh, Probeheim eine Viertelstunde vorverlegen", /15 Minuten früher/u],
  [F, "die Tour mit dem, äh, Kombi 3 jetzt mit Bus 5", /Bus 5/u, /Kombi 3/u],
  [F, "der Max fährt bei, äh, Cleo mit", /Setz Max Muster ins Auto von Cleo Musterfeld/u],
  [F, "Weil sie ja stattgefunden hat, setz die gestrige Fahrt auf erledigt.", /24\.12\.2026 ist gefahren/u],
  [F, "äh treffen um sechs nein um halb sechs", /05:30/u],
  [F, "wir halten beim cleo nein beim dario", /Dario/u, /Cleo/u],
  [U, "alle leute von probeheim in pension bitte, nur joris nicht, der ist zu hause", /^Buche eine Unterkunft/u, /Joris/u],
  [U, "die Testdorf Leute in die Wohnung Modell, nur Alba nicht", /^Buche eine Unterkunft.*Wohnung Modell/u, /Alba/u],
  [U, "äh die Heizung, nein die Dusche geht wieder, abhaken", /Dusche/u, /Heizung/u],
  [U, "äh die Pension, nein die Wohnung Modell kündigen", /Wohnung Modell/u, /Pension/u],
];
it.each(FAELLE)("%s : %s", (drole, satz, muss, nie) => {
  schalterLeserSetzen(() => KARTE);
  const u = A.satzVon(satz, drole, { bueroBefehl, unterwegs });
  expect(u).toMatch(muss); if (nie) expect(u).not.toMatch(nie);
});
it("« bis wann … kündigen » ist eine Frage, keine Kündigung", () => { schalterLeserSetzen(() => KARTE); expect(A.karteVon("bis wann müss mer wohnung modell kündigen", U, { bueroBefehl, unterwegs })).toBe("nichts"); });
