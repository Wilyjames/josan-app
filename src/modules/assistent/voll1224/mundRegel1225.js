// S5, 25.12.2026 — WO EINE REGEL DIE FALSCHE KARTE NAHM (4 031 freie Sätze, je Auftrag gezählt). « Abschluss Testdorf vorbereiten » wurde eine Lohn-Simulation (« test » in Testdorf),
// « Büro-Eintrag von Elif raus » nahm Elif aus dem Plan, « vier Stunden zu viel auf dem Konto » sperrte den Zugang. Zeilen wie in mundAmt1225.js ; der gesagte Satz geht ganz an die Karte (« ⇢g:… »).
const X = (s) => new RegExp(s, "iu"), alle = null, an = (id) => (w) => `⇢g:${id} ${w.s}`;
const WEG = X("(?:^|\\s)(?:raus|weg|lösch\\p{L}*|entfern\\p{L}*|streich\\p{L}*|stornier\\p{L}*|zurück\\p{L}*|ungeschehen|rückgängig|verschwinden)(?!\\p{L})"), KETTE = X("abschluss-?\\s?(?:kette|folge)"), BUERO = X("büro\\s?-?(?:st\\p{L}+|eintr\\p{L}+|zeit\\p{L}*)"), VOR = X("vorbereit\\p{L}*|bereit\\p{L}*\\s.*\\svor(?!\\p{L})|anstoß\\p{L}*|(?:^|\\s)start\\p{L}*");
const FRAGT = X("^(?:wer|wie|was|wann|wo|warum|welche\\p{L}*|hat|haben|ist|sind|gibt|stimmt?|kann|darf)(?!\\p{L})|\\?\\s*$"), KLAR = X("^(?:bitte\\s+)?(?:erstell\\p{L}*\\s+die\\s+datev-datei|bereite?\\s+den\\s+abschluss\\s+der\\s+baustelle|schließ\\p{L}*\\s+(?:den\\s+befund|das\\s+projekt|die\\s+baustelle)|korrigier\\p{L}*\\s+das\\s+zeitkonto|storniere?\\s+(?:den\\s+abzug|die\\s+unterkunft)|lösch\\p{L}*\\s+(?:die\\s+bürostunden|das\\s+konto)|trag\\p{L}*\\s+bei\\s.*\\snotfallkontakt|zieh\\s|hol\\s+die\\s+schicht)");
/** So liest die Karte den Satz schon selbst : dann bleibt er, wie er ist. */
const ja = (f) => (s, w) => !FRAGT.test(s) && !KLAR.test(s) && f(s, w);
export const REGEL_TAFEL = [
  [alle, ja((s) => KETTE.test(s) && X("stopp|abbrech|abgebrochen|brich\\s|beend|nicht\\s+mehr").test(s)), an("kt-abbrechen")],
  [alle, ja((s, w) => X("abschluss").test(s) && VOR.test(s) && !w.monat && !X("simul|lohn|gehalt|monat|jahr|(?:^|\\s)kw(?!\\p{L})").test(s)), an("kt-start")],
  [["qm", "chefin", "master"], ja((s) => X("befund").test(s) && X("abschließ|schließ|erledigt|zumach|behoben|(?:^|\\s)zu$").test(s) && !X("aufgabe|noch\\s+nicht|nicht\\s+erledigt").test(s)), an("qa-befund-zu")],
  [["lohn", "chefin", "master"], ja((s) => X("datev").test(s) && X("datei|export").test(s) && !X("statistik|rentab|buchungsstapel|nummer|kontenrahmen|skr").test(s)), an("datev-datei")],
  [alle, ja((s, w) => w.wer && BUERO.test(s) && WEG.test(s) && !X("nur\\s+bis|erst\\s+ab|\\buhr\\b").test(s)), an("bs_weg")],
  [["lohn", "chefin", "master"], ja((s, w) => w.wer && X("(?:^|\\s)(?:zeit|stunden)?konto(?!\\p{L})").test(s) && X("stunden?").test(s) && X("zu\\s+(?:viel|hoch|wenig|niedrig)|falsch|buchungsfehler").test(s) && !X("nimm\\s+(?:es\\s+|sie\\s+|das\\s+)?(?:vom|von)|ausgleich").test(s)), an("azk-korrektur")],
  [["lohn", "chefin", "master"], ja((s, w) => w.wer && X("(?:^|\\s)(?:lohn)?(?:abzug|kürzung)(?!\\p{L})").test(s) && WEG.test(s) && !X("bewertung|punkt|nachricht").test(s)), an("abzug-weg")],
  [["verwaltung", "chefin", "master"], ja((s, w) => w.wer && X("passwort").test(s) && X("neu|raus|zurück|schick|gib|vergessen").test(s) && !X("nachricht|mein").test(s)), an("konto_passwort")],
  [["verwaltung", "chefin", "master"], ja((s, w) => w.wer && X("(?:^|\\s)(?:app-?)?(?:konto|account|zugang)(?!\\p{L})").test(s) && X("lösch|entfern|verschwind|für\\s+immer").test(s) && !X("stunden|urlaub|minus|plus|sperr").test(s)), an("konto_loeschen")],
  [["verwaltung", "chefin", "master"], ja((s, w) => w.wer && w.tel && X("notfall|(?:im|beim?)\\s+unfall").test(s)), an("person_notfall")],
  [["verwaltung", "chefin", "master"], ja((s, w) => w.wer && X("schein|nachweis|zertifikat|zeugnis").test(s) && X("wieder\\s+(?:rein|zurück|her)|zurück\\s?hol").test(s) && !X("krank").test(s)), an("verwaltung_zurueckholen")],
  [["material", "chefin", "master"], ja((s) => X("lieferung|bestell\\p{L}*").test(s) && X("(?:ist|sind|is)\\s+(?:heute\\s+|jetzt\\s+)?(?:da|angekommen|eingetroffen|gekommen)(?!\\p{L})").test(s) && !X("nicht|noch\\s+kein|erst|aufgabe|teil|stück|absperr|schild|zaun|kabel|erdung|material|\\p{L}*bake\\p{L}*|\\p{L}*gitter\\p{L}*|\\p{L}*leuchte\\p{L}*|\\p{L}*lampe\\p{L}*|\\p{L}*gerät\\p{L}*|\\d|stück").test(s)), an("psa_geliefert")],
  [["projektmanager", "chefin", "master"], ja((s) => X("(?:^|\\s)projekt(?!\\p{L})").test(s) && X("(?:^|\\s)dicht(?!\\p{L})").test(s)), (w) => `⇢g:projektab ${w.s}`],
  [["unterkunft", "chefin", "master"], ja((s, w) => w.wer && X("zimmer|unterkunft|(?:^|\\s)bett(?!\\p{L})|pension|aufenthalt").test(s) && X("stornier").test(s)), an("uk_storno")],
  [["unterkunft", "chefin", "master"], ja((s, w) => w.wer && X("umquartier").test(s)), an("uk_umzug")],
  [["einsatzleiter", "chefin", "master"], ja((s, w) => w.wer && X("(?:^|\\s)schicht(?!\\p{L})").test(s) && X("(?:^|\\s)(?:wieder\\s+)?zurück(?!\\p{L})|zurückhol").test(s) && X("nicht\\s+lösch|gelöscht|weg\\s?gemacht|weg\\s?genommen|wieder\\s+zurück|zurückhol").test(s) && !X("tausch|verschieb|krank").test(s)), an("po_zurueck")],
];
