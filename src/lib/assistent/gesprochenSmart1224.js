// JOSAN · DIE SÄTZE VON SMART (S1, 24.12.2026 ; ordre du Chef : alles, was Smart kann, muss man Josan sagen können). PUR.
import { GLOSSAR_MA } from "./wissen/fragen/leser/mitarbeiter.js";
// Jede Regel trifft den ganzen Satz. Ziel : ein Leser von leser/smart.js, oder ein Satz, den Josan schon kennt. Die Sätze der Lage selbst stehen in planspielFassung/josan/frage.js (LIEGT).
const ganz = (F) => (quelle, ...rest) => F(`(?:${quelle})`, ...rest);
const klein = (t) => String(t || "").toLowerCase().replace(/[()]/g, "").trim();
/** Der gefangene Name ist eine Person der Liste : sonst antwortet, wer bisher geantwortet hat. */
const istMensch = (wort, { leute = [] } = {}) => { const w = klein(wort); return !!w && leute.some((o) => { const n = klein(o); return n === w || n.split(/\s+/).includes(w); }); };
/** Fachwörter der Bahn, die im Wochenplan stehen und im Glossar des Handbuchs fehlen (Z0 : « Was bedeutet Betra? »). */
export const FACH_WORTE = Object.freeze({
  Betra: "die Betriebs- und Bauanweisung der Bahn. Sie regelt, wann und wie am Gleis gearbeitet wird. Im Wochenplan steht sie am Tag der Baustelle.",
  SiPla: "der Sicherungsplan. Er legt fest, wie die Arbeitsstelle gesichert wird. Im Wochenplan steht er am Tag der Baustelle.",
  Sperrpause: "die Zeit, in der das Gleis für die Arbeit gesperrt ist.",
});
const imGlossar = (wort) => { const w = klein(wort); return !!w && (/^(?:h?büp|h?buep|sas|hib|sakra|sipo)$/u.test(w) || [...Object.keys(GLOSSAR_MA), ...Object.keys(FACH_WORTE)].some((k) => klein(k) === w || klein(k).split(" ").includes(w))); };
/** Der gefangene Name ist eine Baustelle des Plans : sonst antwortet, wer bisher geantwortet hat. */
const istOrt = (wort, { orte = [] } = {}) => { const w = klein(wort); return !!w && orte.some((o) => { const n = klein(o); return n === w || n.startsWith(`${w} `) || n.split(/\s+/).includes(w); }); };   // « Musterstadt » meint « Musterstadt Gbf », wie überall bei Wily
const OHNE_MACHBAR = ["teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "unterkunft", "fahrgemeinschaft", "qm"];
const ABT = "(?:verwaltung|einsatzleitung|einsatzleiter|dispo|disposition|lohnbuchhaltung|lohn|lohnbüro|büro|geschäftsführung|chefin|chef|fuhrpark|materialwirtschaft|material|lager|qualitätsmanagement|qm|teamleitung|teamleiter|unterkunft|kraftstoff|fahrgemeinschaft|statistik|statistiker|projektmanager|projektmanagement|administration|ln-management)";
export const smartSaetze = ({ B: b, Z }, B = ganz(b)) => [
  // Dossier
  B(`welche dossiers (?:sind|gibt es|haben wir|habe ich)(?: gerade| noch| schon)*( offen| aufgeschoben| erledigt| abgeschlossen)?|wie viele dossiers (?:sind|gibt es|haben wir|habe ich)(?: gerade| noch| schon)*( offen| aufgeschoben| erledigt| abgeschlossen)?`, Z("sm-f1", "$1$2")),
  B(`(?:zeig|zeige|öffne|offene)(?: mir)?(?: bitte)?(?: die| meine| alle| unsere)?( offenen| aufgeschobenen| erledigten)? dossiers`, Z("sm-f1", "$1")),
  B(`(?:leg|lege|eröffne|mach|mache|erstell|erstelle)(?: mir)?(?: bitte)? ein(?: neues)? dossier(?: .+)?|wie (?:leg|lege|eröffne|mache|erstelle|öffne|bekomme) ich ein(?: neues)? dossier(?: an| auf)?|wie (?:legt|eröffnet|macht|erstellt) man ein(?: neues)? dossier(?: an| auf)?|kann ich ein(?: neues)? dossier (?:anlegen|eröffnen|erstellen)`, Z("sm-f7", "dossieranlegen")),
  // Wörterbuch
  B(`welche (?:wörter|worte|begriffe|abkürzungen|spitznamen) kennst du|(?:zeig|zeige|öffne|offene)(?: mir)?(?: bitte)? (?:das|unser) wörterbuch(?: der firma)?|was steht im wörterbuch(?: der firma)?`, Z("sm-f2", "")),
  B(`(?:merk|merke) dir(?: bitte)? (?:das wort|den namen|die abkürzung|den begriff) .+|(?:nimm|trag|trage|schreib|schreibe) .+ (?:ins|in das) wörterbuch(?: auf| ein)?`, Z("sm-f7", "wortmerken")),
  // Daueraufträge
  B(`welche daueraufträge (?:laufen|gibt es|habe ich|sind aktiv|sind fällig)(?: gerade| noch| heute)*|(?:zeig|zeige|öffne|offene)(?: mir)?(?: bitte)?(?: die| meine)? daueraufträge|habe ich(?: gerade| noch)?(?: einen)? dauerauftr(?:ag|äge)|was (?:machst|tust|erledigst) du(?: für mich)? (?:regelmäßig|jede woche|jeden tag)`, Z("sm-f3", "")),
  B(`(?:lösch|lösche|beende|stopp|stoppe|streich|streiche)(?: bitte)? (?:den|meinen|einen|alle|meine|die) dauerauftr(?:ag|äge)`, Z("sm-f3", "beenden")),
  // Gedächtnis
  B(`was habe ich(?: dich)? (?:zuletzt|vorhin|gestern|als letztes|eben|heute) gefragt|was war(?:en)? meine letzten? fragen?|(?:zeig|zeige|öffne|offene)(?: mir)?(?: bitte)?(?: den| meinen)? verlauf`, Z("sm-f4", "zuletzt")),
  B(`was hast du dir(?: für mich| von mir| über mich)? gemerkt|was weißt du(?: noch)? (?:über|von) mich|(?:zeig|zeige)(?: mir)?(?: bitte)? meine favoriten|worauf (?:achtest|passt) du(?: gerade)?(?: für mich)?(?: auf)?|woran (?:erinnerst|sollst) du mich(?: gerade| noch)?(?: erinnern)?`, Z("sm-f4", "gemerkt")),
  B(`vergiss(?: bitte)? alles|(?:lösch|lösche|leer|leere)(?: bitte)?(?: den| meinen)? verlauf`, Z("sm-f7", "vergessen")),
  B(`(?:merk|merke|speicher|speichere) dir(?: bitte)? (?:diese|die) frage|(?:merk|merke) dir das`, Z("sm-f7", "fragemerken")),
  // Staffelstab
  B(`wer ist(?: gerade| jetzt| heute| als nächstes)* dran|bei wem liegt (?:es|das|die sache)(?: gerade| jetzt)?|auf wen (?:warten wir|warte ich)(?: gerade| noch)?|wer hat(?: gerade)? den staffelstab`, Z("sm-f5", "dran")),
  B(`welche (?:anfragen|fragen|rückfragen) (?:sind|liegen|warten)(?: gerade| noch)? (?:bei|auf) (?:mir|mich)|wer wartet(?: gerade)? auf (?:mich|meine antwort)|was (?:haben|wollen) (?:die anderen|andere abteilungen|die anderen abteilungen)(?: von mir| mich gefragt)|hat mich jemand(?: etwas)? gefragt`, Z("sm-f5", "beimir")),
  B(`was hat (?:die |der |das )?(${ABT})(?: mir| uns)?(?: schon)? (?:geantwortet|gesagt|zurückgeschrieben|zurückgemeldet)|hat (?:die |der |das )?(${ABT})(?: mir| uns)?(?: schon)? (?:geantwortet|zurückgeschrieben)`, Z("sm-f5", "antwort $1$2")),
  B(`welche antworten (?:sind|habe ich)(?: schon)?(?: zurück| da| bekommen| gekommen| zurückgekommen)*|hat(?: schon)? jemand(?: auf meine fragen?)? geantwortet|was ist aus meine[nr] fragen? geworden`, Z("sm-f5", "antwort")),
  B(`(?:übergib|gib|reich|reiche)(?: bitte)? (?:die|das|diese|diesen|den) (?:sache|aufgabe|fall|vorgang|staffelstab|punkt)(?: weiter)? an .+`, Z("sm-f7", "uebergeben")),
  // KI
  B(`ist die ki(?: gerade| jetzt)? (?:an|aus|eingeschaltet|ausgeschaltet|aktiv|aktiviert)|(?:läuft|arbeitet) die ki(?: gerade)?|(?:nutzt|benutzt|verwendest) du(?: gerade)? (?:eine |die )?ki|arbeitest du mit(?: einer| der)? ki|bist du(?: eine)? ki`, Z("sm-f6", "")),
  B(`(?:schalt|schalte|mach|mache|stell|stelle)(?: bitte)? die ki (?:aus|an|ein|ab)|ki (?:aus|an|ein)(?:schalten)?`, Z("sm-f6", "schalten")),
  // Radar und Audit-Probe
  B(`(?:zeig|zeige|öffne|offene)(?: mir)?(?: bitte)? (?:den|unseren)(?: compliance)?[ -]?radar|wie steht(?: der| unser)(?: compliance)?[ -]?radar|wie (?:gut )?sind wir(?: für ein audit| für das audit)? (?:gedeckt|abgedeckt|vorbereitet)`, Z("sm-f16", "")),
  B(`(?:zeig|zeige|öffne|offene|geh zu|wo ist)(?: mir)?(?: bitte)? (?:die|der|den|unsere)?(?: letzten?)? ?audit[ -]?proben?|(?:wie war|wie lief|was ergab|was sagt)(?: die| unsere)?(?: letzte)? audit[ -]?probe|(?:welche|gibt es|wie stehen)(?: die)? audit[ -]?proben(?: gibt es| haben wir)?`, Z("sm-f16", "")),
  // Bilanz
  B(`hilft (?:josan|wily|willy)(?: uns)?(?: wirklich| überhaupt| etwas)?|was bringt(?: uns)? (?:josan|wily|willy)(?: uns)?(?: wirklich)?|(?:zeig|zeige|öffne|offene)(?: mir)?(?: bitte)? die bilanz(?: von josan| von wily| der woche)?|was hat (?:josan|wily|willy)(?: schon| bisher| uns)* (?:gebracht|geholfen|genützt)`, Z("wi-f7", "")),
  // Vorschau
  B(`was kommt(?: in der)? (nächsten?|kommenden?) woche(?: alles)? auf (?:mich|uns) zu|was erwartet (?:mich|uns)(?: in der)? (nächsten?|kommenden?) woche|was droht(?: mir| uns)?(?: in der)? (nächsten?|kommenden?) woche`, "Was droht nächste Woche"),
  B(`welche (?:risiken|gefahren|probleme) (?:siehst du|kommen auf uns zu|drohen)(?: gerade| diese woche| heute)*|was kann(?: diese woche| heute)? (?:schiefgehen|schief gehen)|wo(?:vor)? (?:muss|sollte) ich(?: diese woche| heute)? (?:aufpassen|mich hüten)`, "Was droht diese Woche"),
  // Herkunft
  B(`warum ist (?:diese|die) zahl so (?:hoch|niedrig|groß|klein)|woher (?:kommt|stammt|hast du) (?:diese|die) zahl|wie (?:kommst du|kommt josan|kommt ihr) auf (?:diese|die) zahl|stimmt (?:diese|die) zahl(?: überhaupt| wirklich)?|woraus ist (?:diese|die) zahl gerechnet`, Z("sm-f7", "herkunft")),
  // Verbunden
  B(`(?:zeig|zeige|sag)(?: mir)?(?: bitte)? alles (?:zu|über|von) (.+)|was hängt(?: alles)? (?:mit|an) (.+?) (?:zusammen|dran)|was ist(?: alles)? mit (.+?) verbunden|was gehört(?: alles)? zu (.+)`, Z("sm-f10", "〔$1$2$3$4〕")),
  // Auftragsbuch
  B(`was (?:ist|wurde)(?: heute)?(?: schon| alles)* erledigt(?: worden)?(?: heute)?|was hast du(?: heute)?(?: schon| alles)*(?: für mich)?(?: heute)? (?:erledigt|getan|gemacht|ausgeführt)|was hat (?:josan|wily|willy)(?: heute)?(?: schon| alles)*(?: für mich)? (?:erledigt|getan|gemacht|ausgeführt)`, Z("sm-f8", "")),
  B(`welche aufträge (?:sind|warten)(?: noch| gerade)*(?: offen| auf mein ja| auf mich)|was wartet(?: noch)? auf mein ja|(?:zeig|zeige|öffne|offene)(?: mir)?(?: bitte)? (?:das|mein) auftragsbuch`, Z("sm-f8", "offen")),
  // Fachbegriff : nur ein Wort aus dem Glossar, sonst antworten die Handbücher wie bisher
  [...B(`was (?:bedeutet|heißt)(?: das wort| die abkürzung| der begriff| eine?| der| die| das)? (.+?)(?: genau| eigentlich)?|was ist eine? (.+?)(?: genau| eigentlich)?`, Z("sm-f9", "$1$2")), imGlossar],
  // Einspringen ohne Namen : die offenen Posten des Tages und wer mit der Funktion frei ist
  B(`für welche posten kann((?: heute| morgen| übermorgen| am \\S+)?) jemand einspringen`, Z("plan-f32", "$1")),
  // Z0 (V5) : alles, was abläuft ; was zu einer Baustelle offen ist ; ein Betrag ohne Namen
  B(`was läuft(?: alles| bald| demnächst)*(?: in (?:den )?(?:nächsten |kommenden )?\\d+ tagen)?(?: alles)? ab|was läuft(?: alles)? (?:bald|demnächst|in (?:den )?(?:nächsten |kommenden )?\\d+ tagen) aus`, Z("sm-f11", "")),
  [...B(`was ist(?: noch| alles| gerade)* offen (?:zu|bei|für|auf|in) (?:der baustelle )?(.+)|was (?:blockiert|bremst|behindert|stoppt|hält)(?: gerade| noch)? (?:die baustelle |auf |in |bei )?(.+?)(?: auf)?`, Z("sm-f12", "〔$1$2〕")), istOrt],
  // S2 25.12 : « Was fehlt für Musterstadt? », « Was fehlt Max Muster noch? » meint die Baustelle und die Person, nicht die eigene Schicht (die Führung und das Projektmanagement haben dafür die Machbarkeit)
  [...B(`was fehlt(?: uns)?(?: noch)?(?: alles)? (?:für|in|bei|auf|an) (?:der baustelle )?(.+?)(?: noch)?(?: am \\S+| heute| morgen| diese woche)?(?: noch)?`, Z("sm-f12", "〔$1〕"), OHNE_MACHBAR.filter((d) => d !== "einsatzleiter")), istOrt],
  [...B(`was fehlt(?: uns)?(?: noch)?(?: alles)? (?:für|in|bei|an) (?:der baustelle )?(.+?)(?: noch)?(?: am \\S+| heute| morgen| diese woche)?(?: noch)?`, Z("sm-f12", "〔$1〕"), ["einsatzleiter"]), istOrt],   // « Was fehlt auf X? » : die offenen Posten im Plan
  [...B(`was fehlt(?: noch)? (?:bei |von |für )?(.+?)(?: noch)?`, Z("pers-f3", "〔$1〕"), ["master", "chefin", "verwaltung", "qm"]), istMensch],
  [...B(`was fehlt(?: noch)? (?:bei |von |für )?(.+?)(?: noch)?`, Z("sm-f10", "〔$1〕"), ["teamleiter", ...OHNE_MACHBAR.filter((d) => !/^(?:teamleiter|verwaltung|qm)$/.test(d)), "projektmanager"]), istMensch],
  B(`wie kommt (?:der|dieser|ein) betrag zustande|woher kommt (?:der|dieser) betrag|wie (?:ist|wurde) (?:der|dieser) betrag (?:gerechnet|berechnet)`, Z("sm-f7", "betrag")),
  // Z0 (V5), zweite Hälfte : nicht zugeordnet ; beim letzten Mal ; die Fälle der Unterkunft ohne Urteil ; ein Monat, der anders war
  B(`was ist(?: noch| alles| gerade)*(?: nicht| keiner baustelle| noch keiner baustelle) zugeordnet|was hat(?: noch)? keine (?:zuordnung|baustelle)`, Z("sm-f13", "")),
  B(`was (?:lief|ging|war|ist)(?: beim| das)? (?:letzten|letzte|vorigen|vorige) mal (?:in|auf|bei) (.+?) (?:schief|falsch|schlecht|daneben|los)(?: gelaufen| gegangen)?|was (?:lief|ging) (?:in|auf|bei) (.+?)(?: beim letzten mal| zuletzt| letztes mal)? (?:schief|falsch|daneben)`, Z("sm-f14", "〔$1$2〕")),
  B(`was (?:lief|ging|war)(?: beim| das)? (?:letzten|letzte|vorigen|vorige) mal (?:schief|falsch|schlecht|daneben)`, Z("sm-f14", "")),
  B(`was fehlt(?: noch)? bei den(?: \\d+)?(?: offenen| unklaren)? fällen|welche fälle sind nicht beurteilbar|warum sind(?: die)?(?: \\d+)? fälle nicht beurteilbar|was fehlt(?: noch)? (?:für|bei) (?:die|der) (?:prüfung|beurteilung) der unterkunft`, Z("sm-f15", "")),
  B(`was (?:war|ist|lief)(?: (?:im|in) (\\S+))? anders(?: gewesen| als sonst)?`, "Prüfe den Monat $1 und sag mir, was auffällt", ["lohn"]),
  B(`was (?:war|ist|lief)(?: (?:im|in) (\\S+))? anders(?: gewesen| als sonst)?`, Z("wi-f3", "$1"), ["chefin", "statistiker", "master"]),
  // freie Fragen der Verwaltung, die noch daneben gingen : ein Stück Schutzausrüstung, das jemandem fehlt ; Schulungen eines Zeitraums ; lückenhafte Akten
  B(`welche schulungen?(?: sind| ist| gibt es| stehen| laufen| finden| haben wir| kommen)?((?: im \\S+| in \\S+| nächsten monat| diesen monat| nächste woche| diese woche| \\S+ \\d{4}))(?: statt| an| geplant| eingetragen)*`, Z("pers-f8", "$1")),
  // Recht 6 (Chef, 18:44) : die Verwaltung liest die fehlenden Nachweise ohne Gesundheit ; die anderen wie bisher
  B(`bei wem (?:fehlen|fehlt)(?: noch)? (?:dokumente|unterlagen|papiere)|wem fehlen(?: noch)? (?:dokumente|unterlagen|papiere)`, Z("pers-f2", "dokumente personal"), ["verwaltung"]),
  B(`bei wem (?:fehlen|fehlt)(?: noch)? (?:dokumente|unterlagen|papiere)|wem fehlen(?: noch)? (?:dokumente|unterlagen|papiere)`, Z("pers-f2")),
  // der Satz, den ein Dauerauftrag später allein stellt (« Sag mir jeden Abend, was morgen ansteht »)
  B(`zeig mir,? was (morgen|heute) ansteht|was (morgen|heute) ansteht`, "Wer arbeitet $1$2"),   // wie « Was steht morgen an? » (gesprochen.js)
  // Sätze, die bei einem Leser landeten, den das Profil nicht hat : die Frage gehört zum eigenen Bildschirm
  [...B(`welche (?:dokumente|unterlagen|papiere) (?:fehlen|fehlt)(?: noch)? (?:bei|von|für) (.+)`, Z("pers-f2", "dokumente personal 〔$1〕"), ["verwaltung"]), istMensch],   // Recht 6 : ohne Gesundheit
  [...B(`welche (?:dokumente|unterlagen|papiere) (?:fehlen|fehlt)(?: noch)? (?:bei|von|für) (.+)`, Z("pers-f3", "〔$1〕"), ["chefin", "master"]), istMensch],
  B(`wer braucht(?: bald| wieder| noch)? eine(?: neue)? (?:unterweisung|schulung|auffrischung)|bei wem (?:läuft|ist) (?:die|eine) (?:unterweisung|schulung) (?:ab|abgelaufen)`, Z("pers-f8"), ["verwaltung"]),
  B(`wie viel (?:haben wir|wurde)((?: \\S+){0,3}?) (?:ausgegeben|bezahlt)`, "Wie viel hat der Kraftstoff$1 gekostet", ["kraftstoff"]),
  // « Miete » : das Haus, wo das Profil die Unterkünfte sieht ; sonst das gemietete Material (Recht 9 des Chefs : der Statistiker sieht diese Preise)
  ...[[Z("unt-f10", ""), ["unterkunft", "verwaltung", "chefin", "master", "einsatzleiter", "teamleiter"]], [Z("wi-f17", ""), ["statistiker", "material", "lohn"]]].map(([ziel, wer]) =>
    B(`(?:welche|was für|wie hoch sind|zeig mir|zeige mir|wie sind)(?: die| alle| unsere)? mietpreise(?: haben wir| gibt es| zahlen wir| für das material)?|was (?:kostet|kosten|zahlen wir für)(?: uns)?(?: die| unsere)? mieten?(?: insgesamt| gerade)?`, ziel, wer)),
  // Ziele, Aufschub, Plan, Hilfe
  B(`welche ziele (?:sind|liegen|stehen)(?: gerade| diese woche| noch)* (?:unter soll|offen|nicht erreicht|in gefahr|verfehlt|rot)|wo (?:liegen|sind|stehen) wir unter soll|welche ziele haben wir(?: diese woche)?(?: noch)?(?: nicht)?(?: erreicht)?`, Z("koo-f6", "")),
  B(`(?:verschieb|verschiebe|leg|lege)(?: bitte)? (?:die|das|den) (?:erste|oberste|dringendste|nächste|letzte)[nrs]? (?:sache|punkt|fall|eintrag|hinweis)(?: in der lage)? auf (?:morgen|später|übermorgen|nächste woche)`, Z("sm-f7", "spaeter")),
  B(`was kann ich(?: dich| hier| josan| wily)?(?: alles)? fragen|was (?:darf|soll) ich dich fragen|wobei (?:kannst|hilfst) du(?: mir)?(?: helfen)?|wozu bist du(?: da| gut)`, "Was kannst du für mich tun"),
];
/** Mitarbeiter : was es auf seinem Telefon von Smart gibt. */
export const smartMa = ({ B: b, Z }, B = ganz(b)) => [
  B(`welche daueraufträge (?:laufen|gibt es|habe ich)(?: gerade| noch)*|habe ich(?: einen)? dauerauftr(?:ag|äge)`, Z("ma-f91", "")),
  B(`was habe ich(?: dich)? (?:zuletzt|vorhin|gestern|als letztes|eben|heute) gefragt|was war(?:en)? meine letzten? fragen?`, Z("ma-f92", "zuletzt")),
  B(`was hast du dir(?: für mich| von mir| über mich)? gemerkt|was weißt du(?: noch)? (?:über|von) mich`, Z("ma-f92", "gemerkt")),
  B(`ist die ki(?: gerade| jetzt)? (?:an|aus|eingeschaltet|ausgeschaltet|aktiv)|bist du(?: eine)? ki|arbeitest du mit(?: einer| der)? ki`, Z("ma-f93", "")),
  B(`was kann ich(?: dich| hier)?(?: alles)? fragen|wobei (?:kannst|hilfst) du(?: mir)?(?: helfen)?`, "Was kannst du für mich tun"),
];
