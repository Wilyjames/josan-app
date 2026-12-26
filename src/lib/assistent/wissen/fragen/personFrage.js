// ============================================================
//  JOSAN · UNE QUESTION SUR UNE PERSONNE RESTE SUR ELLE (S1-FRAGEN, 24.12.2026 ; relecture C4-ABNAHME-2). PUR. Appelé seulement par index.js (clé josan:zwilling_eins_1223).
//   · un nom que la maison ne connaît pas : « Diese Person finde ich nicht. », jamais la réponse de toute l'entreprise ;
//   · un Mitarbeiter qui demande pour un collègue : Josan le dit, et ne montre pas à la place les chiffres de celui qui demande ;
//   · la place du nom est lue dans la phrase (« Hat … einen Vorschuss? », « Stunden von … ») : un mot du métier, un lieu ou un mois n'est jamais un nom.
// ============================================================
import { nurName } from "../../bueroVerstehen1224.js";
import { flach, teile, ideen, istAuftrag } from "./erkennen.js";
import { monatVon } from "../../lesehilfe.js";
import { fastGleich } from "../../grammatik.js";

const VERB = new Set("hat hatte ist war arbeitet kommt kann darf muss soll fahrt wohnt schlaft braucht bekommt kriegt verdient macht zieht steht geht nimmt startet beginnt fangt fehlt fehlen".split(" "));
const FUELLSEL = new Set("denn noch eigentlich heute morgen gestern gerade jetzt schon herr herrn frau".split(" "));
const VOR = new Set("von mit bei".split(" ")), VORN = new Set("urlaub resturlaub stunden plan lohn abrechnung nachweise vorschuss schichten uberstunden".split(" "));
/** Des prénoms courts qui sont aussi un mois ou un mot d'une autre langue (Jan, Can, Ben) : à la place d'un nom, c'est un nom. */
const VORNAMEN = new Set("jan jana ben can su kim ali ana ann anna eva ida ines jo jon kai ken lea leo li lia lena max mia mo mike noah ole pia ron sam sara son sven tim tina tom udo ulf ute uwe vera mai april june juni juna emre cem ela ece efe ada alp ion dan radu ewa ola jola iwan ivan omar rita rosa paul peter karl kurt marc mark marco mario marta maria martin robert albert bernd bert ernst gert horst ralf rolf frank klaus dieter hans heinz".split(" "));
/** En minuscules (au téléphone), tout mot peut suivre un verbe : ceux-ci ne sont jamais un nom. */
const KLEIN = new Set(`allein alleine unklar falsche falschen falscher falsches fallt fallen sonntags samstags montags feiertags nachts tagsuber abends morgens beide beiden gleiche gleichen aber also am an auf aus auch ab als alt anders ausser besser bereits bevor bis da dabei dafur dann daran darauf davon dazu denn deren dir dich dieser diese dieses diesem diesen doch dort drin dran drausen draussen durch eigentlich einfach einmal einsetzbar erst etwas fertig fest fur gar ganz gegen genau genommen geplant gerade gestellt gleich gross grosser gultig gut hier hin hinter im immer in ins insgesamt irgendwas irgendwo ja jetzt kaputt kalt klar klein krank kurz lange langst leer los mal man mehr meist mein meine meinem meinen meiner mir mich mit mitten nach nachste nachsten nachster nachstes neu neue neuen neuer neues nicht nichts nie noch nochmal nur ob oben oder offen offene offenen ohne personlich richtig rot grun gelb raus rein ruhig sauber schlecht schlimm schnell schon schuld schwer sehr sein seine seinen seiner seinem seit selbst sich sicher so sofort sonst spater teuer trotzdem uber uberall ubrig um unbedingt uns unser unsere unseren unter unterwegs unten verfugbar verlangert verloren viel voll vom von vor vorbei vorhanden wahr warm weg wegen weiter weitere weniger wenig wieder wirklich wohl zuerst zuletzt zum zur zuruck zusammen zustandig zwei drei vier funf sechs sieben acht neun zehn erste ersten letzte letzten letzter letztes laut lieber passiert planbar einplanbar abwesend anwesend erreichbar erreicht dringend notig moglich wichtig falsch schief eilig uberfallig abgelaufen fallig aktuell aktiv bezahlt unbezahlt gesperrt besetzt unbesetzt belegt leider bald dein deine deinen deinem ihre ihren ihrem ihr euer eure sachen ding dinge leihen wochentag jemals bitte mitgekommen woher wohin welchem welchen sowas anderen andere anderer anderes einzige einzigen meiste meisten meistens wenigsten hochste hochsten niedrigste niedrigsten beste besten grosste grossten jedem beide beiden beispiel los vorne hinten beim ihn ihm ihnen nur und wird werden macht mehrmals eigenem eigenen eigene freigegeben non dass weil wenn sonstwo vielleicht eventuell sind waren habe haben hatten lauft laufen gibt bleibt bleiben liegt liegen steckt hangt passt stimmt wartet warten seid bin bist`.split(/\s+/));
const PARTIZIP = /^(?:frei|weg|her|ge|be|ver|er|ent|zer|ab|an|auf|aus|ein|mit|nach|vor|zu|um|zuruck|unter|uber)\w{2,}(?:t|en)$|(?:iert|bar|lich|isch|ung|ungen|keit|heit|los)$/;   // « ist abgelaufen », « hat unterschrieben »
/** Des mots à majuscule qui suivent « hat, ist, von … » sans être un nom : ceux que le vocabulaire des questions ne porte pas. */
const KEIN_NAME = new Set(`ers sies seines seins ihres ihrs meines deines unsern unsren unsrer unserm euern euren vorhin nachher notfall notfalls bahnubergang josan wily willy wyli vily allein sonntags einspruch thema besetzt lesezeit der die das den dem des ein eine einen einem einer kein keine keinen er sie es wir ihr ich du man wer was wo wann wie welche welcher welches wen wem jemand niemand alle alles jeder jede jedes viel viele mehr meisten genug zu
montag dienstag mittwoch donnerstag freitag samstag sonnabend sonntag wochenende ostern weihnachten silvester neujahr feiertag feiertage tag tage jahr monat monate woche wochen uhr zeit anfang ende mitte beginn januar februar marz april mai juni juli august september oktober november dezember fruhling sommer herbst winter
person personen leute leuten mitarbeiter mitarbeitern mitarbeiterin kollege kollegen kollegin chef chefin buro firma betrieb team teams kunde kunden auftraggeber lieferant bahn deutschland db nrw
baustelle baustellen einsatz einsatze schicht schichten posten plan wochenplan projekt projekte auftrag auftrage strecke bahnhof gleis tunnel brucke ort hier dort
excel pdf datei dateien app handy telefon mail email chat nachricht whatsapp internet drucker formular liste listen zahl zahlen geld euro prozent stuck kosten umsatz gewinn marge steuer bank konto rechnung rechnungen angebot angebote vertrag vertrage
sipo sipos si sakra sakras sa bup bups helfer flapo fahrer mitfahrer aufsicht dienst nacht nachts fruh spat rufbereitschaft bereitschaft pause pausen ruhe arbeit vollzeit teilzeit minijob aushilfe azubi
auto autos bus busse wagen fahrzeug fahrzeuge transporter sprinter anhanger tuv hu au schaden reifen ol diesel benzin sprit
material lager gerat gerate werkzeug funk helm weste handschuhe schuhe jacke kleidung schlussel batterie lampe
haus hauser hotel pension wohnung unterkunft unterkunfte zimmer bett betten miete kaution
fehler problem probleme frage fragen antwort meldung meldungen aufgabe aufgaben termin termine frist fristen risiko risiken grund grunde hilfe recht rechte zugriff erlaubnis genehmigung freigabe freigaben unterschrift unterschriften stempel dokument dokumente nachweis nachweise schein scheine ausweis schulung kurs prufung audit norm
ja nein ok hallo danke bitte guten morgen gestern heute ubermorgen abend mittag ln datev sokabau bg vbg krank krankheit krankenschein urlaub resturlaub frei einsatzleitung einsatzleiter teamleiter geschaftsfuhrung verwaltung fuhrpark lohn lohnbuchhaltung statistik abschluss administrator projektmanager qualitat bedarf angst lust hunger platz platze erste ersatz wort zucker hand geburtstag geburtstage eintritt nachgewiesen klarung klarungen reklamation reklamationen mittelwert median zahlungsdauer zahlungsziel kurve trend durchschnitt schnitt quote anteil summe differenz prognose hochrechnung verlauf wussten wusste`.split(/\s+/));
export const fachWort = (w) => KEIN_NAME.has(w) || [...ideen([w])].some(([, g]) => g >= Math.min(w.length, 4));
const inNamen = (w, personen) => (personen || []).some((p) => teile(p).includes(w));
/** Ce mot, à cette place, est-il un nom ? `gross` : écrit avec une majuscule ; `verb` : juste après « hat, ist … » (un mois n'y est jamais). */
function istNamensWort(w, { gross, verb, personen }) {
  if (w.length < 2 || /\d/.test(w)) return false;
  if (gross && inNamen(w, personen) && (verb || !monatVon(w))) return true;
  if (w === "mia" && !gross && !inNamen(w, personen)) return false;   // « wer fehlt mia » : mir
  if (VORNAMEN.has(w)) return verb || w === "jan" || !monatVon(w) || inNamen(w, personen);   // « der Lohn von Jan » ; « von Jan bis März » s'arrête plus bas
  if (w.length >= 5 && !KEIN_NAME.has(w) && !KLEIN.has(w) && !monatVon(w) && (personen || []).some((p) => teile(p).some((t) => t.length >= 5 && fastGleich(w, t)))) return true;   // « fernbch » : une faute de frappe dans un nom d'ici
  if (w.length < 3 || monatVon(w) || fachWort(w)) return false;
  return gross || inNamen(w, personen) || !(KLEIN.has(w) || PARTIZIP.test(w));
}
const TITEL = /^(?:Herrn?|Frau)\s+/iu;
/** Les places d'une personne dans la phrase : après « hat, ist … », après « von, mit, bei », ou « Urlaub <Name> » tout court. → [{ name, worte }] */
export function namenImSatz(text, personen = []) {
  const t = String(text == null ? "" : text), W = [...t.matchAll(/[\p{L}\p{N}'’]+(?:-[\p{L}\p{N}'’]+)*/gu)].map((m) => ({ roh: m[0], w: flach(m[0]), i: m.index })), aus = [];
  const welt = /^\s*(?:wer|wie (?:groß|hoch|weit|alt)) ist\b/iu.test(t);   // « Wie groß ist Berlin? » : une question du monde, pas de la maison
  for (let i = 0; i < W.length; i++) {
    const verb = VERB.has(W[i].w) && !welt, vorn = i === 0 && VORN.has(W[i].w); if (!verb && !VOR.has(W[i].w) && !vorn) continue;
    let j = i + 1; while (verb && j < W.length && FUELLSEL.has(W[j].w)) j++; while (!verb && j < W.length && /^(herrn?|frau)$/.test(W[j].w)) j++;
    const gut = [];
    for (; j < W.length && gut.length < 4; j++) {
      const { roh, w } = W[j], zwischen = gut.length ? t.slice(W[j - 1].i + W[j - 1].roh.length, W[j].i) : ""; if (/[^\s]/.test(zwischen)) break;
      if (!teile(w).every((k) => istNamensWort(k, { gross: /^\p{Lu}/u.test(roh), verb, personen }))) break;
      if (!verb && monatVon(w) && W[j + 1] && /^(bis|und|\d+)$/.test(W[j + 1].w)) break;
      if (gut.length && /^\p{Lu}/u.test(gut[0].roh) && !/^\p{Lu}/u.test(roh) && !inNamen(w, personen)) break;   // « Krause freigegeben »
      gut.push(W[j]);
    }
    if (gut.length) aus.push({ name: t.slice(gut[0].i, gut.at(-1).i + gut.at(-1).roh.length), worte: gut.flatMap((g) => teile(g.w)) });
  }
  return aus;
}
/** Ce texte a la forme d'un nom : aucun mot du métier. */
export const namensForm = (roh) => { const w = String(roh || "").replace(TITEL, "").split(/\s+/).filter(Boolean); return w.length > 0 && w.every((x) => teile(x).length > 0 && teile(x).every((k) => istNamensWort(k, { gross: /^\p{Lu}/u.test(x), verb: true, personen: [] }))); };
/** Le nom dit à la place d'une personne, tel qu'écrit ; null quand la place est prise par un autre mot. « Hat Max Muster Urlaub? » : « Urlaub » n'est pas du nom. */
export const nameImSatz = (text, personen = []) => (namenImSatz(text, personen)[0] || {}).name || null;
/** Les personnes de la maison à qui ce nom ressemble : un mot pareil, ou presque. À toucher, jamais choisies à la place de la personne. */
export function aehnliche(name, personen) {
  const w = teile(name); return (personen || []).filter((p) => teile(p).some((t) => w.some((k) => k === t || (k.length >= 4 && (fastGleich(k, t) || t.startsWith(k) || k.startsWith(t) && t.length >= 4))))).sort((a, b) => a.localeCompare(b)).slice(0, 6);
}
/** La même phrase avec le nom entier à la place de celui qui a été dit : ce que le doigt sur un nom possible demande. */
export function mitName(text, worte, name) {
  const soll = new Set(worte); let drin = false;
  return String(text).replace(/[\p{L}\p{N}'’]+/gu, (m) => { const w = flach(m); if (!soll.has(w) && !soll.has(w.replace(/s$/, ""))) return m; if (drin) return "\uE000"; drin = true; return name; }).replace(/[\s-]*\uE000/g, "");
}
/** « Wer kann <Name> ersetzen? », « wenn <Name> ausfällt », « für <Name> einspringen », « Ersatz für <Name> » : le nom dit, tel qu'écrit, sans jour ni « Herr » ; null si la place est à autre chose. */
const ERSATZ_FUER = /\bwenn\s+(.+?)\s+(?:ausfällt|ausfaellt|ausfallt|fehlt|krank(?:\s+(?:ist|wird))?|nicht\s+kommt|absagt)\b|\bkann\s+(.+?)\s+(?:ersetzen|vertreten)\b|\bf(?:ü|u|ue)r\s+(.+?)\s+(?:einspringen|einspringt|springen|springt|aushelfen)\b|\bspringt\b.*?\bf(?:ü|u|ue)r\s+(.+?)\s+ein\b|\b(?:ersetzt|vertritt)\s+(.+?)[?!.\s]*$|\bersatz\s+f(?:ü|u|ue)r\s+(.+?)[?!.\s]*$/iu;
const TAG_WORT = /\s*(?:\b|\B(?=[äöüÄÖÜ]))(?:heute|morgen|übermorgen|uebermorgen|plötzlich|jetzt|auch|noch|(?:am|ab)\s+(?:\d{1,2}\.\s?\d{1,2}\.?(?:\d{2,4})?|\p{L}+tag|sonnabend)|(?:diese|nächste|naechste)\s+woche)(?=\s|$)/giu;
export function ersatzName(text, { roh: auchFachwort = false } = {}) {
  const m = ERSATZ_FUER.exec(String(text || "")), roh = m && m.slice(1).find(Boolean); if (!roh) return null;
  const n = roh.replace(TAG_WORT, " ").trim().replace(/^(?:der|die|den)\s+/i, "").replace(/^(?:kollegen?|kollegin|mitarbeiter(?:in)?)\s+(?=\S)/i, "").replace(TITEL, "").trim();
  return n && (auchFachwort || namensForm(n)) ? n : null;
}

/** Quelqu'un parle de lui-même (« habe ich », « mit mir ») : un nom à côté ne change pas de qui on parle. « mein Kollege » n'est pas lui. */
const VON_MIR = /\b(ich|mich|uns|wir)\b|\bmir\b|\bmein(e|en|em|er|es)?\b(?!\s+(kolleg|kumpel|freund|chef|bruder|schwester|frau|mann|partner))/i;
const KOLLEGE = /\bmein(e|en|em|er)?\s+(kolleg|kumpel|freund|bruder|schwester|partner)/i;
export const nichtGefunden = (name) => `„${name}“${/\s/.test(name) ? ": Diese Person finde ich nicht." : " finde ich nicht."} Schreib den Namen bitte so, wie er in der App steht.`;   // un seul mot peut aussi être un lieu
export const LISTE_FEHLT = (name) => `„${name}“ kann ich gerade nicht suchen, die Liste der Mitarbeiter ist nicht gelesen.`;

const gleich = (k, y) => y === k || (k.length >= 4 && (y === k.replace(/s$/, "") || fastGleich(k, y))) || (k.length >= 5 && y.startsWith(k));
/** Une personne : son prénom dit en premier, ou deux mots de son nom. « Karl Muster » et « Muster Karl » ne sont pas « Max Muster ». */
const kenntPerson = (l, name) => { const w = teile(name); return (l || []).some((x) => { const t = teile(x), da = w.filter((k) => t.some((y) => gleich(k, y))); return da.length >= 2 || (da.includes(w[0]) && (w.length === 1 || gleich(w[0], t[0]))); }); };
/** Un lieu, un client, une voiture : tous ses mots. « Beispiel Ben » n'est pas la « Pension Beispiel ». */
const kenntOrt = (woerter, name) => { const w = teile(name); return ["baustellen", "kunden", "fahrzeuge", "artikel", "haeuser"].some((k) => (woerter[k] || []).some((x) => { const t = teile(x); return w.every((q) => t.some((y) => gleich(q, y))); })); };
/** S5 25.12 : « bei euch », « bei uns » ist die Firma, kein Mensch. */
const KEIN_MENSCH = /^(?:euch|eich|eure?[mnrs]?|uns|eis|ihnen|dir|mir|hier)$/iu;
/** Un Mitarbeiter demande pour quelqu'un d'autre : la phrase à dire, sinon null. `gefunden` : la personne reconnue par erkennen(). */
export function fremdeFrage(text, selbst, gefunden, woerter = {}) {
  const t = String(text == null ? "" : text).replace(/\b(?:zeig|zeige|sag|sage|nenn|nenne|gib) mir\b/i, "zeig"); if (istAuftrag(text)) return null;
  const ich = teile(selbst || ""), eigen = (n) => { const w = teile(n); return w.length > 0 && w.every((x) => ich.includes(x)); }, genannt0 = gefunden || nameImSatz(t, woerter.personen), genannt = genannt0 && !gefunden && KEIN_MENSCH.test(genannt0) ? null : genannt0, name = genannt && !gefunden && kenntOrt(woerter, genannt) ? null : genannt;
  if (!(name && !eigen(name)) && !KOLLEGE.test(t)) return null;
  if (VON_MIR.test(t)) return null;
  return `${name && !eigen(name) ? `Zu ${name}` : "Zu anderen Personen"} kann ich dir nichts sagen. Ich antworte dir nur zu dir selbst.`;
}
const KEIN_KOLLEGE = /^(?:kunde|kundin|fahrer|fahrerin|chef|chefin|teamleiter|kollege|kollegin|mitarbeiter|vermieter|lieferant|verwaltung|einsatzleiter|einsatzleitung|firma|bus|kombi|wagen|kastenwagen|neue|letzte|andere|projektleiter|bauleiter|prüfer|teamleiterin|auftraggeber|baustelle|nachweis|bahn|mann|frau|junge|leute|team|schicht|gruppe|geschäftsführung|lohnbuchhaltung)$/iu;
/** Un nom du bureau inconnu de la maison ; `f` : ce qu'erkennen() a compris (un lieu, un client ou une voiture reconnus ne sont pas une personne). */
export function unbekannteFrage(text, woerter, person = null, erkannt = !!person) {
  const mitArtikel = /^\s*(?:und\s+)?(?:hat|hatte)\s+(?:der|die)\s+(\p{L}{3,})\s+(?:schon\s+)?(?:seinen?|ihren?)\s/iu.exec(String(text).replace(/^⇢\S+\s+/u, "")), gemeint = mitArtikel && !KEIN_KOLLEGE.test(mitArtikel[1]) ? mitArtikel[1].replace(/^./u, (c) => c.toUpperCase()) : "";   // S2 26.12 : « hat der falk seinen Beleg abgegeben » nannte die Belege aller
  if (String(text).startsWith("⇢")) { const b = (/〔([^〕]*)〕/.exec(text) || [])[1]; return b && person && !kenntPerson([person], b.replace(TITEL, "")) ? b : gemeint && !person && !kenntPerson(woerter.personen, gemeint) && !kenntOrt(woerter, gemeint) ? gemeint : null; }   // « Karl Muster » n'est pas « Max Muster »
  if (istAuftrag(text)) return null;
  const roh = nameImSatz(text, woerter.personen) || ersatzName(text) || gemeint, name = roh && !kenntPerson(woerter.personen, roh) ? nurName(roh) : roh; if (!name) return null;   // MA-1 24.12 : « gern », « quatsch », « allen » sind keine Personen
  if (kenntOrt(woerter, name)) return null;
  return kenntPerson(woerter.personen, name) && (erkannt || teile(name).some((w) => inNamen(w, woerter.personen))) ? null : name;   // « fernbch » ressemble à quelqu'un, mais personne n'a été reconnu : le nom possible se propose
}
