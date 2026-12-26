// ZWILLING NEU — les mots courts d'une ligne (Chef, 23.12., 19:40) : titre, jour, bouton. PUR. Le texte entier reste dans la feuille ouverte et dans le nom du bouton pour la lecture d'écran.
const s = (x) => String(x ?? "").trim();
/** « Leistungsnachweis öffnen » → « Öffnen ». Seulement ces verbes-là se comprennent seuls ; un autre geste court reste entier, un très long ne garde que son verbe. */
const ALLEIN = /(?:^|\s)(öffnen|besetzen|prüfen|buchen|wählen|ansehen|lesen|zuordnen|eintragen|beantragen|bestätigen|freigeben|nachfassen|unterschreiben|erledigen|schicken|hinterlegen|bearbeiten|entscheiden|klären|nachholen|einholen|anfordern|bewerten|nachbestellen|vorbereiten|abhaken)$/i, LANG = 24;
const FEST = Object.freeze({ "Status der Aufgabe setzen": "Status setzen", "Zusagen oder absagen": "Antworten" });
export const kurzGeste = (g) => { const w = s(g).replace(/\s*\([^)]*\)$/, ""), m = ALLEIN.exec(w) || (w.length > LANG ? /(?:^|\s)([a-zäöüß]+en)$/.exec(w) : null); return FEST[w] || (m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : w); };
/** « Sa 26.12.2026, 06:00 Uhr » → « Sa 26.12. » ; sans jour : la Frist de la carte. */
export function kurzTag(e) {
  if (typeof e.tagWort === "string") return e.tagWort;   // une ligne qui en réunit plusieurs (gruppe.js) : le plus ancien ou le plus proche, dit comme tel
  const ohneJahr = (x) => s(x).split(",")[0].replace(/(\d\d\.\d\d\.)\d{4}/g, "$1");
  if (s(e.wann)) return ohneJahr(e.wann);
  const spaet = e.vorbei || (e.seit && e.seit === e.tag);
  return s(e.bis) ? `${ZUSTAND.test(kurzTitel(e)) ? (spaet ? (/abgelaufen/i.test(kurzTitel(e)) ? "seit" : "überfällig seit") : "zu erledigen bis") : spaet ? "seit" : "bis"} ${ohneJahr(e.bis)}` : "";
}
/** « Führerschein ungültig · bis 04.01. » se lisait « ungültig jusqu'au 04.01. » (ABNAHME-3, 23.12.) : après un état, la Frist se nomme. */
const ZUSTAND = /ungültig|abgelaufen|gesperrt/i;
/** Les titres trop longs pour une ligne de téléphone, en court. La feuille garde la phrase entière. */
const KURZ = Object.freeze({
  "Eine Schicht hat keine Besetzung": "Schicht ohne Besetzung", "Eine Schicht hat ein gemeldetes Problem": "Problem in einer Schicht", "Die Zusage für eine Schicht fehlt": "Zusage fehlt", "Die Einweisung ist nicht unterschrieben": "Einweisung nicht signiert",
  "Ein Mitarbeiter hat ein Problem gemeldet": "Problem gemeldet", "Ein Schichttausch wartet auf deine Entscheidung": "Schichttausch entscheiden", "Eine Abwesenheit ist nicht geklärt": "Abwesenheit ungeklärt", "Eine Krankmeldung ist eingegangen": "Neue Krankmeldung",
  "Ein Leistungsnachweis der Woche ist offen": "Leistungsnachweis offen", "Der Leistungsnachweis wurde abgelehnt": "LN wurde abgelehnt", "Ein Leistungsnachweis gehört noch zu keiner Baustelle": "LN ohne Baustelle", "Ein freigegebener Leistungsnachweis ist noch nicht verschickt": "LN noch nicht verschickt",
  "Auf dem Leistungsnachweis fehlt eine Unterschrift oder Seite": "LN unvollständig", "Ein Leistungsnachweis ist zurück und wartet auf deine Prüfung": "LN prüfen", "Im Leistungsnachweis weichen die Zeiten ab": "LN: Zeiten weichen ab", "Auf dem Leistungsnachweis steht eine andere Baustelle": "LN: andere Baustelle",
  "Für einen Leistungsnachweis ist eine Korrektur verlangt": "LN: Korrektur verlangt", "Ein Leistungsnachweis hat offene Fragen": "LN: offene Fragen", "Für eine bestätigte Schicht fehlt der Leistungsnachweis": "Leistungsnachweis fehlt", "Die Rechnung für diese Woche fehlt": "Rechnung fehlt", "Eine Rechnung ist nicht bezahlt": "Rechnung nicht bezahlt",
  "Geleistete Stunden haben keine Position im Leistungsverzeichnis": "Stunden ohne LV-Position", "Das bestellte Budget ist fast verbraucht": "Budget fast verbraucht", "Bei einem Projekt ist fast alles abgerufen": "Fast alles abgerufen", "Eine Tankanfrage wartet auf deine Antwort": "Tankanfrage beantworten",
  "Für einen Einsatz fehlt ein passendes Fahrzeug": "Fahrzeug fehlt", "Der TÜV eines Fahrzeugs ist fällig": "TÜV ist fällig", "Der TÜV eines Fahrzeugs ist abgelaufen": "TÜV abgelaufen", "Das TÜV-Datum eines Fahrzeugs fehlt": "TÜV-Datum fehlt", "Der TÜV eines Fahrzeugs läuft bald ab": "TÜV läuft ab", "Der Führerschein eines Fahrers ist am Schichttag nicht gültig": "Führerschein ungültig", "Eine Fahrgemeinschaft passt nicht mehr zum Plan": "Fahrt passt nicht zum Plan",
  "Eine Fahrgemeinschaft hat ein Problem": "Problem bei einer Fahrt", "Für eine Schicht ist kein Bett gebucht": "Kein Bett gebucht", "Material für eine Schicht ist nicht bereit": "Material nicht bereit", "Material ist nicht zurückgegeben": "Material nicht zurück", "Ein Artikel ist fast aufgebraucht": "Artikel fast aufgebraucht",
  "Einer Person fehlt ein gültiger Nachweis": "Nachweis ungültig", "Vor dem Einsatz fehlt ein Pflicht-Nachweis": "Pflicht-Nachweis fehlt", "Ein Nachweis läuft vor einer geplanten Schicht ab": "Nachweis läuft ab", "In den Dokumenten ist etwas unklar": "Dokument unklar", "Ein kritischer Bericht ist nicht bearbeitet": "Kritischer Bericht offen",
  "Über die Unfallanzeige an die BG ist nicht entschieden": "BG-Anzeige entscheiden", "Ob eine Korrektur gewirkt hat, ist nicht geprüft": "Wirkung nicht geprüft", "Eine Maßnahme zu einem Mangel ist überfällig": "Maßnahme überfällig", "Eine Abweichung ist noch nicht bewertet": "Abweichung nicht bewertet", "Eine Person kann ihren Schritt nicht öffnen": "Recht für Schritt fehlt",
  "Die Besetzung passt nicht zum Auftrag": "Besetzung passt nicht", "Ein Tankvorgang wirkt ungewöhnlich": "Tankvorgang prüfen", "Der Monat lässt sich noch nicht abschließen": "Monat nicht abschließbar", "Im Baustellen-Chat steht ein Problem": "Problem im Chat", "Ein Sicherheitsrisiko ist gemeldet": "Sicherheitsrisiko", "Ein Auftrag aus dem Tagesbericht wartet auf dich": "Auftrag aus Tagesbericht",
  "Antworten auf eine Anforderung fehlen": "Antworten fehlen", "Ein Schichttausch ist noch nicht entschieden": "Schichttausch offen", "Ein Leistungsnachweis ist zurück und noch nicht geprüft": "LN noch nicht geprüft", "Eine Tankanfrage ist noch nicht beantwortet": "Tankanfrage offen",
});
const gross = (x) => x.charAt(0).toUpperCase() + x.slice(1);
/** « Testdorf BÜ: ein Sicherungsposten fehlt » → « Sicherungsposten fehlt » : le lieu a sa place à côté du jour. */
export function kurzTitel(e) {
  const was = s(e.was), wo = s(e.wo); if (s(e.kurz) || KURZ[was]) return s(e.kurz) || KURZ[was];
  const ohneOrt = wo && was.startsWith(`${wo}: `) ? gross(was.slice(wo.length + 2)) : was;
  return ohneOrt.replace(/^Ein(?:e|en|er)? (?=[A-ZÄÖÜ])/, (m) => (m === "Einer " ? m : "")).replace(/: ein(?:e|en|er)? (?=[A-ZÄÖÜ])/, ": ");
}
/** Le jour du titre s'en va quand `tag` (la seconde ligne) dit le même : « Mo 28.12.2026 um 07:00 Uhr fehlt ein Fahrzeug » → « Fahrzeug fehlt »,
 *  « Schicht am Sa 26.12.2026 abgelehnt » → « Schicht abgelehnt ». Un autre jour reste. */
export function ohneTag(titel, tag) {
  const t = s(titel), da = (x) => s(tag).toLowerCase().includes(x.toLowerCase().replace(/(\.\d\d\.)\d{4}$/, "$1"));
  const a = /^(\S+(?: \d\d\.\d\d\.\d{4})?) um \d\d:\d\d Uhr fehlt (?:ein(?:e|en)? )?(.+)$/.exec(t); if (a && da(a[1])) return `${gross(a[2])} fehlt`;
  return t.replace(/ (?:am )?((?:Mo|Di|Mi|Do|Fr|Sa|So) \d\d\.\d\d\.\d{4})/g, (m, x) => (da(x) ? "" : m));
}
/** Le lieu, sauf si le titre le dit déjà. */
export const ortVon = (e) => (e.wo && !s(e.was).includes(e.wo) ? e.wo : null);
