// MA-3, 26.12.2026 (COORD) — « WOHER WEISST DU DAS? » UNTER DEN FEHLENDEN LEISTUNGSNACHWEISEN. Gerechnet wird im Datencenter (antworten.js, dieselbe Deckung wie das Nachweis-Paket) ; hier stehen nur die Worte :
// die Regel, die Schichten, die geprüften Nachweise, was gelesen ist und was nicht. Nur für Profile mit dem LN-Schirm ; die anderen bekommen die Antwort, die sie schon haben. PUR.
import { satz, zahlWort, zeitraum, datum, tagWort, txt, liste } from "../werkzeug.js"; import { DROLE_LABEL } from "../../../../roles.js"; import { quellenNamen } from "../../../../../modules/datencenter/quellenNamen.js";

const LNZ = { view: "ln" };
/** Bis heute : eine Schicht, die noch kommt, kann keinen Nachweis haben. Der Schlüssel der Quelle und die Quelle rechnen mit derselben Zeit. */
export const woherZeit = (f) => { const z = zeitraum(f), h = f.zeit.heute; return { von: z.von, bis: z.bis > h ? h : z.bis, wort: z.wort, kommt: z.von > h }; };
export const istWoher = (f) => /^woher\b/u.test(txt(f && f.text)) && !!f.baustelle;

const WIE = { fehlt: "kein Nachweis da", abgelehnt: "Nachweis abgelehnt", pruefung: "Nachweis da, noch nicht geprüft", teilweise: "Nachweis noch ohne Unterschrift", konflikt: "zwei Nachweise für dieselbe Schicht", nicht_bewertet: "noch nicht bestätigt, dass gearbeitet wurde" };
const zeitSatz = (f) => { const z = zeitraum(f); return z.art === "tag" ? `am ${datum(z.von)}` : z.art === "woche" ? `in ${txt(z.wort).split(" (")[0]}` : z.art === "monat" ? `im ${txt(z.wort)}` : `vom ${datum(z.von)} bis ${datum(z.bis)}`; };
/** Die Frage hinter dem Knopf : ein ganzer Satz, so steht er auch im Gespräch. */
export const woherFrage = (f) => `Woher weißt du, welche Leistungsnachweise für ${f.baustelle} ${zeitSatz(f)} fehlen?`;
/** Der Knopf unter der Antwort, wenn eine Baustelle genannt ist. `neben` : er ist keine Lösung (loesung1224.js zählt ihn nicht). */
export const woherZeile = (x) => (x.f.baustelle && x.menu.includes("ln") ? [{ text: "Geprüft wurden Plan, Nachweise und Freigaben.", tun: { text: "Woher weißt du das?", frage: woherFrage(x.f), neben: true } }] : []);

/** Welche Nachweise für diese Schichten zählen : die Nummer, wenn es eine gibt. */
function belegSatz(x, a) {
  const B = liste(a.geprueft.belege), D = new Map(liste((x.q.lnMagazin || {}).dokumente).flatMap((d) => [[txt(d.id), d], [txt(d.wurzel), d]])), nr = [...new Set(B.map((b) => txt((D.get(txt(b)) || {}).lnNummer)).filter(Boolean))], ohne = B.length - B.filter((b) => txt((D.get(txt(b)) || {}).lnNummer)).length;
  return B.length ? `Gefunden für diese Schichten: ${[nr.slice(0, 8).join(", "), nr.length > 8 ? `${nr.length - 8} weitere` : "", ohne ? zahlWort(ohne, "Nachweis ohne Nummer", "Nachweise ohne Nummer") : ""].filter(Boolean).join(" und ")}.` : "Für diese Schichten ist kein Nachweis zugeordnet.";
}

export function woher(x, L) {
  if (!x.menu.includes("ln")) return L.leser(x);
  if (!x.f.baustelle) return satz("Nenn mir die Baustelle, dann zeige ich dir, was ich dafür geprüft habe.", [], { ziel: LNZ });
  const z = woherZeit(x.f), wo = `${x.f.baustelle}, ${z.wort}`; if (z.kommt) return satz(`${wo}: Diese Schichten kommen noch. Ein Nachweis kann noch nicht fehlen.`, [], { ziel: LNZ });
  const a = x.q.lnDeckung; if (!a) return { gemessen: false, kopf: `${wo}: Die Nachweise sind gerade nicht gelesen.`, zeilen: [], ziel: LNZ };
  const weg = liste(a.quellen.nichtGelesen), n = a.anteil ? a.anteil.anwendbar : 0, F = liste(a.fehlend), offen = F.filter((e) => e.ergebnis !== "nicht_bewertet"), unklar = F.length - offen.length;
  if (!weg.length && !n) return satz(`${wo}: Bis heute steht dort keine Schicht im Plan, für die ein Nachweis fehlen kann.`, [], { ziel: LNZ });
  const je = new Map(); for (const e of F) { const k = `${e.datum}|${e.ergebnis}`; je.set(k, { ...e, n: ((je.get(k) || {}).n || 0) + 1 }); }
  const chef = a.anforderung && DROLE_LABEL[a.anforderung.autoritaet], kopf = weg.length ? "Das kann ich nicht sicher sagen, es ist nicht alles gelesen" : offen.length ? `${zahlWort(offen.length, "Schicht hat", "Schichten haben")} noch keinen angenommenen Nachweis, von ${n}` : unklar ? `Es fehlt kein Nachweis, aber ${zahlWort(unklar, "Schicht ist", "Schichten sind")} noch nicht bestätigt, von ${n}` : `Alle ${zahlWort(n, "Schicht hat", "Schichten haben")} einen angenommenen Nachweis`;
  return satz(`${wo}: ${n === 1 && !F.length && !weg.length ? "Die eine Schicht hat einen angenommenen Nachweis" : kopf}.`, [
    { text: `Regel: Jede bestätigte Schicht braucht einen angenommenen Leistungsnachweis.${chef ? ` Darüber entscheidet: ${chef}.` : ""}` },
    ...[...je.values()].map((e) => ({ text: `${tagWort(e.datum)}: ${zahlWort(e.n, "Schicht", "Schichten")}, ${WIE[e.ergebnis] || txt(e.text)}`, ziel: LNZ })),
    ...(weg.length ? [] : [{ text: belegSatz(x, a) }]),
    { text: `Gelesen: ${quellenNamen(a.quellen.gelesen) || "nichts"}.` }, ...(weg.length ? [{ text: `Nicht gelesen: ${quellenNamen(weg)}.` }] : []),
  ], { ziel: LNZ, max: 24, grenze: `Gezählt ist hier je Schicht, bis ${datum(z.bis)}. Die Liste der fehlenden Nachweise zählt je Tag.` });
}
