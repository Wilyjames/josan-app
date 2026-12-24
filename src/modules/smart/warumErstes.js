// ============================================================
//  N4 · 13.12.2026 — ligne 208 (§ M4.6 « Warum? » remonte au premier événement), parts JosanBand et Herkunft
//  (clé zwilling:warum_erstes_1213, AUS par défaut ; AUS : la bande et le volet sont ceux d'hier, au caractère près).
//
//  Hier, le « Warum? » de la bande Josan récitait la cause écrite de la règle, et le volet Herkunft la règle et
//  les sources sans aucune heure. Ici :
//   · bande : la phrase est rattachée au fait de la file du serveur qui porte le même identifiant, et la chaîne
//     est celle de `warumLebendig` (conceptReste/warum.js) — le même juge que le Zwilling, pas un second ;
//   · Herkunft : chaque source datée porte son heure ; le maillon daté le plus ancien (heure d'une source, heure
//     de lecture, ou la plus ancienne tâche de la file que l'écran compte) est marqué « erstes Ereignis ».
//  Rien de daté : on le dit, on n'invente pas. Aucun fait protégé (santé, paie) n'est lu.
// ============================================================
import { leerSatz } from "../../lib/planUngelesen.js";
import { schalterAn } from "../../data/backendFlag.js";
import { warumLebendig, alterText } from "../zwillingRegler/conceptReste/warum.js";
import { GESCHUETZT } from "../zwillingZustand/zustand.js";
import { dimensionVonRegel, DIMENSION } from "../../lib/smart/dimensionen.js";

export const WARUM_ERSTES_SCHALTER = "zwilling:warum_erstes_1213";
export function warumErstesAn() { try { return schalterAn(WARUM_ERSTES_SCHALTER) === true; } catch { return false; } }

const txt = (v) => (v == null ? "" : String(v).trim());
const ms = (x) => { const t = Date.parse(String(x || "")); return Number.isFinite(t) ? t : null; };
const offen = (f) => f && !f.geschuetzt && !GESCHUETZT.includes(f.regel);

/** La phrase de la bande, à la forme d'un fait de la file : le fait du serveur au même identifiant s'il existe
 *  (il porte chantier, Schicht, personne), sinon la phrase seule. */
export function satzAlsEintrag(s, fakten = []) {
  if (!s) return null;
  const f = (Array.isArray(fakten) ? fakten : []).find((x) => offen(x) && txt(x.id) && txt(x.id) === txt(s.id)) || null;
  const d = f && f.daten && typeof f.daten === "object" ? f.daten : {};
  return {
    id: txt(s.id), regel: txt(s.regel) || (f ? txt(f.regel) : ""), text: txt(s.text) || (f ? txt(f.titel) : ""),
    ursache: txt(s.ursache) || txt(d.ursache) || null, frist: txt(s.frist) || (f ? txt(f.frist) : "") || null,
    ...(d.baustelle ? { baustelle: txt(d.baustelle) } : {}), ...(d.sid ? { sid: txt(d.sid) } : {}), ...(d.person ? { person: txt(d.person) } : {}),
  };
}

/** La chaîne d'une phrase de la bande ; sans maillon vécu daté, elle finit par « Erstes Ereignis unbekannt ». */
export function satzWarum(s, { fakten = [], schichten = [], jetzt = new Date(), heute = "" } = {}) {
  const e = satzAlsEintrag(s, fakten);
  if (!e) return [];
  const k = warumLebendig(e, { fakten: (Array.isArray(fakten) ? fakten : []).filter(offen), schichten: Array.isArray(schichten) ? schichten : [], jetzt, heute });
  if (k.some((x) => x.erstes)) return k;
  return [...k, { art: "unbekannt", text: leerSatz("Kein datiertes Ereignis bekannt — nichts wird erfunden.") }];
}

/** Les trois dimensions de la Lage qui comptent la file (les mêmes que `vonLageDimension`). */
export const DIM_FILE = Object.freeze([DIMENSION.KOMPASS, DIMENSION.VORSCHAU, DIMENSION.RADAR]);

/** La plus ancienne tâche de la file comptée dans une dimension de la Lage (heure de son premier passage). */
export function erstesDerDimension(dimension, fakten = []) {
  const id = txt(dimension);
  if (!id) return null;
  const kand = (Array.isArray(fakten) ? fakten : [])
    .filter((f) => offen(f) && ms(f.erste_am) != null && dimensionVonRegel(f.regel).id === id)
    .sort((a, b) => ms(a.erste_am) - ms(b.erste_am));
  return kand.length ? { text: txt(kand[0].titel) || "Älteste Aufgabe", zeit: String(kand[0].erste_am), quelle: "Gemeinsame Warteschlange" } : null;
}

/**
 * Les maillons datés d'une provenance, du plus récent au plus ancien ; le plus ancien passé est `erstes`.
 * @param h       la provenance (`herkunftVon`)
 * @param erstes  { text, zeit } facultatif : ce que l'écran sait de plus ancien sur ce qu'il compte
 * @returns [{ text, zeit, alter, erstes? }] — vide si rien n'est daté
 */
export function herkunftZeitleiste(h, { erstes = null, jetzt = new Date() } = {}) {
  if (!h) return [];
  const j = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const aus = [];
  for (const q of Array.isArray(h.quellen) ? h.quellen : []) {
    if (q && q.gelesen === true && ms(q.zeit) != null) aus.push({ text: `${txt(q.name)} gelesen`, zeit: String(q.zeit) });
  }
  if (ms(h.datum) != null) aus.push({ text: "Gelesen", zeit: String(h.datum) });
  if (erstes && ms(erstes.zeit) != null) aus.push({ text: txt(erstes.text) || "Älteste Aufgabe", zeit: String(erstes.zeit), quelle: txt(erstes.quelle) || "" });
  const seen = new Set();
  const liste = aus.filter((x) => { const k = `${x.text}|${x.zeit}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .map((x) => ({ ...x, alter: alterText(x.zeit, jetzt) }))
    .sort((a, b) => ms(b.zeit) - ms(a.zeit));
  const vergangen = liste.filter((x) => j == null || ms(x.zeit) <= j);
  if (vergangen.length) vergangen[vergangen.length - 1].erstes = true;
  return liste;
}
