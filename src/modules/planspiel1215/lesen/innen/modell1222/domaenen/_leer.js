// C2-PS-INNEN-W3 · 22.12.2026 — CE QUE DIT UNE PIÈCE VIDE des bâtiments de W3 (AU-4.1) : la phrase vraie si ses sources sont lues, sinon ce qui
// n'a pas été lu. PUR. { domaine: { pièce: [phrase, ...sources dont elle dépend] } } ; les sources sont celles de `k.lies` (_quelle.js#WORT).
import { WORT, quelle } from "./_quelle.js";
import { liste } from "../../_innen.js";

// « Hier » : la phrase parle de la pièce, pas de l'entreprise ; ce que le bâtiment ne montre pas (demandes de paie, types inconnus) n'est pas nié.
export const LEER = Object.freeze({
  antraege: { gestellt: ["Hier wartet kein neuer Antrag.", "antraege", "abwesenheiten"], kollege: ["Kein Tausch wartet auf die Zusage eines Kollegen.", "antraege"], pruefung: ["Hier wird gerade kein Antrag geprüft.", "antraege", "abwesenheiten"],
    eintragen: ["Kein genehmigter Tausch fehlt im Plan.", "antraege"], erledigt: ["Hier liegt kein beantworteter Antrag.", "antraege", "abwesenheiten"] },
  finanzen: { vertrag: ["Hier liegt kein Projekt.", "wirtschaft"], ohne_rechnung: ["Keine erbrachte Leistung ohne Rechnung gefunden.", "ergebnisse", "wirtschaft"], offen: ["Keine Zahlung wird erwartet.", "rechnreg"], ueberfaellig: ["Keine Zahlung ist überfällig.", "rechnreg"],
    bezahlt: ["Keine bezahlte Rechnung aus dieser Woche.", "rechnreg"], abgeschlossen: ["Kein Storno und keine Gutschrift aus dieser Woche.", "rechnreg"], defizit: ["Kein Minus festgestellt.", "ergebnisse", "wirtschaft"] },
  kommunikation: { ungelesen: ["Keine ungelesene Nachricht.", "post", "postfach", "vonMitarbeitern"], frage: ["Hier wartet niemand auf eine Antwort.", "post", "postfach", "unbestaetigt", "antraege", "abwesenheiten", "meldungen"], aufgabe: ["Keine Aufgabe ist offen.", "post", "antraege"],
    erledigt: ["Hier ist nichts Erledigtes aus der letzten Zeit.", "post", "postfach", "antraege", "rueckzug"] },
  verwaltung: { empfang: ["Kein Eintritt und kein Austritt in dieser Woche.", "personen"], ungeprueft: ["Hier wartet kein Dokument auf eine Prüfung.", "verwaltung"], gueltig: ["Hier liegt kein gültiges Dokument.", "verwaltung"], bald: ["Hier läuft in den nächsten 30 Tagen nichts ab.", "verwaltung"],
    woche: ["Hier läuft in dieser Woche nichts ab.", "verwaltung"], abgelaufen: ["Hier ist kein Dokument abgelaufen.", "verwaltung"] },
  qm: { vorher: ["Keine Einweisung, Schulung oder Audit-Mappe ist offen.", "einweisungen", "schulungen", "auditmappen"], festgestellt: ["Keine neue Abweichung und kein offener Unfall.", "abweichungen", "unfaelle"], bewertet: ["Keine Abweichung wartet auf eine Maßnahme.", "abweichungen"],
    massnahme: ["Keine Maßnahme läuft.", "abweichungen"], wirksamkeit: ["Keine Maßnahme wartet auf die Wirkungsprüfung.", "abweichungen"], geschlossen: ["Nichts in dieser Woche geschlossen.", "abweichungen", "unfaelle"] },
  signale: { ohne_frist: ["Kein Signal ohne Frist.", "meldungen"], spaeter: ["In den nächsten Tagen ist kein Signal fällig.", "meldungen"], heute: ["Heute ist kein Signal fällig.", "meldungen"], ueberfaellig: ["Kein Signal ist überfällig.", "meldungen"], auskunft: ["Keine Auskunft.", "meldungen"] },
  statistiker: { zuordnen: ["Keine Zuordnung von Kosten ist offen.", "kostenOffen"], ohne_rechnung: ["Keine erbrachte Leistung ohne Rechnung gefunden.", "ergebnisse"], defizit: ["Kein Minus festgestellt.", "ergebnisse"], befund: ["Kein Befund ist offen.", "befunde"],
    vollstaendig: ["Noch keine Baustelle ist vollständig.", "ergebnisse"] },
  projektmanager: { unklar: ["Kein Projekt ohne messbaren Verbrauch.", "projekte"], vertrag: ["Hier liegt kein Projekt.", "projekte"], warnung: ["Kein Vertrag ist fast aufgebraucht.", "projekte"], ueber: ["Kein Projekt liegt über dem Vertrag.", "projekte"], nachtrag: ["Kein Nachtrag läuft.", "nachtraege"] },
  administrator: { signal: ["Kein Signal wartet.", "meldungen"], ohne_zugang: ["Kein Mitarbeiter ohne Zugang.", "konten"], ohne_akte: ["Kein Konto ohne Personalakte.", "konten"], doppelt: ["Niemand hat zwei Konten.", "konten"] },
  chefin: { signal: ["Kein Signal ist heute fällig oder überfällig.", "meldungen"], geld: ["Kein Minus, keine überfällige Zahlung, keine fehlende Rechnung.", "rechnreg", "ergebnisse", "wirtschaft"], qualitaet: ["Nichts in der Qualität ist blockiert.", "abweichungen", "einweisungen", "schulungen", "unfaelle"],
    entscheidung: ["Hier wartet kein Antrag und kein Nachtrag auf eine Entscheidung.", "antraege", "abwesenheiten", "nachtraege"] },
});

/** Les pièces, chaque pièce VIDE avec sa phrase ; une source pas lue passe avant : jamais « kein … » sans l'avoir lu. Hors bureau : « Nichts für dich. » */
export function mitLeer(k, domaene, stufen, objekte) {
  const saetze = LEER[domaene], voll = new Set(objekte.map((o) => o.stufe)), nicht = k.nichtGelesen();
  if (!saetze) return stufen;
  return stufen.map((s) => {
    const z = saetze[s.id]; if (!z || voll.has(s.id)) return s;
    const fehlt = z.slice(1).filter((q) => (!quelle(k.q, q) && !quelle(k.q, q, "objekt")) || nicht.includes(WORT[q])).map((q) => WORT[q]);
    const teil = liste(k.q.teilweise).filter((q) => z.slice(1).includes(q)).map((q) => WORT[q]);   // le profil n'en voit que les siennes
    if (teil.length && !fehlt.length) return { ...s, leer: `${teil.join(", ")}: Du siehst nur einen Teil. Hier kann mehr offen sein.` };
    return { ...s, leer: fehlt.length ? `${fehlt.join(", ")}: nicht gelesen.` : k.buero ? z[0] : "Nichts für dich." };
  });
}
