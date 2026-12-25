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
];
/** S5 25.12, gemessen an 4031 Aufträgen und 759 Fragen, die das Modell nicht kannte : ein Auftrag, der wie eine Frage beginnt (« Ob i am Samschtig ka, woiß i no net », « Was Cleo da hochgeladen hat, war ein Irrtum, nimm's raus »),
 *  war ab 0,6 in 52 von 55 Fällen die richtige Karte ; von den 759 Fragen verlieren 3 ihre Antwort. Fehlt ein erwartetes Wort (« Lösch », « schreib ») : ab 0,6 trotzdem 56 von 61 richtig, die Regeln 5. */
const SICHER_GENUG = { ohneZeichen: 0.6, mitZeichen: 0.8, wort: 0.6, gegenteil: 0.8 };
export const sichererAuftrag = (p, s) => p >= (/\?/u.test(s) ? SICHER_GENUG.mitZeichen : SICHER_GENUG.ohneZeichen);
export function passt(x, roh) {
  const s = String(roh || ""), auftrag = x.art === "auftrag"; if (!auftrag) return DANEBEN.some(([k, f]) => k.test(x.id || "") && f(s)) ? "nein" : "ja";
  const p = Number(x.sicher) || 0, sehr = p >= SICHER_GENUG.gegenteil;
  if (x.id === "ma_tausch" && /(?:nehm\p{L}*|nimm)\s(?:.*\s)?an(?![\p{L}])|annehm|angenomm|ablehn|abgelehnt|lehn\p{L}*\s.*ab(?![\p{L}])/iu.test(s)) return "nein";
  if (istFrage(s) && !sichererAuftrag(p, s)) return "nein"; if (GEGENTEIL[0][0].test(x.satz) && GEGENTEIL[0][1](s)) return "nein";
  if (!sehr && ((x.id === "g:uk_neu" && !/(?:^|\s)neu|anleg|hinzu|aufnehm|angemietet|gemietet/iu.test(s)) || GEGENTEIL.some(([l, g]) => l.test(x.satz) && g(s)) || (/^g:uebersetzen/u.test(x.id || "") && !UEBERSETZT.test(s)))) return "nein";
  if (zweiBitten(s) || x.verliert || (p < SICHER_GENUG.wort && BRAUCHT.some(([k, w]) => k.test(x.id || "") && !w.test(s)))) return "knopf";
  return "ja";
}
