// JOSAN · WIE EIN MITARBEITER FRAGT (S1, 24.12.2026 ; clé josan:zwilling_eins_1223). Vor den Listen von gesprochen.js gelesen, nur für ihn. PUR.
import { freiMa } from "./gesprochenFrei1224.js"; import { smartMa } from "./gesprochenSmart1224.js";
export const maMehr = ({ B, Z, ZEIT, NACHWEIS = "(?:lns?|leistungsnachweise?)", AUTO = "(?:auto|wagen|fahrzeug|bus|transporter)" }) => [...smartMa({ B, Z }), ...freiMa({ B, Z, ZEIT }),
  B(`was (?:muss|soll|kann) ich${ZEIT}(?: noch| alles)* (?:machen|tun|erledigen)${ZEIT}`, Z("ma-f24")),
  B(`(?:muss|soll) ich${ZEIT}(?: noch)? (?:etwas|was|irgendwas|irgendetwas) (?:machen|tun|erledigen)`, Z("ma-f24")),
  B("(?:was|ist(?: noch)? (?:etwas|was)) (?:ist |bei mir |für mich |von mir )*(?:heute |noch |alles )*(?:offen|zu tun|fällig|unerledigt)(?: bei mir| für mich)?", Z("ma-f24")),
  B("(?:habe|hab) ich(?: heute)?(?: noch)? (?:etwas|was|aufgaben) (?:offen|zu tun|zu erledigen|vergessen)|welche aufgaben habe ich(?: noch| heute)*|(?:habe|hab) ich(?: heute| noch)* aufgaben|(?:habe|hab) ich (?:etwas|was) vergessen", Z("ma-f24")),
  B(`was (?:mache|arbeite|habe) ich${ZEIT}(?: noch)?`, Z("ma-f1", "$1")),
  B(`(?:was steht|steht (?:etwas|was))${ZEIT}(?: für mich| bei mir)? an${ZEIT}`, Z("ma-f1", "$1$2")),
  B(`(?:wie sieht|zeig(?: mir)?|wie ist) mein (?:plan|dienstplan|arbeitsplan|woche)${ZEIT}(?: aus)?`, Z("ma-f1", "$1")),
  B(`(?:wer ist|wie heißt)${ZEIT} (?:mein|der|unser) (?:chef|boss|vorgesetzter?|polier|bauleiter|verantwortliche|einsatzleiter|leiter|ansprechpartner)(?: (?:auf|an|in|bei) (?:der|meiner|dieser) (?:baustelle|schicht))${ZEIT}`, Z("ma-f20", "$1$2 ansprechpartner")),
  B(`(?:mit )?(?:welche[mns]?|was für ein(?:em)?) ${AUTO} (?:fahre|fahren|nehme|nehmen|bekomme|benutze) (?:ich|wir)${ZEIT}`, Z("ma-f8", "auto$1")),
  B(`(?:mit )?welche[mns]? ${AUTO} (?:ist|holt|kommt|fährt)(?: mich)?${ZEIT}(?: für mich| zu mir)?(?: ab)?`, Z("ma-f8", "auto$1")),
  B(`(?:wann|um wie viel uhr) (?:muss|müssen|soll|sollen|fahre|fahren) (?:ich|wir)${ZEIT}(?: zu ?hause| von zu ?hause| daheim)? (?:los|losfahren|abfahren|ab|weg|wegfahren|raus|losgehen|weggehen)${ZEIT}`, Z("ma-f8", "abfahrt$1$2")),
  B(`(?:wann|um wie viel uhr) (?:ist|sind|geht|fährt|fahren|holt)(?: wir| es| das ${AUTO}| der bus| man)?${ZEIT}(?: die| meine)?(?: abfahrt| ab| los| mich ab)${ZEIT}`, Z("ma-f8", "abfahrt$1$2")),
  B("(?:wen|wem) (?:rufe|muss|soll|kann|sage|schreibe|informiere|melde) ich(?: an| anrufen| bescheid| es)?,? (?:wenn|falls|weil|bei) .+", Z("ma-f22")),
  B("(?:ich (?:komme|bin|werde) (?:zu spät|später|verspätet).*|was mache ich,? wenn ich (?:zu spät|mich verspäte|später|den bus|nicht pünktlich).*|wen (?:rufe|kann|soll) ich .*(?:verspät|zu spät).*)", Z("ma-f22")),
  B(`(?:wo (?:ist|sind|bleibt)|was ist mit|wie steht es (?:um|mit)|ist|sind|welche[rs]?|fehlt|fehlen|habe ich|hab ich|muss ich|wann muss ich)(?: noch| schon| alle| mir| von mir)*(?: mein(?:e[nmr]?)?| ein| einen| den| der| die)? ?${NACHWEIS}${ZEIT}(?:(?: von mir| noch| schon| da| abgegeben| abgeben| geprüft| angekommen| hochgeladen| hochladen| abgelehnt| angenommen| okay| ok| fehlt| fehlen| offen)*)${ZEIT}`, Z("ma-f25", "$1$2")),
];
