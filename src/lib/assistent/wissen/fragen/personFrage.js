// ============================================================
//  JOSAN · UNE QUESTION SUR UNE PERSONNE RESTE SUR ELLE (S1-FRAGEN, 24.12.2026 ; relecture C4-ABNAHME-2). PUR. Appelé seulement par index.js (clé josan:zwilling_eins_1223).
//   · un nom que la maison ne connaît pas : « Diese Person finde ich nicht. », jamais la réponse de toute l'entreprise ;
//   · un Mitarbeiter qui demande pour un collègue : Josan le dit, et ne montre pas à la place les chiffres de celui qui demande ;
//   · la place du nom est lue dans la phrase (« Hat … einen Vorschuss? », « Stunden von … ») : un mot du métier, un lieu ou un mois n'est jamais un nom.
// ============================================================
import { teile, ideen, istAuftrag } from "./erkennen.js";
import { monatVon } from "../../lesehilfe.js";
import { fastGleich } from "../../grammatik.js";

const N = "((?:(?:Herrn?|Frau)\\s+)?\\p{Lu}[\\p{L}'’]+(?:[ -]\\p{Lu}[\\p{L}'’]+){0,3})", ENDE = "(?=\\s|[?!.,;:]|$)";
const VERB = "(?:hat|hatte|ist|war|arbeitet|kommt|kann|darf|muss|soll|fährt|wohnt|schläft|braucht|bekommt|kriegt|verdient|macht|zieht|steht|geht|nimmt|startet|beginnt|fehlt|fehlen)";
const STELLEN = [new RegExp(`(?:^|\\s)${VERB}(?:\\s+(?:denn|noch|eigentlich|heute|morgen|gestern))?\\s+${N}${ENDE}`, "giu"), new RegExp(`\\s(?:von|mit|bei)\\s+${N}${ENDE}`, "gu"), new RegExp(`^(?:Urlaub|Resturlaub|Stunden|Plan|Lohn|Abrechnung|Nachweise|Vorschuss|Schichten|Überstunden)\\s+${N}$`, "gu")];
/** Des mots à majuscule qui suivent « hat, ist, von … » sans être un nom : ceux que le vocabulaire des questions ne porte pas. */
const KEIN_NAME = new Set(`josan der die das den dem des ein eine einen einem einer kein keine keinen er sie es wir ihr ich du man wer was wo wann wie welche welcher welches wen wem jemand niemand alle alles jeder jede jedes viel viele mehr meisten genug zu
montag dienstag mittwoch donnerstag freitag samstag sonnabend sonntag wochenende ostern weihnachten silvester neujahr feiertag feiertage tag tage jahr monat monate woche wochen uhr zeit anfang ende mitte beginn januar februar marz april mai juni juli august september oktober november dezember fruhling sommer herbst winter
person personen leute leuten mitarbeiter mitarbeitern mitarbeiterin kollege kollegen kollegin chef chefin buro firma betrieb team teams kunde kunden auftraggeber lieferant bahn deutschland db nrw
baustelle baustellen einsatz einsatze schicht schichten posten plan wochenplan projekt projekte auftrag auftrage strecke bahnhof gleis tunnel brucke ort hier dort
excel pdf datei dateien app handy telefon mail email chat nachricht whatsapp internet drucker formular liste listen zahl zahlen geld euro prozent stuck kosten umsatz gewinn marge steuer bank konto rechnung rechnungen angebot angebote vertrag vertrage
sipo sipos si sakra sakras sa bup bups helfer flapo fahrer mitfahrer aufsicht dienst nacht nachts fruh spat rufbereitschaft bereitschaft pause pausen ruhe arbeit vollzeit teilzeit minijob aushilfe azubi
auto autos bus busse wagen fahrzeug fahrzeuge transporter sprinter anhanger tuv hu au schaden reifen ol diesel benzin sprit
material lager gerat gerate werkzeug funk helm weste handschuhe schuhe jacke kleidung schlussel batterie lampe
haus hauser hotel pension wohnung unterkunft unterkunfte zimmer bett betten miete kaution
fehler problem probleme frage fragen antwort meldung meldungen aufgabe aufgaben termin termine frist fristen risiko risiken grund grunde hilfe recht rechte zugriff erlaubnis genehmigung freigabe freigaben unterschrift unterschriften stempel dokument dokumente nachweis nachweise schein scheine ausweis schulung kurs prufung audit norm
ja nein ok hallo danke bitte guten morgen gestern heute ubermorgen abend mittag ln datev sokabau bg vbg krank krankheit krankenschein urlaub resturlaub frei einsatzleitung einsatzleiter teamleiter geschaftsfuhrung verwaltung fuhrpark lohn lohnbuchhaltung statistik abschluss administrator projektmanager qualitat bedarf angst lust hunger platz platze erste ersatz wort zucker hand geburtstag geburtstage eintritt nachgewiesen klarung klarungen reklamation reklamationen`.split(/\s+/));
const namensWort = (w) => w.length >= 3 && !KEIN_NAME.has(w) && !monatVon(w) && ![...ideen([w])].some(([, g]) => g >= Math.min(w.length, 4));
/** Ce texte a la forme d'un nom : des mots à majuscule, aucun du métier. */
export const namensForm = (roh) => { const w = String(roh || "").replace(/^(?:Herrn?|Frau)\s+/u, "").split(/\s+/).filter(Boolean); return w.length > 0 && w.every((x) => /^\p{Lu}/u.test(x) && teile(x).length > 0 && teile(x).every(namensWort)); };
/** Le nom dit à la place d'une personne, tel qu'écrit ; null quand la place est prise par un autre mot. « Hat Max Muster Urlaub? » : « Urlaub » n'est pas du nom. */
export function nameImSatz(text) {
  const t = String(text == null ? "" : text).trim();
  for (const re of STELLEN) for (const m of t.matchAll(re)) {
    if (!/^\p{Lu}/u.test(m[1]) || (re === STELLEN[0] && /^(?:wer|wie (?:groß|hoch|weit|alt)) ist\b/iu.test(t))) continue;   // « Wie groß ist Berlin? » : une question du monde, pas de la maison
    const roh = m[1].replace(/^(?:Herrn?|Frau)\s+/u, "").split(/\s+/), gut = []; for (const w of roh) { if (!/^\p{Lu}/u.test(w) || !teile(w).length || !teile(w).every(namensWort)) break; gut.push(w); }
    if (gut.length) return gut.join(" ");
  }
  return null;
}
/** Quelqu'un parle de lui-même (« habe ich », « mit mir ») : un nom à côté ne change pas de qui on parle. « mein Kollege » n'est pas lui. */
const VON_MIR = /\b(ich|mich|uns|wir)\b|\bmir\b|\bmein(e|en|em|er|es)?\b(?!\s+(kolleg|kumpel|freund|chef|bruder|schwester|frau|mann|partner))/i;
const KOLLEGE = /\bmein(e|en|em|er)?\s+(kolleg|kumpel|freund|bruder|schwester|partner)/i;
export const nichtGefunden = (name) => `„${name}“${/\s/.test(name) ? ": Diese Person finde ich nicht." : " finde ich nicht."} Schreib den Namen bitte so, wie er in der App steht.`;   // un seul mot peut aussi être un lieu
export const LISTE_FEHLT = (name) => `„${name}“ kann ich gerade nicht suchen, die Liste der Mitarbeiter ist nicht gelesen.`;

const gleich = (k, y) => y === k || (k.length >= 4 && (y === k.replace(/s$/, "") || fastGleich(k, y))) || (k.length >= 5 && y.startsWith(k));
/** Une personne : son prénom dit en premier, ou deux mots de son nom. « Karl Muster » n'est pas « Max Muster ». */
const kenntPerson = (l, name) => { const w = teile(name); return (l || []).some((x) => { const t = teile(x), da = w.filter((k) => t.some((y) => gleich(k, y))); return da.length >= 2 || da.includes(w[0]); }); };
/** Un lieu, un client, une voiture : tous ses mots. « Beispiel Ben » n'est pas la « Pension Beispiel ». */
const kenntOrt = (woerter, name) => { const w = teile(name); return ["baustellen", "kunden", "fahrzeuge", "artikel", "haeuser"].some((k) => (woerter[k] || []).some((x) => { const t = teile(x); return w.every((q) => t.some((y) => gleich(q, y))); })); };
/** Un Mitarbeiter demande pour quelqu'un d'autre : la phrase à dire, sinon null. `gefunden` : la personne reconnue par erkennen(). */
export function fremdeFrage(text, selbst, gefunden, woerter = {}) {
  const t = String(text == null ? "" : text).replace(/\b(?:zeig|zeige|sag|sage|nenn|nenne|gib) mir\b/i, "zeig"); if (istAuftrag(text)) return null;
  const ich = teile(selbst || ""), eigen = (n) => { const w = teile(n); return w.length > 0 && w.every((x) => ich.includes(x)); }, genannt = gefunden || nameImSatz(t), name = genannt && !gefunden && kenntOrt(woerter, genannt) ? null : genannt;
  if (!(name && !eigen(name)) && !KOLLEGE.test(t)) return null;
  if (VON_MIR.test(t)) return null;
  return `${name && !eigen(name) ? `Zu ${name}` : "Zu anderen Personen"} kann ich dir nichts sagen. Ich antworte dir nur zu dir selbst.`;
}
/** Un nom du bureau inconnu de la maison ; `f` : ce qu'erkennen() a compris (un lieu, un client ou une voiture reconnus ne sont pas une personne). */
export function unbekannteFrage(text, woerter, person = null) {
  if (String(text).startsWith("⇢")) { const b = (/〔([^〕]*)〕/.exec(text) || [])[1]; return b && person && !kenntPerson([person], b.replace(/^(?:Herrn?|Frau)\s+/u, "")) ? b : null; }   // « Karl Muster » n'est pas « Max Muster »
  if (istAuftrag(text)) return null;
  const name = nameImSatz(text); if (!name) return null;
  return kenntPerson(woerter.personen, name) || kenntOrt(woerter, name) ? null : name;
}
