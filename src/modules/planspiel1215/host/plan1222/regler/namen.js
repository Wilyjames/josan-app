// PLAN 1222 · REGLER — les mots : chaque Frist connue de l'app avec un nom simple, une phrase, et les lieux où elle agit.
//  Égalité prouvée par le banc : mêmes (sorte, élément) que FRISTEN_KATALOG + F2B_FRISTEN + Q1_FRISTEN + BEDINGUNG_FRISTEN ;
//  `glieder` contient GLIED_PARAMETER (ReglerVoll.jsx). Une Frist inconnue ici reste lisible (nom de repli), jamais une clé brute.
const f = (name, satz, o = {}) => Object.freeze({ name, satz, profil: null, glieder: [], wirkt: [], bed: [], projekt: false, max: null, ...o });

export const FRIST = Object.freeze({
  "vorwarnung:abfahrt": f("Wann eine offene Schicht dringend wird", "So viele Stunden vor Beginn rückt eine offene Schicht nach oben.", { profil: "einsatzleiter", glieder: [2], wirkt: [2, 3], bed: ["person_regel", "einweisung", "fahrzeug", "fahrt", "unterkunft", "material"], projekt: true, max: 336 }),
  "objektiv:entscheidung_2t": f("Zeit für eine Entscheidung", "So lange darf eine Entscheidung der Geschäftsführung offen bleiben.", { profil: "chefin", projekt: true, max: 20 }),
  "objektiv:blockiert_2t": f("Zeit für eine blockierte Aufgabe", "So lange darf eine Aufgabe blockiert sein, bevor sie als Abweichung zählt.", { profil: "teamleiter", projekt: true, max: 14 }),
  "objektiv:plan_bestaetigt": f("Wann die Schichten bestätigt sein sollen", "So viele Tage vor Wochenbeginn soll jede Schicht bestätigt sein.", { profil: "einsatzleiter", glieder: [2, 3], wirkt: [2, 3, 4], projekt: true, max: 14 }),
  "objektiv:abwesenheit_tag": f("Zeit, eine Abwesenheit einzuordnen", "So schnell soll klar sein, warum jemand fehlt.", { profil: "einsatzleiter", glieder: [3, 4], wirkt: [2, 3, 4], projekt: true, max: 14 }),
  "objektiv:vorschuss_2t": f("Zeit für einen Vorschuss", "So lange darf ein Vorschuss-Antrag offen bleiben.", { profil: "lohn", max: 20 }),
  "objektiv:ln_3t": f("Wann der Leistungsnachweis raus sein soll", "So viele Werktage nach der Woche soll der Nachweis verschickt sein.", { profil: "lnb", glieder: [5, 7], wirkt: [5, 7], projekt: true, max: 20 }),
  "objektiv:ruecklauf_2t": f("Zeit, einen Rücklauf zu prüfen", "So schnell soll ein zurückgeschickter Nachweis geprüft sein.", { profil: "lnb", glieder: [5], wirkt: [5, 7], projekt: true, max: 20 }),
  "objektiv:beleg_48h": f("Zeit, einen Tankbeleg zu prüfen", "So lange darf ein Tankbeleg ungeprüft liegen.", { profil: "kraftstoff", bed: ["kraftstoff"], max: 240 }),
  "objektiv:nk_5t": f("Zeit, einen Mangel zu bewerten", "So schnell soll eine Abweichung in der Qualität bewertet sein.", { profil: "qm", projekt: true, max: 20 }),
  "relance:netz:erinnerung": f("Erste Erinnerung an einen Schritt", "So viele Werktage nach Ablauf der Frist wird erinnert.", { profil: "teamleiter", max: 60 }),
  "relance:netz:vertretung": f("Schritt an die Vertretung geben", "So viele Werktage nach Ablauf übernimmt die Vertretung.", { profil: "teamleiter", max: 60 }),
  "relance:netz:leitung": f("Schritt an die Leitung geben", "So viele Werktage nach Ablauf erfährt es die Leitung.", { profil: "teamleiter", max: 60 }),
  "relance:netz:gf": f("Schritt an die Geschäftsführung geben", "So viele Werktage nach Ablauf erfährt es die Geschäftsführung.", { profil: "chefin", max: 60 }),
  "relance:aufgabe_eskalation": f("Aufgabe ohne Antwort weitergeben", "So viele Stunden ohne Antwort, dann geht die Aufgabe eine Stelle höher.", { profil: "teamleiter", max: 240 }),
  "relance:bestaetigung:1": f("Erste Erinnerung an die Mitarbeiter", "So viele Tage ohne Bestätigung, dann wird das erste Mal erinnert.", { profil: "einsatzleiter", glieder: [3], wirkt: [3, 4], max: 14 }),
  "relance:bestaetigung:2": f("Zweite Erinnerung an die Mitarbeiter", "So viele Tage ohne Bestätigung, dann wird noch einmal erinnert.", { profil: "einsatzleiter", glieder: [3], wirkt: [3, 4], max: 30 }),
  "relance:bestaetigung_einsatzplanung:1": f("Einsatzplan: erste Erinnerung", "So viele Tage ohne Bestätigung des Einsatzplans, dann wird erinnert.", { profil: "einsatzleiter", glieder: [3], wirkt: [3, 4], max: 14 }),
  "relance:bestaetigung_einsatzplanung:2": f("Einsatzplan: zweite Erinnerung", "So viele Tage ohne Bestätigung des Einsatzplans, dann wird noch einmal erinnert.", { profil: "einsatzleiter", glieder: [3], wirkt: [3, 4], max: 30 }),
  "vorwarnung:fahrzeug_tuev_laeuft_ab#1": f("TÜV: erste Warnung", "So viele Tage vor Ablauf wird das erste Mal gewarnt.", { profil: "fuhrpark", bed: ["fahrzeug"], max: 180 }),
  "vorwarnung:fahrzeug_tuev_laeuft_ab#2": f("TÜV: zweite Warnung", "So viele Tage vor Ablauf wird es dringend.", { profil: "fuhrpark", bed: ["fahrzeug"], max: 180 }),
  "vorwarnung:fahrzeug_tuev_laeuft_ab#3": f("TÜV: letzte Warnung", "So viele Tage vor Ablauf kommt die letzte Warnung.", { profil: "fuhrpark", bed: ["fahrzeug"], max: 90 }),
  "vorwarnung:fuehrerschein_laeuft_ab#1": f("Führerschein: erste Warnung", "So viele Tage vor Ablauf wird das erste Mal gewarnt.", { profil: "fuhrpark", bed: ["fahrzeug"], max: 180 }),
  "vorwarnung:fuehrerschein_laeuft_ab#2": f("Führerschein: zweite Warnung", "So viele Tage vor Ablauf wird es dringend.", { profil: "fuhrpark", bed: ["fahrzeug"], max: 180 }),
  "vorwarnung:fuehrerschein_laeuft_ab#3": f("Führerschein: letzte Warnung", "So viele Tage vor Ablauf kommt die letzte Warnung.", { profil: "fuhrpark", bed: ["fahrzeug"], max: 90 }),
  "vorwarnung:nachweis": f("Nachweis: Warnung vor Ablauf", "So viele Tage vorher wird gemeldet, dass ein Nachweis abläuft.", { profil: "verwaltung", bed: ["person_regel"], max: 180 }),
  "relance:nachtrag": f("Beim Nachtrag nachfassen", "So viele Tage ohne Entscheidung, dann wird beim Kunden nachgefasst.", { profil: "projektmanager", glieder: [7], wirkt: [7], projekt: true, max: 90 }),
  "relance:signal:absage": f("Störung: Absage", "So viele Stunden darf eine Absage ohne Lösung bleiben.", { profil: "einsatzleiter", glieder: [3], wirkt: [3, 4], max: 48 }),
  "relance:signal:vortag": f("Störung: hindert eine Schicht", "So viele Tage vor der Schicht muss es bis 16:00 Uhr gelöst sein.", { profil: "einsatzleiter", glieder: [2, 3], wirkt: [3, 4], max: 14 }),
  "relance:signal:person": f("Störung: eine Person wartet", "So viele Werktage darf eine Frage, ein Antrag oder eine Nachricht warten.", { profil: "teamleiter", max: 10 }),
  "relance:signal:bericht": f("Störung: Tagesbericht", "So viele Tage später muss der Tagesbericht um 10:00 Uhr da sein.", { profil: "teamleiter", max: 7 }),
  "relance:signal:ln": f("Störung: Leistungsnachweis", "So viele Werktage nach dem Einsatz muss der Nachweis da sein.", { profil: "lnb", glieder: [5], wirkt: [5, 6], max: 20 }),
  "relance:ln_nachweis": f("Leistungsnachweis: fällig nach der Schicht", "So viele Tage nach der Schicht muss der Leistungsnachweis da sein.", { profil: "lnb", glieder: [5], wirkt: [5, 6] }),   // REGLER-100 (25.12.) : la seule Frist connue sans nom (« Eigene Frist »)
  "relance:signal:daten": f("Störung: Angabe fehlt", "So viele Tage darf eine Angabe fehlen.", { profil: "statistiker", max: 60 }),
  "relance:signal:geld": f("Störung: Geld", "So viele Werktage darf eine Zahlung oder eine Rechnung offen bleiben.", { profil: "statistiker", glieder: [7], wirkt: [7], max: 30 }),
  "relance:ohne_antwort": f("Nachrichten ohne Antwort", "So viele Tage zurück zeigt die Kommunikation Nachrichten, auf die niemand geantwortet hat.", { profil: "teamleiter", max: 60 }),
  "veraltet:messung": f("Ab wann eine Zahl alt ist", "Nach so vielen Stunden gilt eine Messung als veraltet.", { profil: "master", bed: ["system"], max: 168 }),
  "vorwarnung:bedingung_vorlauf": f("Wie weit voraus geprüft wird", "So viele Tage im Voraus prüft der Zwilling Person, Fahrzeug, Unterkunft und Material.", { profil: "einsatzleiter", bed: ["person_regel", "einweisung", "fahrzeug", "fahrt", "unterkunft", "material", "kraftstoff", "system"], max: 90 }),
});
export const fristName = (art, element) => FRIST[`${art}:${element}`] || null;

const EINS = { werktage: "Werktag", tage: "Tag", stunden: "Stunde" }, VIELE = { werktage: "Werktage", tage: "Tage", stunden: "Stunden" };
export const einheitText = (e, n = 2) => (Number(n) === 1 ? EINS : VIELE)[e] || "";
const zahl = (n) => String(Math.round(Number(n) * 100) / 100).replace(".", ",");
export const dauerText = (n, e) => (n == null ? "nicht gelesen" : `${zahl(n)} ${einheitText(e, n)}`);
export const prozentText = (anteil) => (anteil == null ? "nicht gelesen" : `${zahl(Math.round(anteil * 1000) / 10)} %`);

/** Les maillons, dits en mots simples (nom du réglage, but). */
export const GLIED = Object.freeze({
  2: { name: "Ziel: Stunden geplant", satz: "Dieser Teil der beauftragten Stunden soll im Wochenplan stehen.", ziel: "Mehr beauftragte Stunden im Plan" },
  3: { name: "Ziel: Schichten bestätigt", satz: "Dieser Teil der beauftragten Stunden soll von den Mitarbeitern bestätigt sein.", ziel: "Mehr Schichten rechtzeitig bestätigt" },
  4: { name: "Ziel: Schichten durchgeführt", satz: "Dieser Teil der beauftragten Stunden soll wirklich gearbeitet sein.", ziel: "Weniger ausgefallene Schichten" },
  5: { name: "Ziel: Stunden nachgewiesen", satz: "Dieser Teil der beauftragten Stunden soll einen fertigen Leistungsnachweis haben.", ziel: "Leistungsnachweise schneller fertig" },
  6: { name: "Ziel: Stunden freigegeben", satz: "Dieser Teil der Stunden soll freigegeben sein.", ziel: "Stunden schneller freigegeben" },
  7: { name: "Ziel: Stunden in der Bilanz", satz: "Dieser Teil der beauftragten Stunden soll am Ende in der Bilanz stehen.", ziel: "Mehr Stunden bis zur Bilanz" },
});
export const BED_ZIEL = Object.freeze({
  person_regel: "Weniger Ausfälle wegen fehlender Nachweise", einweisung: "Jeder ist rechtzeitig eingewiesen", fahrzeug: "Fahrzeug und Fahrer immer bereit",
  fahrt: "Jeder hat eine Fahrt", unterkunft: "Jeder hat eine Unterkunft", material: "Material rechtzeitig da", kraftstoff: "Tankbelege schneller geprüft", system: "Zugänge und Daten in Ordnung",
});
export const BED_NAME = Object.freeze({
  person_regel: "gültige Nachweise", einweisung: "alle eingewiesen", fahrzeug: "Fahrzeug und Fahrer", fahrt: "Fahrt für alle", unterkunft: "Unterkunft für alle",
  material: "Material bereit", kraftstoff: "Tankbelege geprüft", system: "Zugänge in Ordnung",
});
