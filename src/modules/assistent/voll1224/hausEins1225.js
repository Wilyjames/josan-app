// A4, 25.12.2026 — EIN SATZ, EIN AUFTRAG (Unterkunft, Fahrgemeinschaft, Projekte). « Das Warmwasser kommt wieder, streich die Meldung », « neue Unterkunft …, vier Betten » : der zweite Teil gehört zum ersten.
// Geschnitten wurde daraus eine Änderung an einem anderen Haus, eine Kündigung oder eine Nachricht an die ganze Firma. Zwei Karten gibt es weiter, wenn jeder Teil für sich ein anderer Auftrag ist. PUR.
import { tafelSatz } from "./auftragTafel1225.js"; import { hausProfil } from "./auftragTafelHaus1225.js"; import { txt } from "../handelnBueroHilfe.js"; import { klartext } from "./klartext1225.js"; import { werteImSatz } from "./werteImSatz1225.js";
/** « trag des ei », « mach das fest », « sag's den Leuten im Auto » : das wiederholt nur, was davor steht. */
const NUR_TUN = /^(?:bitte\s+|du\s+)*(?:mach|trag|schreib|halt|änder|ändere|korrigier|meld|streich|nimm|lass|leg|stell|speicher|notier|erfass|schließ|sag|gib|informier|setz)\p{L}*(?:['’]s)?\s+(?:(?:das|des|dat|det|dit|den|die|se|sie|es|allen?|leuten?|mitfahrern?|im|auto|wagen|bescheid|bitte|mal|als|fall|vorgang|punkt|meldung|störung|vertrag|stand|wert|haken|nen|zu|zua|ab|an|auf|uf|uff|ei|ein|nei|nom|um|fest|raus|dicht|klar|wa|ieberall|überall|so)[\s,.!]*)+$/iu;
/** Die Folge ist gar kein eigener Auftrag, oder nur die Angabe des ersten : Betten zum neuen Haus, der Fahrer zur neuen Fahrt, « sag Bescheid » zur Verspätung. */
const TEIL = { uk_neu: "uk_betten uk_miete_neu uk_adresse uk_buchen", fg_neu: "fg_fahrer fg_dazu fg_angaben fg_autos fg_wagen", fg_versatz: "nachricht fg_abfahrt fg_verspaetung fg_spaet fg_angaben", fg_verspaetung: "nachricht fg_abfahrt fg_spaet fg_versatz", fg_spaet: "nachricht fg_abfahrt fg_verspaetung fg_versatz", fg_aufloesen: "nachricht fg_weg", fg_stopp: "nachricht fg_adresse fg_abfahrt", uk_problem_ok: "uk_problem uk_neu", uk_umzug: "uk_buchen uk_neu", uk_bett_tausch: "uk_bett", nt_angabe: "nachtrag", nachtrag: "nachtrag", fg_wagen: "fg_autos fahrzeug" };
/** « Arvid hat kein Auto, häng ihn an Ennos Fahrt », « mit Vermieter gesprochen, Pension weiter bis April » : der erste Teil sagt nur, warum. Er wird keine eigene Karte, solange er nichts aufträgt und niemand anderen nennt. Ein Mangel, ein Unfall, eine Krankmeldung bleibt immer eine eigene Meldung. */
const GRUND_NUR = /(?:^|\s)(?:kein\p{L}*|nicht|ned|net|nich|gesprochen|brauch\p{L}*|will|dicht|voll|gecancelt|fertig|feierabend|durch|wieder\s+ok|gemacht|damit)(?!\p{L})/iu, MELDET = /(?:^|\s)(?:krank|unfall|verletzt|kaputt|defekt|werkstatt|klemmt|tropft|platt\p{L}*)(?!\p{L})/iu;
const TRAEGT_AUF = /^(?:bitte\s+)?(?:trag|setz|leg|mach|nimm|buch|storn|schreib|sag|schick|gib|lösch|streich|zieh|pack|häng|änder|verschieb|verlänger|stell|plan|meld|kündig|prüf)\p{L}*\s/iu, RUECKBEZUG = /(?:^|\s)(?:ihn|sie|ihm|ihr|ihnen|den|das|es|allen?|der|laden|problem|die\s+(?:zahlung|geplante))(?!\p{L})/iu;
const nurGrund = (q, links, rechts, o) => {
  if (/(?:^|\s)(?:miet|zahlung|rechnung|geld|vermieter|hauswirt)/iu.test(links) && /geklärt|klärung|gelöst|geregelt|vom\s+tisch|besprochen/iu.test(links) && /^(?:(?:der|die|das|er|sie|und)\s+)*(?:\p{L}+\s+){0,2}(?:bleibt|bleiben|wohnt\s+(?:weiter|noch)|darf\s+bleiben)(?:\s+(?:da|dort|wohnen|drin|noch))?[\s.!]*$/iu.test(txt(rechts))) return true;   // A4 26.12 : « Mietrückstand geklärt, Cleo bleibt » : Cleo sagt, welches Haus ; das ist keine Verlängerung
  if (/(?:^|\s)(?:fertig|feierabend)(?!\p{L})/iu.test(links) && /^(?:schließ|mach)\p{L}*\s+(?:sie|es|das\s+projekt|den\s+laden)\s/iu.test(txt(rechts))) return true;
  if (MELDET.test(links) || TRAEGT_AUF.test(txt(links)) || !GRUND_NUR.test(links)) return false; const t = tafelSatz(q, o), k = klartext(q, o); if (!t && typeof k !== "string") return false;
  const r = tafelSatz(rechts, o), L = werteImSatz(links, o), R = werteImSatz(rechts, o); if (R.wer && L.wer && R.wer !== L.wer && !RUECKBEZUG.test(rechts) && !/(?:^|\s)mit\s/iu.test(rechts)) return false;
  return (!!r && !!t && r.id === t.id) || RUECKBEZUG.test(rechts) || (!!L.wer && !!t && !!t.w.wer && !r);
};
export function hausEins(q, links, rechts, mitUnd, o) {
  if (hausProfil((o.kontext || {}).drole) && !mitUnd && nurGrund(q, links, rechts, o)) return true;
  if (!hausProfil((o.kontext || {}).drole)) return false; const t = tafelSatz(q, o); if (!t || (mitUnd && t.id === "uk_adresse")) return !!t;
  if (NUR_TUN.test(txt(rechts))) return true; const l = tafelSatz(links, o), r = tafelSatz(rechts, o); if (!r) return !mitUnd || t.id !== (l || {}).id;
  return !l || l.id === r.id || (TEIL[t.id] || "").split(" ").includes(r.id);
}
