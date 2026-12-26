// Z0, 25.12.2026 (Examen, Durchgang 1) — DIE ZWEITE HÄLFTE GEHT NICHT STILL VERLOREN.
// « zeig die entscheidungen aus kw 51 und druck se aus », « … setz den auf bestätigt und schick ihm noch die adresse » : der erste Teil bekam seine Karte, der zweite kein Wort.
// Hier wird nichts ausgeführt und nichts neu gelesen : Steht am Ende eine zweite Bitte, von der die Antwort nichts sagt, nennt Wily sie. Im Zweifel schweigt die Zeile. PUR.
import { txt } from "./handelnBueroHilfe.js";

const NOCH = "(?:bitte\\s+|gleich\\s+|auch\\s+|dann\\s+|danach\\s+|noch\\s+|mir\\s+|mal\\s+)*";
/** [die Bitte am Anfang ihres Teils, das Wort, mit dem eine Antwort zeigt, dass sie davon weiß] */
const ARTEN = [
  [/^druck\p{L}*\s/iu, /druck|pdf/iu], [/^exportier\p{L}*\s/iu, /export|datei|csv|pdf|excel/iu],
  [/^(?!(?:(?!foto|bild|dokument|scan|pdf|zettel|beleg|datei|schein).)*\s(?:fahrt|auto|wagen|bus|kombi|tour)(?!\p{L}))(?:häng|heft)\p{L}*\s.*(?:\s|^)(?:an|dran|dazu|ran|bei)$|^(?!(?:(?!foto|bild|dokument|scan|pdf|zettel|beleg|datei|schein).)*\s(?:fahrt|auto|wagen|bus|kombi|tour)(?!\p{L}))(?:häng|heft)\p{L}*\s.*\s(?:an|dazu)\s/iu, /anh[aä]ng|dokument|foto|bild|datei|scan|ablage|ablegen/iu],
  [/^leg\p{L}*\s.*\s(?:ab|zu\s+den\s+\p{L}+|bei\s+\p{L}*dokument\p{L}*\s*\p{L}*)$/iu, /dokument|ablage|ablegen|abgelegt|datei/iu],
  [/^(?:(?:schick|schreib|sag|informier|teil|gib|meld)\p{L}*|sende?t?)\s/iu, /nachricht|mitteil|send|gesendet|schick|bescheid|empfänger|e-?mail|informier|\ban\b.*\btext\b|aufgabe an|frag|melde/iu],
  [/^sperr\p{L}*\s/iu, /sperr|zugang|konto/iu], [/^erinner\p{L}*\s/iu, /erinner|nachricht|mitteil/iu], [/^bestell\p{L}*\s/iu, /bestell/iu],
  [/^(?:lösch|streich)\p{L}*\s/iu, /lösch|streich|entfern|papierkorb|absag|storn|nehmen/iu], [/^stornier\p{L}*\s/iu, /storn|absag/iu],
  [/^(?:genehmig|freigeb|bestätig)\p{L}*\s|^gib\s.*\sfrei$/iu, /genehm|freig|frei\s?geben|bestätig/iu], [/^lehn\p{L}*\s.*\sab$|^den\s.*\slehn\p{L}*\s+ab$/iu, /ablehn|abgelehnt|lehn/iu],
];
/** « meld das », « sag einfach ja » : gehört zum Satz davor. */
/** « schreib das rein », « gib die frei », « sag ja dazu » : das meint die Karte selbst (A6 25.12). */
const FUERWORT = /^(?:(?:schreib|trag|gib|buch|setz)e?\s+(?:das|die|den|ihn|es|sie)\s+(?:bitte\s+|mal\s+|wieder\s+|jetzt\s+|dann\s+)*(?:rein|ein|frei|nach|dazu)|sag\s+(?:einfach\s+)?ja\s+dazu)$/iu;
const LEER = /^\p{L}+\s+(?:das|es|einfach\s+ja|ja|bitte)$|^(?:leg|schreib|trag|halt|notier|nimm)\p{L}*\s+(?:das|es|den|die|ihn|sie)\s+(?:bitte\s+|mal\s+|da\s+)*(?:als\s+\p{L}+\s+)?(?:ab|rein|ein|auf|fest)$/iu, WEM = /\s(?:de[mnr]|die|an)\s+(?:de[mnr]\s+|die\s+)?(vermieter|verleiher|kunden?|fahrer|werkstatt|lager|versicherung|lohnb\p{L}*|einsatzl\p{L}*)(?!\p{L})/iu;
const SCHNITT = /\s*[,.;]?\s+(?:und|ond|un|unn|dann|danach|außerdem|anschließend)\s+(?:dann\s+|danach\s+|gleich\s+|noch\s+)?|\s*[,;.]\s+/giu;
/** Ab hier spricht der Text einer Nachricht : was danach kommt, gehört hinein. */
const TEXT_DAVOR = /^(?:bitte\s+)?(?:schreib|schick|sag|teil|informier|frag|erinner|weis|richt)\p{L}*\s.*(?:\bsoll\p{L}*\b|\bdass?\b|\bmüssen\b|\bmuss\b|\bob\b|:)/iu, SAGTS_SCHON = /nicht (?:sicher )?verstanden|als Auftrag verstanden|nicht sicher|noch gefragt|kenne ich nicht/iu;

/** « den 30. April » ist ein Tag, kein Satzende ; « schreib als Ende … rein » trägt ein, es schreibt niemandem (MA-1 26.12). */
const TAG_PUNKT = /(\d{1,2})\.\s+((?:jan|feb|mär|apr|mai|jun|jul|aug|sep|okt|nov|dez)\p{L}*)/giu, EINTRAG = /^(?:bitte\s+)?(?:schreib|trag|setz)\p{L}*\s+(?:als|für)\s.*\s(?:rein|ein|hin)$/iu;
/** Der Teil, von dem die Antwort nichts sagt, oder null. `gesagt` : alles, was auf der Karte oder in der Antwort steht. */
export function restGesagt(roh, gesagt) {
  const q = txt(roh).replace(/[\s.!?]+$/u, "").replace(TAG_PUNKT, "$1.$2"), g = txt(gesagt); if (!q || !g || q.length > 300 || q.startsWith("⇢") || /["„“]|:\s/u.test(q) || SAGTS_SCHON.test(g)) return null;
  for (const m of q.matchAll(SCHNITT)) {
    const links = txt(q.slice(0, m.index)), rechts = txt(q.slice(m.index + m[0].length)).split(/\s*[,;.]\s+/u)[0]; if (links.split(" ").length < 3 || rechts.split(" ").length < 2 || EINTRAG.test(rechts)) continue; if (TEXT_DAVOR.test(links)) return null;
    const kern = rechts.replace(new RegExp(`^${NOCH}`, "iu"), ""), art = ARTEN.find(([re]) => re.test(kern)); if (!art || LEER.test(kern) || FUERWORT.test(kern)) continue; const wem = /^(?:schick|schreib|sag|informier|teil|gib|meld)/iu.test(kern) && WEM.exec(kern);
    if (!art[1].test(g) || (wem && !new RegExp(wem[1].slice(0, 6), "iu").test(g))) return rechts;
  }
  return null;
}
const REST = "Noch nicht gemacht";
const ausKarte = (b) => [b.titel, ...((b.entwurf && b.entwurf.zeilen) || []).flat(), ...((b.pruefungen || []).map((p) => p && p.text)), ...(((b.auftrag && b.auftrag.vorschau) || [])), ...(((b.auftrag && b.auftrag.schritte) || []).map((s) => s && s.text))].map(txt).filter(Boolean).join(" ");
/** Dieselbe Karte, mit einer Zeile mehr, wenn sie einen Teil des Satzes nicht macht. */
export function mitRest(befehl, satz) {
  if (!befehl || !befehl.entwurf || !Array.isArray(befehl.entwurf.zeilen) || (befehl.pruefungen || []).some((p) => p && p.laeuft)) return befehl; const r = restGesagt(satz, ausKarte(befehl)); return r ? { ...befehl, entwurf: { ...befehl.entwurf, zeilen: [...befehl.entwurf.zeilen, [REST, r]] } } : befehl;
}
/** Der Hinweis unter einer Antwort. */
export function restHinweis(f, satz) {
  if (!f || f.art === "refus") return null; const alles = [f.frage, ...(f.saetze || []).map((s) => s && s.text), ...(f.vorschlaege || []).map((v) => (v && v.text) || v), ...(f.gesten || []).map((x) => x && (x.text || x.titel)), ...(f.chips || []).map((c) => (c && c.text) || c)].map(txt).filter(Boolean).join(" ");
  const r = restGesagt(satz, alles); return r ? `${REST}: „${r}“. Sag es bitte danach noch einmal für sich.` : null;
}
