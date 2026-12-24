// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — LE BÂTIMENT « prévu contre arrivé » (AU-9.3 en minutes) : une pièce par Baustelle, ou par motif (l'état
//  connu le lundi à 05:40). Dans la pièce, la comparaison et les Schichten où la prévision s'est trompée. Forme : modell1222/_vertrag.js. PUR.
//  Un écart est un CONSTAT : ni cause, ni euro, et c'est écrit. Une issue encore inconnue n'est jamais comptée comme juste.
// ============================================================
import { LAGEN } from "./fakten.js";
import { STATIONEN, minutenText, zeitText } from "./modell.js";
import { ALARM_AB, ENTSCHEIDUNG_UHR, gruppiere, zahlen } from "./rueckblick.js";

const WORTE = Object.freeze({ blockiert: "nicht verglichen", offen: "ohne Warnung verloren", ohne: "nicht verglichen", ok: "ohne unerwarteten Verlust" });
const RAEUME = 8, JE_RAUM = 8, REIHE = { uebersehen: 0, fehlalarm: 1, treffer: 2 };
const URTEIL = { uebersehen: "ohne Warnung verloren", fehlalarm: "gewarnt, aber gut gegangen", treffer: "gewarnt und verloren" };
/** Ce que veut dire « gewarnt » : écrit à l'écran, sinon « umsonst gewarnt » se lit comme une faute de l'app. */
export const WARNUNG = `Gewarnt heißt: Am Montag fehlte schon etwas, zum Beispiel die Antwort, oder mindestens ${Math.round(ALARM_AB * 100)} von 100 solchen Schichten gingen verloren.`;
const wort = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const schichten = (n) => wort(n, "Schicht", "Schichten");
/** « 2 Std. mehr als vorhergesagt » */
export const fehlerText = (z) => (z.fehler == null ? "Kein Vergleich möglich." : z.fehler === 0 ? "In der Summe genau getroffen." : `${minutenText(Math.abs(z.fehler))} ${z.fehler > 0 ? "mehr" : "weniger"} verloren als vorhergesagt.`);
/** Les pertes hors comparaison : dites à côté du total, sinon le total semble complet. */
export const ohneText = (z) => (z.istOhne ? `Dazu ${minutenText(z.istOhne)} verloren, für die es keine Schätzung gab.` : null);
const woran = (zeilen) => { const je = {}; for (const z of zeilen) if (typeof z.ausgang === "number") je[z.ausgang] = (je[z.ausgang] || 0) + 1; return Object.entries(je).map(([nr, n]) => `${STATIONEN[nr - 1].name}: ${schichten(n)}, ${STATIONEN[nr - 1].verlust}.`); };

export function antwortSaetze(a) {
  return [`${wort(a.absagen, "Absage", "Absagen")} bei ${wort(a.antworten, "Antwort", "Antworten")}.`, a.gemessen ? `Die Hälfte der Antworten kam innerhalb von ${minutenText(a.medianMinuten)}, gemessen an ${schichten(a.gemessen)}.` : "Dauer bis zur Antwort: nicht gemessen.",
    ...(a.stumm ? [`${schichten(a.stumm)} blieben ohne Antwort.`] : []), ...(a.ohneVersand ? [`Bei ${schichten(a.ohneVersand)} ist kein Versand des Plans gelesen.`] : [])];
}
function vergleichObjekt(g, i) {
  const da = g.verglichen > 0;
  return { id: `rueck:${i}`, art: "pruefung", name: `Vergleich ${g.name}`, schild: "Vergleich", titel: g.name, stufe: `r${i}`, zustand: !da ? "ohne" : g.uebersehen ? "offen" : "ok", grund: null, kurz: da ? `${minutenText(g.prognose)} zu ${minutenText(g.ist)}` : "kein Vergleich", unter: `${schichten(g.faelle)} nachgerechnet`,
    verantwortlich: null, frist: null, stunden: null, links: [], bedingungen: [], punkte: [], weg: null, gesten: [], fragen: [
      { frage: "Was war vorhergesagt?", antwort: [da ? `${minutenText(g.prognose)} verloren.` : "Keine Schätzung: Der Vergleich fehlte."] },
      { frage: "Was ist eingetroffen?", antwort: [da ? `${minutenText(g.ist)} verloren.` : "Kein Vergleich möglich.", ...[ohneText(g)].filter(Boolean), ...woran(g.zeilen)] },
      { frage: "Wie groß war der Fehler?", antwort: [fehlerText(g), ...(da ? [`Schicht für Schicht zusammengezählt: ${minutenText(g.absolut)} daneben.`] : [])] },
      { frage: "Hat die Warnung gestimmt?", antwort: [`${schichten(g.treffer)} ${URTEIL.treffer}.`, `${schichten(g.fehlalarm)} ${URTEIL.fehlalarm}.`, `${schichten(g.uebersehen)} ${URTEIL.uebersehen}${g.uebersehen ? `, zusammen ${minutenText(g.uebersehenMinuten)}` : ""}.`] },
      { frage: "Wie war es mit Absagen und Antworten?", antwort: antwortSaetze(g.antwort) },
      { frage: "Wie viele Fälle sind das?", antwort: [`${g.verglichen} von ${schichten(g.faelle)} verglichen.`, ...(g.offen ? [`${g.offen} noch nicht entschieden.`] : []), ...(g.ohne ? [`${g.ohne} ohne Schätzung.`] : [])] },
      { frage: "Was sagt das nicht?", antwort: ["Der Unterschied ist gemessen, die Ursache nicht.", "Eine Wirkung in Euro ist hier nicht gerechnet."] },
    ] };
}
function schichtObjekt(z, i) {
  const l = LAGEN[z.lage];
  return { id: `rueck:${i}:${z.s.id}`, art: "schicht", name: `${z.s.baustelle}, ${zeitText(z.s.beginn)}`, schild: zeitText(z.s.beginn).slice(0, 10), titel: z.s.baustelle, stufe: `r${i}`, zustand: z.urteil === "uebersehen" ? "offen" : "ok", grund: null, kurz: { uebersehen: "ohne Warnung", fehlalarm: "umsonst gewarnt", treffer: "richtig gewarnt" }[z.urteil], unter: `${z.s.funktion ? `${z.s.funktion}, ` : ""}${zeitText(z.s.beginn)}`, bild: { leute: [z.ist ? "weg" : "da"], nacht: false },
    verantwortlich: null, frist: null, stunden: Math.round(z.s.minuten / 6) / 10, links: [`rueck:${i}`], bedingungen: [], punkte: [], weg: null, gesten: [], fragen: [
      { frage: "Was war damals bekannt?", antwort: [`${l.text}.`] }, { frage: "Was war vorhergesagt?", antwort: [z.risiko == null ? "Keine Schätzung: Der Vergleich fehlte." : `${minutenText(z.prognose)} von ${minutenText(z.s.minuten)}, aus ${z.vergleiche === 1 ? "1 früheren Schicht" : `${z.vergleiche} früheren Schichten`}.`] },
      { frage: "Was ist eingetroffen?", antwort: [z.ist ? `Verloren bei „${STATIONEN[z.ausgang - 1].name}“: ${STATIONEN[z.ausgang - 1].verlust}.` : "Nicht verloren."] }] };
}

/** @param nach "baustelle" | "grund" ; woche : le lundi rejoué, ou "alle". → { zeilen, summe, modell } */
export function rueckModell(bilanz, { nach = "baustelle", woche = "alle" } = {}) {
  const w = bilanz.wochen.find((x) => x.montag === woche), Z = w ? w.zeilen : bilanz.wochen.flatMap((x) => x.zeilen), G = gruppiere(Z, nach), oben = G.slice(0, RAEUME), hinweise = [];
  if (G.length > RAEUME) hinweise.push(`${G.length - RAEUME} weitere ${nach === "baustelle" ? "Baustellen" : "Lagen"} mit kleinerem Fehler sind nicht gezeichnet.`);
  const falsch = oben.map((g) => g.zeilen.filter((z) => z.urteil in REIHE).sort((a, b) => REIHE[a.urteil] - REIHE[b.urteil] || b.s.beginn - a.s.beginn)), mehr = falsch.reduce((a, l) => a + Math.max(0, l.length - JE_RAUM), 0);
  if (mehr) hinweise.push(`${schichten(mehr)} mit Warnung oder Verlust sind mitgezählt, aber nicht gezeichnet.`);
  hinweise.push(`Vorhergesagt jeweils am Montag um ${ENTSCHEIDUNG_UHR} Uhr, nur mit dem, was da schon eingegangen war.`, WARNUNG);
  return { zeilen: Z, summe: zahlen(Z), modell: { frage: nach === "baustelle" ? "Auf welcher Baustelle lag die Vorschau daneben?" : "Bei welcher Lage lag die Vorschau daneben?", worte: WORTE, antwort: oben.length && oben[0].absolut ? `Am weitesten daneben: ${oben[0].name}` : null,
    achse: { art: "raum", stufen: oben.map((g, i) => ({ id: `r${i}`, name: g.name, moebel: nach === "baustelle" ? "gleis" : "tafel", text: nach === "baustelle" ? "Hier steht, was für diese Baustelle vorhergesagt war und was kam." : "So stand die Schicht am Montag da.", leer: "nichts zu vergleichen" })) },
    objekte: oben.flatMap((g, i) => [vergleichObjekt(g, i), ...falsch[i].slice(0, JE_RAUM).map((z) => schichtObjekt(z, i))]), nichtGelesen: [], hinweise, start: oben.length ? "r0" : null } };
}
