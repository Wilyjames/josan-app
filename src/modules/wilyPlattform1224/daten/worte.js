// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LES MOTS D'UNE CARTE, à partir de ceux de la fiche du métier (smart/profil/fiche.js).
//  Là-bas, une ligne est une étiquette avec son nombre à droite : « Offene Posten in 72 Stunden   1 ». Sur une carte, le nombre se lit
//  AVEC le mot, comme une phrase : « NÄCHSTE 72 STUNDEN — 1 offener Posten », « MORGEN IM EINSATZ — 8 Personen eingeplant »
//  (minuscule, sauf un nom). Cette table ne fait que couper l'étiquette en deux et l'accorder ; elle ne change ni ce qui est compté, ni l'écran qui
//  s'ouvre. PUR.
//   [ sur-titre, le mot pour un, le mot pour plusieurs (absent : le même) ]
//  Une étiquette qui n'est pas ici (une ligne neuve de la fiche) : le nom de l'écran en sur-titre, l'étiquette telle quelle.
// ============================================================
const FEHLT = ["fehlt", "fehlen"], ABLAUF = ["läuft ab", "laufen ab"];
const OHNE_FAHRT = ["Person ohne Fahrt", "Personen ohne Fahrt"], WECHSEL = ["Einzug oder Auszug", "Einzüge oder Auszüge"], ABFAHRT = ["Abfahrt", "Abfahrten"];

const WORT = new Map(Object.entries({
  // Plan
  "Heute im Einsatz": ["Heute im Einsatz", "Person eingeplant", "Personen eingeplant"],
  "Morgen im Einsatz": ["Morgen im Einsatz", "Person eingeplant", "Personen eingeplant"],
  "Offene Posten in 72 Stunden": ["Nächste 72 Stunden", "offener Posten", "offene Posten"],
  "Nicht bestätigt, Beginn in 24 Stunden": ["Beginn in 24 Stunden", "nicht bestätigt"],
  "Zu wenig Ruhe zwischen zwei Schichten": ["Zwischen zwei Schichten", "zu kurze Ruhezeit", "zu kurze Ruhezeiten"],
  "Schichten ohne Uhrzeit": ["Wochenplan", "Schicht ohne Uhrzeit", "Schichten ohne Uhrzeit"],
  "Schichten mit Problem": ["Wochenplan", "Schicht mit Problem", "Schichten mit Problem"],
  "Schichten ohne Rückmeldung „gemacht“": ["Durchführung, 7 Tage", "Schicht ohne Rückmeldung", "Schichten ohne Rückmeldung"],
  "Tausch zu entscheiden": ["Schichttausch", "zu entscheiden"],
  "Abwesenheiten ungeklärt": ["Abwesenheiten", "ungeklärt"],
  "Abwesenheiten zu beantworten": ["Abwesenheiten", "zu beantworten"],
  "Material, Bett oder Fahrt fehlt": ["Material, Bett oder Fahrt", ...FEHLT],
  "Das haben wir hier gelernt": ["Das haben wir hier gelernt", "Lektion", "Lektionen"],
  // Leitung, Aufgaben, Qualität
  "Zu entscheiden": ["Zu entscheiden", "Entscheidung", "Entscheidungen"],
  "Aufgaben ohne Verantwortliche": ["Aufgaben", "ohne Verantwortliche"],
  "Überfällige Aufgaben": ["Aufgaben", "überfällig"],
  "Blockierte Aufgaben": ["Aufgaben", "blockiert"],
  "Laufende Ketten": ["Laufende Ketten", "Kette", "Ketten"],
  "Lücken in der Audit-Probe": ["Audit-Probe", "Lücke", "Lücken"],
  "Abweichungen über der Frist": ["Abweichungen", "über der Frist"],
  "Abweichungen zu bewerten": ["Abweichungen", "zu bewerten"],
  "Maßnahmen über der Frist": ["Maßnahmen", "über der Frist"],
  "Wirksamkeit zu prüfen": ["Wirksamkeit", "zu prüfen"],
  "Kontrollen zu vervollständigen": ["Kontrollen", "zu vervollständigen"],
  // Leistungsnachweise, Projekte, Kosten
  "Offene Leistungsnachweise der Woche": ["Leistungsnachweise", "offen diese Woche"],
  "Vom Kunden abgelehnt oder zu korrigieren": ["Leistungsnachweise", "abgelehnt oder zu korrigieren"],
  "Unterschrift oder Empfänger fehlt": ["Leistungsnachweise", "ohne Unterschrift oder Empfänger"],
  "Rücklauf zu prüfen": ["Rücklauf", "zu prüfen"],
  "Scans ohne Zuordnung": ["Scans", "ohne Zuordnung"],
  "Kunde ohne gewählte LN-Vorlage": ["LN-Vorlage", "Kunde ohne Vorlage", "Kunden ohne Vorlage"],
  "Leistung ohne Rechnung": ["Rechnungen", "Leistung ohne Rechnung", "Leistungen ohne Rechnung"],
  "Rechnungen überfällig": ["Rechnungen", "überfällig"],
  "Aufträge knapp am Soll": ["Aufträge", "knapp am Soll"],
  "Aufträge fast ausgeschöpft": ["Aufträge", "fast ausgeschöpft"],
  "Lose knapp am Soll": ["Lose", "knapp am Soll"],
  "Varianten zu entscheiden": ["Varianten", "zu entscheiden"],
  "Nachträge einzureichen": ["Nachträge", "einzureichen"],
  "Nachträge beim Kunden": ["Nachträge", "beim Kunden"],
  "Kosten ohne Baustelle": ["Kosten", "ohne Baustelle"],
  "Offene Befunde": ["Befunde", "offen"],
  // Lohn, Personen
  "Ist-Stunden weichen vom Plan ab": ["Ist-Stunden", "Abweichung vom Plan", "Abweichungen vom Plan"],
  "Abrechnungen noch nicht angesehen": ["Abrechnungen", "noch nicht angesehen"],
  "Nicht planbare Mitarbeiter": ["Mitarbeiter", "nicht planbar"],
  "Nachweise laufen ab": ["Nachweise", ...ABLAUF],
  "Nachweis fehlt vor der Schicht": ["Nachweise", "fehlt vor der Schicht", "fehlen vor der Schicht"],
  "Neu im Haus, 30 Tage davor und danach": ["Neu im Haus", "Person", "Personen"],
  "Auffällige Dokumente": ["Dokumente", "auffällig"],
  "Doppelte Mitarbeiter-Akten": ["Mitarbeiter-Akten", "doppelt"],
  "Zuständige ohne Recht": ["Zuständige", "ohne Recht"],
  "Geändert seit gestern": ["Seit gestern", "Änderung", "Änderungen"],
  // Material, Fuhrpark, Kraftstoff
  "Heute auszugeben": ["Material heute", "auszugeben"],
  "Für morgen vorzubereiten": ["Material für morgen", "vorzubereiten"],
  "Material nicht bereit oder nicht erhalten": ["Material", "nicht bereit oder nicht erhalten"],
  "Rückgabe überfällig": ["Rückgaben", "überfällig"],
  "Bestand unter der Mindestmenge": ["Bestand", "unter der Mindestmenge"],
  "Bedarf der nächsten Woche": ["Material nächste Woche", "Baustelle mit Bedarf", "Baustellen mit Bedarf"],
  "Schichten ohne passendes Fahrzeug": ["Fahrzeuge", "Schicht ohne passendes Fahrzeug", "Schichten ohne passendes Fahrzeug"],
  "Fahrzeug doppelt vergeben, 7 Tage": ["Nächste 7 Tage", "Fahrzeug doppelt vergeben", "Fahrzeuge doppelt vergeben"],
  "Freie Fahrzeuge heute": ["Fahrzeuge heute", "frei"],
  "Freie Fahrzeuge morgen": ["Fahrzeuge morgen", "frei"],
  "TÜV läuft ab": ["TÜV", ...ABLAUF],
  "Führerschein läuft ab": ["Führerscheine", ...ABLAUF],
  "Übergabe-Protokoll fehlt": ["Übergabe-Protokolle", ...FEHLT],
  "Tankbelege fehlen": ["Tankbelege", ...FEHLT],
  "Tankanfragen für heute und morgen": ["Tankanfragen", "für heute und morgen"],
  "Offene Tankanfragen": ["Tankanfragen", "offen"],
  "Konten im Minus": ["Konten", "im Minus"],
  "Tankbeleg sieht aus wie ein anderer": ["Tankbelege", "sieht aus wie ein anderer", "sehen aus wie andere"],
  // Unterkunft, Fahrgemeinschaft
  "Ein Bett fehlt": ["Betten", ...FEHLT],
  "Freie Betten heute": ["Betten heute", "frei"],
  "Freie Betten morgen": ["Betten morgen", "frei"],
  "Heute Einzug oder Auszug": ["Unterkunft heute", ...WECHSEL],
  "Morgen Einzug oder Auszug": ["Unterkunft morgen", ...WECHSEL],
  "Unterkunft vorgeschlagen, noch nicht entschieden": ["Unterkunft", "Vorschlag noch nicht entschieden", "Vorschläge noch nicht entschieden"],
  "Unterkunft nicht beurteilbar, Angaben fehlen": ["Unterkunft", "nicht beurteilbar, Angaben fehlen"],
  "Fahrten nach Planänderung prüfen": ["Fahrten nach Planänderung", "zu prüfen"],
  "Heute ohne eingetragene Fahrt": ["Fahrten heute", ...OHNE_FAHRT],
  "Morgen ohne eingetragene Fahrt": ["Fahrten morgen", ...OHNE_FAHRT],
  "Abfahrten heute": ["Fahrten heute", ...ABFAHRT],
  "Abfahrten morgen": ["Fahrten morgen", ...ABFAHRT],
}));

/** L'étiquette d'une ligne et son nombre → { ueber, wort }. `schirm` : le nom de l'écran, pour une étiquette inconnue. */
export function karteWorte(etikett, zahl, schirm = "") {
  const w = WORT.get(String(etikett || ""));
  if (!w) return { ueber: schirm || "Heute", wort: String(etikett || "") };
  return { ueber: w[0], wort: zahl === 1 || w.length < 3 ? w[1] : w[2] };
}
/** L'étiquette a-t-elle ses mots de carte ? (le banc) */
export const hatWorte = (etikett) => WORT.has(String(etikett || ""));

export const ZEILE_MAX = 46;
/** Ce qui compte le plus dans un cas : il passe devant le nombre de personnes et devant « +2 weitere ». */
const WICHTIG = /nicht bestätigt|ohne Uhrzeit|fehlt|abgelaufen|über dem Soll/;
/** La ligne sous le chiffre : une seule, courte. Le premier cas à ses mots entiers : le lieu, l'heure, puis ce qui compte (« 1 nicht bestätigt »), puis ce qui tient encore. */
export function kurzeZeile(punkt, mehr = "", max = ZEILE_MAX) {
  const teile = String(punkt || "").split(" · ").filter(Boolean), aus = teile.slice(0, 1), passt = (x) => [...aus, x].join(" · ").length <= max;
  if (!aus.length) return mehr;
  if (aus[0].length > max) return `${aus[0].slice(0, max - 1).trimEnd()}…`;
  if (teile[1] && passt(teile[1])) aus.push(teile[1]);
  const wichtig = teile.slice(2).find((x) => WICHTIG.test(x)), rest = teile.slice(2).filter((x) => x !== wichtig);
  if (wichtig && passt(wichtig)) aus.push(wichtig);
  if (mehr) { if (passt(mehr)) aus.push(mehr); return aus.join(" · "); }
  for (const x of rest) { if (!passt(x)) break; aus.push(x); }
  return aus.join(" · ");
}
