// ============================================================
//  JOSAN · UNTERKUNFT UND FAHRGEMEINSCHAFT, WIE MAN FRAGT (A5, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Phrases tapées dans l'app montée par les profils Unterkunft et Fahrgemeinschaft : celles-ci répondaient à côté (la vue d'ensemble au lieu de la réponse) ou pas du tout.
//  Aucun droit ici : la question visée porte le sien. Lues avant gesprochenRessourcen.js.
// ============================================================
const HAUSWORT = "(?:unterkunft|unterkünfte|haus|häuser|wohnung|wohnungen|pension|pensionen|hotel|hotels)";
export const hausSaetze = ({ B, P, Z, ZEIT }) => [
  // Unterkunft
  B(`wer (?:wohnt|schläft|ist|lebt|übernachtet)${ZEIT} (?:in welcher unterkunft|in welchem haus|in welcher wohnung|in welcher pension|wo)${ZEIT}`, Z("unt-f12", "$1$2")),
  B(`welche[rs]? ${HAUSWORT}(?: von uns)? (?:läuft|laufen|endet|enden)(?: bald| demnächst| als nächstes| zuerst)*(?: aus| ab)?${ZEIT}`, Z("unt-f7", "$1")),
  B(`wann (?:endet|enden|läuft|laufen)(?: der| die| unser| unsere)? (?:mietvertrag|mietverträge|vertrag|verträge|miete|mieten|unterkunft|unterkünfte)(?: aus| ab)?`, Z("unt-f7")),
  B(`(?:was|wie viel) kost(?:et|en)(?: uns)?(?: die| eine| unsere| alle)* (?:unterkunft|unterkünfte)(?: (?:im|pro|je|jeden) monat| monatlich)`, Z("unt-f10")),
  B(`(?:welche|was für) (?:angaben|daten|informationen) fehlen(?: noch)?(?: bei| für| zu| in)(?: den| der)? (?:unterkünften|unterkunft|betten)`, Z("unt-f1")),
  B(`(?:wo|wem|für wen) fehlt${ZEIT}(?: noch)? (?:eine|die|ein) (?:unterkunft|bett|zimmer)${ZEIT}`, Z("unt-f1", "$1$2")),
  B(`(?:gibt es|haben wir|ist da)(?: noch)? (?:eine|ein|einen) (?:unterkunft|haus|pension|wohnung|hotel|bett|zimmer|platz)(?: in der nähe)?(?: von| bei| in| für| nahe)(?: der baustelle)? (.+)`, Z("unt-f16", "〔$1〕")),
  P(`(?:wie (?:ist|lautet)|was ist|welche ist|gib mir|sag mir|zeig mir)(?: bitte)?(?: die)? adresse (?:der|von der|von) unterkunft (?:von|für) (.+)`, Z("unt-f3", "adresse 〔$1〕"), 1),
  P(`(?:wo genau|in welcher straße|unter welcher adresse) (?:wohnt|schläft|ist) (.+?)${ZEIT}`, Z("unt-f3", "adresse 〔$1〕$2"), 1),
  B(`kündige?(?: bitte)?(?: die| das| alle| eine)*(?: leere[ns]?| freie[ns]?| ungenutzte[ns]?| unbenutzte[ns]?)* ${HAUSWORT}`, Z("unt-f15")),
  B(`(?:welche|wie viele|was für) (?:unterkünfte|häuser|wohnungen|pensionen)(?: haben wir| gibt es| sind eingetragen| führen wir| mieten wir)(?: gerade| aktuell| insgesamt| alles)*`, Z("unt-f16")),
  B(`(?:zeig|zeige|nenn|nenne|liste)(?: mir)?(?: bitte)?(?: alle| die| unsere)+ (?:unterkünfte|häuser)(?: auf)?`, Z("unt-f16")),
  B(`(?:wie (?:ist|lautet)|was ist|welche ist|sag mir|gib mir)(?: bitte)?(?: die)? adresse (?:von|vom|der|des)(?: der| dem)? ((?:gasthof|gasthaus|monteurzimmer|ferienwohnung|unterkunft|pension|hotel|haus|wohnung) .+)`, Z("unt-f11", "〔$1〕")),
  // Fahrgemeinschaft
  B(`wer (?:ist|sind|fährt|macht|spielt)${ZEIT}(?: der| die| den)? fahrer${ZEIT}`, Z("fg-f1", "$1$2")),
  B(`wer sitzt${ZEIT} am steuer${ZEIT}`, Z("fg-f1", "$1$2")),
  B(`(?:welches|welche|ist ein|sind)(?: von den)? (?:auto|autos|wagen|fahrt|fahrten)${ZEIT} (?:ist |sind )?(?:überfüllt|zu voll|überbelegt|überladen)${ZEIT}`, Z("fg-f5", "voll$1$2")),
  B(`(?:sitzen|sind)${ZEIT} zu viele(?: leute| personen)? (?:in einem|im) (?:auto|wagen|bus)${ZEIT}`, Z("fg-f5", "voll$1$2")),
  B(`welche (?:fahrten|fahrgemeinschaften|autos) (?:passen|stimmen)${ZEIT} nicht(?: mehr)?(?: zum| mit dem) plan(?: überein)?${ZEIT}`, Z("fg-f3", "$1$2")),
  B(`wie viele (?:autos|fahrzeuge|wagen) (?:brauchen|benötigen) wir${ZEIT}(?: noch)?${ZEIT}`, Z("fg-f2", "$1$2")),
];
