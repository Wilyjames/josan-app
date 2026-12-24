// ============================================================
//  JOSAN · NOCH ZWANZIG FRAGEN JE PROFIL, WIE MAN SPRICHT (S1-FRAGEN, 24.12.2026 ; clé josan:zwilling_eins_1223 : gesprochen.js la connaît). PUR.
//  Un bloc par métier, lu avant les listes de gesprochen.js. Les outils (B, P, Z, ZEIT …) viennent de là : une seule écriture des mots du temps.
//  Une question dont la donnée n'existe pas dans l'app va à koo-f7 : la réponse le dit, au lieu d'une réponse à côté.
// ============================================================
const MONATE = "(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)";
const TANK = ["kraftstoff"];
const LAGER = ["material", "teamleiter", "einsatzleiter", "chefin", "master", "qm"], GERAET = "funk|gsm|weste|helm|leucht|lampe|laterne|kabel|horn|flagge|kegel|bake|gitter|schild|band|batterie|akku|megafon|warnger|atws|koffer|werkzeug|seil|kette|trommel|gerät";
const FZ = "auto|wagen|bus|fahrzeug|transporter|sprinter|caddy|vito|kastenwagen|kleinwagen", FZE = "(?:autos?|wagen|bus|busse|fahrzeuge?|transporter)", ART = "(?: (?:der|die|das|den|dem|unser|unseren|auto|wagen|fahrzeug|bus))* ?";
const LOHN = ["lohn", "chefin", "master"];
export const mehrFragen = ({ B, P, Z, ZEIT, LEUTE, HAUS }) => [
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
  // Fuhrpark
  B(`wer hat (?:den|das|ein|einen) ${FZE}(?: zuletzt)? (?:übernommen|zurückgegeben|abgeholt)`, Z("fz-f11")),
  B(`wer hat${ART}(.*(?:${FZ}|\\d).*?) (?:zuletzt )?(?:übergeben|übernommen|zurückgegeben|abgeholt)`, Z("fz-f11", "〔$1〕")),
  B(`wer (?:fährt|hat|hatte|fuhr|nimmt|bekam)${ZEIT} (?:den|das|unseren|die) ((?:${FZ}).*?|[a-zäöü]{1,3}-[a-zäöü]{1,2} ?\\d+)${ZEIT}(?: gefahren| gehabt)?`, Z("fz-f6", "〔$2〕$1$3")),
  B(`wann (?:wurde|ist|war)${ART}(.+?)(?: zuletzt)? (?:übergeben|übernommen|zurückgegeben|abgeholt|ausgegeben)(?: worden)?`, Z("fz-f11", "〔$1〕")),
  B(`(?:welche[srn]? ${FZE}|gibt es ${FZE}|ist ein ${FZE}|bei welche[mn] ${FZE}) ?(?:ist|sind|hat|haben|fehlt|die)?(?: nicht| keine| ohne| unver)? ?(?:versichert|versicherung)`, Z("fz-f12")),
  B(`(?:ist|bis wann ist|wie lange ist)${ART}(.*(?:${FZ}|\\d).*?)(?: noch)? versichert`, Z("fz-f12", "〔$1〕")),
  B(`(?:was|wie viel) (?:hat|haben|kosten|kostet|kostete|kosteten)(?: uns)?${ZEIT}(?: die| eine| alle)? (?:letzte |letzten )?reparatur(?:en)?${ZEIT}(?: (?:von|am|an|für)${ART}(.+?))?(?: gekostet)?`, Z("fz-f13", "$1$2 〔$3〕")),
  B(`(?:hat|gab es|gibt es|haben wir|welche|wer hat|wie viele)(?: jemand| einer| wer| offene| neue| ein| das)*${ZEIT} (?:bußgelder|bußgeld|strafzettel|knöllchen|blitzer|ein bußgeld|einen strafzettel)(?: haben wir| gibt es| gab es)?(?: bekommen| gekriegt| kassiert)?${ZEIT}`, Z("fz-f14", "$1$2")),
  B(`wie viele (?:sitze|plätze|sitzplätze) (?:hat|sind in|gibt es in)${ART}(.+)`, Z("fz-f15", "sitze 〔$1〕")),
  B(`welche[srn]? ${FZE} (?:schluckt|verbraucht|braucht|frisst)(?: am)? (?:meisten|wenigsten|viel)(?: sprit| benzin| diesel| kraftstoff)?`, Z("fz-f15", "verbrauch")),
  B(`(?:was|wie viel) (?:schluckt|verbraucht|braucht)${ART}(.*(?:${FZ}|\\d).*)`, Z("fz-f15", "verbrauch 〔$1〕")),
  B(`welche[srn]? ${FZE} ist (?:am|das|der) (?:ältesten?|neuesten?)(?: ${FZE})?`, Z("koo-f7", "baujahr")),
  B(`(?:wie alt ist|welches baujahr hat|wann ist die erstzulassung von)${ART}.*(?:${FZ}|\\d).*`, Z("koo-f7", "baujahr")),
  B("(?=.*ölwechsel).+", Z("koo-f7", "oel")), B("(?=.*(?:reifen|reifenprofil)\\b).+", Z("koo-f7", "reifen")), B("(?=.*(?:leasingvertrag|leasing).*(?:end|ab|aus|läuft)).+", Z("koo-f7", "leasing")),
  // Material
  B(`(?:wo (?:sind|ist|liegen|liegt|stecken|steckt)|wie viele|wie viel|haben wir)(?: noch| gerade| eigentlich)*(?: die| der| das| unsere| unser| unseren)? ([a-zäöüß-]*?(?:${GERAET})[a-zäöüß-]*)(?: haben wir| sind| ist| gibt es| liegen)?(?: noch| gerade| jetzt| da| übrig| im lager| auf lager)*`, Z("mat-f12", "wo 〔$1〕")),
  B(`(?:wer hat|wer hatte|wem haben wir)(?: das| den| die)? letzte[ns]? ([a-zäöüß-]*?(?:${GERAET})[a-zäöüß-]*)(?: genommen| bekommen| geholt| gekriegt| gegeben)?`, Z("mat-f12", "letzte 〔$1〕")),
  B(`(?:was|wie viel) (?:kostet|kosten)(?: ein| eine| die| das| der)? ([a-zäöüß-]*?(?:${GERAET})[a-zäöüß-]*)`, Z("mat-f12", "preis 〔$1〕")),
  B(`(?:was|welches material|welche geräte) (?:muss|soll|müssen|sollen) (?:ich|wir)${ZEIT}(?: alles| noch)? (?:packen|vorbereiten|ausgeben|bereitstellen|rausgeben|einpacken|laden)`, Z("mat-f1", "$1"), LAGER),
  B(`(?:was|welches material) (?:geht|muss)${ZEIT}(?: alles)? (?:raus|hinaus|aus dem lager)${ZEIT}`, Z("mat-f1", "$1$2"), LAGER),
  B(`(?:was|welches material) (?:brauchen wir|wird gebraucht|brauche ich)(?: für)?(?: die)?${ZEIT}(?: an material)?`, Z("mat-f1", "$1"), LAGER),
  B(`(?:was|welches material) (?:wurde|haben wir|hat man)${ZEIT}(?: alles)? (?:ausgegeben|rausgegeben|verliehen)${ZEIT}`, Z("mat-f1", "$1$2"), LAGER),
  B(`(?:was|welches material|welche geräte) (?:kommt|kommen|muss|müssen|soll)${ZEIT}(?: alles| wieder)? (?:zurück|rein|retour)(?: kommen| sein)?${ZEIT}`, Z("mat-f13", "$1$2"), LAGER),
  B("wer schuldet(?: mir| uns)?(?: noch)? (?:material|geräte|werkzeug)|(?:von wem|bei wem) (?:fehlt|bekomme ich|kriege ich)(?: noch)? material(?: zurück)?", Z("mat-f11")),
  B("(?:welche baustelle|wo) (?:hat|ist|liegt)(?: gerade)?(?: das)? (?:am )?(?:meiste|meisten|wenigste|wenigsten) (?:material|geräte|sachen)", Z("mat-f15")),
  B("(?:welches material|was|welche geräte) (?:ist|sind|liegt)(?: schon)? (?:(?:seit wochen|seit monaten|zu lange|seit langem|lange|am längsten) (?:draußen|unterwegs|weg|ausgegeben|auf der baustelle)|(?:draußen|weg) seit wochen)", Z("mat-f14")),
  B(`(?:ist|sind|haben wir)(?: das material| alles)? für (.+?)${ZEIT}(?: schon)?(?: alles)? (?:gepackt|bereit|vorbereitet|fertig gepackt|zusammen)`, Z("mat-f3", "〔$1〕$2")),
  B("(?:wann|kommt|welche|wann kommt|wann ist)(?: die)?(?: nächste)?(?: kommt)?(?: die)?(?: nächste)? lieferung(?: heute| morgen)?(?: an)?", Z("koo-f7", "lieferung"), ["material", "teamleiter", "einsatzleiter"]),
  // Unterkunft
  B(`(?:wo|wer) (?:pennen|pennt|schlafen|schläft|wohnen|wohnt|übernachten|übernachtet)(?: denn| gerade| eigentlich)*(?: die ${LEUTE}| alle| unsere ${LEUTE})?${ZEIT}(?: in (?:den |unseren )?(?:unterkünften|häusern))?`, Z("unt-f12", "$1")),
  B(`wie viele ${LEUTE} (?:wohnen|schlafen|sind)${ZEIT}(?: gerade)? in (?:den |unseren )?(?:unterkünften|häusern|hotels|wohnungen)${ZEIT}`, Z("unt-f12", "$1$2")),
  B(`wer (?:schläft|wohnt|ist)${ZEIT} allein(?: im haus| in einem haus| in der wohnung| im zimmer)?${ZEIT}`, Z("unt-f12", "allein$1$2")),
  B(`wer (?:ist|wohnt|schläft|hat)(?: noch)? (?:im haus|in der unterkunft|dort|ein bett),? (?:obwohl|aber|und) .*(?:keine schicht|keine arbeit|nicht arbeite|frei|nicht eingeplant).*`, Z("unt-f12", "ohne")),
  B(`(?:wer ist|wie heißt|wer sind)(?: der| die| unser| unsere)? (?:vermieter|eigentümer|besitzer|hausherr)(?:in)?(?: (?:von|vom|der|des|für)(?: der| dem)? (.+))?`, Z("unt-f13", "〔$1〕")),
  B("(?:welche|wie viel|wie hoch ist die|was haben wir an|haben wir)(?: eine)? kaution(?: haben wir| wurde| ist)?(?: bezahlt| gezahlt| offen| hinterlegt)?(?: (?:für|von) (?:die |das )?(.+))?", Z("unt-f14", "kaution 〔$1〕")),
  B("(?:wo (?:ist|sind|liegt|liegen)|wer hat|welche)(?: der| die| den| noch)* (?:haus|wohnungs)?-?schlüssel(?: (?:von|für|vom|zu|zum|zur)(?: der| dem| die| das)? (.+?))?(?: ausgegeben| draußen)?", Z("unt-f14", "schluessel 〔$1〕")),
  B(`welche[srn]? (?:${HAUS}|unterkünfte|wohnungen|häuser) (?:kann|können|darf|soll|sollte|muss) (?:ich|wir|man)(?: jetzt| bald)? (?:kündigen|abgeben|loswerden|aufgeben)`, Z("unt-f15")),
  B(`(?:bis wann|wann) (?:kann|können|muss|müssen) (?:ich|wir) (?:die |das )?(?:(${HAUS} .+?)|${HAUS}) kündigen`, Z("unt-f15", "〔$1〕")),
  B(`wie weit (?:ist|liegt)(?: es)?(?: von)?(?: die| das| der| dem)? (?:(${HAUS} .+?)|${HAUS}|haus) (?:von|zu|bis|zur)(?: der| zur)? (?:baustelle|arbeit)`, Z("unt-f16", "weit 〔$1〕")),
  B(`welche[srn]? (?:${HAUS}|unterkünfte|häuser) (?:ist|sind|haben wir|gibt es|liegt)(?: in| bei| für| nahe| an)(?: der baustelle)? (?!der |dem |den )(.+)`, Z("unt-f16", "〔$1〕")),
  B(`(?:was|wie viel) (?:zahlen wir|kostet(?: uns)?(?: das| die| ein)?|kosten)(?: bett| unterkunft| ${HAUS})? (?:pro|je|die|eine) nacht(?: in der unterkunft| im schnitt)?${ZEIT}`, Z("unt-f17", "$1")),
  B(`welche[srn]? (?:${HAUS}|unterkünfte|wohnungen|häuser) (?:steht|stehen|ist|sind)${ZEIT}(?: gerade)? (?:leer|unbewohnt|ungenutzt)`, "Welches Haus steht leer$1"),
  B("(?:wann|bis wann) (?:muss|müssen|soll) (?:ich|wir)(?: die)?(?: nächste)? miete(?: spätestens)? (?:zahlen|bezahlen|überweisen)", Z("unt-f9", "nächste")),
  // Kraftstoff
  B(`(?:was|wie viel) (?:hat|haben wir|geben wir|zahlen wir)${ZEIT}(?: für)?(?: das| der| den)? ?(?:tanken|sprit|diesel|benzin|kraftstoff)${ZEIT}(?: insgesamt)? ?(?:gekostet|bezahlt|ausgegeben|gezahlt)?`, "Wie viel hat der Kraftstoff$1$2 gekostet"),
  B("(?:welche|was für) (?:tank)?anfragen? (?:muss|soll|kann) ich(?: noch| heute)* (?:entscheiden|prüfen|freigeben|bearbeiten)|welche (?:tank)?anfrage ist (?:die|am) (?:älteste|ältesten|längsten offen)|(?:wer|welche anfrage) wartet am längsten", Z("fuel-f1"), TANK),
  B(`(?:wie viele?|was) (?:liter|l)(?: (?:sprit|diesel|benzin|kraftstoff))? (?:haben wir|haben die leute|wurden|sind)${ZEIT}(?: insgesamt)? (?:getankt|verbraucht|verfahren)(?: worden)?`, Z("fuel-f8", "$1")),
  B(`(?:wie viele?) liter (?:hat|tankt) (.+?)${ZEIT}(?: getankt| verbraucht)?`, Z("fuel-f8", "〔$1〕$2")),
  B(`(?:wie (?:teuer|hoch) (?:war|ist)|was (?:kostet|kostete)|wie viel (?:kostet|kostete))(?: der| ein| der preis je| der preis pro)? ?(?:liter|literpreis)(?: (?:diesel|sprit|benzin))?${ZEIT}`, Z("fuel-f8", "preis$1")),
  B(`(?:wer|hat jemand|wer von den leuten)(?: hat)?${ZEIT} ohne (?:anfrage|genehmigung|antrag|erlaubnis|freigabe) getankt${ZEIT}`, Z("koo-f7", "ohneanfrage")),
  B("(?=.*(?:tankkarte|tankkarten)).+", Z("koo-f7", "tankkarte")),
  B("welche (?:tank)?belege? (?:ist|sind|waren|kann man|konnte man)(?: nicht| schlecht| schwer| kaum)+ (?:lesbar|zu lesen|lesen|gelesen)", Z("fuel-f10", "lesbar"), TANK),
  B(`(?:wie viele|welche) (?:tank)?belege? (?:kamen|sind|kommen|haben wir|wurden)${ZEIT}(?: rein| gekommen| eingegangen| bekommen| eingereicht| abgegeben)*${ZEIT}`, Z("fuel-f10", "$1$2"), TANK),
  B(`(?:ist|sind|wurde|wurden|welche|gibt es)(?: eine| meine| welche| die)? (?:tank)?anfragen?${ZEIT} (?:wurde |wurden |ist |sind )?abgelehnt(?: worden)?`, Z("fuel-f9", "$1"), TANK),
  B(`(?:wie viel|was|wie oft) hat (.+?)${ZEIT} (?:vertankt|getankt|verfahren)`, Z("fuel-f6", "〔$1〕$2")),
];
/** Fremde Sätze des Büros, die sonst in der falschen Antwort landeten : gelesen, bevor gesprochen.js einen nicht deutschen Satz unverändert lässt. */
export const fremdeFragen = ({ B, Z }) => [
  B("combien d['’ ]?heures(?: avons-nous| au total)?(.*)", Z("plan-f11", "$1 stunden")),
  B("qui a fait le plein (?:hier)", Z("fuel-f6", "gestern")), B("qui a fait le plein(?: aujourd['’]hui)?", Z("fuel-f6", "heute")),
  B("co (?:trzeba|mam|musimy) (?:przygotować|spakować|wydać)(?: na)?(.*)", Z("mat-f1", "$1"), LAGER),
];
