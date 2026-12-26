// A4, 26.12.2026 — Questions de la direction (mesures de Z0, passages 9 à 11) : où quelqu'un habite, jusqu'à quand une maison est louée, ce qui finit bientôt, qui est responsable chez nous, ce qui s'est passé sur une Baustelle. Lu comme dans l'app ; tout est inventé.
import { it, expect, beforeAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { _readFromFuerBank } from "../../data/backendFlag.js"; import { lies, laden, fragenFirmaSetzen, KARTE } from "./_lies1225.js";
beforeAll(async () => { const K = { ...KARTE, "josan:wissen_voll_1213": "an" }; schalterLeserSetzen(() => K); _readFromFuerBank(K); fragenFirmaSetzen(); await laden(); });
const sagt = (r) => String(r.voll || r.text || "");
it.each([
  ["chefin", "wo wohnt sverre grad", "unt-f3", /Sverre Morgental ist am .* in keiner Unterkunft/u],
  ["einsatzleiter", "der arvid brach feld wo wohnt denn der eigentlich grad", "unt-f3", /Arvid Brachfeld/u],
  ["unterkunft", "Ist Arvid weiterhin in der Pension oder schon abgereist?", "unt-f3", /Arvid Brachfeld/u],
  ["chefin", "äh die pension probe bis wann haben wir die denn gemietet", "unt-f20", /Pension Probe: Ein Ende des Vertrags ist nicht eingetragen/u],
  ["chefin", "welche baustellen sind denn jetz bald fertig ich sag mal bis ende januar", "pro-f6", /Bis 31\.01\.2027: 3 Projekte enden.*Testdorf BÜ: Projekt Übung Eins endet/u],
  ["chefin", "was hört denn jetzt im januar alles auf an baustellen", "pro-f6", /Januar 2027: 2 Projekte enden.*Probeheim Strecke: Projekt Übung Drei/u],
  ["einsatzleiter", "wer hat auf der Baustelle Probeheim den Hut auf", "plan-f15", /Von uns ist Joris Fernbach als Aufsicht eingeteilt.*Ansprechpartner des Kunden/u],
  ["chefin", "wer ist denn in test dorf am bahnübergang der verantwortliche von uns", "plan-f15", /Von uns ist im Plan keine Aufsicht eingeteilt\. Dort eingeteilt: Linus Tannreich/u],
  ["einsatzleiter", "äh was war denn heut in beispiel hausen los gabs da was besonderes", "koo-f21", /Beispielhausen Bf.*kein Vorkommnis eingetragen/u],
  ["chefin", "Gab es gestern in Testdorf ein Vorkommnis?", "koo-f21", /Testdorf BÜ, Dienstag, 15\.12\.2026/u],
  ["chefin", "sag mal für wen machen wir denn probe heim is des die f s g oder die infra go", "plan-f19", /Probeheim Strecke: Kunde: Kunde Drei/u],
  ["einsatzleiter", "testdorf ansprechparter vom kunde wer is des + nr", "plan-f15", /Testdorf BÜ: .*Ansprechpartner/u],
  ["chefin", "Muss in Testdorf auch ein Bahnübergangsposten stehen oder reichen normale Posten?", "plan-f45", /Linus Tannreich \(100 SI\)/u],
  ["einsatzleiter", "musterstadt langen 2 posten oder wollten die 3", "plan-f45", /1 Person je Schicht/u],
  ["chefin", "beispielhausen läuft das unter eignem auftrag oder hängt des an nem andern projekt", "pro-f10", /gehört zu Projekt Übung Zwei/u],
  ["chefin", "welche baustelle kommt denn als nächstes neu dazu und wann gehts da los", "plan-f50", /Als Nächstes neu: Probeheim Strecke, ab Montag, 21\.12\.2026/u],
  ["chefin", "was geht denn im monat so für die ganzen betten drauf", "unt-f10", /1\.000,00 €/u],
  ["chefin", "welche unterkunft is pro bett die teuerste", "unt-f10", /Je Bett am teuersten ist Haus Übungsblick, 250,00 €/u],
  ["chefin", "der mietvertrag von der wohnung modell bis wann können wir da eigentlich noch kündigen", "unt-f20", /Wohnung Modell: Ein Ende des Vertrags.*Kündigungsfrist/u],
  ["einsatzleiter", "mo wer hat noch kein mitfahrplatz", "fg-f2", /Montag, 21\.12\.2026/u],
  ["chefin", "was machen wir grad alles für infrago", "pro-f7", /Für InfraGo ist keine Schicht geplant/u],
  ["chefin", "Wurde das Ende von Testdorf noch mal nach hinten geschoben?", "koo-f7", /Ob ein Ende verschoben wurde/u],
  ["einsatzleiter", "äh wann müssen denn die autos am montag früh los also wann ist da abfahrt", "fg-f1", /Montag, 21\.12\.2026/u],
  ["chefin", "in der pension probe wer zieht denn da zum jahres ende aus oder bleiben die alle drin", "unt-f8", /Bis 31\.12\.2026/u],
  ["einsatzleiter", "der linus tann reich mit wem liegt der denn auf dem zimmer", "unt-f23", /Linus Tannreich/u],
  ["chefin", "Welche Unterkunft stand im Dezember am meisten leer?", "unt-f21", /Prozent/u],
  ["einsatzleiter", "Wer hat in Beispielhausen den letzten Mangel aufgeschrieben?", "qm-f20", /Beispielhausen Bf.*Keine Abweichung/u],
  ["unterkunft", "können wir ein haus loswerden", "unt-f15", /./u],
  ["unterkunft", "hammer die miete für dezember schon überwiesen", "unt-f9", /Dezember 2026: 1 Miete ist offen/u],
  ["unterkunft", "welche häuser müssen wir bald abgeben", "unt-f7", /Haus Übungsblick, am 22\.12\.2026/u],
  ["fahrgemeinschaft", "um wie viel uhr gehts morgen los für den enno", "fg-f1", /um 05:15 Uhr nach Musterstadt/u],
  ["chefin", "wer fährt bei uns eigentlich am meisten", "fg-f8", /Am meisten fährt Enno Sandmark/u],
  ["projektmanager", "wann ist projekt übung zwei vorbei", "pro-f6", /endet am 08\.01\.2027/u],
  ["projektmanager", "welches projekt fängt als nächstes an", "pro-f6", /Als Nächstes beginnt Projekt Übung Zwei/u],
  ["einsatzleiter", "wie komm ich nach testdorf", "plan-f14", /Testdorf BÜ/u],
  ["teamleiter", "gab es heute ärger in modellingen", "koo-f21", /Modellingen Hbf/u],
  ["fahrgemeinschaft", "Wer fährt nicht mit?", "fg-f2", /noch keinen Platz im Auto/u],
])("%s : %s", (d, q, ziel, text) => { const r = lies(q, d); expect(r.ziel).toBe(ziel); expect(sagt(r).replace(/\s+/gu, " ")).toMatch(text); });
it("ein Auftrag mit den Wörtern einer Frage bleibt ein Auftrag", () => {
  for (const q of ["war Pension, Problem Geld fertig, Arvid noch wohnen", "Buche Arvid ab Montag ins Haus Übungsblick", "Die Miete für Dezember ist überwiesen, Haus Übungsblick"]) expect(lies(q, "unterkunft").ziel, q).not.toMatch(/^unt-f/u);
});
it("Aussage und Bitte bleiben Aufträge, die Frage bekommt den Plan", () => {
  expect(lies("Der Kunde in Musterstadt will Freitag zwei Mann mehr", "einsatzleiter").ziel).toMatch(/^g:po_posten/u); expect(lies("schreib den Leuten nach Hanau, wann die Fahrt losgeht", "fahrgemeinschaft").ziel).toBe("g:fg_abfahrt"); expect(lies("Will der Kunde in Musterstadt ab Januar mehr Leute haben als jetzt?", "chefin").ziel).toBe("plan-f45");
});
it("die Nachbarfragen behalten ihre Antwort", () => {
  const F = [["chefin", "wo arbeitet sverre grad", "plan-f50"], ["chefin", "Welche Geräte sind gemietet?", "mat-f20"], ["chefin", "Wer ist der Ansprechpartner in Testdorf?", "plan-f15"], ["chefin", "Wie steht es um Beispielhausen?", "plan-f47"], ["chefin", "Wer ist im Büro für Rechnungen zuständig?", "pers-f13"], ["chefin", "Wer hat morgen in Testdorf Aufsicht?", "plan-f50"], ["chefin", "wer ist der Kunde in Testdorf", "plan-f19"], ["projektmanager", "welche Projekte sind fertig zum Abrechnen", "ln-f12"], ["chefin", "welche Projekte sind fertig zum Abrechnen", "ln-f12"]];
  expect(F.map(([d, q]) => lies(q, d).ziel)).toEqual(F.map(([, , z]) => z)); expect(sagt(lies("Wer ist der Ansprechpartner in Testdorf?", "chefin"))).not.toMatch(/Von uns/u);
});
