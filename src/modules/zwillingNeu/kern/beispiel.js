// ZWILLING NEU — un monde INVENTÉ, dans la forme des Teile du direct : pour les bancs, les captures et les fenêtres qui travaillent avant leurs données. Aucun vrai nom.
export const BEISPIEL_JETZT = Date.parse("2030-01-09T09:00:00Z");   // mercredi 09.01.2030, 10:00 à Berlin
const f = (regel, rest = {}) => ({ id: `${regel}:gesamt`, regel, schwere: "orange", text: regel, ursache: null, baustelle: null, person: null, objekte: [], tag: null, beginn: null, frist: null, anzahl: null, ziel: null, sid: null, nichtGemessen: false, ...rest });
const EL = [
  f("schicht_unbestaetigt", { id: "schicht_unbestaetigt:07.01-13.01.30_3_3_0", sid: "07.01-13.01.30_3_3_0", baustelle: "Musterstadt Nord", tag: "2030-01-10", beginn: "2030-01-10T05:00:00.000Z" }),
  f("schicht_unbestaetigt", { id: "schicht_unbestaetigt:07.01-13.01.30_4_4_0", sid: "07.01-13.01.30_4_4_0", baustelle: "Beispielheim", tag: "2030-01-11", beginn: "2030-01-11T21:00:00.000Z" }),
  f("schicht_unbestaetigt", { id: "schicht_unbestaetigt:07.01-13.01.30_1_0_0", sid: "07.01-13.01.30_1_0_0", baustelle: "Altmuster", tag: "2030-01-07", beginn: "2030-01-07T05:00:00.000Z" }),
  f("einweisung_fehlt", { id: "einweisung_fehlt:p7", schwere: "rot", person: "Erika Beispiel", baustelle: "Musterstadt Nord", tag: "2030-01-10" }),
  f("aufgabe_ueberfaellig", { id: "aufgabe_ueberfaellig:t1", schwere: "rot", frist: "2030-01-05", objekte: ["Kran bestellen"] }),
  f("kette_schritt_wartet", { id: "netz:k9#2", text: "Ersatz suchen", frist: "2030-01-09", anzahl: 4 }),
  f("abwesenheit_offen", { person: "Max Muster", ursache: "geheim", anzahl: 2 }),
  f("nachweis_laeuft_ab", { id: "nachweis_laeuft_ab:p8", person: "Jo Probe", frist: "2030-02-20" }),
  f("lohn_ist_abweichung", { anzahl: 3 }), f("tausch_offen", { nichtGemessen: true }),
];
const fall = (id, sorte, rest) => ({ id, sorte, zustaendig: "einsatzleiter", zustand: "offen", folgen: [], gesten: [], optionen: [], objekte: [], ...rest });
export const BEISPIEL_TEILE = Object.freeze({
  FILES: { einsatzleiter: { faelle: EL }, fuhrpark: { faelle: [f("fahrzeug_tuev_laeuft_ab", { id: "fahrzeug_tuev_laeuft_ab:f1", objekte: ["MU-ST 1"], frist: "2030-01-08" }), f("fahrzeug_tuev_laeuft_ab", { id: "fahrzeug_tuev_laeuft_ab:f2", objekte: ["MU-ST 2"], frist: "2030-01-25" })] }, qm: { faelle: [] }, chefin: { faelle: null, grund: "nicht gelesen" } },
  FAELLE: { nichtGelesen: [{ sorte: "Unterkunft", grund: "Probe" }], faelle: [
    fall("niemand-musterstadt-nord", "Niemand eingeteilt", { sorteId: "niemand", titel: "Musterstadt Nord: niemand eingeteilt", was: "Die Schicht am 09.01.2030 hat keine Person.", baustelle: "Musterstadt Nord", zustand: "blockiert", frist: "09.01.2030, 21:00 Uhr", fristIso: "2030-01-09T21:00", stunden: 32, folgen: [{ ort: "wochenplan", was: "Im Wochenplan steht keine Person." }, { ort: "einsatzleitung", was: "Die Schicht findet so nicht statt." }], gesten: [{ name: "Schicht besetzen", ziel: "/?ort=%2Fplan%2Fkw02-2030%2Fkasten-3" }], optionen: [{}, {}] }),
    fall("zusage-fehlt", "Zusage fehlt", { titel: "2 Schichten ohne Zusage", frist: "10.01.2030, 06:00 Uhr", fristIso: "2030-01-10T06:00", personen: [] }),
    fall("tuev-mu-st-1", "TÜV abgelaufen", { titel: "MU-ST 1: der TÜV ist abgelaufen", zustaendig: "fuhrpark", zustand: "blockiert", objekt: "fahrzeug:f1", objekte: ["fahrzeug:f1"], frist: "08.01.2030", fristIso: "2030-01-08" }),
    fall("lohn-aussen", "Lohn", { titel: "Lohn", zustaendig: "lohn" }),
  ] },
  DRAN: { nichtGelesen: [], vertretung: { projektmanager: "einsatzleiter" }, verdeckt: [], vorgaenge: [
    { id: "k9", art: "ablauf", name: "Abwesenheit", titel: "Ersatz suchen", dran: "einsatzleiter", rolle: "einsatzleiter", fuer: null, stand: "offen", schritt: 2, von: 4 },
    { id: "t5", art: "aufgabe", name: "Aufgabe", titel: "Menge prüfen", dran: "einsatzleiter", rolle: "projektmanager", fuer: "projektmanager", stand: "offen", frist: "2030-01-30", seit: "2030-01-08T08:00:00Z" },
  ] },
});
