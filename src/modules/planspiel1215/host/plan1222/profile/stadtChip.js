// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/stadtChip.js — le Regelkreis de la personne, en court, sur l'étiquette de SON bâtiment (décision du 22.12 :
//  à l'arrivée on voit la ville entière, rien ne la recouvre) ; et les ponts des conditions, qui ne disent « frei » que si c'est prouvé. PUR.
//  Complète app.planStadt() (bild/stadt.js) sans rien y recalculer : { chips, bed, fiche, kette }.
// ============================================================
import { BEDINGUNGEN } from "./daten.js";
import { grundVon, kopfVon } from "./schirme.js";

const kurz = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
export const LANG = 34;
/** Soll, Ist, ce qui bloque : trois lignes au plus. */
export function meinChip(mein) {
  if (!mein || !mein.regelkreis) return null;
  const r = mein.regelkreis, [soll, abw, , ist] = r.schritte, k = mein.kreis, m = mein.massnahmen && mein.massnahmen[0];
  const weicht = k.zustand === "orange" || k.zustand === "rot", blind = k.zustand === "nicht_gelesen";
  const grund = blind ? `Es fehlt: ${k.ist.nichtGelesen || "die Messung"}` : weicht ? (k.befunde.length ? kopfVon(k.befunde[0]) + (k.befunde.length > 1 ? ` und ${k.befunde.length - 1} weitere` : "") : m && m.eigen ? `${m.fall}: ${m.anzahlText}` : abw.wert) : k.zustandText;
  const klasse = blind ? "z-leer" : k.zustand === "rot" ? "z-rot" : weicht ? "z-gelb" : k.zustand === "gruen" ? "z-ok" : "z-leise";
  return { name: "Mein Platz", zeilen: [[kurz(`Soll ${soll.wert}`, LANG), "z-wert"], [kurz(`Ist ${ist.wert}`, LANG), "z-wert"], [kurz(grund, LANG), klasse]], kurz: `Mein Platz · ${weicht ? "offen" : blind ? "nicht gelesen" : k.zustand === "gruen" ? "im Ziel" : "nicht ganz gemessen"}`, art: weicht ? "rot" : "wert", marke: { b: "person" }, mein: true };
}
/** La ville de base + l'étiquette de la personne + les ponts prouvés par les écrans. */
export function stadtMit(basis, { mein = null, schirm = null } = {}) {
  if (!basis) return basis;
  const chips = { ...basis.chips }, bed = { ...basis.bed }, fiche = { ...basis.fiche }, c = meinChip(mein);
  if (c) chips[`prof.${mein.profil}`] = c;
  for (const b of schirm ? BEDINGUNGEN : []) {
    const id = `bed.${b.key}`, alt = chips[id], l = schirm.anPlatz(id), q = schirm.quelle(id); if (!alt || !q) continue;
    if (alt.art === "rot") continue;   // la file a déjà un cas, en heures : elle reste
    const n = l.length, wort = `${n} ${n === 1 ? "Fall" : "Fälle"}`, grund = grundVon(q);
    if (n) { chips[id] = { ...alt, zeilen: [[`${wort} offen`, "z-gelb"], [kurz(kopfVon(l[0]), LANG), "z-leise"]], kurz: `${alt.name} · ${wort}`, knapp: wort, art: "rot", farbe: "#FFB547" }; bed[id] = { offen: n }; }
    else if (grund) { const { farbe, ...rest } = alt; chips[id] = { ...rest, zeilen: [[q.zustand === "teil" ? "nicht ganz gelesen" : "nicht gelesen", "z-leer"]], kurz: "", art: "" }; void farbe; bed[id] = null; }
    if ((n || grund) && fiche[id]) fiche[id] = { ...fiche[id], kreis: { ...fiche[id].kreis, gemessen: n ? `${wort} offen · ${q.name}` : `nicht gelesen (${grund})`, abstand: n ? `${wort} zu viel` : null }, zeilen: [["Offene Fälle", n ? String(n) : "nicht gelesen"], ...l.slice(0, 3).map((x) => ["Grund", x.titel])] };
  }
  return { ...basis, chips, bed, fiche };
}
