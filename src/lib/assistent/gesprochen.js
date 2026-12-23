// ============================================================
//  JOSAN · GESPROCHENES DEUTSCH (S1-FRAGEN, 23.12.2026, clé josan:zwilling_eins_1223 : l'appelant la lit). PUR.
//  « wer hat noch nich zugesagt », « ham wir », « wer is morgen in beispielh. » : la grammaire lit l'allemand écrit. Ici, et seulement ici, la phrase parlée devient la phrase écrite.
//   · un mot n'est changé que s'il n'a qu'un sens ; une phrase d'une autre langue reste telle quelle (« Who is sick? ») ;
//   · un lieu ou un nom abrégé devient le mot entier seulement si un seul mot de la maison commence ainsi : jamais deviné ;
//   · la bulle montre toujours la phrase de la personne, jamais celle-ci.
// ============================================================
import { normalisieren } from "./lesehilfe.js";

const flach = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss"));
const WORTE = Object.freeze({
  nich: "nicht", ned: "nicht", net: "nicht", nichtmehr: "nicht mehr", nix: "nichts", is: "ist", isn: "ist ein", hab: "habe", ham: "haben", hamm: "haben", hamwa: "haben wir", hamma: "haben wir", hamse: "haben sie", hamn: "haben",
  grad: "gerade", heut: "heute", morgn: "morgen", ubermorgn: "übermorgen", jetz: "jetzt", jez: "jetzt", aufm: "auf dem", aufn: "auf den", mitm: "mit dem", furn: "für den", beim: "beim", inner: "in der", vonner: "von der",
  gibts: "gibt es", isses: "ist es", wers: "wer es", wieviele: "wie viele", wieviel: "wie viel", offn: "offen", offne: "offene", fehln: "fehlen", fehlnd: "fehlend", arbeitn: "arbeiten", stundn: "stunden", schichtn: "Schichten", rechnungn: "Rechnungen", leistungsnachweisse: "Leistungsnachweise",
  schafft: "arbeitet", malocht: "arbeitet", ackert: "arbeitet", kreuzt: "kreuzt", autos: "Autos", sprit: "Sprit", nochn: "noch ein", werd: "werde", konnt: "könnte", mussn: "müssen", mussen: "müssen", kriegn: "kriegen", zugesacht: "zugesagt", bezalt: "bezahlt", besezt: "besetzt",
});
const DEUTSCH = /(^| )(wer|wen|wem|was|wo|wie|wieviele?|welche[rsmn]?|wann|warum|wieso|hat|haben|ham|hamwa|hab|fehlt|fehln|gibt|gibts|gab|gabs|kann|muss|sind|nich|nicht|noch|kein|keine[nr]?|der|die|das|ist|und)( |$)/;
const FREMD = /(^| )(who|which|how|the|are|does|qui|quoi|est|les|kim|kto|jest|cine|este)( |$)/;
const ORT_VOR = new Set(["in", "auf", "bei", "nach", "aus", "von", "zu", "richtung"]);

/** Le mot entier de la maison que cette abréviation commence, ou null (aucun, ou plusieurs). */
function ganz(kurz, namen) {
  const k = flach(kurz); if (k.length < 4) return null;
  const da = new Map(); for (const n of namen) for (const w of String(n || "").split(/[\s,/]+/)) { const f = flach(w); if (f === k) return null; if (f.length > k.length + 1 && f.startsWith(k)) da.set(f, w); }
  return da.size === 1 ? [...da.values()][0] : null;
}

/** Des tournures entières : la phrase de tous les jours → la question que la maison connaît. Le temps et les noms dits restent. */
const ZEIT = "(?:heute|gerade|jetzt|morgen|übermorgen|diese woche|nächste woche|am \\S+)";
const WENDUNGEN = [
  [/^was (?:kann|darf|können|dürfen) (?:ich|wir)(?: .*)? (?:abrechnen|in rechnung stellen|fakturieren)$/i, "Welche Baustellen haben noch keine Rechnung"],
  [/^wer hat (?:uns )?(?:noch )?(?:immer )?nicht (?:bezahlt|gezahlt|überwiesen)$/i, "Welche Rechnungen sind überfällig"],
  [/^(?:wie viel (?:verdiene|bekomme|kriege) ich(?: .*)?|(?:was|wie viel) habe ich(?: .*)? verdient|(?:warum|wieso) (?:habe|bekomme|kriege) ich(?: .*)? (?:weniger|mehr)(?: geld| lohn)?(?: bekommen| gekriegt| verdient)?(?: als .+)?)$/i, "Ist meine Lohnabrechnung da"],
  [/^was (?:mach|mache|machen|tu|tue|tun) (?:ich|wir)(?: denn| dann| jetzt)?,? wenn (?:der |die |herr |frau )?(.+?) (ausfällt|fehlt|krank wird|krank ist|nicht kommt)$/i, "Was passiert, wenn $1 $2"],
  [/^wie viele (?:leute|mann|mitarbeiter|personen|kollegen)(?: (?:habe ich|haben wir|sind))?(.*?) (?:dr[ae]u(?:ss|ß)en|unterwegs|im einsatz|auf (?:dem )?bau|auf (?:der )?arbeit)(.*)$/i, "Wer arbeitet$1$2"],
  [new RegExp(`^was (?:steht|liegt|ist)( ${ZEIT})(?: noch)?(?: so)? an$`, "i"), "Wer arbeitet$1"],
  [new RegExp(`^was ist( ${ZEIT}) los$`, "i"), "Wer arbeitet$1"],
];
/** Les questions du bureau (S1-FRAGEN, 23.12.) : chaque ligne était répondue à côté. Troisième case : seulement pour ces profils, le même mot n'y a qu'un sens. */
const WANN = "((?: (?:heute|morgen|übermorgen|gestern|diese woche|nächste woche|letzte woche|diesen monat|nächsten monat|am \\S+))?)", NOCH = "(?: (?:noch|gerade|jetzt|schon|immer))*";
const B = (quelle, neu, nur = null) => [new RegExp(`^${quelle}$`, "i"), neu, nur];
const GELD = null;   // chez tout le bureau : sans le droit, la réponse est le refus, jamais un texte à côté ; le droit se vérifie dans la question (darfLohnGeld)
const BUERO = [
  // Lohn
  B(`welche (?:ist-?)?(?:zeiten|stunden)(?: sind)?${WANN}${NOCH} (?:nicht|un)[- ]?(?:geprüft|entschieden|freigegeben)`, "Welche Ist-Zeiten fehlen noch$1"),
  B(`(?:bei wem|wo) (?:weicht|weichen) (?:die )?(?:zeit|zeiten|stunden|ist-zeit|ist-zeiten)${WANN} vom plan ab`, "Welche Ist-Zeit weicht vom Plan ab$1"),
  B("(?:bei wem|wo) (?:stimmt|stimmen|passt|passen) die (?:zeit|zeiten|stunden)(?: noch)? nicht", "Welche Ist-Zeit weicht vom Plan ab"),
  B("wie viele (?:leute|mann|kollegen) (?:haben wir|sind wir|gibt es)(?: insgesamt| bei uns)?", "Wie viele Mitarbeiter haben wir"),
  B("(?:was|wie viel) (?:verdient|bekommt|kriegt) (.+?)(?: im monat| pro stunde| die stunde)?", "Wie hoch ist der Lohn von $1"),
  B(`(?:welche |bei wem sind )(?:zeiten|stunden|ist-zeiten)(?: sind)?${WANN}${NOCH} (?:offen|nicht genehmigt|nicht bestätigt)`, "Welche Ist-Zeiten fehlen noch$1", ["lohn"]),
  B("(?:wer hat|bei wem fehlt|wem fehlt)(?: noch)? (?:keinen|der|ein|den)? ?(?:nachweis|stundennachweis|lohnnachweis)(?: bekommen| erhalten)?", "Für wen fehlt der Stundennachweis", ["lohn"]),
  B("(?:was hält uns auf|was fehlt noch|warum können wir nicht abschließen|können wir (?:den monat )?(?:abschließen|zumachen|schließen)|ist der monat fertig|sind wir fertig)", "Was blockiert den Abschluss des Monats", ["lohn"]),
  B(`welche (?:zeiten|stunden) muss ich${WANN}${NOCH} (?:prüfen|freigeben|entscheiden)`, "Welche Ist-Zeiten fehlen noch$1", ["lohn"]),
  B(`wer hat${WANN} (?:nachts|in der nacht) gearbeitet${WANN}`, "Wie viele Nächte gab es$1$2", ["lohn"]),
  B("was fällt(?: (?:im|in) (\\S+))? auf", "Prüfe den Monat $1 und sag mir, was auffällt", ["lohn"]),
  B("ist der (?:monat )?(\\S+)(?: schon)? (?:geschlossen|abgeschlossen|zu)", "Was blockiert den Abschluss im $1", ["lohn"]),
  B("(?:welche|gibt es)(?: lohn-?)? ?(?:fragen|klärungen|fälle|klärfälle|rückfragen)(?: sind)?(?: noch)? (?:offen|ungeklärt)", "Welche Lohn-Klärungen sind offen", ["lohn"]),
  B("(?:warum|wieso) (?:hat|bekommt|kriegt|verdient) (.+?)((?: (?:diesen monat|letzten monat|im \\S+))?) (?:weniger|mehr)(?: geld| lohn)?(?: bekommen| gekriegt| verdient)?(?: als .+)?", "Warum ist der Lohn geändert von $1$2", GELD),
  B("(?:warum|wieso) (?:ist|hat sich) (?:der |die )?(?:lohn|betrag|abrechnung|auszahlung)(?: von)? (.+?)((?: (?:diesen monat|letzten monat|im \\S+))?) (?:geändert|anders|niedriger|höher|gesunken|gestiegen|weniger|mehr)", "Warum ist der Lohn geändert von $1$2", GELD),
  B("(?:wessen lohn|bei wem) (?:ist|fehlt)(?: der lohn| die freigabe| noch)*(?: noch)? ?(?:nicht freigegeben|nicht frei)?", "Wessen Lohn freigegeben, wer nicht", GELD),
  B("ist (?:der lohn|die abrechnung) von (.+?)(?: schon)? freigegeben", "Lohnfreigabe von $1", GELD),
  B("(?:was|wie viel) hat (.+?)((?: (?:diesen monat|letzten monat|im \\S+))?) (?:verdient|bekommen)", "Wie hoch ist der Lohn von $1$2", GELD),
  B("wer hat(?: noch)? (?:keinen stundensatz|keinen satz)", "Wem fehlt der Stundensatz", GELD),
  B("wie (?:hoch|viel) (?:ist|sind|macht) (?:die |der )?(?:lohnsumme|löhne|lohn insgesamt|gesamte lohn)(.*)", "Wie hoch ist die Lohnsumme$1", GELD),
  B("(?:welche|gibt es|wie viele)(?: noch)?(?: offene)? (?:abzüge|abzug)(?: .+)?", "Welcher Vorschuss ist offen", GELD),
  B("(?:welche|gibt es)(?: neue| offene)? (?:reklamationen|stunden-reklamationen|beschwerden)(?: sind| gibt es)?(?: noch)?(?: offen| neu)?", "Welche Stunden-Reklamation ist offen", ["lohn"]),
  B("(?:welche|wessen) stunden (?:sind|wurden|werden) reklamiert", "Welche Stunden-Reklamation ist offen"),
  // Kunden und Angebote
  B(`(?:wer|welcher) ist unser (?:größter|bester|wichtigster) (?:kunde|auftraggeber)${WANN}`, "Welcher Kunde hat$1 die meisten Aufträge"),
  B(`wie viele aufträge (?:hat|haben wir (?:von|für|bei)) (?!wir\\b)(.+?)${WANN}`, "Wie viele Aufträge je Kunde bei $1$2"),
  B(`(?:wie viele aufträge haben wir|welche kunden haben wir)${WANN}`, "Wie viele Aufträge je Kunde$1"),
  B(`für (?:welchen kunden|wen) arbeiten wir${WANN} am meisten`, "Welcher Kunde hat$1 die meisten Aufträge"),
  B(`(?:welcher|welche) (?:kunde|auftraggeber) (?:hat|bringt|gibt)(?: uns)?${WANN} (?:die |am )?meisten? (?:aufträge|arbeit)${WANN}`, "Welcher Kunde hat$1$2 die meisten Aufträge"),
  B("(?:gibt es|welche|haben wir)(?: neue| offene)? anfragen(?: vom kunden| von kunden| sind neu| sind offen)?", "Welche Projektanfrage ist neu", ["projektmanager"]),
  // Fuhrpark
  B("gab es(?: .+)? (?:einen )?(?:unfall|unfälle)(?: .+)?", "Welche Fahrzeug-Ereignisse sind offen", ["fuhrpark"]),
  B(`wer darf${WANN}(?: ein auto| autos)? fahren`, "Wer hat einen gültigen Führerschein"),
  B(`(?:welche |stehen |gibt es )?(?:reparatur|reparaturen)(?: stehen| sind| gibt es)?${WANN}${NOCH}(?: an| offen| fällig)?`, "Welche Fahrzeug-Ereignisse sind offen"),
  B(`welche[s]? (?:auto|autos|fahrzeug|fahrzeuge|wagen) (?:wird|werden|ist|sind)${WANN}${NOCH} nicht (?:benutzt|gebraucht|genutzt|im einsatz|vergeben)`, "Welche Fahrzeuge sind frei$1"),
  // Unterkunft
  B(`wer (?:zieht|ziehen|reist|reisen)${WANN}${NOCH} (?:aus|ab)`, "Welcher Auszug steht an$1"),
  B(`wer (?:zieht|ziehen|reist|reisen)${WANN}${NOCH} (?:ein|an)`, "Welcher Einzug steht an$1"),
  B(`wer kommt${WANN}${NOCH} an`, "Welcher Einzug steht an$1", ["unterkunft"]),
  B("welche verträge (?:laufen|enden)(?: bald| demnächst)?(?: aus| ab)?", "Welche Unterkunft endet bald", ["unterkunft"]),
  B("(?:bis )?wann (?:müssen|muss) (?:wir|man|ich) (?:aus|in) (?:der |dem |die |das )?(.+?) (?:raus|ausziehen|räumen)(?: sein)?", "Wann endet die Unterkunft $1"),
  B("(?:sind|haben) wir (?:irgendwo |ein haus )?überbelegt", "Welches Haus ist überbelegt"),
  B(`(?:haben|hat) (?:alle|jeder)(?: leute)? (?:in|auf|bei) (.+?) (?:ein bett|ein zimmer|einen schlafplatz)`, "Wo schlafen die Leute in $1"),
  B(`was kostet (?:die |das |der )?((?:pension|hotel|haus|wohnung|ferienwohnung|unterkunft) .+)`, "Was kostet die Unterkunft $1"),
  // Verwaltung
  B(`(?:bei wem|wem) (?:fehlt|fehlen)${NOCH} (?:ein |der |die )?(?:nachweis|nachweise|schein|scheine|pflicht-nachweis)`, "Wer ist nicht planbar"),
  B(`wer (?:braucht|muss)${NOCH} (?:eine |zur )?(?:neue )?(?:untersuchung|vorsorge)`, "Welche Untersuchung läuft ab"),
  B(`ist (?:der|die|das) (?:ausweis|nachweis|schein|sipo-schein|zertifikat)(?: von)? (.+?)${NOCH} gültig`, "Welche Nachweise von $1 laufen ab"),
  B(`welche (?:schulung|schulungen) (?:stehen|steht|sind|kommen|gibt es)${WANN}${NOCH}(?: an| geplant| offen)?`, "Welche Schulung endet wann"),
  B("welche (?:dokumente|scheine|unterlagen) (?:muss|soll) ich(?: noch)? prüfen", "Welche Dokumente sind noch nicht geprüft"),
  B("welche post (?:ist|liegt|gibt es)(?: noch| gerade)*(?: offen| da| neu)?", "Welcher Posteingang ist offen"),
  // Kraftstoff
  B("welche baustelle (?:braucht|verbraucht|frisst|hat) am meisten (?:sprit|diesel|benzin|kraftstoff)(?: verbraucht)?", "Welche Baustelle hat am meisten Kraftstoff gekostet"),
  B("wer hat (?:zu viel|auffällig viel) getankt", "Was ist beim Kraftstoff auffällig"),
  B("was hat (.+?) getankt", "Wie oft hat $1 getankt"),
  B("welche belege (?:muss|soll) ich(?: noch)? prüfen", "Welche Tankbelege muss ich prüfen", ["kraftstoff"]),
  B(`welche (?:anfragen|tankanfragen) (?:habe ich|haben wir|wurden|sind)${WANN}${NOCH} genehmigt(?: worden)?`, "Wer hat$1 getankt", ["kraftstoff"]),
  // Material
  B(`was muss${WANN} (?:raus|hinaus|mit)`, "Was geht$1 hinaus", ["material"]),
  B(`was ist${NOCH} nicht zurück(?:gekommen|gegeben)?`, "Was ist überfällig zurück", ["material"]),
  B("(?:was|welches (?:gerät|material)) (?:ist|sind) (?:kaputt|defekt|beschädigt)", "Welches Material ist defekt oder verloren", ["material"]),
  B("welche[s]? (?:gerät|geräte|material) (?:muss|müssen)(?: noch)? (?:geprüft|repariert) werden", "Welches Material ist defekt oder verloren"),
  B("(?:wer hat|was wurde|was ist) (?:etwas |material |ein gerät )?verloren(?: gegangen| worden)?", "Welches Material ist defekt oder verloren", ["material"]),
  B("(?:was|welches material) liegt(?: noch)? (?:auf|in|bei) (?:der )?(?:baustelle )?(.+)", "Wer hat das Material auf $1", ["material"]),
  B(`was (?:braucht|benötigt) (?:die baustelle )?(.+?)${WANN}(?: an material)?`, "Was geht$2 hinaus nach $1", ["material"]),
  B(`ist(?: für)?${WANN}${NOCH} alles (?:bereit|fertig|gepackt|da)`, "Welches Material fehlt$1", ["material"]),
  // Fahrgemeinschaft
  B(`wer hat${WANN}${NOCH} (?:keine (?:fahrt|mitfahrt|mitfahrgelegenheit)|kein auto|keinen fahrer)`, "Wer hat$1 keinen Platz im Auto", ["fahrgemeinschaft"]),
  B("(?:wo|in welchem auto|bei wem) (?:ist|sind|gibt es)(?: noch)? (?:ein |plätze |einen )?(?:platz|plätze)? ?frei(?:e plätze|en platz)?", "In welchem Auto ist noch ein Platz frei", ["fahrgemeinschaft"]),
  B(`welche (?:autos|fahrten|wagen) sind${WANN}${NOCH} (?:voll|besetzt)`, "In welchem Auto ist$1 noch ein Platz frei"),
  B(`wie viele (?:autos|fahrten|wagen) (?:fahren|gibt es|haben wir)${WANN}`, "Wer fährt$1 von wo", ["fahrgemeinschaft"]),
  B(`wann (?:muss|fährt|soll) (.+?)${WANN} (?:los|ab|losfahren|abfahren)`, "Wer fährt$2 mit $1 von wo"),
  B(`wer (?:holt|nimmt) (.+?)${WANN} (?:ab|mit)`, "Wer fährt$2 mit $1 von wo"),
  B(`wo ist${WANN} (?:der |unser )?treffpunkt (?:für|in|bei) (.+)`, "Wer fährt$1 nach $2 von wo"),
  B(`wer kann${WANN}(?: ein auto| autos)? fahren`, "Wer hat einen gültigen Führerschein"),
  // Projekte und Statistik
  B("was fehlt(?: uns)?(?: noch)? (?:für|bei|auf) (?!morgen|heute|diese|nächste|am |deine|meine|den |die |das )(.+)", "Was fehlt uns für diesen Auftrag $1", ["projektmanager", "chefin", "master"]),
  B("wie viele stunden (?:sind|haben wir|bleiben)(?: noch)? (?:übrig |frei |offen )?(?:bei|für|in|auf) (.+?)(?: noch)?(?: übrig| frei| offen)?", "Wie steht Soll gegen Ist bei $1", ["projektmanager", "chefin", "master", "statistiker"]),
  // LN-Management
  B("(?:welche|was) muss ich(?: heute| noch)* prüfen", "Welche Leistungsnachweise muss ich prüfen", ["lnb"]),
  B(`(?:was|welche ln|welche leistungsnachweise) (?:ist|sind)${WANN} (?:reingekommen|hereingekommen|eingegangen|angekommen|gekommen|neu)`, "Welche Leistungsnachweise sind eingegangen$1", ["lnb"]),
  B("(?:wen|wem) (?:muss|soll) ich(?: heute| noch)* (?:erinnern|anmahnen|nachfragen)", "Welche Leistungsnachweise fehlen", ["lnb"]),
  B(`auf (?:welche|wessen) (?:unterschrift|unterschriften) (?:warten|wartet)(?: wir| man)?${NOCH}`, "Welche Unterschrift vom Kunden fehlt"),
  B(`(?:von wem|bei wem|wem) (?:fehlt|fehlen)${WANN}${NOCH} (?:der|die|ein|noch)? ?(?:ln|leistungsnachweise?)${WANN}`, "Welche Leistungsnachweise fehlen$1$2"),
  B("welche (?:ln|leistungsnachweise) (?:kann|können|darf|dürfen) (?:ich|wir) (?:an den |zum |dem )?kunden? (?:schicken|senden|geben)", "Was fehlt den Entwürfen der Leistungsnachweise"),
  B(`(?:welcher kunde|wer) wartet${NOCH} auf (?:den|einen|seinen|die) (?:ln|leistungsnachweise?)`, "Was fehlt den Entwürfen der Leistungsnachweise"),
  B("(?:welche|gibt es) (?:ln|leistungsnachweise)(?: sind| fehlen)?(?: schon)? (?:älter als|seit mehr als|über) (?:eine|einer|1) woche(?: offen)?", "Welche alten Leistungsnachweise fehlen"),
];
/** La phrase parlée → la phrase écrite. `woerter` : { baustellen, personen } de la maison (woerterDerWelt), ou null ; `drole` : le profil du bureau (null : un Mitarbeiter, ses phrases restent). */
export function schriftlich(text, woerter = null, drole = null) {
  const roh = String(text == null ? "" : text), f = ` ${flach(roh).replace(/[^a-z0-9]+/g, " ").trim()} `;
  if (!DEUTSCH.test(f) || FREMD.test(f)) return roh;
  const orte = (woerter && woerter.baustellen) || [], leute = (woerter && woerter.personen) || [];
  let vor = "";
  let satz = roh.replace(/([\p{L}\p{N}]+)(\.(?=\s|$|\?))?/gu, (alles, wort, punkt = "") => {
    const w = flach(wort), v = vor; vor = w;
    if (Object.hasOwn(WORTE, w)) return WORTE[w] + punkt;
    if (punkt || ORT_VOR.has(v)) { const g = ORT_VOR.has(v) ? ganz(wort, orte) : ganz(wort, [...orte, ...leute]); if (g) return g; }
    return alles;
  });
  satz = satz.replace(/\bwie viel (?=(?:stunden|leute|schichten|personen|autos|fahrzeuge|rechnungen|baustellen|mitarbeiter|kollegen)\b)/i, "wie viele ");
  const ende = /[?!.\s]*$/.exec(satz)[0], kern = satz.slice(0, satz.length - ende.length);
  for (const [re, neu, nur] of drole ? [...WENDUNGEN, ...BUERO] : WENDUNGEN) if ((!nur || nur.includes(drole)) && re.test(kern)) return `${kern.replace(re, neu).replace(/\s+/g, " ").trim()}?`;
  return satz;
}
