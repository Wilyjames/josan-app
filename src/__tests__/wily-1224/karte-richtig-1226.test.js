// S5, 26.12.2026 — Redensarten, die eine falsche Karte öffneten (voll1224/karteRichtig1226.js) : jede gibt den Auftrag in der Form ihrer Karte zurück ; ein ähnlicher Satz mit anderem Sinn bleibt liegen.
import { it, expect } from "vitest";
import { karteRichtig, lagerOderSchutz } from "../../modules/assistent/voll1224/karteRichtig1226.js";
import { gefahrHoeren } from "../../modules/assistent/voll1224/gefahrLage1226.js";
import { fraglich } from "../../modules/assistent/voll1224/privat1226.js";
const k = (s, drole = "chefin") => karteRichtig(s, { drole, welt: null });
it("das Büro : die Redensart wird der Auftrag ihrer Karte", () => {
  expect(k("Einmal Strg+Z für die Planung, bitte.")).toBe("Mach die letzte Änderung rückgängig");
  expect(k("Kannste mir sagen, ob es Silvester am Gbf stürmt?")).toBe("Wetter Silvester am Gbf?");
  expect(k("Ennos Fahrt streichen komplett")).toBe("Lös die Fahrt von Enno auf");
  expect(k("Wir brauchen dringend Absperrgitter, frag die an.")).toBe("Weise der Materialwirtschaft eine Aufgabe zu: Absperrgitter bereitstellen, bis heute");
  expect(k("Das speichern für Projekt Eins, später gucken")).toBe("Speichere die Variante für Projekt Eins");
});
it("die App des Mitarbeiters", () => {
  expect(k("Isch mei Krankezettel bei euch akomme?", "mitarbeiter")).toBe("Ist mein Krankenschein angekommen?");
  expect(k("Schicht wechseln okay für mich", "mitarbeiter")).toBe("Ja, ich nehme den Tausch an");
});
it("was anders gemeint ist, bleibt liegen", () => {
  for (const s of ["Wir brauchen dringend zwei Mann, frag die an.", "Wer fährt morgen?", "Wie ist das Wetter morgen?", "Alba arbeitet am Montag in Testdorf"]) expect(k(s), s).toBe(null);
  for (const s of ["tausch passt mir nicht", "Bin krank, Attest schicke ich euch gleich", "Der Zug ist da"]) expect(k(s, "mitarbeiter"), s).toBe(null);
});
it("Helm und Weste gibt es im Lager und in der Schutzausrüstung : Wily fragt, außer der Satz sagt es", () => {
  expect(lagerOderSchutz("Bestand Helm: 12").chips.map((c) => c.frage)).toEqual(["⇢g:psa_bestand Setz den Bestand von Helm auf 12", "⇢g:mm_bestand Bestand von Helm auf 12"]);
  expect(lagerOderSchutz("Setz den Bestand Helm im Lager auf 12")).toEqual({ satz: "Bestand von Helm auf 12" });
  for (const s of ["Bestand Warnbake: 12", "Winterjacke als Artikel anlegen", "Wie viele Helme haben wir?", "Gib Alba zwei Helme"]) expect(lagerOderSchutz(s), s).toBe(null);
});
it("ein Kratzer am Auto ist keine Gefahr, ein Unfall schon ; « Ich neue Haus » bleibt eine Meldung", () => {
  expect(gefahrHoeren("Der Kastnwong oans hat an Kratzer an da Seitn")).toBe(null);
  expect(gefahrHoeren("Hilfe, Mann liegt im Gleis und blutet")).not.toBe(null);
  for (const s of ["Ich neue Haus, Straße anders", "ich kom doch noch", "In Testdorf eingetroffen"]) expect(fraglich(s), s).toBe(false);
});
it("Zug 69 : was nach dem Zug 65 verloren ging, und jedes Mal das Gegenteil", () => {
  const welt = { data: { weeks: [{ monday: "2026-12-21T00:00:00.000Z", blocks: [{ titles: Array(7).fill("Beispielhausen Bf"), days: [], pers: [] }, { titles: Array(7).fill("Probeheim Strecke"), days: [], pers: [] }] }], stammdaten: { mitarbeiter: [{ id: "m1", name: "Sverre Morgental" }, { id: "m2", name: "Linus Tannreich" }] } } }, b = (s) => karteRichtig(s, { drole: "chefin", welt }), m = (s) => karteRichtig(s, { drole: null, welt: null });
  expect(b("Also die Truppe in Beispielhausen soll wissen, dass morgen der Kunde vorbeischaut.")).toBe("Schreib allen in Beispielhausen Bf: Ihr sollt wissen, dass morgen der Kunde vorbeischaut");
  expect(b("Der Kunde in Beispielhausen soll wissen, dass morgen die Truppe später kommt.")).toBe(null);
  expect(b("Du, der Sverre hat mir den Urlaubszettel gegeben, 11. bis 22. Januar, trag den ein.")).toBe("Trag für Sverre Morgental Urlaub ein vom 11. Januar bis 22. Januar");
  expect(b("Halte fest, dass Sverre vom 25.01. bis 27.01. in den Ferien ist.")).toBe("Trag für Sverre Morgental Urlaub ein vom 25.01. bis 27.01.");
  for (const s of ["Halte fest, dass Sverre vom 25.01. bis 27.01. nicht in den Ferien ist.", "Ist Sverre vom 25.01. bis 27.01. in den Ferien?", "Lehn den Urlaubszettel von Sverre ab, 11. bis 22. Januar"]) expect(b(s), s).toBe(null);
  expect(b("Pension Probe: Miete prüfen")).toBe("Die Mietzahlung der Pension Probe ist in Klärung");
  for (const s of ["Pension Probe: Miete bezahlt", "Pension Probe: Miete überweisen"]) expect(b(s), s).toBe(null);
  expect(b("schik linus: bus steht vor der tür")).toBe("Schreib Linus Tannreich: Bus steht vor der tür");
  expect(b("Verlänger d'Frischt z'Probeheim bis Endi Januar")).toBe("Verlängere die Frist der Abweichung in Probeheim Strecke bis 31. Januar");
  expect(b("Verlängere die Baustelle Probeheim bis Ende Januar")).toBe(null);
  expect(m("Mein Arzttermin für den 30.12.2026 steht noch nicht fest, deshalb keine Zu- oder Absage von mir")).toMatch(/^Ich weiß noch nicht, ob ich am 30\.12\.(?:2026)? arbeiten kann$/u);
  expect(m("Ich lass meine Schicht, wie sie ist, lehn die Anfrage von Elif ab")).toBe("Ich lehne den Tausch mit Elif ab"); expect(m("Sitzplatz wieder freigeben")).toBe("Ich fahre nicht mit");
  for (const s of ["Ich sage die Schicht am 30.12. ab", "Ich nehme die Anfrage von Elif an", "Sitzplatz im Bus behalten"]) expect(m(s), s).toBe(null);
});
it("« Fordere vier Helme an » geht an die Materialwirtschaft ; Leute und Nachweise nicht", () => {
  expect(k("Fordere vier Helme an", "einsatzleiter")).toBe("Weise der Materialwirtschaft eine Aufgabe zu: Vier Helme bereitstellen, bis heute");
  for (const s of ["Fordere vier Helfer an", "Fordere drei Nachweise an"]) expect(k(s, "einsatzleiter"), s).toBe(null); expect(k("Fordere vier Helme an", "material")).toBe(null);
});
it("Anschrift, Nachtrag, Reparatur, Fahrt : nie die Karte daneben", () => {
  const welt = { data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Joris Fernbach" }] } } }, b = (s) => karteRichtig(s, { drole: "einsatzleiter", welt });
  expect(b("Joris braucht fürs Navi die Straße von seiner Wohnung, leite die weiter")).toBe("Schick Joris Fernbach die Adresse der Unterkunft"); expect(b("Verlängere die Wohnung von Joris um eine Woche")).toBe(null);
  expect(b("Nachtrag eins Stunden neu zwölf")).toBe("Setz beim Nachtrag N-001 die Stunden auf 12"); expect(b("Neuer Nachtrag, zwölf Stunden")).toBe(null);
  expect(b("Kannst du für den Kleinwagen 8 die Reparatur anmelden, die muss noch wer genehmigen")).toBe("Leg die Reparatur am Kleinwagen 8 zur Genehmigung vor"); expect(b("Reparatur Kleinwagen 8 genehmigen")).toBe(null);
  expect(b("Tausch bei der Fahrgemeinschaft den Wagen aus, die morgen früh losfährt, welche Strecke sag ich gleich")).toBe("Gib der Fahrt morgen ein anderes Fahrzeug"); expect(b("Pass die Fahrten dem Plan an")).toBe(null);
});
