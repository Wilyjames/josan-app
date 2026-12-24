// QM-LEITWERK, partie 7 (ordre du Chef, 23.12.2026, 18:59 : « Wochenbericht erstellen », für die Geschäftsführung). PUR : le rapport range ce que l'écran a déjà calculé (qmLeitwerk, qmTeile2) dans le modèle de document de la maison ; il ne compte rien lui-même.
// Pas lu s'écrit « nicht gelesen », jamais 0. Aucun nom de personne : une ligne dit la sorte de cas, le lieu, la date et le profil qui est dran.
import { neuesDokument, kpiBlock, tabelleBlock, textBlock, abschnittBlock } from "../../lib/export/dokument.js";
import { isoJahr, isoWeek } from "../../lib/dates.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { montagVon } from "./qmTeile2.js";

const L = (x) => (Array.isArray(x) ? x : []), NG = "nicht gelesen", ZEILEN = 10;
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), de = (iso) => String(iso || "").split("-").reverse().join("."), zahl = (n) => n.toLocaleString("de-DE");
/** « KW 52 » du jour donné. */
export const berichtWoche = (heute) => { const m = new Date(`${montagVon(heute)}T12:00:00`); return { kw: isoWeek(m), jahr: isoJahr(m), von: montagVon(heute), bis: plus(montagVon(heute), 6) }; };

/**
 * @param leitwerk  ce que rend qmLeitwerk ; @param weitere  les parties 4, 6 et 7 ; @param stand  « 14:05 »
 * @param vergleich  qmVergleich, ou null = pas mesuré
 * @param laedt  des cas arrivent encore : le rapport le dit en tête, il n'affirme pas être complet
 */
export function qmBericht({ leitwerk: q, weitere = [], vergleich: v = null, heute, stand = "", laedt = false }) {
  const w = berichtWoche(heute), alle = [...L(q && q.teile), ...L(weitere)].sort((a, b) => (a.teil || 9) - (b.teil || 9)), teile = alle.filter((t) => t.teil !== 7), woche = alle.find((t) => t.teil === 7);
  const fehlt = [...teile.filter((t) => !t.gelesen).map((t) => t.name), ...(!woche || !woche.gelesen ? ["Diese Woche in Zahlen"] : [])], b = [];
  b.push(textBlock(`Läuft alles so, wie es soll? ${q.satz}`));
  if (laedt || fehlt.length) b.push(textBlock(`Nicht vollständig: ${fehlt.length ? `${fehlt.join(", ")}: ${NG}.` : "Es wurden noch Fälle gelesen."}`, "hinweis"));
  b.push(kpiBlock([{ label: "Offene Fälle", wert: q.n == null ? NG : zahl(q.n) }, { label: "Davon überfällig", wert: q.ue == null ? NG : zahl(q.ue) }]));
  b.push(abschnittBlock({ titel: "Diese Woche in Zahlen" }));
  b.push(woche && woche.gelesen ? tabelleBlock({ kopf: ["Was", "Diese Woche", "Letzte Woche", "Einheit"], ausrichtung: ["l", "r", "r", "l"], zeilen: L(woche.zahlen).map((z) => [z.name, z.wert == null ? "–" : zahl(z.wert), z.vorwoche == null ? "–" : zahl(z.vorwoche), z.wert == null ? z.leer || NG : z.einheit]) }) : textBlock(`${NG}.`.replace(/^n/, "N")));
  b.push(abschnittBlock({ titel: "Wo vom Ablauf abgewichen wird" }));
  if (!v) b.push(textBlock("Diese und letzte Woche: noch nicht gemessen."));
  else {
    b.push(textBlock(v.davorDa ? "Das Schwächste zuerst. In Klammern die letzte Woche bis zum selben Tag und zur selben Uhrzeit." : "Das Schwächste zuerst. Die letzte Woche wurde noch nicht ganz gemessen."));
    const w = (z, k) => `${zahl(z.jetzt[k])}${v.davorDa ? ` (${zahl(z.davor[k])})` : ""}`;
    b.push(tabelleBlock({ kopf: ["Was", "Frist verpasst", "Erledigt", "Neu", "Offen"], ausrichtung: ["l", "r", "r", "r", "r"], zeilen: v.zeilen.slice(0, ZEILEN).map((z) => [z.name, w(z, "verpasst"), w(z, "erledigt"), w(z, "neu"), w(z, "offen")]), summe: ["Zusammen", w(v, "verpasst"), w(v, "erledigt"), w(v, "neu"), w(v, "offen")] }));
  }
  b.push(abschnittBlock({ titel: "Was offen ist" }));
  b.push(tabelleBlock({ kopf: ["Teil", "Offen", "Überfällig"], ausrichtung: ["l", "r", "r"], zeilen: teile.map((t) => [t.name, t.gelesen ? zahl(t.zahl) : NG, t.gelesen ? zahl(t.ue) : "–"]) }));
  for (const t of teile.filter((x) => x.gelesen && x.zahl)) {
    const l = L(t.faelle), rest = l.length - ZEILEN;
    b.push(tabelleBlock({ titel: t.name, kopf: ["Was", "Wo", "Bis", "Dran"], ausrichtung: ["l", "l", "l", "l"], zeilen: l.slice(0, ZEILEN).map((f) => [t.teil === 4 || t.teil === 6 ? f.was : t.teil === 3 ? `${f.art}: ${f.was}` : f.art, f.wo || "–", f.bis ? `${de(f.bis)}${f.ueberfaellig ? ", überfällig" : ""}` : "keine Frist", DROLE_LABEL[f.wer] || "nicht eingetragen"]) }));
    if (rest > 0) b.push(textBlock(`${rest === 1 ? "Ein weiterer Fall steht" : `${zahl(rest)} weitere Fälle stehen`} in der App: QM-Übersicht, „${t.name}“.`, "hinweis"));
  }
  return neuesDokument({ titel: `Wochenbericht Qualität, KW ${w.kw}/${w.jahr}`, untertitel: `${de(w.von)} bis ${de(w.bis)}, Stand ${de(heute)}${stand ? `, ${stand} Uhr` : ""}`, meta: [["Für", "Geschäftsführung"], ["Von", "Qualitätsmanagement"]], bloecke: b, dateiname: `Wochenbericht-Qualitaet_KW${String(w.kw).padStart(2, "0")}-${w.jahr}.pdf` });
}
/** La feuille « Wochenbericht erstellen? » : ce que le rapport contiendra, avant le Ja. */
export function berichtBlatt({ leitwerk: q, heute, laedt = false }) {
  const w = berichtWoche(heute);
  return { id: "wochenbericht", was: `Wochenbericht KW ${w.kw} erstellen?`, wo: `${de(w.von)} bis ${de(w.bis)}`, wann: null, folge: null, bis: null, geste: "PDF herunterladen", schwere: "info", nurBekannt: true, quelle: "", ziel: null,
    warumDu: `${q.satz} Im Bericht stehen die Zahlen der Woche neben der letzten Woche und was offen ist. Es wird nichts verschickt.${laedt ? " Es werden noch Fälle gelesen: Der Bericht sagt, dass er nicht vollständig ist." : ""}` };
}
