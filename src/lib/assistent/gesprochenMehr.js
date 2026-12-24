// ============================================================
//  JOSAN · NOCH ZWANZIG FRAGEN JE PROFIL, WIE MAN SPRICHT (S1-FRAGEN, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Un bloc par métier, lu avant les listes de gesprochen.js. Les outils (B, P, Z, ZEIT …) viennent de là : une seule écriture des mots du temps.
//  Une question dont la donnée n'existe pas dans l'app va à koo-f7 : la réponse le dit, au lieu d'une réponse à côté.
// ============================================================
const MONATE = "(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)";
const LOHN = ["lohn", "chefin", "master"];
export const mehrFragen = ({ B, P, Z, ZEIT, LEUTE }) => [
  // Teamleiter
  P(`(?:kann|könnte|darf|soll) (.+?)${ZEIT} (?:arbeiten|kommen|einspringen|eingeplant werden)`, Z("plan-f17", "〔$1〕$2"), 1),
  P(`ist (.+?)${ZEIT}(?: schon| noch| wieder)? (?:auf (?:der|einer) baustelle|auf (?:der )?arbeit|im dienst|eingeteilt)${ZEIT}`, Z("plan-f17", "〔$1〕$2$3"), 1),
  B(`(?:welche baustelle ist|was ist unsere)${ZEIT}(?: die| am)? größte(?:n)?(?: baustelle)?${ZEIT}`, Z("plan-f25", "$1$2")),
  B(`(?:welche baustelle|wo) (?:hat|braucht|haben wir|sind|arbeiten)${ZEIT}(?: die| am)? (?:meisten|wenigsten) ${LEUTE}${ZEIT}`, Z("plan-f25", "$1$2")),
  B(`wer (?:kommt|ist|fängt|startet)${ZEIT}(?: bald)? neu(?: bei uns| im team| ins team| dabei| dazu| an)*${ZEIT}`, Z("pers-f10", "$1$2")),
  // Lohn
  B(`(?:ist|sind) (?:die |alle )?(?:abrechnung|abrechnungen|lohnabrechnung|lohnabrechnungen|der lohn)(?:${ZEIT}| (?:für|vom)(?: den)? ${MONATE})(?: schon| alle)? (?:fertig|durch|abgeschlossen|erledigt)`, Z("lohn-f2", "$1 $2"), LOHN),
  P(`(?:wie viele?|welche|was für) ?(?:an )?zuschläge (?:hat|bekommt|bekam) (.+?)${ZEIT}(?: bekommen)?`, Z("lohn-f21", "〔$1〕$2"), 1),
  B(`(?:wer (?:bekommt|kriegt|hat|bekam)${ZEIT}(?: die meisten)? zuschläge|(?:was|wie viel) (?:kosten|machen|sind)(?: uns)?${ZEIT}(?: die)? zuschläge|wie hoch (?:sind|waren) die zuschläge)${ZEIT}(?: bekommen)?`, Z("lohn-f21", "$1$2$3")),
  B(`wer (?:hat|arbeitet|muss|war)${ZEIT}(?: schon)? (?:sonntags|am sonntag|an sonntagen|an einem sonntag)(?: gearbeitet| arbeiten)?${ZEIT}`, Z("lohn-f22", "ruhetag$1$2")),
  B(`wer (?:hat|arbeitet|muss|war)${ZEIT}(?: schon)? (?:an feiertagen|feiertags|am feiertag|an einem feiertag)(?: gearbeitet| arbeiten)?${ZEIT}`, Z("lohn-f22", "feiertag$1$2")),
  B(`wer (?:hat|arbeitet)${ZEIT} (?:an )?sonn- (?:und|oder) feiertagen?(?: gearbeitet)?${ZEIT}`, Z("lohn-f22", "ruhetag feiertag$1$2")),
  B(`(?:wessen|welche) stunden (?:sind|waren|liegen)${ZEIT} (?:höher|mehr|länger|über)(?: als)? ?(?:geplant|der plan|dem plan)?${ZEIT}`, Z("lohn-f6", "über plan$1$2")),
  B(`(?:wer|bei wem) (?:hat|wurde|ist)${ZEIT}(?: länger| mehr)(?: stunden)?(?: gearbeitet)? als geplant(?: gearbeitet)?${ZEIT}`, Z("lohn-f6", "über plan$1$2")),
  B(`(?:wer hat|bei wem fehlt|wem fehlt|welcher mitarbeiter hat)(?: noch)? (?:keinen|der|ein) (?:arbeits-?)?vertrag(?: unterschrieben)?`, Z("pers-f18", "ohne")),
  B(`(?:welche[rs]? (?:mitarbeiter|kollege|leute|personen)|wer|wie viele ${LEUTE}) (?:ist|sind|hat|haben|arbeitet|arbeiten)(?: ein| eine| einen| als| in| auf| bei uns)*(?: (minijob|teilzeit|vollzeit|werkstudent|geringfügig)\\S*)(?: beschäftigt| angestellt)?`, Z("pers-f18", "$1")),
  B("welche verträge (?:gibt es|haben wir|haben die leute)", Z("pers-f18")),
  B(`(?:(?:wie viele?|welche) (?:krankheitstage|kranktage|krankentage|tage krank)(?: hatten wir| gab es| haben wir| waren es)?|wie hoch (?:ist|war)(?: die| der| unsere| unser)? (?:krankenquote|krankheitsquote|krankenstand|krankenrate)|(?:wie ist|zeig) (?:der|die|den) (?:krankenstand|krankenquote))${ZEIT}`, Z("pers-f19", "$1")),
  B(`wer (?:hat|nimmt|ist)${ZEIT} (?:unbezahlten urlaub|unbezahlt frei|unbezahlt frei genommen|unbezahlt im urlaub)${ZEIT}`, Z("pers-f20", "$1$2")),
  B(`(?:wer (?:ist|hat|geht|verlässt)(?: uns)?${ZEIT}(?: schon| bald)?(?: (?:ausgetreten|gekündigt|gegangen|ausgeschieden|weggegangen|aufgehört|weg von uns))|wer (?:verlässt uns|tritt aus|hört auf|kündigt)|welche austritte gibt es)${ZEIT}`, Z("pers-f21", "$1$2")),
  B(`(?:wie viele stunden|stunden|combien d'heures)(?: haben wir| waren es| sind es| en| insgesamt)?${ZEIT}(?: insgesamt)?`, Z("plan-f11", "$1 stunden")),
  B(`(?:wer hat|gibt es|welche)(?: zu viele| zu viel| noch)? (?:minusstunden|unterstunden)${ZEIT}`, Z("lohn-f8", "$1 minus")),
  B(`wer hat${ZEIT} (?:nichts|kein geld|keinen lohn|keine auszahlung)(?: verdient| bekommen)?${ZEIT}`, Z("lohn-f14", "nichts$1$2")),
  B(`(?:wie hoch (?:ist|war)|was ist)(?: der| unser)? (?:durchschnittslohn|durchschnittliche lohn|lohn im schnitt|lohn im durchschnitt)${ZEIT}`, Z("lohn-f14", "durchschnitt$1")),
  B(`(?:was|wie viel) verdient (?:ein mitarbeiter|einer|jemand|man)(?: bei uns)? im (?:schnitt|durchschnitt)${ZEIT}`, Z("lohn-f14", "durchschnitt$1")),
  B("(?=.*(?:pfändung|gepfändet)).+", Z("koo-f7", "pfaendung")),
  B("(?=.*(?:bankverbindung|bankdaten|kontonummer|\\biban\\b)).+", Z("koo-f7", "bank")),
  B("(?:wann|bis wann) (?:muss|soll|müssen) (?:ich|wir)?(?: den| die)? ?(?:lohn|löhne|abrechnung|abrechnungen|lohnabrechnung)(?: spätestens)? (?:abgeben|abschicken|einreichen|wegschicken|melden)", Z("koo-f7", "abgabe")),
];
/** Fremde Sätze des Büros, die sonst in der falschen Antwort landeten : gelesen, bevor gesprochen.js einen nicht deutschen Satz unverändert lässt. */
export const fremdeFragen = ({ B, Z }) => [
  B("combien d['’ ]?heures(?: avons-nous| au total)?(.*)", Z("plan-f11", "$1 stunden")),
];
