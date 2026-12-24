// ============================================================
//  JOSAN · FRAGEN ZU FUHRPARK, KRAFTSTOFF UND MATERIAL, WIE MAN SPRICHT (A4, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Quarante phrases essayées dans la vraie app : celles d'ici répondaient à côté. Lues avant les autres listes ; les outils viennent de gesprochen.js.
// ============================================================
const FZ = "(?:autos?|wagen|bus|busse|fahrzeuge?|transporter)", ART = "(?: (?:der|die|das|den|dem|unser|unseren|auto|wagen|fahrzeug))*";
const FUHR = ["fuhrpark"], TANK = ["kraftstoff"], LAGER = ["material"], SACHEN = "(?:sachen|material|geräte|teile|zeug)";
export const ressourcenFragen = ({ B, P, Z, ZEIT }) => [
  // Fuhrpark
  B(`(?:wann|bis wann)(?: muss| hat| ist| braucht| läuft)(?: bei)?${ART} (?!wir\\b|ich\\b|der tüv)(.+?)(?: das nächste mal| wieder| denn)?(?: zum| zur| der| den| beim| neuen| seinen| ein)* tüv(?: dran| fällig| ab| haben| müssen)?`, Z("fz-f3", "〔$1〕")),
  B(`wer hat${ZEIT}(?: noch)? kein ${FZ}${ZEIT}`, Z("fz-f6", "ohne $1$2"), FUHR),
  B(`(?:welche[rsn]? ${FZ}) (?:darf|dürfen|sollte|kann|können)${ZEIT} (?:keiner|niemand|nicht|man nicht)${ZEIT}(?: fahren| raus| auf die straße| benutzen| losfahren)*`, Z("fz-f8", "gesperrt $1$2")),
  B(`welche[rsn]? ${FZ} (?:ist|sind)${ZEIT}(?: gerade)? (?:gesperrt|nicht fahrbereit|nicht einsatzbereit)${ZEIT}`, Z("fz-f8", "gesperrt $1$2")),
  B(`(?:wer|welcher fahrer) hat (?:sein|das|ihr|sein[en]*) (?:${FZ}|protokoll|übergabe)(?: noch| immer)* nicht (?:unterschrieben|bestätigt|übernommen|quittiert)`, Z("fz-f2")),
  B(`(?:was|wie viel) (?:kostet|kosten|kostete)(?: uns)?${ZEIT} (?:der|die|unser|unsere) (?:ganze )?(?:fuhrpark|autos|fahrzeuge|flotte|wagen)${ZEIT}(?: im monat| pro monat| monatlich)?`, Z("fz-f5", "$1$2")),
  B(`(?:kann|darf|könnte) (?:.+?)${ZEIT} (?:den|das|die) (.*(?:auto|wagen|bus|fahrzeug|transporter|kombi|sprinter|vito|caddy)(?: \\S+)?)(?: haben| nehmen| fahren| bekommen| kriegen)${ZEIT}`, Z("fz-f1", "〔$2〕$1$3"), FUHR),
  // Kraftstoff
  B(`wer (?:hat|tankt)${ZEIT} (?:zu viel|zuviel|auffällig viel)(?: getankt| sprit| geld)*${ZEIT}(?: getankt)?`, Z("fuel-f5", "$1$2")),
  P(`(?:ist|passt|geht|stimmt)(?: die| der)? (?:tank)?(?:anfrage|antrag) (?:von|vom)(?: der)? (.+?)(?: so)?(?: ok| okay| in ordnung| richtig| gut| plausibel| zu hoch| zu teuer| klar)*`, Z("fuel-f5", "offen 〔$1〕"), 1),
  P(`(?:wieso|warum|weshalb) (?:kriegt|bekommt|braucht|tankt|hat)(?: der| die)? (.+?)(?: immer)? so (?:viel|oft)(?: tankgeld| sprit| geld| benzin| diesel| getankt| zum tanken| fürs tanken)*`, Z("fuel-f6", "〔$1〕"), 1),
  B(`(?:was|wie viel) (?:ist|gibt es|habe ich|muss ich|steht)${ZEIT}(?: noch| alles)* (?:zu tun|zu machen|zu erledigen|tun|machen|erledigen|offen|an)(?: beim tanken| beim kraftstoff| beim sprit)?`, Z("fuel-f1", "alles"), TANK),
  B("wem (?:schulden|schuldet|müssen)(?: wir| die firma)?(?: noch)?(?: geld| was| etwas)?(?: fürs tanken| für sprit| fürs benzin| zahlen| auszahlen)*", Z("fuel-f1"), TANK),
  B(`(?:welche (?:tank)?belege?|was) (?:ist|sind|fehlt|fehlen|müssen|muss)(?: noch| immer)*(?: nicht)? (?:in|bei|an|nach|zu) lex(?:office|ware)?(?: geschickt| gesendet| übertragen| drin| raus)?`, Z("fuel-f7", "lexoffice")),
  // Material
  P(`was (?:hat|hatte)(?: der| die)? (.+?)(?: noch| alles| gerade)*(?: an material)?(?: von uns| von der firma| bei sich| ausgeliehen| bekommen| mitgenommen)*`, Z("mat-f4", "〔$1〕"), 1),
  B(`(?:wer|welcher ausgeschiedene) hat(?: noch)? (?:was|etwas|${SACHEN}),? (?:obwohl|und|der|aber|die)(?: er| sie| ist)*(?: gar| schon)* (?:nicht mehr|weg|raus|ausgeschieden|gekündigt).*`, Z("mat-f4", "ehemalige")),
  B(`(?:haben|hat)(?: ehemalige| ausgeschiedene)(?: mitarbeiter| kollegen| leute)?(?: noch)? (?:was|etwas|${SACHEN})(?: von uns)?`, Z("mat-f4", "ehemalige")),
  B(`wer hat (?:am meisten|die meisten|das meiste) ${SACHEN}`, Z("mat-f4", "meiste")),
  B(`(?:welche|wie viele|gibt es)(?: offene)? rückgaben (?:muss|soll|zu|sind|warten|haben)(?: ich| wir)?(?: noch| heute| zu| auf)*(?: prüfen| prüfung| annehmen| bestätigen| die prüfung)`, Z("mat-f4", "pruefung")),
  B(`was (?:brauch|brauche|brauchen|muss|müssen)(?: ich| wir)${ZEIT}(?: alles)? (?:für|nach|auf|in)(?: die baustelle| die)? (?!heute|morgen|übermorgen|diese|nächste)(.+?)${ZEIT}(?: mitnehmen| einpacken)?`, Z("mat-f1", "〔$2〕$1$3"), LAGER),
];
