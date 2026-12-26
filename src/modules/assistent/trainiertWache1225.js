// ============================================================
//  DIE WACHE VOR DEM TRAINIERTEN LESER (MA-1, 25.12.2026 ; Befunde von Z0 an 1802a8593bd). PUR.
//  Das Modell nennt eine Klasse ; diese Wache fragt nur, ob der gesagte Satz dazu passt :
//   ① Eine Frage öffnet durch den Leser nie eine Karte, auch nicht als Knopf.
//   ② Eine Karte Nachricht, Übersetzung, Ersatz, Aufgabe braucht ihr Wort im Satz ; sonst bleibt sie ein Knopf.
//   ③ Zwei Bitten in einem Satz : die Karte für eine davon gilt nie allein (die zweite würde verschwiegen).
//   ④ Das Gegenteil des Gesagten ist nicht einmal ein Knopf (« ablehnen » → « Genehmige »).
//  passt(lesart, satz) → "ja" (darf allein gelten) | "knopf" | "nein".
// ============================================================
const FRAGEWORT = "(?:wer|wem|wen|wessen|wie|wieviele?|was|wann|wo|woher|wohin|womit|wofür|warum|wieso|weshalb|welche[rsnm]?|obs?|wea|wia|wos|wat|watt|wievie?l?|wievui|wuviel|welk\\p{L}*|weli\\p{L}*|weller|wellen|gibt'?s|gibts|jibts?)";
const AM_ANFANG = new RegExp(`^(?:(?:und|also|äh|ähm|sag\\s+mal|du|wily|hallo|na)[\\s,]+)*(?:(?:bis|seit|ab|von|für|mit|bei|an|in|auf|zu|aus|um)\\s+)?${FRAGEWORT}(?![\\p{L}])`, "iu"), AM_ENDE = new RegExp(`(?:^|\\s)${FRAGEWORT}[\\s.!]*$`, "iu");
const VERB_VORN = /^(?:(?:und|also|du|wily|sag\s+mal)[\s,]+)*(?:hat|hot|hod|hatte|haben|habt|ist|is|isch|sind|san|war|waren|gibt['’]?s?|gibbet|gibts|jibt|jibts|gab|gabs|hätt|hett|het|hän|hamma|ham|hom|hams|sin|wurden?|wird|steht|stehen|liegt|liegen|fehlt|fehlen|feh?ln|hängt|gilt|reicht|passt|schläft|nimmt|gehört|haben|kriegt|bekommt|darf|muss|brauch(?:t|en)|fährt|kommt|arbeitet|läuft|stimmt)(?![\p{L}])/iu, HOEFLICH = /^(?:kannst|könntest|kann|könnte|würdest|magst|willst|könnten|können|würden)(?![\p{L}])/iu;
const KURZ = new RegExp(`(?:^|\\s)(?:wer|wem|wen|wie|wann|wo|warum|welche[rsnm]?)(?=\\s|$)`, "iu");
const TUN = /(?:^|[^\p{L}])(?:sag|sagt|schicke?|gib|setze?|mache?|trage?|nimm|stelle?|lösche?|buche?|frage?|schreibe?|plane?|lege?|bestelle?|erinnere?|suche?|hole?|ruf|zieh|streich|storniere?|verschiebe?|genehmige?|häng|lass|kündige?|bestätige?)(?![\p{L}])/giu;
//  « Kann der Arvid Samstag machen oder nur Sonntag » fragt ; « Kann jemand … eintragen », « Können wir … », « Kann ich frei haben » bittet.
const KANN_WER = /^(?:kann|kan|koa|könnte|darf|derf)\s+(?!(?:du|sie|ihr|wily|jemand|einer|mir|mich|uns|ich|i|man|mer|ma|wir|bitte|bidde)(?![\p{L}]))\p{L}/iu;
/** S5 25.12 : « ich sitz grad am Plan, sag mir schnell, wer morgen fehlt », « Zeig mir, was … », « weißt du, ob … ». */
const SAGT_FRAGE = new RegExp(`(?:^|[,.;:]\\s*|\\s)(?:sag\\p{L}*|sach|erzähl\\p{L}*|verrat\\p{L}*|nenn\\p{L}*|zeig\\p{L}*|schau\\p{L}*|guck\\p{L}*|gib|wissen|weißt|weisst|sagen|frag\\p{L}*\\s+(?:mich|sich))(?:\\s+(?:mir|uns|ma|mal|doch|bitte|kurz|schnell|vorher|einfach|noch|eben|gleich|durch|jetzt|nach|du|bescheid|genau|gern))*\\s*[,:]\\s*(?:(?:bis|seit|ab|von|für|mit|bei|an|in|auf|zu|aus|um)\\s+)?${FRAGEWORT}(?![\\p{L}])`, "iu");
/** Eine Frage : Fragezeichen (außer « kannst du … ? »), Fragewort vorn, hinten oder in einem ganz kurzen Satz, oder das Verb vorn. */
export function istFrage(roh) {
  const s = String(roh || "").trim(); if (KANN_WER.test(s)) return true; if (SAGT_FRAGE.test(s)) return true; if (HOEFLICH.test(s)) return false;
  return /\?\s*$/u.test(s) || AM_ANFANG.test(s) || (AM_ENDE.test(s) && !s.match(TUN)) || VERB_VORN.test(s) || (s.split(/\s+/u).length <= 5 && KURZ.test(s) && !s.match(TUN));
}
const NENN = /(?:^|[^\p{L}])(?:(?:ein|aus|um|nach|ab|zu|an|be|ver)?(?:tragen|schreiben|schicken|planen|teilen|buchen|suchen|fragen|bestellen|löschen|stornieren|melden|sagen))(?![\p{L}])/giu;
const zweiBitten = (s) => new Set([...s.toLowerCase().matchAll(TUN), ...s.toLowerCase().matchAll(NENN)].map((m) => m[0].replace(/[^\p{L}]/gu, "").replace(/^(?:ein|aus|um|nach|ab|zu|an|be|ver)(?=tra|sch|pla|tei|buc|suc|fra|ste|mel|sag)/u, "").slice(0, 4))).size > 1 && /[,;]|\s(?:und|un|ond|unn|dann|außerdem|auch)\s/iu.test(s);
/** « Umsatz November und was hat er gekostet » : zwei Fragen ; eine Antwort auf die eine ersetzt nichts. */
export const zweiFragen = (s) => /\p{L}[\s,]+(?:und|un|ond|unn)\s+(?:was|wie|wieviele?|wer|wen|wem|wann|wo|warum|welche[rsnm]?)(?![\p{L}])/iu.test(String(s || "").replace(/^(?:und|un|ond)\s+/iu, ""));
const UEBERSETZT = /übersetz|uebersetz|heißt|heisst|(?:schreib|schick|sag)/iu;
//  Klasse → das Wort, ohne das sie nur ein Knopf ist
const BRAUCHT = [
  [/^g:plan-senden/u, /schick|send|verteil|bescheid|nachricht|mitteil|(?:^|\s)(?:raus|naus|an\s+all\p{L}*)(?![\p{L}])/iu],
  [/^(?:nachricht-senden|kom-|g:(?:team|besatzung|gruppe_schreiben)|ma_(?:nachricht|kollege|team_schreiben))/u, /schreib|schick|send|sag|bescheid|nachricht|info|richt|teil|meld|text|mitteil/iu],
  [/^g:uebersetzen/u, UEBERSETZT],
  [/^g:ln$/u, /mahn|erinner|fehl|nachhak|anforder|forder|hinterher|einsammel|ausstehen/iu],   // Z0 26.12 : « gib die Nachweise rüber an die Rechnung » mahnt niemanden
  [/^(?:g:po_(?:kann_nicht|ersatz)|po_ersatz)/u, /ersatz|ersetz|statt|spring|vertret|ablös|anstelle|fäll\p{L}*\s.*aus|ausfall|ausgefallen|besetz|such|(?:raus|rein|weg)(?![\p{L}])|für\s+(?:ihn|sie|den|die)/iu],
  [/^g:(?:aufgabe|vorschlag-aufgabe)$/u, /aufgabe|to-?do|erledig|kümmer|zuweis|soll\s/iu],
  [/^ma_psa$/u, /(?:^|\s)(?:alles?|komplett\p{L}*|ganze?n?|psa|\p{L}*ausrüstung)(?![\p{L}])/iu],   // « Helm und Schuhe » ist nicht die ganze Ausrüstung
  [/^g:meldungag|^ma_(?:problem|abweichung|anliegen|frage)/u, /meld|problem|kaputt|gefähr|fehlt|büro|frag|bitte|brauch|defekt|umgefallen|abweich|mangel|schad|ruf/iu],
];
//  [die Lesart sagt …, der Satz sagt …] : das Gegenteil, oder es fehlt jedes Wort dafür
const WEG = /stornier|lösch|entfern|streich|absag|aufheb|annull|beend|rückgängig|zurücknehm|zieh\p{L}*\s.*zurück|nimm\s.*zurück|doch\s+nicht|nicht\s+mehr|abmeld|(?:raus|weg)(?![\p{L}])/iu, NEIN = /ablehn|abgelehnt|lehn\p{L}*\s.*ab(?![\p{L}])|nicht\s+genehm|keinesfalls|(?:gibt['’]?s|gibts)\s+nicht|sag\s+nein/iu;
const GEGENTEIL = [
  [/^(?:Genehmig|Bestätig|Gib\s.*\sfrei(?![\p{L}])|Übernimm|Zahl\s)/u, (s) => NEIN.test(s)],
  [/^(?:Lehn)/u, (s) => !/ablehn|abgelehnt|lehn|nein|nicht|kein|zu\s+teuer|(?:gibt['’]?s|gibts)\s+nicht/iu.test(s)],
  [/^(?:Stornier|Lösch)/u, (s) => !WEG.test(s)],
  [/^Storniere\s+den\s+Urlaub/u, (s) => !/urlaub\p{L}*\s(?:(?!wagen|auto|kasten|bus).)*(?:stornier|lösch|entfern|streich|absag|raus|weg|zurück|doch\s+nicht|nicht\s+mehr)|(?:stornier|lösch|entfern|streich)\p{L}*\s.*urlaub|kein\p{L}*\s+urlaub/iu.test(s)],
  [/^Fordere\s.*zurück/u, (s) => /(?:ist|sind|hat|wurde|wieder)\s.*zurück|zurück(?:gezahlt|gegeben|gekommen|bekommen)/iu.test(s)],
  [/neue\s+(?:Schicht|Posten)|einen\s+Posten|noch\s+(?:einen|eine)\s/u, (s) => /nur\s+noch|reich(?:t|en)|genüg|weniger|zu\s+viel|kein\p{L}*\s+(?:zwei|drei|vier|fünf|\d)/iu.test(s)],
];
//  Das Wort, das filtert (S1, Rejeu 25.12.) : steht es im Satz und fehlt es in der Lesart, dann hat die Lesart es verloren (« Wie viele Nachtstunden » → alle Stunden)
const FILTER = [
  [/nacht|nächte/iu], [/quartal/iu], [/fehl\p{L}*|(?:^|\s)(?:ohne|kein\p{L}*|nie|niemals|noch\s+nicht)(?=\s|$|[?.,!])/iu, /fehl|ohne|kein|nie|nicht|offen|unvollständig|überfällig/iu], [/geschlossen|abgeschlossen|erledigt/iu], [/doppelt/iu, /doppelt|zwei/iu], [/verlust|(?:im|ins)\s+minus/iu, /verlust|minus|gewinn|mehr\s+Kosten/iu],
  [/vergleich|verglichen|\sgegen\s|gegenüber/iu, /vergleich|gegen|entwickelt|mehr|weniger/iu], [/teilzeit|minijob|vollzeit/iu], [/seit\s+wann/iu, /seit|wann/iu], [/letzte[ns]?\s+mal|zuletzt/iu, /letzte|zuletzt|wann/iu], [/pro\s+(?:monat|woche|tag|jahr|kopf|person|mann)|je\s+(?:monat|woche|tag|person|kunde)/iu, /pro|je|monat\s+für|woche\s+für|durchschnitt|schnitt/iu],
  [/sprach\p{L}*|(?:polnisch|rumänisch|russisch|türkisch|arabisch|englisch|deutsch|ukrainisch)(?!\p{L})/iu, /sprach|sprich/iu], [/wochenende|samstags?|sonntags?/iu, /wochenende|samstag|sonntag/iu], [/feiertag/iu], [/meiste[nrs]?|wenigste[nrs]?|höchste[nrs]?|teuerste[nrs]?/iu, /meiste|wenigste|höchste|teuerste|am\s+\p{L}+sten|stark|größte/iu],
];
export const verliertFilter = (lesart, roh) => FILTER.some(([da, dort]) => da.test(roh) && !(dort || da).test(lesart));
//  Eine Frage, die der Satz so nicht stellt : der nächste Urlaub ist nicht der nächste freie Tag, « admin » nicht, wer die Löhne sieht
const DANEBEN = [
  [/^ma-f19$/u, (s) => /urlaub/iu.test(s)], [/^ma-f1$/u, (s) => /(?:steht|liegt)\s(?:.*\s)?an(?![\p{L}])/iu.test(s)],
  [/^sys-f7$/u, (s) => !/lohn|löhne|gehalt|gehälter|geld|verdien|stundens/iu.test(s)],
  [/^wi-f35$/u, (s) => /überstund|ueberstund/iu.test(s) && !/umsatz|umsätz|einnahm|erlös/iu.test(s)],   // S1 26.12 : « Entwicklung der Überstunden je Monat » bekam den Umsatz
];
/** S5 25.12, gemessen an 4031 Aufträgen und 759 Fragen, die das Modell nicht kannte : ein Auftrag, der wie eine Frage beginnt (« Ob i am Samschtig ka, woiß i no net », « Was Cleo da hochgeladen hat, war ein Irrtum, nimm's raus »),
 *  war ab 0,6 in 52 von 55 Fällen die richtige Karte ; von den 759 Fragen verlieren 3 ihre Antwort. Fehlt ein erwartetes Wort (« Lösch », « schreib ») : ab 0,6 trotzdem 56 von 61 richtig, die Regeln 5. */
const SICHER_GENUG = { ohneZeichen: 0.6, mitZeichen: 0.8, wort: 0.6, gegenteil: 0.8 };
export const sichererAuftrag = (p, s) => p >= (/\?/u.test(s) ? SICHER_GENUG.mitZeichen : SICHER_GENUG.ohneZeichen);
export function passt(x, roh) {
  const s = String(roh || ""), auftrag = x.art === "auftrag"; if (!auftrag) return DANEBEN.some(([k, f]) => k.test(x.id || "") && f(s)) ? "nein" : "ja";
  const p = Number(x.sicher) || 0, sehr = p >= SICHER_GENUG.gegenteil;
  if (x.id === "ma_tausch" && /(?:nehm\p{L}*|nimm)\s(?:.*\s)?an(?![\p{L}])|annehm|angenomm|ablehn|abgelehnt|lehn\p{L}*\s.*ab(?![\p{L}])/iu.test(s)) return "nein";
  if (x.id === "g:stundensatz" && /(?:^|\s)preis\p{L}*/iu.test(s) && !/lohn|löhne|gehalt|stundens|verdien/iu.test(s)) return "nein";   // S1 26.12 : « preis sipo stunde bei … 42,80 » ist der Preis eines Kunden, kein Lohn
  if (istFrage(s) && !sichererAuftrag(p, s)) return "nein"; if (GEGENTEIL[0][0].test(x.satz) && GEGENTEIL[0][1](s)) return "nein";
  if (!sehr && ((x.id === "g:uk_neu" && !/(?:^|\s)neu|anleg|hinzu|aufnehm|angemietet|gemietet/iu.test(s)) || GEGENTEIL.some(([l, g]) => l.test(x.satz) && g(s)) || (/^g:uebersetzen/u.test(x.id || "") && !UEBERSETZT.test(s)))) return "nein";
  if (zweiBitten(s) || x.verliert || (p < SICHER_GENUG.wort && BRAUCHT.some(([k, w]) => k.test(x.id || "") && !w.test(s)))) return "knopf";
  return "ja";
}

/** Z0 25.12 : 21 Knöpfe von 193 taten das Gegenteil (« Konto löschen » statt sperren, « Urlaub stornieren », « Krankmeldung beenden »). Was löscht, absagt, zurücknimmt, sperrt, öffnet oder abschließt, steht nur da, wenn der Satz es verlangt. */
const G = (w) => new RegExp(`(?:^|[^\\p{L}])(?:nicht|nich|nit|net|ned|nimmer|nüt|kein\\p{L}*|koi\\p{L}*|koa\\p{L}*|kee\\p{L}*|not|no\\s+more|${w})(?!\\p{L})`, "iu");
const FORT = "\\p{L}*l[oö]e?s\\p{L}*|\\p{L}*ent?fe?\\p{L}*|\\p{L}*raus\\p{L}*|rus|erus|\\p{L}*weg\\p{L}*|\\p{L}*streich\\p{L}*|\\p{L}*strich\\p{L}*|\\p{L}*tilg\\p{L}*|radier\\p{L}*|nimm|\\p{L}*nehm\\p{L}*|\\p{L}*trag\\p{L}*|\\p{L}*entz[io]\\p{L}*|leer\\p{L}*|runter|falsch\\p{L}*|verseh\\p{L}*|irrt\\p{L}*|doppelt\\p{L}*|zu\\s*viel|delete|remove|kill\\p{L}*|schm[ei]\\p{L}*|werf\\p{L}*|\\p{L}*wirf\\p{L}*|\\p{L}*wech|fott\\p{L}*|kick\\p{L}*|kipp\\p{L}*|knick\\p{L}*|platt|bereinig\\p{L}*|verschwind\\p{L}*|unbrauchbar|zweimal|zweiten|austritt|end\\p{L}*|hau", ZURUECK = "\\p{L}*zur[uü]e?ck\\p{L}*|\\p{L}*rück\\p{L}*|\\p{L}*storn\\p{L}*|\\p{L}*ston[in]\\p{L}*|ruckg\\p{L}*|\\p{L}*s[ao]g\\p{L}*|sach|abs?\\p{L}*g\\p{L}*n?|ab|\\p{L}*f[aä]l\\p{L}*|foid|\\p{L}*lehn\\p{L}*|\\p{L}*bl[aä]s\\p{L}*|cancel\\p{L}*|doch|\\p{L}*zieh\\p{L}*|\\p{L}*heb\\p{L}*|\\p{L}*hob\\p{L}*|selber|selbst|allein\\p{L}*|anders|frei|ohne|undo|\\p{L}*wid\\p{L}*ruf\\p{L}*|gecancel\\p{L}*|\\p{L}*annul\\p{L}*|\\p{L}*bestell\\p{L}*|minus|ungescheh\\p{L}*|\\p{L}*wied\\p{L}*|wid[de]*r|nix|ni|nee?|nein|nie|verkehrt|unrecht|zr[uü]ck|zruck|verweiger\\p{L}*|stop\\p{L}*|gestorben|\\p{L}*aktivier\\p{L}*|\\p{L}*erledigt|offen|abschmettern|absehen|stell", ZU = "\\p{L}*beend\\p{L}*|\\p{L}*schlie(?:ß|ss)\\p{L}*|\\p{L}*schloss\\p{L}*|\\p{L}*schlu(?:ss|ß)\\p{L}*|abschl\\p{L}*|\\p{L}*fertig\\p{L}*|\\p{L}*erledigt\\p{L}*|zu|zua|zumach\\p{L}*|dicht|ende|\\p{L}*hör\\p{L}*|vorbei|\\p{L}*behoben|durch|\\p{L}*kündig\\p{L}*|\\p{L}*stop\\p{L}*|aus|aufgeb\\p{L}*|abschalt\\p{L}*|ausschalt\\p{L}*|\\p{L}*schl[ie]+[sß]\\p{L}*|\\p{L}*schli[ae]\\p{L}*|sp[ae]rr?\\p{L}*|deckel|abhak\\p{L}*|\\p{L}*riegel\\p{L}*|zuamach\\p{L}*|zomaach\\p{L}*|abstell\\p{L}*|abstoß\\p{L}*|nix|abbestell\\p{L}*|passt", AUF = "\\p{L}*öffn\\p{L}*|auf|op|ops?m\\p{L}*|aufm\\p{L}*|uff|uf|\\p{L}*wied\\p{L}*|\\p{L}*frei\\p{L}*|nochmals?|noch\\s*ma\\p{L}*|nachtrag\\p{L}*|erneut|reopen|offen|\\p{L}*offen\\p{L}*|ent[sr]\\p{L}*|\\p{L}*sperre|aktivier\\p{L}*|reaktivier\\p{L}*|\\p{L}*aufm\\p{L}*|\\p{L}*bearbeitbar|verkehrt|vergessen";
const VERLANGT = [
  [/^Konto löschen/iu, G("\\p{L}*l[oö]e?s\\p{L}*|\\p{L}*entf\\p{L}*|radier\\p{L}*|\\p{L}*weg\\p{L}*|\\p{L}*tilg\\p{L}*|delete|remove|platt|wech|aus")],
  [/^(?!.*zurückhol).*(?:lösch|entfern|wegnehm)/iu, G(`${FORT}|${ZURUECK}`)], [/storn|absag|zurücknehm|zurückzieh|auflös|aufheb|herausnehm/iu, G(`${FORT}|${ZURUECK}`)],
  [/beend|abschließ|schließen/iu, G(`${ZU}|${FORT}|${ZURUECK}`)], [/wieder gesund/iu, G("\\p{L}*g[ue]sun\\p{L}*|fit|wied\\p{L}*|widder|zurück|beend\\p{L}*|ende|arbeite\\p{L}*|kommt|da|einsatzfähig|heel|ran")],
  [/sperr/iu, G(`\\p{L}*sp[ae]?rr?\\p{L}*|\\p{L}*block\\p{L}*|still\\p{L}*|kaputt?|defekt|niemand|keiner|nie|deaktivier\\p{L}*|ausser\\p{L}*|außer\\p{L}*|abmeld\\p{L}*|abriegel\\p{L}*|riegel\\p{L}*|${ZU}|${AUF}|raus`)], [/^(?!.*sperr).*öffnen$/iu, G(`${AUF}|${ZURUECK}`)], [/ablehn/iu, G(`\\p{L}*lehn\\p{L}*|nein|\\p{L}*weis\\p{L}*|geht|${ZURUECK}`)],
];
//  Z0, LESER-b3b6a769c7e : der Knopf greift das Falsche an ([Knopf, davon muss ein Wort im Satz stehen]) oder tut das Gegenteil ([Knopf, sagt der Satz das, geht er weg])
const GEGENSTAND = [
  [/Urlaub stornier|Storniere den Urlaub/iu, /url[ao]+u?b|ferien|(?:^|\s)frei(?!\p{L})|antrag|abwesen/iu], [/Tankbeleg löschen/iu, /tank|beleg|bon(?!\p{L})|quittung|zettel|sprit|diesel|foto|eintrag/iu],
  [/Bearbeitungsstand entfernen/iu, /stand|zeichen|datei|bearbeit|markier|status|dokument|vermerk|haken/iu], [/(?:Monat|Dezember|November|Oktober|September) (?:wieder )?öffnen|^Öffne den/iu, /öffn|offen|auf(?:mach|sperr|schließ)\p{L}*|(?:^|\s)(?:auf|uff|uf|op|off)(?!\p{L}).{0,3}$|aufm|entsperr|entriegel|sperre|wieder|nochmal|noch\s+mal|nachtr|vergessen|frei/iu],
];
const KEHRT_UM = [
  [/Wieder gesund|Beende die Krankmeldung/iu, /oder\s+(?:wat|was|nicht|nich|net|no)(?!\p{L})|(?:meld\p{L}*|ist|is)\s(?:.*\s)?(?:ab|krank)\s+(?:für|bis|ab)(?!\p{L})/iu], [/Person entfernen|^Entferne (?:den Mitarbeiter|die Mitarbeiterin)/iu, /austritt|kündig|hört\s.*auf/iu],
  [/^Sperr/iu, /frei\s*schalt|schalt\p{L}*\s.*frei|entsperr/iu], [/^Mach .* zum Fahrer|^Fahrer (?:setzen|eintragen)/iu, /(?:nicht|nich|net|nemme|nimmer|nimma)\s.*fahr|als\s+fahrer\s.*raus/iu], [/^Zieh .* ab$/iu, /mehr\s+(?:lohn|geld)|erhöh|rauf|drauf/iu],
  [/^Anwesenheit eintragen/iu, /nicht\s+(?:erschienen|gekommen|da|aufgetaucht)|nich\s+(?:jekommen|da)|fehlt/iu],
];
export function verlangt(x, roh) { if (!x || x.art === "frage") return true; const was = [x.titel, x.satz].filter(Boolean); return VERLANGT.every(([re, wort]) => !re.test(was[0] || "") || wort.test(roh)) && !was.some((w) => GEGENSTAND.some(([re, wort]) => re.test(w) && !wort.test(roh)) || KEHRT_UM.some(([re, um]) => re.test(w) && um.test(roh))); }
