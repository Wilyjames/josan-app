// ============================================================
//  A3-PERSONAL (23.12.2026) — INFO-STANDARD, System-Health : die automatischen Prüfungen als Lage. PUR.
//  Das Urteil kommt fertig aus `diagnose()` (lib/diagnose.js) ; hier stehen nur Worte und Reihenfolge, keine zweite Regel.
// ============================================================
const n1 = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
/** Prüfung → [was, warum, Folge, wer ist dran] */
const WORTE = Object.freeze({
  referenzen: [(n) => `${n1(n, "Verweis zeigt", "Verweise zeigen")} auf etwas, das es nicht mehr gibt`, "Das Ziel ist nicht mehr zu finden", "Wer darauf tippt, landet auf einer leeren Seite", "Administrator"],
  doppelte_schichten: [(n) => `${n1(n, "Schicht steht", "Schichten stehen")} doppelt im Plan`, "Zwei gleiche Einträge für dieselbe Person und Zeit", "Die Stunden zählen zweimal", "Einsatzleitung"],
  widerspruechliche_schichten: [(n) => `${n1(n, "Person ist", "Personen sind")} zur selben Zeit an zwei Orten geplant`, "Zwei Schichten überschneiden sich", "Eine der beiden Schichten bleibt unbesetzt", "Einsatzleitung"],
  kosten_ohne_zuordnung: [(n) => `${n1(n, "Kostenposten hat", "Kostenposten haben")} keine Zuordnung`, "Baustelle oder Bereich ist nicht eingetragen", "Die Statistik je Baustelle stimmt nicht", "Verwaltung"],
  meldungen_ohne_empfaenger: [(n) => `${n1(n, "Meldung erreicht", "Meldungen erreichen")} niemanden`, "Zum Empfänger gibt es kein passendes Konto", "Die Nachricht liest nie jemand", "Administrator"],
  aktionen_ohne_verlauf: [(n) => `${n1(n, "Vorgang schreibt", "Vorgänge schreiben")} keinen Eintrag im Verlauf`, "In der App fehlt an diesen Stellen der Eintrag", "Später ist nicht zu sehen, wer es war und wann", "Entwicklung"],
  tore_ohne_messung: [(n) => `${n1(n, "Kontrolle der App wurde", "Kontrollen der App wurden")} nie gemessen`, "Weder eine Messung noch eine Begründung liegt vor", "Ob diese Stellen funktionieren, ist nicht belegt", "Entwicklung"],
  demo_in_prod: [(n) => `${n1(n, "Übungsdatensatz liegt", "Übungsdatensätze liegen")} zwischen den echten Daten`, "In echten Datensätzen steht ein Demo-Kennzeichen", "Sie zählen in Listen und Summen mit", "Administrator"],
  sync: [(n) => `${n1(n, "Eintrag ist", "Einträge sind")} nicht auf dem Server angekommen`, "Die Übertragung ist nicht geglückt", "Andere sehen diese Änderungen nicht", "Administrator"],
  schluessel: [(n) => `${n1(n, "Speicherplatz auf diesem Gerät trägt", "Speicherplätze auf diesem Gerät tragen")} einen unbekannten Namen`, "Der Name passt nicht zum Muster der App", "Andere sind nicht betroffen, der Inhalt kann auf diesem Gerät ungenutzt liegen bleiben", "Administrator"],
  legacy: [(n) => `${n1(n, "Datensatz auf diesem Gerät ist", "Datensätze auf diesem Gerät sind")} noch im alten Format`, "Sie wurden vor einer Umstellung gespeichert", "Kein Schaden für den Betrieb, solange die App das alte Format noch lesen kann", "Administrator"],
  rollen: [(n) => `${n1(n, "Konto hat", "Konten haben")} eine Rolle, die nicht passt`, "Rolle und Rechte sagen Verschiedenes", "Die Person sieht zu viel oder zu wenig", "Geschäftsführung"],
  divergenz_offen: [(n) => `${n1(n, "Abweichung", "Abweichungen")} zwischen Speicher und Tabellen ${n === 1 ? "ist" : "sind"} nicht aufgehoben`, "Beide Ablagen hatten einmal verschiedene Inhalte", "Kein Bereich wechselt auf die neuen Tabellen", "Administrator"],
});
const RANG = { fehler: 0, warnung: 1 };

/** @param e  das Ergebnis von `diagnose()` : { befunde, probleme, nichtGeprueft } */
export function systemLage(e) {
  if (!e || !Array.isArray(e.befunde)) return null;
  const probleme = e.probleme || [], offen = (e.nichtGeprueft || []).length, gut = e.befunde.length - probleme.length;
  const faelle = probleme.map((b) => {
    const liste = (b.betroffen || []).map(String), w = WORTE[b.pruefung], n = b.anzahl || liste.length;
    return {
      id: b.pruefung, rang: RANG[b.schwere] ?? 2, gruppe: b.schwere === "fehler" ? "heute" : "spaeter", anzahl: liste.length, liste, listeText: "Einzeln",
      was: w ? w[0](n) : b.text, wen: n1(n, "Stelle betroffen", "Stellen betroffen"), seit: (/\bseit (\d{2}\.\d{2}\.\d{4})/.exec(b.text || "") || [])[1] ? `seit ${/\bseit (\d{2}\.\d{2}\.\d{4})/.exec(b.text)[1]}` : "gerade geprüft, seit wann es so ist, ist nicht eingetragen",
      warum: w ? w[1] : "Die Prüfung nennt keinen Grund", folge: w ? w[2] : "Die Prüfung nennt keine Folge",
      woher: "aus den automatischen Prüfungen dieser Seite", tun: { art: "pruefung", text: "Zur Prüfung", dran: w ? w[3] : "Administrator" },
    };
  }).sort((a, b) => a.rang - b.rang || b.anzahl - a.anzahl);
  const satz = `${gut} von ${n1(e.befunde.length, "Prüfung", "Prüfungen")} ${gut === 1 ? "ist" : "sind"} in Ordnung${offen ? `, ${n1(offen, "weitere konnte", "weitere konnten")} nicht laufen` : ""}.`;
  return { satz, faelle };
}
