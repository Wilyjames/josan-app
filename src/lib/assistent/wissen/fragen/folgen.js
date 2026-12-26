// ============================================================
//  JOSAN · WAS JETZT? (S1-FRAGEN, 23.12.2026 ; ordre du Chef, INFO-STANDARD.md : une information répond à sept questions). PUR.
//  Les lecteurs disent was, wen, wann et warum. Ici : ce qui arrive si personne n'agit (`folge`), le geste (`tun`) et qui l'a en main (`dran`, un profil).
//  Seulement pour les questions dont les LIGNES sont des manques : sans ligne, rien ne manque, et rien n'est dit.
//  `wenn` : quand la ligne seule ne dit pas le manque (un absent n'en est un que s'il est encore planifié).
//  Aucun nombre, aucun nom, aucune loi citée ici : seulement ce qui vaut pour chaque ligne de la réponse.
// ============================================================
import { DROLE_LABEL } from "../../../roles.js";

export const FOLGEN = Object.freeze({
  "plan-f4": { wenn: (a) => !/abgesagt|Absagen/.test(a.kopf || ""), folge: "Ohne Zusage ist nicht sicher, dass die Person kommt.", tun: "Erinnern oder anrufen. Kommt keine Antwort, Ersatz suchen.", dran: "einsatzleiter" },
  "plan-f5": { folge: "So eingeteilt fehlt der Person die nötige Ruhe zwischen zwei Schichten.", tun: "Beginn verschieben oder eine andere Person einteilen.", dran: "einsatzleiter" },
  "plan-f6": { folge: "Fehlt einer, kann das Team nicht arbeiten: Die Stunden fallen aus.", tun: "Ersatz suchen. Frag mich: „Wer kann das übernehmen?“", dran: "einsatzleiter" },
  "plan-f7": { folge: "Wer eingeteilt ist, weiß nicht alles, was er für die Schicht braucht.", tun: "Die fehlenden Angaben im Wochenplan eintragen.", dran: "einsatzleiter" },
  "plan-f8": { wenn: (a) => (a.zeilen || []).some((z) => /noch im Wochenplan/.test(z.text)), folge: "Eine abwesende Person ist noch eingeteilt: Auf der Baustelle fehlt sie.", tun: "Für diese Schichten Ersatz suchen.", dran: "einsatzleiter" },
  "pers-f5": { wenn: (a) => /kein Anspruch eingetragen/.test(a.kopf || ""), folge: "Der Resturlaub lässt sich nicht ausrechnen.", tun: "Den Urlaubsanspruch bei jeder Person eintragen.", dran: "verwaltung" },
  "pers-f1": { wenn: (a) => (a.zeilen || []).length > 0 && !/noch nicht geprüft|ungültig/.test(a.kopf || ""), folge: "Ist die Sperre dafür eingeschaltet, wird die Person nach dem Ablauf nicht eingeplant. Sonst bleibt es eine Erinnerung.", tun: "Termin machen und den neuen Nachweis hochladen.", dran: "verwaltung" },
  "pers-f2": { folge: "Die Person fehlt im Plan, bis der Nachweis wieder gilt.", tun: "Den neuen Nachweis anfordern und eintragen.", dran: "verwaltung" },
  "pers-f4": { folge: "Ohne Unterweisung darf die Person dort nicht anfangen.", tun: "Vor der ersten Schicht unterweisen und unterschreiben lassen.", dran: "verwaltung" },
  "pers-f6": { wenn: (a) => (a.zeilen || []).length > 0 && !/\babgelehnt\b/.test(a.kopf || ""), folge: "Die Person weiß nicht, woran sie ist, und der Plan kann falsch sein.", tun: "Zusagen oder ablehnen.", dran: "chefin" },
  "ln-f1": { folge: "Ohne Leistungsnachweis lassen sich diese Stunden nicht abrechnen.", tun: "Bei der zuständigen Person anfordern, mit Unterschrift des Kunden.", dran: "lnb" },
  "ln-f2": { folge: "Der Kunde bezahlt diese Stunden erst mit einem richtigen Nachweis.", tun: "Den Grund beheben und neu einreichen.", dran: "lnb" },
  "ln-f3": { folge: "Der Nachweis zählt für keine Baustelle und fehlt bei der Rechnung.", tun: "Jeden Scan seiner Baustelle zuordnen.", dran: "lnb" },
  "ln-f5": { folge: "Der Entwurf geht so nicht zum Kunden.", tun: "Ergänzen, was fehlt, dann senden.", dran: "lnb" },
  "ln-f7": { wenn: (a) => /auf (deine|die) Prüfung/.test(a.kopf || ""), folge: "Ungeprüfte Nachweise kommen nicht auf die Rechnung.", tun: "Ansehen, dann annehmen oder mit Grund ablehnen.", dran: "lnb" },
  "lohn-f4": { folge: "Der Monat lässt sich so nicht richtig abrechnen.", tun: "Die Zeiten bei der Person anfordern.", dran: "lohn" },
  "lohn-f10": { wenn: (a) => /nicht mehr aktuell/.test(a.kopf || ""), folge: "Beim Steuerbüro liegt ein alter Stand.", tun: "Die Änderungen prüfen, dann die Datei neu erstellen.", dran: "lohn" },
  "lohn-f12": { folge: "Solange eine Klärung offen ist, bleibt der Lohn dieser Person stehen.", tun: "Die Antwort holen und die Klärung abschließen.", dran: "lohn" },
  "lohn-f18": { folge: "Die Person bekommt vielleicht zu wenig oder zu viel Lohn.", tun: "Mit der Ist-Zeit vergleichen und antworten.", dran: "lohn" },
  "pro-f9": { folge: "Der Kunde weiß nicht, ob wir den Auftrag machen.", tun: "Annehmen oder mit Grund ablehnen.", dran: "chefin" },
  "lohn-f15": { wenn: (a) => /noch abzuziehen/.test(a.kopf || "") && !/Kein Vorschuss ist noch/.test(a.kopf || ""), folge: "Der Vorschuss wird sonst nicht verrechnet.", tun: "Den Abzug in Lohnabzüge eintragen.", dran: "lohn" },
  "lohn-f16": { wenn: (a) => /noch nicht freigegeben/.test(a.kopf || ""), folge: "Diese Personen fehlen in der DATEV-Datei.", tun: "Prüfen und den Lohn freigeben.", dran: "lohn" },
  "lohn-f17": { wenn: (a) => /mit 0 €|Stundensatz fehlt bei/.test([a.kopf, ...(a.zeilen || []).map((z) => z.text)].join(" ")), folge: "Diese Schichten zählen mit 0 €, die Auszahlung ist zu niedrig.", tun: "Den Stundensatz eintragen.", dran: "lohn" },
  "wi-f10": { wenn: (a) => /überfällig/.test(a.kopf || "") && !/^Keine/.test(a.kopf || ""), folge: "Das Geld fehlt weiter.", tun: "Beim Kunden nachfragen und mahnen.", dran: "chefin" },
  "wi-f11": { folge: "Die Arbeit ist gemacht, das Geld kommt nicht.", tun: "Rechnung stellen, sobald der Leistungsnachweis da ist.", dran: "chefin" },
  "lohn-f7": { folge: "Die Abrechnung wartet auf diese Belege.", tun: "Die Belege anfordern.", dran: "lohn" },
  "mat-f2": { folge: "Das Material fehlt im Lager für die nächste Baustelle.", tun: "Rückgabe anfordern oder auf die neue Baustelle umbuchen.", dran: "material" },
  "mat-f3": { folge: "Die Schicht beginnt ohne das nötige Material.", tun: "Material eintragen und ausgeben.", dran: "material" },
  "mat-f5": { folge: "Die Person steht ohne dieses Material auf der Baustelle.", tun: "Nachfragen, wo es ist, und neu ausgeben.", dran: "material" },
  "mat-f7": { folge: "Bei der nächsten Ausgabe reicht es vielleicht nicht.", tun: "Nachbestellen oder Rückgaben holen.", dran: "material" },
  "fz-f2": { folge: "Bei einem Schaden ist nicht klar, wer das Fahrzeug hatte.", tun: "Die Übergabe mit dem Fahrer nachholen.", dran: "fuhrpark" },
  "fz-f3": { folge: "Ohne gültigen TÜV darf das Fahrzeug nicht fahren.", tun: "TÜV-Termin machen und für die Tage ein anderes Fahrzeug einplanen.", dran: "fuhrpark" },
  "fz-f4": { wenn: (a) => (a.zeilen || []).length > 0 && !/einen gültigen Führerschein/.test(a.kopf || ""), folge: "Ohne gültigen Führerschein darf die Person nicht fahren.", tun: "Den neuen Führerschein zeigen lassen oder einen anderen Fahrer einteilen.", dran: "fuhrpark" },
  "fz-f7": { folge: "Das Fahrzeug fehlt vielleicht bei der nächsten Schicht.", tun: "Entscheiden: reparieren, tauschen oder schließen.", dran: "fuhrpark" },
  "fuel-f1": { folge: "Die Person wartet auf das Geld für ihre Fahrt.", tun: "Freigeben oder ablehnen.", dran: "kraftstoff" },
  "fuel-f2": { folge: "Ohne Beleg ist die Ausgabe nicht belegt.", tun: "Den Beleg bei der Person anfordern.", dran: "kraftstoff" },
  "unt-f1": { folge: "Die Person hat für diese Nächte vielleicht kein Bett.", tun: "Bedarf klären, dann ein Bett zuordnen.", dran: "unterkunft" },
  "unt-f9": { folge: "Der Vermieter kann mahnen oder kündigen.", tun: "Zahlung prüfen und eintragen.", dran: "unterkunft" },
  "fg-f2": { wenn: (a) => /noch keinen Platz/.test(a.kopf || ""), folge: "Ohne Fahrt kommt die Person vielleicht nicht zur Baustelle.", tun: "Eine Mitfahrt oder ein Fahrzeug eintragen.", dran: "fahrgemeinschaft" },
  "fg-f3": { folge: "Die Abholung passt nicht mehr zum Plan: Jemand wartet umsonst.", tun: "Die Fahrt anpassen und allen Mitfahrern sagen.", dran: "fahrgemeinschaft" },
  "wi-f4": { folge: "Die Marge der Baustellen sieht besser aus, als sie ist.", tun: "Jede Ausgabe einer Baustelle zuordnen.", dran: "statistiker" },
  "pro-f4": { folge: "Nicht eingereichte Mehrarbeit wird nicht bezahlt.", tun: "Den Nachtrag beim Kunden einreichen.", dran: "projektmanager" },
  "qm-f1": { folge: "Derselbe Fehler kann wieder passieren.", tun: "Bewerten und eine Maßnahme mit Frist festlegen.", dran: "qm" },
  "qm-f8": { folge: "Der Kunde wartet auf eine Antwort.", tun: "Ursache klären, dem Kunden antworten und eine Maßnahme mit Frist festlegen.", dran: "qm" },
  "qm-f2": { folge: "Die Abweichung bleibt, und bei einer Prüfung fällt sie auf.", tun: "Mit der verantwortlichen Person erledigen oder die Frist neu setzen.", dran: "qm" },
  "koo-f3": { folge: "Andere warten darauf.", tun: "Erledigen oder an jemanden geben, der es heute schafft." },
  "koo-f4": { folge: "Solange nichts entschieden ist, bleibt alles dahinter stehen.", tun: "Entscheiden.", dran: "chefin" },
  "kom-f2": { folge: "Die Person wartet auf eine Antwort.", tun: "Im Chat antworten." },
  "kom-f3": { folge: "Die Person kommt vielleicht nach dem alten Plan.", tun: "Anrufen und die neue Zeit bestätigen lassen.", dran: "einsatzleiter" },
  "dok-f1": { folge: "Beim Kunden oder bei einer Prüfung fehlt der Beleg.", tun: "Die Dokumente anfordern und ablegen.", dran: "qm" },
  "sys-f5": { folge: "Dieselbe Person zählt doppelt, Zahlen können falsch sein.", tun: "Die Einträge vergleichen und zusammenführen.", dran: "master" },
});

/** Les questions à un nombre que la ville répond (planspielFassung/josan/zahlen.js#FRAGEN). */
export const FOLGEN_STADT = Object.freeze({
  stunden_gefahr: { folge: "Diese Schichten fallen aus. Die Stunden sind verloren und lassen sich nicht abrechnen.", tun: "Die nächste Schicht zuerst: Ersatz suchen. Frag mich: „Wer kann einspringen?“", dran: "einsatzleiter" },
  entscheidungen_gf: { folge: "Solange nichts entschieden ist, bleibt alles dahinter stehen.", tun: "Zusagen oder ablehnen, der nächste Termin zuerst.", dran: "chefin" },
  ohne_fahrt: { folge: "Ohne Fahrt kommt die Person vielleicht nicht zur Baustelle.", tun: "Eine Mitfahrt oder ein Fahrzeug eintragen.", dran: "fahrgemeinschaft" },
  nicht_durchgefuehrt: { folge: "Ohne diese Angabe fehlt die Grundlage für Leistungsnachweis und Lohn.", tun: "Bei der Baustelle nachfragen und die Schicht als durchgeführt oder ausgefallen eintragen.", dran: "teamleiter" },
  ohne_sakra: { folge: "Niemand vor Ort holt den Leistungsnachweis ein.", tun: "Für jede Schicht einen Sakra bestimmen.", dran: "einsatzleiter" },
  ln_rueckstand: { folge: "Diese Stunden bleiben ohne Rechnung.", tun: "Mit dem ältesten Nachweis anfangen und ihn beim Kunden holen.", dran: "lnb" },
  scheine_pruefen: { folge: "Solange niemand das Dokument geprüft hat, ist nicht sicher, dass es gilt.", tun: "Dokument ansehen, bestätigen oder zurückgeben.", dran: "verwaltung" },
  rechnung_fehlt: { folge: "Die Arbeit ist gemacht, das Geld kommt nicht.", tun: "Rechnung stellen, sobald der Leistungsnachweis da ist.", dran: "chefin" },
  rechnung_ueberfaellig: { folge: "Das Geld fehlt weiter.", tun: "Beim Kunden nachfragen und mahnen.", dran: "chefin" },
});
/** Les deux cartes « Was jetzt? » d'une réponse, ou []. `drole` : qui demande ; c'est son tour, la carte le tutoie. */
export function wasJetzt(id, antwort, drole = null) {
  const e = FOLGEN[id] || FOLGEN_STADT[id]; if (!e || !antwort || antwort.rueckfrage || !(e.wenn ? e.wenn(antwort) : antwort.gemessen !== false && (antwort.zeilen || []).length)) return [];
  return [{ name: "Wenn niemand etwas tut", pastille: "", zeile: e.folge }, { name: "Nächster Schritt", pastille: e.dran ? (e.dran === drole ? "Du bist dran" : `Dran: ${DROLE_LABEL[e.dran] || e.dran}`) : "", zeile: e.tun }];
}
