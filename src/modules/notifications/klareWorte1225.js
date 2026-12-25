// ============================================================
//  KLARE WORTE FÜR DEN MITARBEITER (MA-3, 25.12.2026, ordre du Chef 00:34) : das Fachwort bleibt, daneben steht in einfachem Deutsch,
//  was es heißt und was zu tun ist. PUR und nur die Anzeige : was gespeichert ist, seine Art, sein Ziel und seine Knöpfe bleiben gleich,
//  das Büro sieht seine Worte wie bisher. Was hier nicht steht, erscheint Wort für Wort.
// ============================================================
const TITEL = Object.freeze({
  "Neue Schicht zugewiesen": "Neue Schicht für dich",
  "Schicht geändert — neu bestätigen": "Deine Schicht hat sich geändert",
  "Ersatzschicht — bitte bestätigen": "Neue Schicht für dich: Du springst ein",
  "Bitte Schichten bestätigen": "Bitte bestätige deine Schichten",
  "Uhrzeit geändert": "Neue Uhrzeit für deine Schicht",
  "Baustelle storniert": "Deine Schicht fällt aus (storniert)",
  "Baustelle aus dem Plan entfernt": "Deine Schicht fällt weg",
  "Deine Zusage ist aufgehoben": "Deine Zusage gilt nicht mehr",
  "Ausfall · bezahlt": "Deine Schicht fällt aus, du bekommst sie bezahlt",
  "Ausfall · unbezahlt": "Deine Schicht ist ausgefallen, sie wird nicht bezahlt",
  "Ausfall · Entscheidung offen": "Deine Schicht fällt aus. Ob sie bezahlt wird, ist noch offen",
  "AU-Bescheinigung fehlt noch": "Dein Krankenschein (AU) fehlt noch",
  "AU-Bescheinigung seit einer Woche offen": "Dein Krankenschein (AU) fehlt seit einer Woche",
  "AU-Bescheinigung seit zwei Wochen offen": "Dein Krankenschein (AU) fehlt seit zwei Wochen",
  "Tankbeleg seit zwei Wochen offen": "Dein Tankbeleg fehlt seit zwei Wochen",
  "Tankbeleg fehlt — bitte einreichen": "Dein Tankbeleg fehlt",
  "Tankbeleg fehlt": "Dein Tankbeleg fehlt",
  "Leistungsnachweis fehlt": "Der Leistungsnachweis (LN) fehlt",
  "Dokument angefordert": "Wir brauchen ein Dokument von dir",
  "Schichttausch — deine Zusage fehlt": "Schichttausch: Sag bitte Ja oder Nein",
  "Schichttausch eingetragen — dein Plan hat sich geändert": "Schichttausch ist eingetragen",
  "Antwort deines Kollegen zurückgenommen": "Dein Kollege hat seine Antwort zurückgenommen",
  "Material übernommen": "Du hast Material bekommen",
  "Material-Rückgabe fällig": "Bitte gib das Material zurück",
  "Material-Rückgabe akzeptiert": "Deine Rückgabe ist angekommen",
  "Material-Rückgabe nicht akzeptiert": "Deine Rückgabe passt noch nicht",
  "Verlustmeldung übernommen": "Dein Verlust ist eingetragen",
  "Unterkunft zugewiesen": "Du hast eine Unterkunft",
  "Aufenthalt beendet": "Deine Zeit in der Unterkunft ist zu Ende",
  "Aufenthalt läuft weiter": "Du bleibst länger in der Unterkunft",
  "Aufenthalt entfernt": "Deine Unterkunft ist aus dem Plan genommen",
  "Abzug vom Lohn vorgeschlagen": "Abzug vom Lohn wird geprüft",
  "Rückzahlung verbucht": "Deine Rückzahlung ist da",
  "Kraftstoff zurückzahlen": "Bitte Tankgeld zurückzahlen",
  "Rückzahlung offen": "Bitte Tankgeld zurückzahlen",
  "Tankbeleg-Konto angepasst": "Dein Tankkonto hat sich geändert",
  "Kraftstoff-Anfrage abgelehnt": "Deine Bitte um Tankgeld ist abgelehnt",
  "Deine Kraftstoff-Anfrage wird erneut geprüft": "Deine Bitte um Tankgeld wird noch einmal geprüft",
  "Freigegebener Betrag korrigiert": "Dein Tankgeld hat sich geändert",
  "Belegverlust zurückgenommen": "Bitte schick den Tankbeleg doch noch",
  "Fehlendes Geld auf deinem Kraftstoff-Konto": "Auf deinem Tankkonto fehlt Geld",
  "Buchung auf deinem Kraftstoff-Konto zurückgenommen": "Eine Änderung auf deinem Tankkonto gilt nicht mehr",
  "Teilbeleg abgelehnt": "Ein Teil deines Tankbelegs ist abgelehnt",
  "Tankbeleg teilweise angenommen": "Ein Teil deines Tankbelegs ist angenommen",
  "Dein Check-in wurde korrigiert": "Deine Anwesenheit ist korrigiert",
  "Deine Erklärung ist gefragt": "Bitte erkläre kurz, was passiert ist",
  "Neuer Aushang am Schwarzen Brett": "Neuer Aushang für alle",
  "Recht geändert": "Du siehst jetzt andere Bereiche",
});
const TITEL_MUSTER = [
  [/^Kraftstoff freigegeben: (.+)$/u, "Dein Tankgeld ist genehmigt: $1"],
  [/^Tankbeleg-Differenz: (.+)$/u, "Dein Tankbeleg ist kleiner als das Tankgeld: $1 fehlen"],
];
const TEXT = [
  [/^Bitte reiche die Arbeitsunfähigkeitsbescheinigung nach\./u, "Bitte schick ein Foto vom Krankenschein. Er heißt auch AU oder Arbeitsunfähigkeitsbescheinigung."],
  [/^Ohne AU bleibt die Krankmeldung unbelegt\./u, "Bitte schick ein Foto vom Krankenschein (AU). Ohne ihn ist deine Krankmeldung nicht vollständig."],
  [/^Bitte umgehend nachreichen oder mit der Verwaltung klären\./u, "Bitte schick heute ein Foto vom Krankenschein (AU) oder ruf die Verwaltung an."],
  [/^Bitte umgehend hochladen oder mit dem Kraftstoff-Manager klären\./u, "Bitte schick heute ein Foto vom Tankbeleg oder ruf im Büro an."],
  [/^Bitte lade den Beleg deiner letzten Tankfüllung hoch\./u, "Bitte schick ein Foto vom Beleg, den du beim letzten Tanken bekommen hast."],
  [/ — bitte bestätigen\.$/u, ". Schau sie dir an und sag Ja oder Nein."],
  [/ Bitte erneut bestätigen\.$/u, " Bitte sag noch einmal Ja oder Nein."], [/ (?:· )?bitte diesen Tag erneut bestätigen\.$/iu, " Bitte sag für diesen Tag noch einmal Ja oder Nein."],
  [/Zeit\/Ort\/Datum wurde geändert\./u, "Uhrzeit, Ort oder Tag ist neu."],
  [/^Du bist als Ersatz für eine Schicht eingeplant\. Bitte bestätige sie\.$/u, "Ein Kollege fällt aus, und du sollst seine Schicht übernehmen. Bitte sag Ja oder Nein."],
  [/ wurde von der Disposition vollständig aus dem Plan entfernt\. Der Einsatz und alle zugehörigen Materialdaten gelten nicht mehr\./u, " steht nicht mehr im Plan. Du musst dort nicht hinfahren."],
  [/ — bitte Rückgabe im Blick behalten\.$/u, ". Gib es bitte zurück, wenn du es nicht mehr brauchst."],
  [/ — bitte ins Lager zurückbringen\.$/u, ". Bring es bitte ins Lager."],
  [/ — die Rückgabe wurde freigegeben und der Bestand aktualisiert\./u, ": Alles in Ordnung, es steht nicht mehr auf deinem Namen."],
  [/ — bitte Rückgabe erneut prüfen/u, ": Bitte schau noch einmal nach und gib es neu zurück."],
  [/ — die Differenz wird deinem Konto belastet\.$/u, ". Der Rest steht auf deinem Tankkonto und ist noch offen."],
  [/Die Lohnbuchhaltung prüft; du wirst informiert\./u, "Noch ist nichts abgezogen. Die Lohnbuchhaltung prüft das, und du bekommst Bescheid."],
  [/ — Konto um (.+?) angepasst\.$/u, ". Dein Tankkonto ändert sich um $1."],
  [/ — keine Korrektur, Anfrage abgeschlossen\.$/u, ". Alles stimmt, du musst nichts mehr tun."],
  [/ — der Tankbeleg wird wieder erwartet\.$/u, ". Bitte schick ein Foto vom Tankbeleg."],
  [/ Bitte zurückzahlen oder mit dem Kraftstoff-Manager klären\.$/u, " Bitte zahl das Geld zurück oder ruf im Büro an."],
  [/^Für die Zahlung von (.+?) fehlt noch der Beleg\. Bitte Foto \+ Betrag einreichen\.$/u, "Du hast $1 zum Tanken bekommen. Bitte schick ein Foto vom Tankbeleg und schreib den Betrag dazu."],
  [/^Bitte Foto und Betrag einreichen:/u, "Bitte schick ein Foto vom Tankbeleg und schreib den Betrag dazu:"],
  [/der Fahrer ist ausgefallen — die Einsatzleitung organisiert neu\./u, "Der Fahrer kann nicht. Die Einsatzleitung sucht einen neuen, du bekommst Bescheid."],
];
const durch = (s, l) => { let t = s; for (const [re, neu] of l) t = t.replace(re, neu); return t; };
export function klarerTitel(s) { if (typeof s !== "string") return s; return Object.hasOwn(TITEL, s) ? TITEL[s] : durch(s, TITEL_MUSTER); }
export const klarerText = (s) => (typeof s === "string" ? durch(s, TEXT) : s);

const FERTIG = new WeakMap();
/** Eine Glocke, wie der Mitarbeiter sie liest ; ihre Art bleibt lesbar (`typ`), auch wenn sie nur am Titel hing. */
export function klareGlocke(n) {
  if (!n || typeof n !== "object") return n; if (FERTIG.has(n)) return FERTIG.get(n);
  const titel = klarerTitel(n.titel), teile = Array.isArray(n.textTeile) ? n.textTeile.map((p) => (p && p.t ? { ...p, t: klarerText(` ${p.t}`).trim() } : p)) : n.textTeile, text = klarerText(n.text);
  const gleich = titel === n.titel && text === n.text && JSON.stringify(teile) === JSON.stringify(n.textTeile), r = gleich ? n : { ...n, typ: n.typ || n.titel, titel, text, ...(n.textTeile ? { textTeile: teile } : {}) };
  FERTIG.set(n, r); return r;
}
/** Nur der Mitarbeiter liest die klaren Worte ; jedes Büroprofil bekommt seine Liste unverändert. */
export const klareGlocken = (liste, who) => (who && who.art === "ma" && Array.isArray(liste) ? liste.map(klareGlocke) : liste);
