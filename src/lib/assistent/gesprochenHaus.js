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
  B(`welche[rs]? ${HAUSWORT} (?:gehört|gehören|liegt|liegen|ist|sind|haben wir|gibt es)(?: nah)? (?:zur|zu der|bei der|für die|an der|auf der|in der nähe der) baustelle (.+)`, Z("unt-f16", "〔$1〕")),
  B(`(?:gibt es|haben wir|sind)${ZEIT}(?: irgendwo| noch)? (?:doppelbelegungen|eine doppelbelegung|doppelt belegte betten|ein doppelt belegtes bett|betten doppelt belegt)${ZEIT}`, Z("unt-f2", "doppelt$1$2"), ["unterkunft"]),
  B(`(?:welches|welche) (?:bett|betten|zimmer) (?:ist|sind)${ZEIT} doppelt(?: belegt| vergeben)?${ZEIT}`, Z("unt-f2", "doppelt$1$2")),
  B(`(?:zeig|zeige|nenn|nenne)(?: mir)?(?: bitte)?(?: die| unsere)? belegung(?:en)?(?: der unterkünfte| der häuser)?${ZEIT}`, Z("unt-f12", "$1"), ["unterkunft"]),
  P(`(?:bis wann|wie lange noch) (?:wohnt|bleibt|schläft|ist) (.+?)(?: noch| dort| da| in der unterkunft| im haus)*`, Z("unt-f3", "bis 〔$1〕"), 1),
  P(`wann (?:muss|soll) (.+?) (?:ausziehen|raus|aus der unterkunft)`, Z("unt-f3", "bis 〔$1〕"), 1),
  B(`(?:wer|welche (?:leute|personen|mitarbeiter)) (?:kommt|kommen|zieht|ziehen|reist|reisen)${ZEIT} (?:neu(?: dazu| an| rein)?|dazu|an)${ZEIT}`, Z("unt-f8", "einzug$1$2"), ["unterkunft"]),   // « Wer kommt nächste Woche neu? » : im Profil Unterkunft sind das die Einzüge
  // Fahrgemeinschaft
  B(`wer (?:ist|sind|fährt|macht|spielt)${ZEIT}(?: der| die| den)? fahrer${ZEIT}`, Z("fg-f1", "$1$2")),
  B(`wie komm(?:e|) ich${ZEIT} (?:zur|auf die|zu meiner|auf meine|zu der|an die) (?:baustelle|arbeit|schicht)${ZEIT}`, "Mit wem fahre ich$1$2", ["fahrgemeinschaft"]),   // « Wie komme ich morgen zur Baustelle? » : die Fahrten, nicht das Handbuch
  B(`wann (?:fahre|muss|soll) ich${ZEIT} los(?:fahren)?${ZEIT}`, "Mit wem fahre ich$1$2", ["fahrgemeinschaft"]),
  B(`wer sitzt(?! am (?:meisten|häufigsten|öftesten|wenigsten))${ZEIT} am steuer${ZEIT}`, Z("fg-f1", "$1$2")),
  B(`(?:gibt es|haben wir|sind|welche)${ZEIT}(?: noch)? ?(?:fahrten|autos|fahrgemeinschaften|eine fahrt|ein auto)${ZEIT} (?:ohne|haben keinen|hat keinen) fahrer${ZEIT}`, Z("fg-f1", "ohnefahrer$1$2$3")),
  B(`(?:welche[rs]?|bei welche[rm]) (?:fahrt|auto|fahrgemeinschaft) fehlt${ZEIT}(?: noch)? (?:der|ein) fahrer${ZEIT}`, Z("fg-f1", "ohnefahrer$1$2")),
  B(`(?:welches|welche|ist ein|sind)(?: von den)? (?:auto|autos|wagen|fahrt|fahrten)${ZEIT} (?:ist |sind )?(?:überfüllt|zu voll|überbelegt|überladen)${ZEIT}`, Z("fg-f5", "voll$1$2")),
  B(`(?:sitzen|sind)${ZEIT} zu viele(?: leute| personen)? (?:in einem|im) (?:auto|wagen|bus)${ZEIT}`, Z("fg-f5", "voll$1$2")),
  B(`welche (?:fahrten|fahrgemeinschaften|autos) (?:passen|stimmen)${ZEIT} nicht(?: mehr)?(?: zum| mit dem) plan(?: überein)?${ZEIT}`, Z("fg-f3", "$1$2")),
  P(`(?:wann|um wie viel uhr) (?:fährt|startet|geht)(?: das| der)? (?:auto|wagen|bus|fahrgemeinschaft|fahrt) (?:von|mit) (.+?)${ZEIT}(?: los| ab)?${ZEIT}`, Z("fg-f1", "〔$1〕$2$3"), 1),
  P(`(?:wie viele(?: leute| personen)?|wer) (?:sitzen|sitzt|fahren|fährt|sind|ist)${ZEIT} (?:im|in dem|bei) (?:auto|wagen|bus)? ?(?:von|mit) (.+?)${ZEIT}(?: mit)?`, Z("fg-f1", "〔$2〕$1$3"), 2),
  P(`(?:wo|wann|um wie viel uhr) (?:wird|steigt) (.+?)${ZEIT} (?:abgeholt|ein|zu)${ZEIT}`, Z("fg-f1", "〔$1〕$2$3"), 1),
  B(`(?:ist|sind|haben)(?: für)?${ZEIT}(?: schon)? alle(?:s)?(?: leute| fahrten)?(?: für)?${ZEIT} (?:eingeteilt|verteilt|untergebracht|ein auto|eine fahrt|einen platz)${ZEIT}`, "Wer hat$1$2$3 keinen Platz im Auto", ["fahrgemeinschaft"]),
];
