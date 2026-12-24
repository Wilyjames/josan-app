// JOSAN · Fragen nach dem, was hinter einer Zahl steht, wie man im Büro spricht (FONCTIONS-1, 24.12.2026). Leser : wissen/fragen/leser/zahl1224.js. PUR.
import { zahlOeffnetAn } from "../../modules/statistik/zahlTeile1224.js";
const GELD = ["statistiker", "chefin", "master", "projektmanager", "verwaltung", "teamleiter", "einsatzleiter", "qm", "lnb"];
const DEN = "(?:der |die |das |dem |den )?", ALLE = "allen baustellen|alle baustellen|der ganzen firma";
const WAS = "(?:zahl|summe|betrag|kosten|erlös|umsatz|gewinn|ergebnis|minus|marge|lohn|löhne|arbeitskosten|kraftstoff|sprit|material|materialkosten|unterkunft|unterkünfte|umlage|pauschal-umlage|ausgaben|einnahmen|sonstigen kosten|sonstige kosten|eingegangene geld|noch offene geld|offene geld)";
const AN = () => zahlOeffnetAn(), ORT = (name, { orte, ist }) => zahlOeffnetAn() && (!name || new RegExp(`^(?:${ALLE})$`, "iu").test(name) || ist(name, orte));
const JAHR = "((?: im jahr 20\\d\\d| dieses jahr| im (?:ersten|zweiten|dritten|vierten) quartal)?)";
export const zahlFragen = ({ B: B0, Z, ZEIT }) => { const B = (quelle, neu, wer) => [...B0(quelle, neu, GELD), wer]; return [
  // Der Ort zuerst : « Woraus bestehen die Kosten von Bahnhof Muster im Dezember? »
  B(`(?:woraus|aus was) (?:besteht|bestehen|setzt sich|setzen sich) ${DEN}(${WAS}) (?:von|vom|für|bei|beim|auf) ${DEN}(.+?)${ZEIT}${JAHR}(?: zusammen)?`, Z("wi-f18", "$1 〔$2〕$3$4"), (name, o) => zahlOeffnetAn() && name !== "" && o !== null),
  B(`(?:woraus|aus was) (?:besteht|bestehen|setzt sich|setzen sich) (?:der |die |das |diese[rs]? |unser |unsere )?(${WAS})${ZEIT}${JAHR}(?: zusammen)?`, Z("wi-f18", "$1$2$3"), AN),
  B("(?:was|welche (?:beträge|einträge|posten|teile)) (?:steckt|stecken|steht|stehen|ist|sind) (?:alles )?(?:hinter|in) (?:der|dieser|dem|diesem|den) (?:zahl|summe|betrag|kosten)|(?:woher|wie) kommt (?:die|diese|der|dieser) (?:zahl|summe|betrag)(?: zustande)?|(?:erklär|zerleg)e?(?: mir)? (?:die|diese|den|diesen) (?:zahl|summe|betrag)", Z("wi-f18", "zahl"), AN),
  B(`(?:zeig|zeige|nenn|nenne|öffne)(?: mir| uns)? (?:die|alle) (?:rechnungen|belege|einträge) (?:dahinter|dazu|davon|hinter (?:der|dieser) zahl)|(?:welche|was für) (?:rechnungen|belege) (?:stecken|stehen|sind|liegen) (?:da)?(?:hinter|dahinter)(?: (?:der|dieser) zahl)?`, Z("wi-f19", "rechnungen"), AN),
  B(`(?:zeig|zeige)(?: mir| uns)? (?:die|alle) rechnungen (?:von|vom|für|zu|zur|zum|bei) ${DEN}(.+?)${ZEIT}${JAHR}`, Z("wi-f19", "rechnungen 〔$1〕$2$3"), ORT),
  B(`(?:warum|wieso|weshalb) (?:ist|steht|liegt|läuft|macht) ${DEN}(.+?)${ZEIT}${JAHR}(?: so| gerade| eigentlich| denn)* (?:im minus|ins minus|in den roten zahlen|minus|verlust)${ZEIT}${JAHR}`, Z("wi-f20", "〔$1〕$2$3$4$5"), ORT),
  B(`(?:warum|wieso|weshalb) (?:verlieren|machen) wir (?:bei|mit|auf|an) ${DEN}(.+?)${ZEIT}${JAHR} (?:geld|minus|verlust)`, Z("wi-f20", "〔$1〕$2$3"), ORT),
  B(`(?:welche|wie viele) baustellen? (?:ist|sind|stehen|steht|laufen|machen)${ZEIT}${JAHR}(?: gerade)? (?:im minus|ins minus|minus|verlust)`, Z("wi-f20", "$1$2"), AN),
]; };
