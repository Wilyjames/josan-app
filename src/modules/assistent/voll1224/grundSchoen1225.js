// Z2, 25.12.2026 — DER GRUND, SAUBER GELESEN. « … nicht annehmen, Stunden fehlen » : der Grund ist « Stunden fehlen », nicht « Annehmen, Stunden fehlen ». Was nur der Befehl war, fällt weg ; bleibt nichts, fragt die Karte nach dem Grund. PUR.
const klein = (s) => String(s || "").toLowerCase(), putz = (s) => String(s || "").replace(/\s+/gu, " ").replace(/^[\s,;:.–-]+|[\s,;:.!–-]+$/gu, ""), gross = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Karten, deren letzter Teil nach « : » ein Grund ist. */
const MIT_GRUND = /^(?:ln_nein|ln_ausnahme|ln_ausnahme_weg|ln_zeit_weg|ln_phase_weg|ln_phase|ln_woche_auf|ln-los|ln-datei|ln-prio|ln-erwartung|ln_frei_weg|dk_archiv|dk_korrektur|dk_abgelehnt|kunde_sperre|re_loesen|re_vorschlag_nein|meldungag|nachtrag)$/u;
/** Ein Stück, das nur den Auftrag wiederholt. */
const BEFEHL = new RegExp(`^(?:bitte\\s+|mal\\s+|wieder\\s+|ganz\\s+|den\\s+|die\\s+|das\\s+|ihn\\s+|sie\\s+|es\\s+)*(?:${[
  "annehmen", "ablehnen", "zurück\\p{L}*", "offen", "frei", "frei\\p{L}+", "entfreigeben", "öffnen", "aufmachen", "als\\s+erste[sr]?", "nach\\s+(?:vorne?|oben|hinten|unten)", "abhängen", "lös(?:en?|ch\\p{L}*)?(?:\\s+(?:ihn|sie|es|bitte))?", "entfern\\p{L}*", "setzen", "runter", "raus", "weg",
  "(?:stand|status|phase|datei|foto|bild|scan)\\s+(?:zurück\\p{L}*|lösch\\p{L}*|entfern\\p{L}*|weg)", "notwendig", "nötig", "erforderlich", "mehr", "(?:ins\\s+)?archiv(?:ieren)?(?:\\s+damit)?", "kommen", "kommt", "noch", "müssen\\s+schreiben", "notier\\p{L}*(?:\\s+zu)?", "nachtrag", "schreiben", "stimmt", "leistung\\s+(?:ist\\s+)?(?:bestätigt|erbracht|stimmt)",
  "(?:kein\\s+)?leistungsnachweis(?:\\s+(?:kw\\s+\\d+|nicht\\s+(?:erforderlich|nötig|notwendig)))?",
].join("|")})$`, "iu");
const FORM = [[/(^|\s)falsch\s+(tag|scan|ort|monat|name|mitarbeiter|kunde|leistungsnachweis|betrag)(?!\p{L})/giu, "falscher"], [/(^|\s)falsch\s+(woche|datei|baustelle|zeit|person|seite|nummer|rechnung)(?!\p{L})/giu, "falsche"], [/(^|\s)falsch\s+(foto|bild|datum|blatt|projekt|dokument)(?!\p{L})/giu, "falsches"]];
export function grundSchoen(id, satz, roh = "") {
  // « Nimm ihn nicht an » ist ein Ablehnen. So gesagt, lässt die Nein-Wache (nichtWache1225.js) die Karte durch.
  if (id === "ln_nein" && /(?:^|\s)(?:nicht|nich|net|ned)(?!\p{L})/iu.test(roh)) satz = satz.replace(/^Gib den (.+?) zurück(?=:|$)/u, "Lehn den $1 ab"); if (id === "ln_rueck_weg" && /(?:^|\s)(?:nicht|nich|net|ned)(?!\p{L})/iu.test(roh)) satz = satz.replace(/^Verwirf den Rücklauf(.*)$/u, "Lehn den Rücklauf$1 ab");
  if (!MIT_GRUND.test(id) || /\.\s+Dann\s/u.test(satz)) return satz; const r = klein(roh), alt = id === "dk_archiv" && /brauch\p{L}*\s.*nicht\s+mehr|nicht\s+mehr\s+(?:gebraucht|nötig)/iu.test(r) ? ": Nicht mehr gebraucht" : "", m = /^(.*?): (.+)$/u.exec(satz); if (!m) return satz + alt; const vorn = m[1];
  if (/^richtig$/iu.test(putz(m[2])) && /nicht\s+richtig/iu.test(r)) return `${vorn}: Nicht richtig`;
  let teile = m[2].split(/,\s+/u).map(putz).filter(Boolean); if (id === "nachtrag") teile = teile.map((t) => putz(t.replace(/^(?:projekt\s+)?übung\s+(?:\d+|\p{L}+)(?=\s|$)/iu, (x) => (klein(vorn).includes("übung") ? " " : x)).replace(/^(?:kommen|noch|müssen\s+schreiben|notier\s+zu|nachtrag)(?=\s|$)/iu, " "))).filter(Boolean);
  if (/leistungsnachweis/iu.test(teile[0] || "") && teile.length > 1 && /\d{1,2}\.\d{1,2}\.|kw\s+\d/iu.test(teile[0])) teile = teile.slice(1);
  const echt = teile.filter((t) => !BEFEHL.test(t)); if (!echt.length || (alt && /^mehr(?:,|$)/iu.test(m[2]))) return vorn + alt; let g = echt.join(", "); for (const [re, wort] of FORM) g = g.replace(re, (x, v, n) => `${v}${wort} ${n}`);
  const nebensatz = /(?:^|[\s,])weil\s+(.+?)[.!]*$/iu.exec(r); if (nebensatz && g.split(/\s+/u).length >= 3 && klein(g).split(/\s+/u)[0] === nebensatz[1].split(/\s+/u)[0] && !/^weil\s/iu.test(g)) g = `weil ${g.charAt(0).toLowerCase()}${g.slice(1)}`;
  return `${vorn}: ${gross(g)}`;
}
