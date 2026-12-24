// Unterkunft · ein Fall « nicht beurteilbar » : welche Angabe fehlt, und wer sie hält. Eine einzige Lesart für den Auftrag (assistent/voll1224/haus-pruefung.js)
// und für die Frage « Was fehlt bei den Fällen? » (lib/assistent/wissen/fragen/leser/smart.js, sm-f15). Keine Adresse verlässt diese Datei.
const txt = (v) => (v == null ? "" : String(v).trim());

/** Was fehlt → wer es hält (Profil), und das Wort dafür. */
export const FALL_FEHLT = Object.freeze({
  wohnort: { an: "verwaltung", wort: "Startadresse der Person" },
  baustelle: { an: "einsatzleiter", wort: "Adresse der Baustelle" },
  strecke: { an: "einsatzleiter", wort: "Entfernung" },
  regel: { an: "unterkunft", wort: "Regel für die Fahrtkosten" },
});

/** Für einen Fall ohne Urteil : die fehlenden Angaben, in der Reihenfolge von FALL_FEHLT. */
export function fallLuecken(f) {
  const l = []; const text = ((f && f.motiv) || []).join(" "); if (!txt(f && f._start)) l.push("wohnort"); if (!txt(f && f._ziel)) l.push("baustelle"); if (!l.length && /Entfernung/u.test(text)) l.push("strecke"); if (/Fahrtkostenregel|Kilometersatz|Verbrauch|Kraftstoffpreis/u.test(text) || !l.length) l.push("regel"); return l;
}
