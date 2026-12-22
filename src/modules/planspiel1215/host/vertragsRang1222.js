// ============================================================
//  PLANSPIEL · I.15c (C2-PS-KONZEPT-ENTSCHEIDUNG-2, 22.12.2026) — LE CONTRAT DANS LE CLASSEMENT DES OPTIONS.
//  Concept V2 ch. 2 question 1 (commande ferme, enveloppe, demande, hypothèse), 5.1 et 7.6 (priorité contractuelle).
//  LA règle, la même pour « Wenn? » (wennEinsOptionen1222.js) et pour le moteur commun (plan1222/simkern, optimum) :
//   ① les heures d'abord : une possibilité qui perd moins d'heures reste devant, quel que soit le client ;
//   ② à heures égales, celle qui perd chez le contrat le moins engagé passe devant : Hypothese, puis angefragt, puis le reste
//      (feste Bestellung, Vertragsrahmen, et « nicht hinterlegt » : un contrat non saisi n'est jamais traité comme une hypothèse) ;
//   ③ à Art égale, la priorité la plus haute (1) se protège d'abord ; sans priorité = après toutes les priorités.
//  Clé planspiel:konzept_auftrag_daten_1222 (la lecture) : AUS ou non lu → poids 0 partout, le classement d'avant, à l'identique.
//  Einsatz → projet : la règle de l'app (v2/ansicht/lage/auftragArt1222.js#projekteFuerEinsatz). PUR ici, sauf `vertragLesen`.
// ============================================================
import { einsatzNummern, projekteFuerEinsatz, auftragArtAn } from "../../v2/ansicht/lage/auftragArt1222.js";
import { AUFTRAGSARTEN, AUFTRAGSART_TEXT } from "../../v2/modell/auftrag.js";
import { stundenText } from "../../v2/kern/zeit.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const norm = (v) => (v == null ? "" : String(v)).trim().toLowerCase();
const STUFE = Object.freeze({ hypothese: 0, angefragt: 1 });
export const VERTRAG_LEER = "nicht hinterlegt";

/** Une ligne de projet → { art, prioritaet, gewicht } ; gewicht entier : l'Art (0, 100, 200) + la priorité (99 pour 1 … 1 pour 99 ; 0 sans). */
export function gewichtVon(z) {
  const art = z && AUFTRAGSARTEN.includes(z.auftragsart) ? z.auftragsart : null, p = z && Number.isInteger(z.vertragsprioritaet) && z.vertragsprioritaet >= 1 && z.vertragsprioritaet <= 99 ? z.vertragsprioritaet : null;
  return { art, prioritaet: p, gewicht: (art in STUFE ? STUFE[art] : 2) * 100 + (p == null ? 0 : 100 - p) };
}
/** Ce que dit le contrat, en mots courts. */
export const vertragWort = (g) => { const w = [g.art ? AUFTRAGSART_TEXT[g.art] : "", g.prioritaet ? `Priorität ${g.prioritaet}` : ""].filter(Boolean); return w.length ? w.join(", ") : VERTRAG_LEER; };

/**
 * @param vertrag { gelesen, zeilen, weeks } (vertragLesen) ; non lu ou aucune valeur saisie → null : le contrat ne classe rien.
 * → (engagementId, baustelle) → { art, prioritaet, gewicht } ; plusieurs projets possibles → le plus engagé (on protège, on ne devine pas).
 */
export function vertragLeser(vertrag) {
  const zeilen = vertrag && vertrag.gelesen === true ? liste(vertrag.zeilen) : [];
  if (!zeilen.some((z) => { const g = gewichtVon(z); return g.art || g.prioritaet; })) return null;
  const merk = new Map();
  return (id, baustelle = "") => {
    const k = `${id}§${norm(baustelle)}`;
    if (!merk.has(k)) {
      const n = einsatzNummern(id, vertrag.weeks) || { pnr: "", anr: "" };
      merk.set(k, projekteFuerEinsatz({ ...n, baustelle: norm(baustelle) }, zeilen).map(gewichtVon).reduce((a, g) => (!a || g.gewicht > a.gewicht ? g : a), null) || gewichtVon(null));
    }
    return merk.get(k);
  };
}

/** [{ id, wo, minuten }] (ce qui reste ungedeckt) → { wert, teile: [{ text, minuten }] }, le contrat le plus engagé d'abord. */
export function schadenVon(offen, leser) {
  if (!leser) return { wert: 0, teile: [] };
  const je = new Map(); let wert = 0;
  for (const x of offen) if (x.minuten > 0) {
    const g = leser(x.id, x.wo), text = vertragWort(g), alt = je.get(text);
    wert += x.minuten * g.gewicht; je.set(text, { text, gewicht: g.gewicht, minuten: (alt ? alt.minuten : 0) + x.minuten });
  }
  return { wert, teile: [...je.values()].sort((a, b) => b.gewicht - a.gewicht || a.text.localeCompare(b.text, "de")).map(({ text, minuten }) => ({ text, minuten })) };
}
export const schadenText = (s) => s.teile.map((t) => `${stundenText(t.minuten)} ${t.text}`).join(" · ");

/** La lecture (une fois par calcul). Clé AUS → null (rien demandé) ; refus ou réseau → { gelesen: false }. Ne lève jamais. */
export async function vertragLesen(weeks, { an = auftragArtAn, lesen = null } = {}) {
  if (!an()) return null;
  try {
    const r = await (lesen || (await import("../../v2/anschluss/auftragLesen1222.js")).auftragArtLesen)();
    return r && r.gelesen === true ? { gelesen: true, zeilen: liste(r.zeilen), weeks: liste(weeks) } : { gelesen: false, zeilen: [], weeks: [] };
  } catch { return { gelesen: false, zeilen: [], weeks: [] }; }
}
