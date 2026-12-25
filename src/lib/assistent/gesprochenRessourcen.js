// ============================================================
//  JOSAN · FRAGEN ZU FUHRPARK, KRAFTSTOFF UND MATERIAL, WIE MAN SPRICHT (A4, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Quarante phrases essayées dans la vraie app : celles d'ici répondaient à côté. Lues avant les autres listes ; les outils viennent de gesprochen.js.
// ============================================================
const FZ = "(?:autos?|wagen|bus|busse|fahrzeuge?|transporter)", ART = "(?: (?:der|die|das|den|dem|unser|unseren|auto|wagen|fahrzeug))*";
const FUHR = ["fuhrpark"], TANK = ["kraftstoff"], LAGER = ["material"], SACHEN = "(?:sachen|material|geräte|teile|zeug)";
/** Der ganze Satz, auch wenn die Regel zwei Formen nennt (^(?:a|b)$, nie ^a|b$). */
const ganz = (F) => (quelle, ...rest) => F(`(?:${quelle})`, ...rest);
/** « Wer hat das …? » au Material : un article, jamais une personne, un véhicule, une Schicht ni un geste (« Wer hat das gemacht? »). */
const KEIN_ARTIKEL = "(?:schlüssel|material|sachen|zeug|geld|meisten?|autos?|wagen|bus|fahrzeuge?|baustellen?|schicht|leute|mann|personen|mitarbeiter|kollegen|kunden?|aufträge?|projekte?|plan|lager|büro|chef|rückgaben?|positionen|ausgaben?|artikel|anfragen?|anträge?|urlaub|stunden|tage|geräte|gerät)\\b|schicht|(?:\\S+ )?ge(?!rät)\\S+(?:t|en)$";
const HABEN = "(?:haben|besitzen|führen) wir|gibt es(?: bei uns)?|sind im (?:fuhrpark|bestand)";
/** S1 hat 457 freie Fragen gestellt ; diese achtzehn bekamen keine Antwort (24.12., zweiter Teil). */
const nochFrei = ({ B: b, Z, ZEIT }, B = ganz(b)) => [
  // Mietmaterial (Z0, Recht 9)
  B(`(?:was|wie viel) (?:kostet|kosten|hat|haben|zahlen wir für|bezahlen wir für)(?: uns)?(?: das| unser| die| unsere)? (?:mietmaterial|gemietete(?:s)? material|materialmiete|geliehene material)((?: (?:im|diesen|letzten|in diesem) \\S+)?)(?: gekostet)?|wie hoch (?:sind|ist)(?: die)? (?:kosten|preise?|mietpreise|miete)(?: für das| für| vom| des| beim)? (?:mietmaterials?|gemietete(?:n|s)? materials?)((?: (?:im|diesen|letzten|in diesem) \\S+)?)|(?:zeig(?:e)?(?: mir)?|nenn(?:e)?(?: mir)?)(?: die)? (?:preise|mietpreise|kosten)(?: vom| des| für das| beim)? mietmaterials?`, Z("wi-f17", "$1$2")),
  // Fehlende Kosten (A4) : je Bereich, oder einer davon
  B(`(?:welche[rs]?|was für) (?:kosten|beträge|preise|ausgaben) (?:(?:fehlen|fehlt)(?: uns| mir)?(?: noch| gerade)*|sind(?: noch)? nicht (?:eingetragen|erfasst))(?: (?:im|in der|in den|bei den|bei der|beim|für die|für den) \\S+)?|(?:wo|in welchen bereichen|in welchem bereich) (?:fehlen|fehlt)(?: uns| mir)?(?: noch)?(?: die| ein| eine)? (?:kosten|beträge?|preise?)|(?:sind|haben wir)(?: schon)? alle kosten(?: schon)? (?:eingetragen|da|drin|erfasst)`, Z("wi-f16")),
  B(`(?:welche[rs]?|wie viele|gibt es|zeig(?: mir)?(?: alle| die)?) (?:artikeln?|materialien|material|fahrzeuge?n?|autos?|wagen|unterkünfte?|wohnungen?|schulungen?|psa-bestellungen?|versicherungen?|reparaturen)(?: (?:hat|haben|ist|sind|stehen))?(?: wir| noch| gerade| alle| denn)* (?:keinen?|ohne)(?: einen| eine| ein)? (?:preise?|kosten|betrag|beträge|beitrag|miete)(?: haben| noch| eingetragen| hinterlegt| drin)*|(?:bei )?welche[rnm]? (?:artikeln?|materialien|material|fahrzeuge?n?|autos?|wagen|unterkünfte?|wohnungen?|schulungen?|psa-bestellungen?|versicherungen?|reparaturen) fehl(?:t|en)(?: noch)?(?: der| die| ein| eine| einen)? (?:preise?|kosten|betrag|beträge|beitrag|miete)|wo fehl(?:t|en)(?: noch)?(?: der| die| ein)? preise?|(?:alle )?(?:artikel|fahrzeuge|autos|versicherungen|unterkünfte|schulungen) ohne (?:preise?|kosten|betrag|beitrag|miete)`, Z("wi-f16")),
  // Fuhrpark
  B(`(?:wie hoch ist|was ist|zeig(?: mir)?|wie ist)(?: der| den| unser)?(?: durchschnittliche)? (?:sprit|diesel|benzin|kraftstoff)?verbrauch(?: (?:der|unserer|aller|von allen|je|pro|im) (?:${FZ}|fuhrpark|flotte)n?)?`, Z("fz-f15", "verbrauch"), FUHR),
  B(`(?:wie hoch ist|was ist|zeig(?: mir)?|wie ist)(?: der| den)? (?:sprit|diesel|benzin|kraftstoff)?verbrauch (?:von|vom|bei|beim|des)(?: (?:dem|der|den))? (.+)`, Z("fz-f15", "verbrauch 〔$1〕"), FUHR),
  B(`(?:wann war|wann hatte|wann waren)(?: die| der| das)? (?:letzte[rns]?|vorige[rns]?) (?:inspektion|wartung|service|durchsicht|reparatur|werkstattbesuch|werkstatttermin)(?: (?:von|vom|für|beim|bei|an))?(?: (?:dem|der|den|unserem|auto|wagen))* (.+)`, Z("fz-f10", "zuletzt 〔$1〕"), FUHR),
  B(`(?:welche[rs]? ${FZ} (?:ist|sind)|welche ${FZ} haben wir|haben wir|gibt es)(?: ${FZ})?(?: noch| gerade)*(?: gemietet(?:e|es|en)?(?: ${FZ})?| geliehen| gemietete ${FZ}| ein(?:en)? mietwagen| mietwagen| ein(?:en)? leihwagen| leihwagen)`, Z("koo-f7", "mietwagen"), FUHR),
  B(`(?:bis )?wann (?:muss|müssen|geht|gehen|soll)(?: der| die| das| unser)? (?:mietwagen|leihwagen|mietauto|gemietete[rn]? (?:auto|wagen|bus|autos))(?: wieder)? (?:zurück|abgegeben werden|weg)(?:gebracht werden| gegeben werden|gegeben werden)?`, Z("koo-f7", "mietwagen"), FUHR),
  B(`wie viele ${FZ} (?:${HABEN})(?: insgesamt| überhaupt| eigentlich)?|wie (?:groß|gross) ist(?: der| unser) fuhrpark`, Z("fz-f8", "anzahl")),
  B(`welche[rs]? ${FZ} (?:steht|stehen|bleibt|bleiben)${ZEIT}(?: still| rum| herum| ungenutzt| unbenutzt| frei| leer)*${ZEIT}(?: still| rum| herum| stehen)?`, Z("fz-f1", "$1$2"), FUHR),
  B(`welche[rs]? ${FZ} (?:wird|werden)(?: denn)? (?:kaum|selten|fast nie|wenig|am wenigsten|am seltensten) (?:benutzt|genutzt|gefahren|gebraucht|bewegt)|welche[rs]? ${FZ} (?:steht|stehen) (?:meistens|fast immer|am meisten|viel|oft)(?: nur)?(?: rum| herum| still)?`, Z("fz-f6", "kaum"), FUHR),
  // Kraftstoff
  B("wer (?:wartet|warten)(?: noch| gerade| immer)* auf (?:sein |das |ihr )?(?:geld|tankgeld|auszahlung|erstattung)|wer hat (?:sein |das )?(?:geld|tankgeld)(?: noch| immer)* nicht(?: bekommen| erhalten)?", Z("fuel-f1", "auszahlung"), TANK),
  B(`(?:was|wie viel) kostet${ZEIT}(?: der| ein| uns der)? liter(?: sprit| diesel| benzin| kraftstoff)?${ZEIT}(?: im schnitt| durchschnittlich| gerade| bei uns)*${ZEIT}`, Z("fuel-f8", "preis$1$2$3")),
  B(`wie (?:hoch|teuer) (?:ist|war)${ZEIT}(?: denn| gerade)*(?: der)? (?:spritpreis|dieselpreis|benzinpreis|literpreis|preis (?:pro|je) liter)${ZEIT}(?: im schnitt| gerade)*`, Z("fuel-f8", "preis$1$2")),
  B(`(?:was|welche (?:tank)?anfragen?|welche anträge) (?:wurde|wurden|ist|sind|habe ich|haben wir)${ZEIT}(?: schon| alles)* abgelehnt${ZEIT}`, Z("fuel-f9", "$1$2"), TANK),
  // Material
  B(`(?:wer hat|bei wem ist|wo ist)(?: gerade| noch| jetzt)*(?: das| die| den| unser| unsere) (?!${KEIN_ARTIKEL})(\\S+(?: \\S+)?)(?: gerade| jetzt)?`, Z("mat-f12", "〔$1〕"), LAGER),
  B(`(?:wer hat|bei wem ist|wo ist)(?: gerade| noch| jetzt)*(?: das| die| den| unser| unsere) (funkgeräte?|gsm-r(?: \\S+)?|signalhorn|signalhörner|warnbaken?|warnleuchten?|absperrband)(?: gerade| jetzt)?`, Z("mat-f12", "〔$1〕")),
  B(`wie viele (?!${KEIN_ARTIKEL})(\\S+(?: \\S+)?) (?:${HABEN}|(?:sind|liegen|haben wir)(?: noch| gerade| denn)*(?: im lager| da| auf lager| übrig))(?: insgesamt| im lager| auf lager| da)*`, Z("mat-f9", "〔$1〕"), LAGER),
  B(`(?:was|welches material|welche artikel) (?:wurde|wurden|ist|sind|haben wir)${ZEIT}(?: schon| alles| noch)* bestellt${ZEIT}|(?:welche |gibt es )?(?:offene )?bestellungen(?: sind| gibt es)?(?: noch)?(?: offen)?`, Z("koo-f7", "bestellt"), LAGER),
  B(`(?:welche|wann (?:ist|läuft)(?: die)?)(?: nächste)? (?:prüfung|geräteprüfung|prüfungen|prüffrist|prüffristen|uvv|kalibrierung)(?: (?:läuft|laufen|ist|sind|steht|stehen))?${ZEIT}(?: bald| demnächst)*(?: ab| fällig| an| überfällig)?`, Z("koo-f7", "geraetepruefung"), LAGER),
  B(`(?:was|welches material|wie viel) (?:kam|ist|wurde|haben wir)${ZEIT}(?: schon| alles)* (?:zurück|zurückgekommen|zurückgegeben|zurückgebracht|zurückbekommen|wieder da)${ZEIT}`, Z("mat-f13", "war$1$2"), LAGER),
  B(`(?:was|welches material|welche artikel) (?:fehlt|fehlen)(?: uns| mir)?(?: noch)?(?: für| in)?${ZEIT}(?: noch)?`, Z("mat-f3", "$1"), LAGER),
  B(`welche (?:schicht|schichten|baustelle|baustellen) (?:braucht|brauchen|benötigt|benötigen|bekommt|bekommen)${ZEIT}(?: noch)? (?:material|sachen|geräte)${ZEIT}`, Z("mat-f1", "$1$2"), LAGER),
];
export const ressourcenFragen = ({ B, P, Z, ZEIT }) => [
  ...nochFrei({ B, Z, ZEIT }),
  // Fuhrpark
  B(`(?:wann|bis wann)(?: muss| hat| ist| braucht| läuft)(?: bei)?${ART} (?!wir\\b|ich\\b|der tüv)(.+?)(?: das nächste mal| wieder| denn)?(?: zum| zur| der| den| beim| neuen| seinen| ein)* tüv(?: dran| fällig| ab| haben| müssen)?`, Z("fz-f3", "〔$1〕")),
  B(`wer hat${ZEIT}(?: noch)? kein ${FZ}${ZEIT}`, Z("fz-f6", "ohne $1$2"), FUHR),
  B(`(?:welche[rsn]? ${FZ}) (?:darf|dürfen|sollte|kann|können)${ZEIT} (?:keiner|niemand|nicht|man nicht)${ZEIT}(?: fahren| raus| auf die straße| benutzen| losfahren)*`, Z("fz-f8", "gesperrt $1$2")),
  B(`welche[rsn]? ${FZ} (?:ist|sind)${ZEIT}(?: gerade)? (?:gesperrt|nicht fahrbereit|nicht einsatzbereit)${ZEIT}`, Z("fz-f8", "gesperrt $1$2")),
  B(`(?:wer|welcher fahrer) hat (?:sein|das|ihr|sein[en]*) (?:${FZ}|protokoll|übergabe)(?: noch| immer)* nicht (?:unterschrieben|bestätigt|übernommen|quittiert)`, Z("fz-f2")),
  B(`(?:was|wie viel) (?:kostet|kosten|kostete)(?: uns)?${ZEIT} (?:der|die|unser|unsere) (?:ganze )?(?:fuhrpark|autos|fahrzeuge|flotte|wagen)${ZEIT}(?: im monat| pro monat| monatlich)?`, Z("fz-f5", "$1$2")),
  B(`(?!darf \\S+(?: \\S+)? (?:den|einen|das) (?:bus|auto|wagen|transporter|sprinter) fahren)(?:kann|darf|könnte) (?:.+?)${ZEIT} (?:den|das|die) (.*(?:auto|wagen|bus|fahrzeug|transporter|kombi|sprinter|vito|caddy)(?: \\S+)?)(?: haben| nehmen| fahren| bekommen| kriegen)${ZEIT}`, Z("fz-f1", "〔$2〕$1$3"), FUHR),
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
