// S5, 25.12.2026 (Auftrag von COORD : die Messung von Z0 zeigte 13 % richtige Aufträge) — DIE TAFEL DER AUFTRÄGE UND EIN EINZIGER FÜLLER.
// Eine Zeile je Auftrag : seine Karte, was getan wird, womit, und welche Werte sie braucht. {wer} muss gesagt sein ; [, {wann}] kommt dazu, wenn es gesagt ist.
// Der Füller liest die Werte aus jeder Wendung (werteImSatz1225.js) und sagt den Auftrag so, wie die Karte ihn liest. Was fehlt, fragt die Karte. Neu ist ein Auftrag mit EINER Zeile, nie mit einer Liste von Sätzen. PUR : hier wird nichts geschrieben.
import { kannPassen, satzAnfang } from "../../../lib/assistent/anfang1226.js"; import { anlauf } from "../../../lib/assistent/anlauf1226.js"; import { gebrochen } from "../fest1225.js"; import { frageMitten } from "../../../lib/assistent/frageMitten1225.js";
import { txt, klein, orteIm, alsMuster } from "../handelnBueroHilfe.js"; import { werteImSatz, gross } from "./werteImSatz1225.js"; import { MA_TAFEL, TEAMLEITER_TAFEL, dazuMa } from "./auftragTafelMa1225.js"; import { mundart } from "./maMundart1225.js"; import { hausTafel, dazuHaus, hausProfil, kurzGefragt } from "./auftragTafelHaus1225.js"; import { hausDeutsch } from "./hausDeutsch1225.js"; import { hausFrei } from "./hausFrei1226.js"; import { nichtsVerloren } from "./nichtsVerloren1226.js"; import { stammBitte } from "./auftragTafelStamm1225.js"; import { anzeigeTag, berlinTagPlus } from "../../../lib/dates.js";

const W = (l) => new RegExp(`(?:^|[^\\p{L}])(?:${l})(?!\\p{L})`, "iu");
/** Was getan wird. */
const T = {
  NEU: W("(?:an|auf|neu)(?:zu)?(?:leg|nehm|mach)\\p{L}*|leg\\p{L}*|mach\\p{L}*|erstell\\p{L}*|erfass\\p{L}*|neue?[nrsm]?|(?:ein)?trag\\p{L}*|ein(?:zu)?tragen|bau\\p{L}*|brauch\\p{L}*|schreib\\p{L}*|notier\\p{L}*|setz\\p{L}*|melde?\\p{L}*|dazu|rein|öffne\\p{L}*"),
  EIN: W("(?:ein|nach)?trag\\p{L}*|ein(?:zu)?tragen|setz\\p{L}*|erfass\\p{L}*|melde?\\p{L}*|schreib\\p{L}*|notier\\p{L}*|mach\\p{L}*|rein|buch\\p{L}*|ein(?:zu)?buchen|vermerk\\p{L}*"),
  WEG: W("weg(?:nehmen|machen)?|raus(?:nehmen|streichen|werfen)?|heraus\\p{L}*|streich\\p{L}*|lösch\\p{L}*|(?:ge)?löscht|stornier\\p{L}*|storno|entfern\\p{L}*|nimm|nehmen|abmeld\\p{L}*|absag\\p{L}*|rückgängig|will\\s+(?:nicht\\s+mehr|keinen?)|doch\\s+(?:nicht|kein\\p{L}*)|zurückzieh\\p{L}*|abnehmen|austrag\\p{L}*|abgeben|nicht\\s+mehr"),
  ANDERS: W("(?:um|ver|ab)?änder\\p{L}*|korrigier\\p{L}*|berichtig\\p{L}*|falsch\\p{L}*|sondern|statt|setz\\p{L}*|stell\\p{L}*|(?:jetzt|neu|nun)|stimmt\\s+nicht|umbuch\\p{L}*|müssen|muss|mach\\p{L}*|erhöh\\p{L}*|senk\\p{L}*|heb\\p{L}*|auf\\s+\\d[\\d.,:]*|trag\\p{L}*|pass\\p{L}*|war\\s+nicht|nicht\\s+\\d+"),
  SCHIEB: W("(?:ver)?schieb\\p{L}*|verleg\\p{L}*|(?:um|vor|vorver)leg\\p{L}*|umzulegen|später|früher|eher|vorzieh\\p{L}*|nach\\s+(?:hinten|vorne)|auf\\s+(?:den\\s+)?\\d{2}\\.\\d{2}\\.\\d{4}|änder\\p{L}*|auf\\s+\\d{1,2}:\\d{2}|losfahren|statt"),
  LANG: W("verlänger\\p{L}*|länger|(?:bleib|geht|gilt)\\p{L}*\\s+.*bis|verlängert"),
  JA: W("genehmig\\p{L}*|bewillig\\p{L}*|freigeb\\p{L}*|frei(?:gegeben)?|geht\\s+klar|(?:ist\\s+)?(?:ok|okay|in\\s+ordnung)|passt|annehm\\p{L}*|erlaub\\p{L}*|darf|zustimm\\p{L}*"),
  NEIN: W("(?:ab)?lehn\\p{L}*|abgelehnt|abzulehnen|kriegt\\s+.*(?:nicht|kein\\p{L}*)|bekommt\\s+.*(?:nicht|kein\\p{L}*)|geht\\s+nicht|nicht\\s+(?:genehmig|freigeb)\\p{L}*|zurückweis\\p{L}*|verweiger\\p{L}*"),
  FERTIG: W("fertig|erledigt|abhak\\p{L}*|hake?|abschlie(?:ß|ss)\\p{L}*|abgeschlossen|schlie(?:ß|ss)\\p{L}*|zumachen|mach\\s+.*zu|durch|beend\\p{L}*"),
  GIB: W("gib|geb\\p{L}*|kriegt|kriegen|bekommt|bekommen|nimmt|fährt|zuteil\\p{L}*|teil\\p{L}*|weis\\p{L}*|soll|ausgeb\\p{L}*|ausgehändigt|händig\\p{L}*|raus|ausbuch\\p{L}*|braucht|schick\\p{L}*|liefer\\p{L}*"),
  HOL: W("zurück\\p{L}*|hol\\p{L}*|abgegeben|zurückgegeben|einsammel\\p{L}*|rückgabe"),
  AUF: W("öffne\\p{L}*|aufmach\\p{L}*|auf|wieder"),
  ERSATZ: W("ersatz|wer\\s+kann|jemand|einspring\\p{L}*|ersetz\\p{L}*|vertret\\p{L}*"),
};
const AUTO = "auto|wagen|fahrzeug|karre|kasten|kiste|bus|kombi|firmenwagen|dienstwagen", BELEG = "(?:tank|diesel|sprit)?(?:beleg|quittung|bon)\\p{L}*", ABEND = "(?:schicht)?ende|feierabend|schluss|beginn|anfang|arbeitszeit\\p{L}*|ist-?zeit\\p{L}*|(?:geleistete?n?\\s+)?stunden";
const SOLL_TUN = "schreiben|erledigen|fertig\\s+machen|fertigmachen|klären|vorbereiten|prüfen|anrufen|besorgen|nachhaken|abholen|erstellen|raussuchen|heraussuchen|ausdrucken";
/** « Mila soll das Angebot Übungstal schreiben und erinner sie am Mittwoch » : eine Aufgabe mit ihrem Tag. */
const sollAufgabe = (w) => { const m = new RegExp(`^\\p{L}+(?:\\s+\\p{Lu}[\\p{L}-]+)?\\s+soll\\s+(?:bitte\\s+|mal\\s+)*(.+?\\s(?:${SOLL_TUN}))(?=[\\s,.!]|$)`, "iu").exec(w.s), t = m ? txt(m[1]).replace(/^(?:das|die|den|ein|eine|einen)\s+/iu, "").replace(/(?:^|\s)(?:bis|am|zum)\s+(?:zum\s+)?\d{2}\.\d{2}\.\d{4}/gu, "").trim() : ""; const iso = (d) => d.split(".").reverse().join(""); return { sollText: t.length > 7 ? gross(t) : "", sollBis: w.tag && iso(w.tag) >= iso(w.heute) ? w.tag : anzeigeTag(berlinTagPlus(w.heute.split(".").reverse().join("-"), 2)) }; };
const EIGENER = W("ich|mir|mich|mein\\p{L}*");
/** [Karte, was getan wird, womit, { nie, wenn }, Satz, andere Sätze …] : der erste Satz, dessen Werte alle gesagt sind, gilt. Das Engere steht oben. */
export const TAFEL = Object.freeze([
  // Lohn
  ["vorschuss-nein", T.NEIN, W("vorsch(?:u|ü)ss\\p{L}*"), {}, "Lehne den Vorschuss von {wer} ab[: {grund}]"],
  ["vorschuss-weg", W("lösch\\p{L}*|stornier\\p{L}*|streich\\p{L}*|entfern\\p{L}*"), W("vorsch(?:u|ü)ss\\p{L}*"), {}, "Lösch den Vorschuss von {wer}[: {grund}]"],
  ["vorschuss-ja", T.JA, W("vorsch(?:u|ü)ss\\p{L}*"), {}, "Gib {wer} {geld} Vorschuss", "Genehmige den Vorschuss von {wer}"],
  ["vorschuss-neu", T.EIN, W("vorsch(?:u|ü)ss\\p{L}*"), { nie: W("abzieh\\p{L}*|zieh\\p{L}*") }, "Trag für {wer} {geld} Vorschuss ein"],
  ["vorschuss-abzug", W("abzieh\\p{L}*|abzuziehen|zieh\\p{L}*|abziehn|einbehalt\\p{L}*"), W("vorsch(?:u|ü)ss\\p{L}*|lohn|gehalt|euro|€"), { nie: W("zurück\\p{L}*|um|aus|ein") }, "Zieh {wer}[ im {monat}] {geld} ab[: {grund}]"],
  ["azk-auszahlen", W("auszahl\\p{L}*|zahl\\p{L}*|ausbezahl\\p{L}*"), W("überstunden|stundenkonto|plusstunden"), { nie: W("nicht|hälfte|halb\\p{L}*") }, "Zahl {wer}[ {stdOder}] Überstunden[ im {monat}] aus"],
  ["azk-vortragen", W("vortrag\\p{L}*|vorzutragen|mitnehm\\p{L}*|übertrag\\p{L}*|schieb\\p{L}*"), W("überstunden|plusstunden"), {}, "Trag die Überstunden von {wer} im {monat} vor"],
  ["stundensatz", T.ANDERS, W("stundens(?:a|ä)tz\\p{L}*|stundenlohn|(?:die|pro|je)\\s+stunde"), {}, "Setz den Stundensatz von {wer} auf {geld}[ {ab}]"],
  ["wochenstunden", T.ANDERS, W("wochenstunden|stunden\\s+(?:die|pro|in\\s+der)\\s+woche"), {}, "Setz die Wochenstunden von {wer} auf {zahl}[ {ab}]"],
  ["ist-aendern", T.ANDERS, W("pausen?"), { zurueck: true, vorbei: true, nie: W("raus|weg|streich\\p{L}*|bis|passt|reicht|ruhezeit"), wenn: (w) => w.min || /\b(?:auf|statt|falsch|sondern|nur|nicht)\b/u.test(w.k) }, "Ändere die Pause von {wer} am {tag}: {min} Minuten", "Ändere die Pause von {wer} am {tag}: {zahl} Minuten"],
  ["ist-aendern", T.ANDERS, W("(?:schicht)?ende|feierabend|schluss|bis"), { zurueck: true, vorbei: true, nie: W("aufgabe|vertrag|urlaub|krank|miete|unterkunft|abfahrt|treffpunkt|termin") }, "Korrigiere die Arbeitszeit von {wer} am {tag}: bis {uhrEnde} Uhr"],
  ["ist-aendern", T.ANDERS, W(ABEND), { zurueck: true, vorbei: true, nie: W("soll-?\\p{L}*|büro-?\\s?stunden|wochenstunden|überstunden|konto|pausen?") }, "Korrigiere die Arbeitszeit von {wer} am {tag}: {std} Stunden", "Korrigiere die Arbeitszeit von {wer} am {tag}: {zahl} Stunden"],
  ["lohn-monat-auf", T.AUF, W("lohn\\p{L}*|monat|abrechnung\\p{L}*"), { wenn: (w) => /(?:\b|\B(?=[äöüÄÖÜ]))öffne|\baufmach|\bmach\b.*\bauf\b/u.test(w.k) }, "Öffne den {monat} wieder[: {grund}]"],
  ["lohn-freigeben", T.JA, W("lohn\\p{L}*|löhne|abrechnung\\p{L}*"), { nie: W("vorschuss|abschlie\\p{L}*|klärung\\p{L}*|bei\\s+denen|außer|wurden?|nicht") }, "Gib die Lohnabrechnung von {wer}[ im {monat}] frei", "Gib alle Löhne im {monat} frei"],
  ["monat-abschluss", T.FERTIG, W("lohn\\p{L}*|löhne|monat|abrechnung\\p{L}*"), { wenn: (w) => !w.wer }, "Schließ den {monat}"],
  ["lohnabrechnung-da", W("schick\\p{L}*|send\\p{L}*"), W("lohn(?:abrechnung|zettel|schein)\\p{L}*"), {}, "Schick {wer} die Lohnabrechnung[ für {monat}]"],
  // Fuhrpark : das Auto vor der Person
  ["fz_neu", T.NEU, W(`${AUTO}|kastenwagen|kleinwagen`), { nie: W("beleg\\p{L}*|quittung|liter|diesel|euro"), wenn: (w) => /\bneue?[nrs]?\s+(?:auto|wagen|fahrzeug|kombi|bus|kastenwagen|kleinwagen|transporter)\b/u.test(w.k) && !w.wer && !/\btüv|\breifen|\bkennzeichen\s+(?:von|für)/u.test(w.k) }, "Lege ein neues Fahrzeug an: {wagen}, Kennzeichen {kz}", "Lege ein neues Fahrzeug an: {wagen}"],
  ["fz_termin_weg", W("absag\\p{L}*|sag\\p{L}*\\s+.*ab|streich\\p{L}*|stornier\\p{L}*|lösch\\p{L}*"), W("werkstatt-?\\p{L}*|termin\\p{L}*|ölwechsel|inspektion|tüv"), {}, "Sag den Werkstatt-Termin von {wagen} ab"],
  ["fm_termin", T.SCHIEB, W("werkstatt-?\\p{L}*|termin\\p{L}*|ölwechsel|inspektion|tüv"), { wenn: (w) => w.zuTag }, "Verschieb den Werkstatt-Termin von {wagen} auf {zuTag}[ um {uhr} Uhr]"],
  ["fz_tuev", T.EIN, W("tüv|hauptuntersuchung"), { nie: W("termin|kosten") }, "Trag den TÜV für {wagen} ein, gültig bis {bisTag}"],
  ["termin", W("termin|werkstatt|bring\\p{L}*|muss\\s+in\\s+die"), W("werkstatt|ölwechsel|inspektion|reifen\\p{L}*|bremse\\p{L}*"), { nie: W("fertig|zurück|kaputt|aus\\s+der|immer\\s+noch|noch\\s+in|bleibt|bleiben|oder|bis|seit|wie\\s+lange") }, "Lege einen Werkstatt-Termin für {wagen} an {am}[ um {uhr} Uhr]", "Lege einen Werkstatt-Termin für {wagen} an"],
  ["ke_km", T.EIN, W("kilometer(?:stand)?|km(?:-?stand)?|tacho\\p{L}*"), { wenn: (w) => /^\d{2,3}\.?\d{3}$/u.test(w.zahl) }, "Trag beim {wagen} den Kilometerstand {zahl} vom {tag} ein", "Trag beim {wagen} den Kilometerstand {zahl} von heute ein"],
  ["fg_dazu", W("setz\\p{L}*|pack\\p{L}*|trag\\p{L}*|nimm|mit(?:fahr\\p{L}*|nehm\\p{L}*)?|fährt|steck\\p{L}*"), W(`(?:beim?|zu|zum|mit)\\s+(?:de[mnr]\\s+)?\\p{L}+(?:\\s+\\p{L}+)?\\s+(?:ins?|im|mit)(?:\\s+(?:das|sein|ihr))?(?:\\s+(?:${AUTO}))?|ins?\\s+(?:das\\s+)?(?:${AUTO})\\s+(?:von|vom|zu)`), { wenn: (w) => w.wer2 && !w.wagen, nie: W("raus|weg|tausch\\p{L}*|nicht") }, "Setz {wer}[ {wann}] in das Auto von {wer2}"],
  ["fz_weg", T.WEG, W(AUTO), { nie: W("fahrgeld|spesen|karte|tankkarte"), wenn: (w) => !w.wer2 && !w.wagen2 && !/\bmitfahr|\bfahrgemeinschaft|\bfahrt\b|\btausch|\bnotiz/u.test(w.k) }, "Nimm {wer} den {wagen} weg", "Nimm {wer} das Auto weg"],
  ["fz_weg", T.WEG, W("fahrt|zuteilung|einteilung"), { wenn: (w, d) => d === "fuhrpark" && !w.wer2 }, "Nimm {wer} den {wagen} weg", "Nimm {wer} das Auto weg"],
  ["fahrzeug", T.GIB, W(`${AUTO}|kastenwagen|kleinwagen|transporter`), { wenn: (w) => w.wagen && !w.wagen2, nie: W("karte|tankkarte|pin|zusammen|nicht|kein\\p{L}*|weg|zurück|kaputt|platt\\p{L}*|statt|gegen|notiz|beleg|euro|liter|adresse|bescheid|fahrer\\p{L}*") }, "Gib {wer} den {wagen}[ {wann}]"],
  ["fz_sperren", W("sperr\\p{L}*|gesperrt"), W(`${AUTO}|kastenwagen|kleinwagen`), { nie: W("platz|sitz") }, "Sperr {wagen}[ {wann}]"],
  // Kraftstoff
  ["rr_beleg_weg", W("lösch\\p{L}*|raus\\p{L}*|weg|entfern\\p{L}*|streich\\p{L}*"), W(BELEG), { zurueck: true }, "Lösch den Tankbeleg vom {tag}[ von {wer}][ für {wagen}][, {doppelt}]"],
  ["kb_entscheiden", T.NEIN, W(BELEG), { nie: W("wieder") }, "Lehn den Beleg von {wer} ab[, {grund}]"],
  ["kb_entscheiden", T.JA, W(BELEG), { nie: W("wieder|stornier\\p{L}*|zurück\\p{L}*|nicht|noch") }, "Gib den Beleg von {wer} frei"],
  ["tank_entscheiden", T.NEIN, W("tankanfrage\\p{L}*|tankung"), {}, "Lehn die Tankanfrage von {wer} ab[: {grund}]"],
  ["tank_entscheiden", T.JA, W("tankanfrage\\p{L}*|tankung"), { nie: W("nicht|stornier\\p{L}*|zurück\\p{L}*") }, "Gib die Tankanfrage von {wer} frei"],
  // Fahrgemeinschaft
  ["fg_angaben", T.ANDERS, W("treffpunkt\\p{L}*|abhol(?:ort|punkt)\\p{L}*|abgeholt"), { nie: W("wo|alle\\p{L}*"), wenn: (w) => w.platz }, "Setz den Treffpunkt von {wer}[ {am}] auf {platz}", "Setz den Treffpunkt nach {ort}[ {am}] auf {platz}"],
  ["fg_angaben", T.SCHIEB, W("abfahrt\\p{L}*|losfahr\\p{L}*|fahrt|fahren"), { wenn: (w) => w.uhr && !w.min }, "Verschiebe die Abfahrt von {wer}[ {am}] auf {uhr} Uhr", "Verschiebe die Abfahrt nach {ort}[ {am}] auf {uhr} Uhr"],
  ["fg_weg", T.WEG, W("fahrgemeinschaft|mitfahr\\p{L}*|(?:aus\\s+)?(?:dem\\s+)?auto"), { nie: W("fahrer|auflös\\p{L}*"), wenn: (w) => !w.wagen }, "Nimm {wer}[ {am}] aus dem Auto von {wer2}", "Nimm {wer}[ {am}] aus der Fahrgemeinschaft"],
  ["fg_weg", T.WEG, W("raus|weg|streich\\p{L}*"), { nie: W("fahrer|unterkunft|zimmer|woanders|kommt"), wenn: (w, d) => d === "fahrgemeinschaft" && !w.wagen && !w.ort }, "Nimm {wer}[ {am}] aus der Fahrgemeinschaft"],
  // Unterkunft
  ["uk_vertrag_ende", W("kündig\\p{L}*|beend\\p{L}*"), W("(?:miet)?vertrag|haus|pension|hotel|wohnung|gasthof|ferienhaus"), { nie: W("aufenthalt|auszug|kündigungsfrist\\p{L}*|bis\\s+wann|wann\\s+k(?:ö|a)nn\\p{L}*|können\\s+wir|wie\\s+lange") }, "Kündige den Vertrag von {haus} zum {tag}", "Kündige den Vertrag von {haus}"],
  ["uk_vertrag_bis", T.LANG, W("(?:miet)?vertrag"), { wenn: (w) => w.haus }, "Verlängere den Mietvertrag von {haus}[ bis {bisTag}]"],
  ["uk_miete_neu", T.ANDERS, W("preis|miete|kostet|(?:pro|die)\\s+nacht"), { wenn: (w) => w.haus && !/\bbezahlt|(?:\b|\B(?=[äöüÄÖÜ]))überwiesen/u.test(w.k) }, "Ändere die Miete von {haus} auf {geld}[ {ab}]"],
  ["uk_auszug", W("auszieh\\p{L}*|ausziehn|auszug|aus(?:gezogen|checken)|zieht\\s+.*aus|abmeld\\p{L}*|(?:fährt|geht|zieht)\\s+.*(?:nach\\s+hause|heim)"), W("auszieh\\p{L}*|auszug|ausgezogen|auschecken|aus|unterkunft|zimmer|bett|pension|haus"), { wenn: (w, d) => d === "unterkunft" || /auszieh|auszug|ausgezogen|zieht\s.*\saus|zimmer|bett|unterkunft|pension/u.test(w.k) }, "{wer} zieht am {tag} aus", "Trag den Auszug von {wer} ein"],
  ["uk_verlaengern", T.LANG, W("unterkunft|zimmer|pension|bett|aufenthalt|hotel|wohnung|haus|bleib\\p{L}*"), { nie: W("vertrag|krank\\p{L}*|baustelle|schicht"), wenn: (w, d) => d === "unterkunft" || !/\bbleib/u.test(w.k) || w.haus }, "Verlängere die Unterkunft von {wer} bis {bisTag}"],
  ["uk_buchen", W("buch\\p{L}*|reservier\\p{L}*|brauch\\p{L}*|besorg\\p{L}*|such\\p{L}*"), W("unterkunft|zimmer|pension|bett|hotel|quartier|schlafplatz|übernachtung"), { nie: W("stornier\\p{L}*|kosten|umbuch\\p{L}*|bagger|dran|länger"), wenn: (w) => !/(?:^|\s)(?:Haus|Pension|Hotel)\s+\p{Lu}\p{L}{3,}/u.test(w.s) }, "Buche eine Unterkunft für {leute} {wann}", "Buche eine Unterkunft für {leute}"],
  ["uk_storno", W("stornier\\p{L}*|storno|absag\\p{L}*"), W("unterkunft|zimmer|pension|bett|hotel|buchung|aufenthalt"), {}, "Storniere die Unterkunft von {wer}[ {ab}]"],
  // Personal
  ["krank_ende", W("wieder|gesund\\p{L}*|beend\\p{L}*"), W("gesund|krank\\p{L}*"), { wenn: (w) => /\bgesund|\bnicht\s+mehr\s+krank|\bbeend/u.test(w.k) }, "Beende die Krankmeldung von {wer}[, gesund ab {tag}]"],
  ["krank_lang", T.LANG, W("krank\\p{L}*"), {}, "Verlängere die Krankmeldung von {wer} bis {bisTag}"],
  ["krank_eintragen", T.EIN, W("krank(?:meld\\p{L}*|geschrieben|schreibung)?"), { nie: W("nicht|weil|auto|wagen|krankenschein|lohn"), wenn: (w) => !/,\s*(?:der|die|er|sie|weil|denn)\s+(?:\p{L}+\s+){0,2}krank/u.test(w.k) }, "Trag eine Krankmeldung für {leute} ein, {wannOhne}", "Trag eine Krankmeldung für {leute} ein"],
  ["urlaub_stornieren", T.WEG, W("urlaub\\p{L}*"), { nie: W("genehmig\\p{L}*|ablehn\\p{L}*|lehn\\p{L}*|rest\\p{L}*|konto") }, "Storniere den Urlaub von {wer}[: {grund}]"],
  ["urlaub_entscheiden", W("ja|jo|ok|okay|passt|klar"), W("urlaub"), { nie: W("nicht|kein\\p{L}*|nein|wann|wie|noch|vielleicht"), wenn: (w) => !!w.wer && w.s.split(" ").length < 8 && /^(?:de[rn]\s+)?urlaub\b/u.test(w.k) }, "Genehmige den Urlaub von {wer}[ {wann}]"],
  ["urlaub_entscheiden", W("nein|nee|ne|nö"), W("urlaub"), { wenn: (w) => !!w.wer && w.s.split(" ").length < 8 && /^(?:de[rn]\s+)?urlaub\s.*\s(?:nein|nee|ne|nö)$/u.test(w.k) }, "Lehn den Urlaub von {wer}[ {wann}] ab"],
  ["aufgabe", W("soll"), W(SOLL_TUN), { nie: W("nicht|büro|schicht|arbeiten|allen?|wer|wann|warum|bescheid"), wenn: (w) => !!w.wer && !w.wer2 && !!w.sollText }, "Weise {wer} eine Aufgabe zu: {sollText}, bis {sollBis}"],
  ["urlaub_entscheiden", T.NEIN, W("urlaub\\p{L}*|frei|freie\\s+tage|antrag"), { nie: W("vorschuss|tank\\p{L}*|beleg\\p{L}*|fahrzeug\\p{L}*|wagen|auto|lohn\\p{L}*|freigabe") }, "Lehn den Urlaub von {wer}[ {wann}] ab[: {grund}]"],
  ["urlaub_entscheiden", T.JA, W("urlaub\\p{L}*|antrag"), { nie: W("vorschuss|nicht|kein\\p{L}*|tank\\p{L}*|vorbereit\\p{L}*") }, "Genehmige den Urlaub von {wer}[ {wann}]"],
  ["urlaub_eintragen", T.EIN, W("urlaub"), { nie: W("nicht|genehmig\\p{L}*"), wenn: (w) => !EIGENER.test(w.k) && /\b(?:bis|am)\b/u.test(w.wann) }, "Trag für {wer} Urlaub ein {wann}"],
  ["person_entfernen", W("austritt|kündigt|gekündigt|hört\\s+.*auf|scheidet\\s+.*aus|letzter\\s+(?:arbeits)?tag|verlässt"), W("austritt|firma|auf|aus|gekündigt|kündigt|arbeitstag|letzter|uns"), { nie: W("um\\s+(?:halb\\s+)?(?:\\d|ein|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)\\p{L}*.*auf|wohnung|pension|haus|vertrag\\s+(?:mit|von)") }, "Entferne den Mitarbeiter {wer} zum {tag}", "Entferne den Mitarbeiter {wer}"],
  ["person_feld", T.ANDERS, W("(?:telefon|handy|mobil)(?:nummer)?|nummer"), {}, "Ändere die Telefonnummer von {wer} auf {tel}"],
  ["person_feld", T.ANDERS, W("e?-?mail\\p{L}*"), { nie: W("kunde\\p{L}*") }, "Ändere die E-Mail von {wer} auf {mail}"],
  ["funktion_aendern", T.WEG, W("funktion|schein"), { wenn: (w) => w.funktion }, "Nimm {wer} die Funktion {funktion} weg[: {grund}]"],
  ["funktion_aendern", T.EIN, W("funktion"), { wenn: (w) => w.funktion }, "Trag die Funktion {funktion} bei {wer} ein"],
  // Material : erst wohin, dann woher
  ["mm_transfer", W("verleg\\p{L}*|bring\\p{L}*|umlager\\p{L}*|schaff\\p{L}*|von"), W("nach|rüber"), { wenn: (w) => w.ort2 && w.n && w.ding }, "Verleg {n} {ding} von {ort} nach {ort2}"],
  ["ausgabe_geben", W("schick\\p{L}*|bring\\p{L}*|liefer\\p{L}*|fahr\\p{L}*"), W("nach|zu[rm]?|auf|an"), { nie: W("zurück|bedarf|nicht|aufgabe|nachricht|leute|mann|liste|lager"), wenn: (w, d) => w.ding && d === "material" && w.ort && !w.ort2 && !w.wer && w.n }, "Gib {n} {ding} an {ort} aus"],
  ["mt_bestellen", W("bestell\\p{L}*|nachbestell\\p{L}*|order\\p{L}*|kauf\\p{L}*"), W("\\p{L}{4,}"), { nie: W("bestellungen|essen|zimmer|noch\\s+offen|größe|gr|xs|s|m|l|xl|xxl"), wenn: (w) => w.ding && !w.wer }, "Bestell {n} {ding}"],
  ["mt_zurueck", T.HOL, W("\\p{L}{4,}"), { wenn: (w, d) => w.ding && d === "material" && !w.wagen }, "Hol {n} {ding} von {wer} zurück"],
  ["ausgabe_geben", T.GIB, W("\\p{L}{4,}"), { nie: W("bedarf|nicht|kein\\p{L}*|frei|wagen|auto|euro|vorschuss|aufgabe|stunden|minuten|bescheid|nachricht|leute|mann|schichten|lieferschein\\p{L}*|liste|pdf|rechnung"), wenn: (w, d) => w.ding && d === "material" && !w.wagen && !w.min }, "Gib {n} {ding} an {wer} aus", "Gib {n} {ding} an {ort} aus"],
  // Projekte und Kunden
  ["pj_soll", T.ANDERS, W("soll(?:-?\\s?stunden)?"), { wenn: (w) => w.zahl && /\bsoll-?\s?stunden\b|\bsoll\b.*\bauf\b/u.test(w.k) && !/\b(?:lassen|teil)\b/u.test(w.k) }, "Setz die Soll-Stunden vom Auftrag {auftrag} auf {zahl}", "Setz die Soll-Stunden vom Projekt {projekt} auf {zahl}"],
  ["pj_feld", T.ANDERS, W("budget"), {}, "Setz das Budget vom Projekt {projekt} auf {geld}"],
  ["kunde_neu", T.NEU, W("(?:neue[rnms]?\\s+)?kunden?"), { wenn: (w) => w.neuKunde && /\bneue?[nrsm]?\s+kund|^(?:bitte\s+)?leg\p{L}*\s+(?:bitte\s+)?(?:den|einen)\s+kunden/u.test(w.k) && !/\bprojekt|\bbaustelle|\bmail|\badresse|\bnummer|\bregel|\breklamation|\bangebot|\brechnung|\btermin|\baufgabe|\bauftrag|\bgutschrift|\bmahnung|\bdoppelt/u.test(w.k) }, "Leg den Kunden „{neuKunde}“ an"],
  ["projektneu", T.NEU, W("neue[sn]?\\s+(?:projekt|baustelle)|(?:projekt|baustelle)\\s+(?:neu\\s+)?anlegen"), { wenn: (w) => w.neuProjekt }, "Erstell ein neues Projekt: {neuProjekt}[, Kunde {kunde}]"],
  // Leistungsnachweise
  ["ln", W("erinner\\p{L}*|mahn\\p{L}*|schreib\\p{L}*|sag\\p{L}*|abgeben|forder\\p{L}*"), W("leistungsnachweis\\p{L}*|lns?|schuld\\p{L}*|zettel"), { nie: W("welche\\p{L}*|bauleiter\\p{L}*|kunden?"), wenn: (w, d) => (d === "lnb" || /leistungsnachweis|\blns?\b/u.test(w.k)) && /\balle\p{L}*\b|\bfehl|\bschuld|\boffen/u.test(w.k) && !w.wer && !w.kunde }, "Mahne die fehlenden Leistungsnachweise an[ {kwText}]"],
  // Qualität
  ["nk-schliessen", T.FERTIG, W("mangel|mängel|abweichung\\p{L}*"), { nie: W("maßnahme|nicht|noch") }, "Schließ den Mangel in {ort}[: {grund}]"],
  ["nk-mangel", T.NEU, W("mangel|mängel|abweichung"), { nie: W("wieder|schließ\\p{L}*|bewert\\p{L}*|lösch\\p{L}*"), wenn: (w) => w.text }, "Leg einen Mangel in {ort} an: {text}"],
  ["kontrollbogen", W("bereite?\\p{L}*|vorbereit\\p{L}*|erstell\\p{L}*|mach\\p{L}*"), W("kontrollbogen|(?:baustellen)?kontrolle"), { nie: W("jede\\p{L}*|wiederhol\\p{L}*|wer|wann|(?:ver)?schieb\\p{L}*|geht") }, "Bereite den Kontrollbogen für {ort}[ {am}] vor", "Erstell den Kontrollbogen für {ort}"],
  ["bw-loeschen", T.WEG, W("verst(?:o|ö)(?:ß|ss)\\p{L}*|vorfall|vorfälle"), { wenn: (w) => !w.wer }, "Lösche den Vorfall in {ort}[: {grund}]"],
  ["bw-punkt-weg", T.WEG, W("verst(?:o|ö)(?:ß|ss)\\p{L}*|abzug|minuspunkte?"), { nie: W("lohn|geld|euro") }, "Nimm den Abzug in der Bewertung von {wer} zurück[: {grund}]"],
  // Kunde und Leistungsnachweis per E-Mail (lnMail1225.js)
  ["lnmail_adresse", W("setz\\p{L}*|änder\\p{L}*|trag\\p{L}*|neue?|ist\\s+jetzt|stell\\p{L}*"), W("e-?mail\\p{L}*|mail\\p{L}*"), { nie: W("mitarbeiter\\p{L}*|schreib\\p{L}*|schick\\p{L}*|konto") }, "Setz die E-Mail-Adresse von {kunde} auf {mail}", "Setz die E-Mail-Adresse von Projekt {projekt} auf {mail}"],
  ["lnmail_senden", W("schick\\p{L}*|send\\p{L}*|versend\\p{L}*|mail\\p{L}*|raus"), W("lns?|leistungsnachweis\\p{L}*"), { nie: W("sakra|unterschr\\p{L}*|zurück|nicht|rechnung\\p{L}*"), wenn: (w) => /\bkunden?\b/u.test(w.k) }, "Schick die Leistungsnachweise[ {ausKw}] von Projekt {projekt} per E-Mail an den Kunden", "Schick die Leistungsnachweise[ {ausKw}] per E-Mail an {kunde}"],
  // Was die App selbst nicht ändert, geht als Aufgabe an die Stelle, die es kann
  ["aufgabe", W("richt\\p{L}*|leg\\p{L}*|erstell\\p{L}*|mach\\p{L}*|anlegen|einrichten|brauch\\p{L}*"), W("neue\\s+(?:benutzer)?rolle|(?:benutzer)?rolle\\s+(?:\\p{L}+\\s+)?(?:anlegen|einrichten|erstellen)"), { wenn: (w, drole) => !w.wer && drole !== "master" }, "Weise dem Administrator eine Aufgabe zu: {alles}, bis {bisHeute}"],
  ["aufgabe", W("korrigier\\p{L}*|änder\\p{L}*|falsch\\p{L}*|berichtig\\p{L}*|statt|nicht|stimmt"), W("(?:tank|diesel|sprit)?(?:beleg|quittung)\\p{L}*"), { nie: W("lösch\\p{L}*|doppelt\\p{L}*|ablehn\\p{L}*|lehn\\p{L}*|fehlt|weiß|kommt|foto|lesbar|da|angekommen|zuordn\\p{L}*"), wenn: (w) => !!w.betrag && /\bbetrag|\beuro|€/u.test(w.k) }, "Weise der Lohnbuchhaltung eine Aufgabe zu: {alles}, bis {bisHeute}"],
  // Aufgaben und Erinnerungen
  ["erinnern", W("erinner\\p{L}*|erinnerung"), W("mir|mich|erinnerung"), { wenn: (w) => w.sache && w.am && EIGENER.test(w.k) }, "Erinnere mich {am}[ um {uhr} Uhr] an: {sache}"],
  ["aufgabe_stand", T.FERTIG, W("aufgabe|gemacht|erledigt"), { nie: W("nicht|noch|kein\\p{L}*"), wenn: (w) => w.aufgabe }, "Setz die Aufgabe {aufgabe} auf erledigt"],
  // Plan : steht unten, weil Tag und Person überall vorkommen
  ["plan-tausch", W("tausch\\p{L}*"), W("\\p{L}{3,}"), { wenn: (w) => w.wer2 && !w.wagen && !/\bauto|\bzimmer|\bbett|\bfahr/u.test(w.k) }, "Tausche {wer} und {wer2} {am}"],
  ["po_ersatz", W("nimm|setz\\p{L}*|plan\\p{L}*|kommt|springt|soll"), W("dafür|stattdessen|für\\s+(?:ihn|sie|den)"), { wenn: (w) => w.wer2 && w.am && !w.wagen }, "Ersetze {wer} {am} durch {wer2}"],
  ["plan-raus", T.WEG, W("plan|schicht\\p{L}*|einsatz|dienst|raus"), { nie: W("fahrer|fährt|auto|wagen|vorschuss|urlaub|zimmer|unterkunft|aufgabe|lampe\\p{L}*|\\p{L}*zuschlag\\p{L}*|pausen?|lns?|leistungsnachweis\\p{L}*|beleg\\p{L}*|krankmeldung\\p{L}*|mangel|rechnung\\p{L}*|preis|funktion"), wenn: (w) => !w.ding && !w.wagen }, "Nimm {leute} {wann} aus dem Plan"],
  ["plan-ein", W("nach|in|auf|plan\\p{L}*|einplan\\p{L}*|einteil\\p{L}*|setz\\p{L}*|soll|geht"), W("nach|in|auf|einplan\\p{L}*|plan\\p{L}*"), { wenn: (w) => !w.wagen && !w.uhrZwei && !w.ding && /\bnach\b|\bplan|\beinteil|\bsetz/u.test(w.k), nie: W("raus|weg|nicht|zusammen\\p{L}*|fahrer|fehlt|fragt|wagen|adresse|abfahrt|treffpunkt|fahrt|unterkunft|zimmer|kosten|vorfall|mangel|verstoß|kontrolle|material|statt|tausch\\p{L}*|lohn|stunden|auto|heim") }, "Plane {leute} {wann} in {ort} ein"],
  ["plan-ersatz", T.ERSATZ, W("such\\p{L}*|find\\p{L}*|brauch\\p{L}*|wer\\s+kann|ersatz"), { nie: W("haben\\s+wir|\\p{L}*gerät\\p{L}*|\\p{L}*ding|\\p{L}*lampe\\p{L}*|auto|wagen|schlüssel") }, "Such einen Ersatz für {wer} {am}", "Such einen Ersatz für {wer}"],
  ["po_tag", T.SCHIEB, W("schicht\\p{L}*"), { wenn: (w) => w.ort && !w.wer && !w.uhr && w.vonTag && w.vonTag !== w.zuTag }, "Verschieb die Schicht in {ort} vom {vonTag} auf den {zuTag}"],
  ["verspaetet", W("später|verspätet|verspätung"), W("kommt|ist|schaff\\p{L}*|hat"), { wenn: (w, d) => d !== "einsatzleiter" && w.wer && w.min && !w.ort && !/\babfahrt|\bfahrt|\bauto|\bwagen/u.test(w.k) }, "Frag die Einsatzleitung: Zur Kenntnis: {wer} kommt {heuteOder} {min} Minuten später"],
  ["po_versatz|po_zeit", T.SCHIEB, W("schicht\\p{L}*|anfang\\p{L}*|anfangen|fang\\p{L}*|beginn\\p{L}*|start\\p{L}*|arbeiten"), { nie: W("abfahrt|fahrt|treffpunkt|aufgabe|termin"), wenn: (w) => w.ort && !w.wer }, "Mach die Schicht in {ort} {am} {min} Minuten {spaeter}", "Setz den Beginn der Schicht in {ort} {am} auf {uhr} Uhr"],
]);

const FUELL = W("bitte|mal|doch|noch|schon|dann|jetzt|gleich|auch|halt|eben|mir|mich|ich|für|an|am|um|der|die|das|den|dem|des|ein|eine|einen|einem|einer|mit|es|zu|zum|zur|auf|in|im|und|mach|leg|trag|setz|schreib|erinner|erinnere|erinnerung|neue|neuen|neuer|neues|uhr|nein|dass|daran|von|vom");
/** Was vom Satz bleibt, wenn Tag, Uhr und die kleinen Wörter vorn und hinten weg sind : die Sache selbst. */
function restSache(s, muster) {
  let r = txt(s.replace(muster, " ").replace(/(?:^|\s)(?:(?:am|bis|ab|vom|nächsten?)\s+)?(?:\d{2}\.\d{2}\.\d{4}|heute|übermorgen|morgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?!\p{L})/giu, " ").replace(/\bum\s+\d{1,2}(?::\d{2})?(?:\s*uhr)?/giu, " ").replace(/[,.;!]+/gu, " "));
  for (let i = 0; i < 12; i += 1) { const l = r.split(" "); if (l.length > 1 && FUELL.test(l[0])) r = l.slice(1).join(" "); else if (l.length > 1 && FUELL.test(l.at(-1))) r = l.slice(0, -1).join(" "); else break; } return FUELL.test(r) ? "" : r;
}
const namenGross = (s) => txt(s).split(" ").map((x) => (/^(?:und|der|die|das|am|in|im|an|von)$/iu.test(x) ? x : gross(x))).join(" ");
/** Werte, die nur ein paar Zeilen brauchen. */
function dazu(w) {
  const s = w.s, neuK = /\bkunden?n?a?\s*[,:]?\s+(?!(?:an|neu|der|die|das|will|hat|ist|für|von)(?!\p{L}))([^,.:;]{3,50}?)(?:\s+(?:an|anlegen|aufnehmen|eintragen|rein|auf))?(?=[,.:;]|$)/iu.exec(s), neuP = /\bneue[sn]?\s+(?:projekt|baustelle)\b.*?,\s*([^,.:;]{3,50}?)\s+heißt\s+(?:die|sie|es|das)(?=[\s,.:;]|$)/iu.exec(s) || /\bneue[sn]?\s+(?:projekt|baustelle)\b.*?\b(?:nenn\p{L}*\s+(?:es|das|sie)|heißt|namens|name)\s+([^,.:;]{3,50}?)(?=[,.:;]|$)/iu.exec(s) || /\bneue[sn]?\s+(?:projekt|baustelle)(?:\s+(?:anlegen|aufmachen))?\s*[,:]?\s+(?!(?:an|für|aus|kunde|anlegen)(?!\p{L}))([^,.:;]{3,50}?)(?:\s+(?:an|anlegen))?(?=[,.:;]|$)/iu.exec(s) || /\b(?:projekt|baustelle)\s+([^,.:;]{3,50}?)\s+(?:neu\s+)?anlegen/iu.exec(s);
  const pl = /\b(?:treffpunkt|abhol\p{L}+)\b.*?\b(?:ist\s+(?:jetzt|nun|neu|ab\s+\S+)|jetzt|auf|am|beim|zum|wird|nun)\s+(?:(?:der|die|das|den|dem|am|beim)\s+)?(\p{L}[\p{L}\d .-]{2,40}?)(?=\s+(?:und|statt|nicht|ab|am|um|für|ändern|setzen)(?!\p{L})|[,.;]|$)/iu.exec(s), auf = /\baufgabe\s+(?:mit\s+)?(?:(?:der|die|das|den|dem)\s+)?[„"]?([^,.:;“"]{3,60}?)[“"]?\s+(?:ist|auf|fertig|erledigt|abhaken|abschließen|ab|habe|hab|zu)(?!\p{L})/iu.exec(s) || /\b(?:gemacht|erledigt|fertig)\s+(?:das\s+)?(?:mit\s+)?(?:der|die|das|den|dem)\s+([^,.:;]{3,50})(?=[,.:;]|$)/iu.exec(s) || /\bdas\s+mit\s+(?:der|die|das|den|dem)\s+([^,.:;]{3,50}?)\s+(?:ist\s+|habe?\s+ich\s+)?(?:gemacht|erledigt|fertig)/iu.exec(s);
  const andere = w.tageListe.map((t) => t.iso.split("-").reverse().join("."));
  const alles = gross(txt(w.roh).replace(/^bitte\s+/iu, "").replace(/[\s.!]+$/u, ""));
  return { ...w, ...sollAufgabe(w), alles, stdOder: w.std || (!w.betrag ? w.zahl : ""), bisHeute: w.tageListe.length && /\bbis\b/u.test(w.k) && w.tag.split(".").reverse().join("") >= w.heute.split(".").reverse().join("") ? w.tag : w.heute, vonTag: andere.length > 1 ? andere[0] : "", heuteOder: w.tag && w.tag !== w.heute ? `am ${w.tag}` : "heute", wannOhne: w.wann.replace(/^vom\s/u, "von ").replace(/^am\s/u, ""), doppelt: /\bdoppelt|\bzweimal/u.test(w.k) ? "doppelt" : "", neuKunde: neuK ? namenGross(/^(?:eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)$/iu.test(neuK[1]) ? `Kunde ${neuK[1]}` : neuK[1]) : "", neuProjekt: neuP && !/^(?:die|der|das|den|es|sie|eine?|neu)$/iu.test(neuP[1]) ? namenGross(neuP[1].replace(/\s+kunde\s+.*$/iu, "")) : "", platz: pl ? namenGross(pl[1]) : "", aufgabe: auf && !/^(?:von|für)\s/iu.test(auf[1]) ? gross(txt(auf[1])) : "",
    ausKw: w.kw ? `aus KW ${w.kw}` : w.tag && w.tag !== w.heute ? `vom ${w.tag}` : "", kwText: w.kw ? `für KW ${w.kw}` : "", sache: gross(restSache(w.personen.reduce((x, n) => (x.includes(n) ? x : x.replace(new RegExp(`(^|\\s)${alsMuster(n.split(" ")[0])}(?!\\p{L})`, "iu"), `$1${n}`)), s), /\b(?:erinner\p{L}*|bescheid)(?!\p{L})/giu)) };
}
/** « Gib {wer} den {wagen}[ {wann}] » mit den Werten ; `null` : ein Wert, der dasein muss, fehlt. */
export function fuellen(muster, w) {
  let fehlt = false; const ein = (t, muss) => { let leer = false; const r = t.replace(/\{(\p{L}[\p{L}\d]*)\}/gu, (_, n) => { const v = txt(w[n]); if (!v) leer = true; return v; }); if (leer && muss) fehlt = true; return leer && !muss ? "" : r; };
  const s = ein(muster.replace(/\[([^\]]+)\]/gu, (_, t) => ein(t, false)), true); return fehlt ? null : s.replace(/\s+/gu, " ").trim();
}
const FRAGT = /\?\s*$|^(?:und\s+)?(?:wer|wen|wem|wessen|was|wie|wo|wohin|woher|wann|warum|wieso|weshalb|welche[rsnm]?|ob|ist|sind|war|hat|haben|gibt|zeig|nenn|liste|vergleich|rechne|wieviel)(?!\p{L})|,\s*(?:wer|was|wo|wann|wie|warum)\s|\bstimmt\s+(?:das|dat|des)|(?:\b|\B(?=[äöüÄÖÜ]))überhaupt\b|\boder\s+(?:kann|nicht|schon|doch)\b|\bmir\s+sagen\b/iu;
/** Ein « nein, … », das noch niemand aufgelöst hat : lieber fragen als das Falsche füllen. */
const OFFENES_NEIN = /,\s*(?:ah\s+na|na|nein|noi|nee|ne|nö|quatsch|das\s+heißt)(?!\p{L})/iu;
const ERZAEHLT = /\b(?:schreib|schick|sag|teil|informier|frag|antworte)\p{L}*\s+(?:bitte\s+|mal\s+)*(?:an\s+)?(?:de[mnr]\s+|die\s+)?\p{L}+[^,:]*(?:[,:]|\bdass\b|\bob\b)/iu;
/** « Kann ich … ? » in der App der Mitarbeiter ist oft ein Antrag. */
const KANN_ICH = /^(?:kann|könnte|darf)\s+(?:ich|einer|jemand|das|mich)\b|^(?:haben|hat|habt|hast|ist|hams)\b|\bwie\s+schick/iu;
/** Der Auftrag dieses Satzes, so gesagt, wie seine Karte ihn liest : { id, satz, w } ; `null` : keine Zeile passt ganz. */
/** « … ist ja oder nein », « arbeit oder frei », « … oder wie », « auch wenn ich … » : gefragt, nicht aufgetragen (S1 25.12, Mitarbeiter). */
const NUR_GEFRAGT = /(?:^|\s)(?:ja oder nein|oder frei|oder nicht|oder wie|oder was)\s*[?.!]*$|(?:^|\s)(?:wird|werden|zählt|zählen)\s.*\sauch wenn\s/iu;
/** A4 26.12 : « der Mietvertrag, bis wann können wir da noch kündigen », « wer hat den letzten Mangel aufgeschrieben » : das fragt, auch ohne Fragezeichen und mitten im Satz. */
const FRAGT_NACH = /^(?:hammer|hamma|ham\s+wir|haben\s+wir|ist|is|sind|wurden?)\s.*\s(?:schon|bereits|scho|eigentlich)\s+(?:überwiesen|bezahlt|gezahlt|raus|abgegangen)\s*[?.!]*$|^(?:können|könnten|kann|könnt)\s+(?:wir|ich|man|mer)\s.*(?:loswerden|los\s+werden|abstoßen)\s*[?.!]*$|(?:bis\s+wann|ab\s+wann|wie\s+lange)\s+(?:könn|kann|müss|muss|darf|dürf)\p{L}*\s+(?:wir|ich|man|der|die|das|da)(?!\p{L})|(?:^|\s)wer\s+hat\s(?:.*\s)?(?:letzte[nrs]?|zuletzt)\s.*(?:aufgeschrieben|gemeldet|eingetragen|erfasst|gemacht)\s*[?.!]*$/iu;
/** A4 26.12 : die Karte stimmt, und der Satz nennt auch alles, was gesagt wurde (nichtsVerloren1226.js). */
export function tafelSatz(roh, o = {}) {
  const r = tafelRoh(roh, o), drole = o.kontext && o.kontext.drole; if (!r || o.vorher || !(hausProfil(drole) || (["chefin", "master"].includes(drole) && /^(?:uk|fg)_/u.test(r.id)))) return r;
  const satz = nichtsVerloren(r.id, r.satz, roh, { welt: o.welt, jetzt: o.jetzt || new Date() }); return satz === r.satz ? r : { ...r, satz };
}
function tafelRoh(roh, o = {}) {
  if (FRAGT_NACH.test(String(roh || ""))) return null;
  const alt = tafelZeile(roh, o), drole = o.kontext && o.kontext.drole; if (o.vorher || !(hausProfil(drole) || (!alt && ["chefin", "master", "einsatzleiter"].includes(drole)))) return alt;
  const f = hausFrei(roh, { welt: o.welt, jetzt: o.jetzt || new Date(), drole }); if (!f && !alt && !hausProfil(drole)) return fuerHaus(roh, o); return !f || (alt && alt.id.split("|").some((id) => gleicheKarte(id, f.id))) ? alt : { id: f.id, satz: f.satz, w: werteImSatz(f.satz, { welt: o.welt, jetzt: o.jetzt || new Date() }) };   // A4 26.12 : frei gesagt, als Frage, mit « mo » oder nur dem Nachnamen (hausFrei1226.js) ; hat die Tafel dieselbe Karte, gilt ihr Satz
}
/** A4 26.12 : die Geschäftsführung spricht über Häuser und Fahrten wie die Unterkunft und die Fahrgemeinschaft selbst. Erst wenn sonst nichts passt, lesen deren Zeilen den Satz ; das Recht prüft die Karte. */
const HAUSWORT = /(?:^|[^\p{L}])(?:\p{L}*unterkunft|unterkünfte|pension\p{L}*|hotel\p{L}*|wohnung\p{L}*|haus|zimmer\p{L}*|betten?|vermieter\p{L}*|\p{L}*miete\p{L}*|kaution|nächt?e?n?|wlan|schlüssel\p{L}*|check-?in|einzieh\p{L}*|auszieh\p{L}*|zieht|umzieh\p{L}*)(?!\p{L})/iu, FAHRTWORT = /(?:^|[^\p{L}])(?:mitfahr\p{L}*|fahrgemeinschaft\p{L}*|treffpunkt|abfahrt\p{L}*|fahrten?|fährt|fahren|mitnehm\p{L}*|nimmt|nimm|abhol\p{L}*|holt|hol|sammel\p{L}*|bahnhof|rückfahrt|hinfahrt|sitz(?:t|platz)?)(?!\p{L})/iu;
/** Diese Zeilen sind für ihre eigene Abteilung weit gefasst. Bei allen anderen steht das Wort der Sache auch im Satz : « der Sverre rief an, in der Pension regnet es rein » ist keine Buchung. */
const GEHOERT = { uk_bewohner: /bewohner|(?:haus|pension|wohnung|unterkunft|übungsblick)(?!\p{L}).*(?:schreib|inform|bescheid|sag)|(?:schreib|sag|inform)\p{L}*\s.*(?:im|in|vom|von|des)\s+(?:der\s+)?(?:haus|pension|wohnung|unterkunft)/iu, uk_buchen: /buch|unterkunft|unterbring|quartier\p{L}*\s+für|schlaf|zimmer|bett|brauch|übernacht|penn/iu, uk_klaerung: /klär|prüf|streit|stimmt|strittig|komisch/iu, uk_neu: /neu|anleg|anlegn|trag|erfass|aufnehm/iu, uk_miete: /bezahlt|überwies|gezahlt|beglich/iu, uk_vertrag_bis: /vertrag|miet|verlänger|bis\s+(?:ende|\d(?!\d?\s*uhr)|\p{L}+ber|januar|februar|märz|april|mai|juni|juli|august)/iu, uk_betten: /sind|stell|setz|hat|jetzt|änder|nur\s+noch|statt|bettenzahl/iu, fg_dazu: /mit|dazu|auto|wagen|bus|kombi/iu, uk_schluessel: /hat|bekomm|gegeben|zurück|abgeb|abgegeb|kriegt/iu };
const WERTLOS = /^Setz (?:den Treffpunkt|die Abfahrt) neu(?: nach .+)?$|^Setz (?:den Treffpunkt|die Abfahrt) auf (?:der|die|das)$|^Setz die Bettenzahl (?:der Unterkunft )?neu$|^Buche eine Unterkunft$|^Leg eine neue Unterkunft an$/u, FREMDES = /(?:^|\s)(?:liste|aufgabe\p{L}*|merk\p{L}*)(?!\p{L})|foto|bild|schnappschuss|aufnahme|unterlagen|gemahnt|mahnung|stornier|storno|(?:^|\s)(?:ab|lös|löst)\s*[.!]*$|auflös|lös\p{L}*\s.*\sauf(?!\p{L})|(?:bett|zimmer)\p{L}*\s+(?:wechsel|tausch)|weniger\s+leute|einzug\s.*(?:schieb|später|früher)|wechseln?,|erinner/iu;
function fuerHaus(roh, o) { for (const [re, als] of [[HAUSWORT, "unterkunft"], [FAHRTWORT, "fahrgemeinschaft"]]) { const r = re.test(String(roh || "")) ? tafelRoh(roh, { ...o, kontext: { ...o.kontext, drole: als } }) : null; if (r && (als === "unterkunft" ? /^uk_/u : /^fg_/u).test(r.id) && (!GEHOERT[r.id] || GEHOERT[r.id].test(roh)) && !WERTLOS.test(r.satz) && !FREMDES.test(roh)) return r; } return null; }
const VERWANDT = [["fg_spaet", "fg_verspaetung"], ["pj_daten", "pj_feld", "po_laufzeit"], ["uk_buchen", "uk_einzug"], ["auftrag_projekt", "pj_baustelle"]], gleicheKarte = (a, b) => a === b || VERWANDT.some((l) => l.includes(a) && l.includes(b));
function tafelZeile(roh, { welt = null, jetzt = new Date(), kontext = null, vorher = null } = {}) {
  if (NUR_GEFRAGT.test(String(roh || ""))) return null;
  const drole = kontext && kontext.drole, M = !drole && kontext && welt && welt.ma; if (!drole && !M) return null;
  if (M) welt = { ...welt, data: { ...(welt.data || {}), weeks: (welt.data && welt.data.weeks) || M.weeks || [], stammdaten: { ...((welt.data && welt.data.stammdaten) || {}), mitarbeiter: Array.isArray(M.stamm) ? M.stamm : [] } } };
  const q = M ? mundart(txt(roh).replace(/^sind\s+(?=(?:jetzt|schon|gut|gerade|nun|heute|beide|vor\s+ort|angekommen)\s[^?]+$)/iu, "Wir sind ").replace(/^war\s+(?=(?:bis|von|doch)\s[^?]+$)/iu, "Ich war "), { namen: [...(M.stamm || []).map((m) => txt(m && m.name)), ...orteIm(welt)] }) : (hausProfil(drole) ? hausDeutsch(roh, welt) : stammBitte(roh)).replace(/^sind\s+(?=fertig|komplett|vollzählig)/iu, "Wir sind "), fragt = FRAGT.test(q) || frageMitten(q); if (!q || q.length > 260 || q.startsWith("⇢") || (hausProfil(drole) && (kurzGefragt(roh) || kurzGefragt(q))) || (fragt && (!M || !KANN_ICH.test(q)))) return null;
  // `vorher` : die Werte der Bitte davor im selben Satz. Was hier nicht noch einmal gesagt ist, kommt von dort (« … und nimm sie aus dem Plan »).
  const mit = (w) => (vorher ? { ...w, ...Object.fromEntries(["wer", "leute", "wann", "am", "tag", "ort", "geld", "wagen", "haus", "auftrag"].filter((n) => !w[n] && vorher[n]).map((n) => [n, vorher[n]])) } : w), davor = vorher && q.split(" ").length < 8 ? txt(vorher.satz) : "";
  const mehr = (w) => (M ? dazuMa(w, q) : drole === "teamleiter" ? dazuMa(dazu(w), q) : dazu(w)), W1 = mit(mehr(werteImSatz(q, { welt, jetzt }))), W2 = mit(mehr(werteImSatz(q, { welt, jetzt, zurueck: true }))); if ((FRAGT.test(W1.s) && !fragt) || OFFENES_NEIN.test(W1.s.replace(/^(?:ne|nein|noi)[,\s]+/iu, ""))) return null; const text = ERZAEHLT.test(W1.s);
  const G = new Map(), wort = (re, t) => { if (!G.has(t)) G.set(t, satzAnfang(t)); return kannPassen(re, G.get(t)) && re.test(t); };   // Z2 26.12 : eine Zeile, deren Wörter nicht im Satz stehen, wird nicht geprüft (anfang1226.js)
  let W3 = null;   // die Werte der Zeilen von A4 (auftragTafelHaus1225.js)
  for (const [id, tun, ding, { a4 = false, nie = null, wenn = null, zurueck = false, vorbei = false, frage = false, brief = false }, ...muster] of M ? MA_TAFEL : drole === "teamleiter" ? [...TEAMLEITER_TAFEL, ...TAFEL] : hausProfil(drole) ? [...hausTafel(drole), ...TAFEL] : [...TAFEL, ...hausTafel(drole)]) {
    if (fragt && !frage) continue;
    try { const w = a4 ? (W3 = W3 || dazuHaus(W1, welt)) : zurueck ? W2 : W1; if (!wort(tun, w.s) || !(wort(ding, w.s) || (davor && wort(ding, davor))) || (nie && wort(nie, w.s)) || (wenn && !wenn(w, drole)) || (text && !brief && !/^(?:ln|erinnern)$/u.test(id))) continue;
    if (vorbei && w.tag && w.tag.split(".").reverse().join("-") > w.heute.split(".").reverse().join("-")) continue;
    for (const m of muster) { const satz = fuellen(m, w); if (satz) return { id, satz, w }; } } catch (e) { gebrochen(`tafel:${id}`, e); }   // Z1 25.12 : eine Zeile, die bricht, nimmt nie die Antwort mit
  }
  return null;
}
/** Ist der Satz schon so gesagt ? Dann ist nichts zu tun. */
export const gleichGesagt = (a, b) => klein(a).replace(/[\s.!]+$/u, "") === klein(b).replace(/[\s.!]+$/u, "");
anlauf([TAFEL, TEAMLEITER_TAFEL], "buero"); anlauf(MA_TAFEL, "ma");   // Z2 26.12 : in Ruhe vorbereitet, nicht erst beim ersten Satz (anlauf1226.js)
