// JOSAN · WIE EIN MITARBEITER FRAGT (S1, 24.12.2026 ; clé josan:zwilling_eins_1223). Vor den Listen von gesprochen.js gelesen, nur für ihn. PUR.
import { freiMa } from "./gesprochenFrei1224.js"; import { smartMa } from "./gesprochenSmart1224.js";
const DA = "(?: schon| noch| jetzt| heute)*(?: genehmigt| angenommen| angekommen| bestätigt| bewilligt| abgelehnt| bearbeitet| geprüft| da| durch| ausgezahlt| entschieden| beantwortet)?", IST = "(?:ist|sind|wurde|wurden|wird|was ist mit|was wurde aus|wie steht es (?:um|mit)|wie ist der stand (?:von|bei))";
const PSA = "psa|schutzausrüstung|schutzkleidung|arbeitskleidung|warnkleidung|ausrüstung|kleidung|sicherheitskleidung|schuhe";
/** Ce qui est À LUI, dit comme sur un chantier (MA-1, 24.12) : ces phrases répondaient avec un manuel ou « gehört nicht zu deinem Bereich ». */
const meins = ({ B: b, Z, ZEIT }, B = (q, n) => b(`(?:${q})`, n)) => [
  B(`${IST} meine[rn]? (?:krankmeldung|krankschreibung|krankenschein)${DA}`, Z("ma-f26", "krank")),
  B(`${IST} mein(?:e[rn]?)? (?:antrag|anträge|anfragen?)${DA}|(?:habe|hab) ich (?:offene )?anträge(?: offen)?|welche anträge (?:habe ich|sind offen)(?: gestellt| offen)?`, Z("ma-f26")),
  B(`${IST} mein(?:e[rmn]?)? (?:tankgeld|tankanfragen?|spritgeld|kraftstoff-?anfragen?|geld (?:für|zum) (?:den |das )?(?:tanken|sprit|diesel))${DA}|(?:wann|wo) (?:kommt|bekomme ich|kriege ich|ist) (?:mein|das) (?:tankgeld|spritgeld)`, Z("ma-f27")),
  B(`${IST} mein(?:e[mn]?)? tankbelege?(?: schon| noch| jetzt)*(?: genehmigt| angenommen| angekommen| geprüft| da| durch)|wo (?:ist|sind) meine? tankbelege?`, Z("ma-f27")),
  B(`(?:wie ?viel|wie hoch|was)(?: ist| bekomme| kriege| bekomm| krieg| gibt| gibt es)?(?: ich)?(?: mein| der| den| an| als)?(?: geld)? (?:feiertagszuschlag|feiertagsgeld|feiertagszulage)(?: bekomme| kriege| habe)?(?: ich)?${ZEIT}|(?:habe|bekomme|kriege|hab|bekomm|krieg) ich${ZEIT}(?: einen| den)? feiertagszuschlag(?: bekommen)?${ZEIT}`, Z("ma-f43", "$1$2$3")),
  B("wann (?:ist|beginnt|habe ich|startet)(?: denn)? mein(?:en)? nächste[rn]? urlaub", Z("ma-f6")),
  B("(?!.*(?:augen|bauen)).*(?:schwarzen? brett|schwarzes brett|neues am brett).*", Z("ma-f90", "brettma")),
  B("(?:wird|ist)(?: mir| uns)?(?: die| eine| meine)? pause(?: immer| automatisch| auch)* abgezogen", Z("ma-f90", "pausenabzug")),
  B(`(?:wie lange|wie oft|wie viele tage) (?:war|bin) ich(?: \\S+){0,3} krank(?: gewesen| geschrieben)?`, Z("ma-f42", "$&")),
  B("(?:bis wann|wann|wie lange) (?:muss|soll|kann|habe) ich(?: noch)?(?: zeit)? (?:die |meine |den |das |für die |für das )?(?:krankmeldung|krankschreibung|krankenschein|attest|bescheinigung|au)(?: vom arzt)?(?: im büro| spätestens)?(?: abgeben| einreichen| schicken| zu schicken| abzugeben)?", Z("ma-f90", "attestfrist")),
  B(`(?:welche|wie viele|was für) (?:arbeits)?(?:kollegen|leute|mitarbeiter) (?:sind|arbeiten|kommen|haben)${ZEIT}(?: mit mir| bei mir| dabei)${ZEIT}(?: (?:auf|an|in) (?:der|meiner|dem|derselben|der gleichen) (?:baustelle|schicht|team))?(?: schicht| dabei)?`, Z("ma-f17", "$1$2")),
  B(`(?:wann|wo) (?:ist|habe ich|hab ich|findet)(?: denn)? (?:meine?|die|eine)? ?(?:nächste )?(?:schulung|unterweisung|fortbildung|lehrgang)(?: statt)?|(?:habe|hab|muss) ich${ZEIT}(?: bald| noch)*(?: eine| zur| zu einer) (?:schulung|unterweisung|fortbildung|lehrgang)|welche schulungen (?:kommen|stehen an)`, Z("ma-f28")),
  B("(?:bis wann|wie lange|wann) (?:geht|läuft|gilt|endet)(?: denn)? mein (?:arbeits)?vertrag(?: noch| ab| aus)?|was steht in meinem (?:arbeits)?vertrag|ist mein (?:arbeits)?vertrag befristet", Z("ma-f90", "vertragma")),
  B(`(?:welche|was für|was an) (?:eine? )?(?:${PSA})(?: und (?:${PSA}))? (?:brauche|brauch|benötige|muss|soll|trage)(?: ich| wir)?${ZEIT}(?: für (?:die|meine) (?:schicht|baustelle|arbeit))?(?: alles)?(?: tragen| anziehen| mitnehmen| mitbringen| haben| bereitlegen| dabeihaben)?${ZEIT}`, Z("ma-f29", "$1$2")),
  B(`was (?:muss|soll) ich${ZEIT}(?: alles)?(?: zur (?:schicht|arbeit|baustelle)| auf die baustelle| für (?:die|meine) schicht)? (?:mitnehmen|mitbringen|anziehen|bereitlegen|dabeihaben|einpacken)|was (?:brauche|brauch) ich${ZEIT}(?: alles)? (?:für|zur|auf) (?:die |der |meine |meiner )?(?:schicht|arbeit|baustelle)${ZEIT}`, Z("ma-f29", "$1$2$3")),
  B("(?:habe|hab) ich (?:schon |noch )?(?:meine?|eine?) (?:psa|schutzausrüstung|schutzkleidung|arbeitskleidung|warnkleidung|warnweste|helm|stiefel|sicherheitsschuhe)(?: schon)?(?: bekommen| erhalten| gekriegt)?|welche (?:schuhgröße|größe|kleidergröße)(?: habe ich| hab ich| steht)?(?: bei mir| für mich)?(?: eingetragen| angegeben)?", Z("ma-f23")),
  B(`(?:wann|um wie viel uhr) (?:habe|hab|mache|ist|bin) (?:ich)?${ZEIT}(?: ich)? (?:feierabend|schluss|fertig|schichtende)`, Z("ma-f1", "$1")),
  B(`wo (?:steige|holt|sammelt|nimmt|steigt)(?: ich| mich)?(?: der| die)?(?: fahrer| kollege| bus)?(?: mich)?${ZEIT} (?:ein|ab|mit|auf)`, Z("ma-f2", "$1")),
];
export const maMehr = ({ B, Z, ZEIT, NACHWEIS = "(?:lns?|leistungsnachweise?)", AUTO = "(?:auto|wagen|fahrzeug|bus|transporter)" }) => [...meins({ B, Z, ZEIT }), ...smartMa({ B, Z }), ...freiMa({ B, Z, ZEIT }),
  B(`was (?:muss|soll|kann) ich${ZEIT}(?: noch| alles)* (?:machen|tun|erledigen)(?: in (?:der |dieser )?app)?${ZEIT}`, Z("ma-f24")),
  B(`(?:muss|soll) ich${ZEIT}(?: noch)? (?:etwas|was|irgendwas|irgendetwas) (?:machen|tun|erledigen)`, Z("ma-f24")),
  B("(?:was|ist(?: noch)? (?:etwas|was)) (?:ist |bei mir |für mich |von mir )*(?:heute |noch |alles )*(?:offen|zu tun|fällig|unerledigt)(?: bei mir| für mich)?", Z("ma-f24")),
  B("(?:habe|hab) ich(?: heute)?(?: noch)? (?:etwas|was|aufgaben) (?:offen|zu tun|zu erledigen|vergessen)|welche aufgaben habe ich(?: noch| heute)*|(?:habe|hab) ich(?: heute| noch)* aufgaben|(?:habe|hab) ich (?:etwas|was) vergessen", Z("ma-f24")),
  B(`was (?:mache|arbeite|habe) ich${ZEIT}(?: noch)?`, Z("ma-f1", "$1")),
  B(`(?:was steht|steht (?:etwas|was))${ZEIT}(?: für mich| bei mir)? an${ZEIT}`, Z("ma-f1", "$1$2")),
  B(`(?:wie sieht|zeig(?: mir)?|wie ist) mein (?:plan|dienstplan|arbeitsplan|woche)${ZEIT}(?: aus)?`, Z("ma-f1", "$1")),
  B(`(?:wer ist|wie heißt)${ZEIT} (?:mein|der|unser) (?:chef|boss|vorgesetzter?|polier|bauleiter|verantwortliche|einsatzleiter|leiter|ansprechpartner)(?: (?:auf|an|in|bei) (?:der|meiner|dieser) (?:baustelle|schicht))${ZEIT}`, Z("ma-f20", "$1$2 ansprechpartner")),
  B(`(?:wo|wann|welcher|wie) ist${ZEIT}(?: mein| der| unser)? (?:treffpunkt|einstieg|abfahrtsort|sammelpunkt)${ZEIT}`, Z("ma-f2", "$1$2")),
  B(`wo (?:treffen wir uns|werde ich abgeholt|steige ich ein)${ZEIT}`, Z("ma-f2", "$1")),
  B(`(?:mit )?(?:welche[mns]?|was für ein(?:em)?) ${AUTO} (?:fahre|fahren|nehme|nehmen|bekomme|benutze) (?:ich|wir)${ZEIT}`, Z("ma-f8", "auto$1")),
  B(`(?:mit )?welche[mns]? ${AUTO} (?:ist|holt|kommt|fährt)(?: mich)?${ZEIT}(?: für mich| zu mir)?(?: ab)?`, Z("ma-f8", "auto$1")),
  B(`(?:wann|um wie viel uhr) (?:muss|müssen|soll|sollen|fahre|fahren) (?:ich|wir)${ZEIT}(?: zu ?hause| von zu ?hause| daheim)? (?:los|losfahren|abfahren|ab|weg|wegfahren|raus|losgehen|weggehen)${ZEIT}`, Z("ma-f8", "abfahrt$1$2")),
  B(`(?:wann|um wie viel uhr) (?:ist|sind|geht|fährt|fahren|holt)(?: wir| es| das ${AUTO}| der bus| man)?${ZEIT}(?: die| meine)?(?: abfahrt| ab| los| mich ab)${ZEIT}`, Z("ma-f8", "abfahrt$1$2")),
  B("(?:wen|wem) (?:rufe|muss|soll|kann|sage|schreibe|informiere|melde) ich(?: an| anrufen| bescheid| es)?,? (?:wenn|falls|weil|bei) .+", Z("ma-f22")),
  B("(?:ich (?:komme|bin|werde) (?:zu spät|später|verspätet).*|was mache ich,? wenn ich (?:zu spät|mich verspäte|später|den bus|nicht pünktlich).*|wen (?:rufe|kann|soll) ich .*(?:verspät|zu spät).*)", Z("ma-f22")),
  B(`(?:wo (?:ist|sind|bleibt)|was ist mit|wie steht es (?:um|mit)|ist|sind|welche[rs]?|fehlt|fehlen|habe ich|hab ich|muss ich|wann muss ich)(?: noch| schon| alle| mir| von mir)*(?: mein(?:e[nmr]?)?| ein| einen| den| der| die)? ?${NACHWEIS}${ZEIT}(?:(?: von mir| noch| schon| da| abgegeben| abgeben| geprüft| angekommen| hochgeladen| hochladen| abgelehnt| angenommen| okay| ok| fehlt| fehlen| offen)*)${ZEIT}`, Z("ma-f25", "$1$2")),
];
