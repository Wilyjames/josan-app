// ============================================================
//  M9 L5-v2 (30.11.2026) · C21 — UNE KRANKMELDUNG NON TRANCHÉE N'APPARAISSAIT PAS DANS LE PLAN.
//
//  Le plan ne voit une absence qu'ACCORDÉE (`abwesenheitInKraft`, regeln.js:32 → buildAbsences, lib/woche.js) : un
//  Mitarbeiter qui s'est déclaré malade ce matin reste « libre » au plan jusqu'à la décision, et l'Einsatzleitung
//  peut le planifier sans le savoir. Sous l'interrupteur, le jour concerné porte UNE MARQUE « Krankmeldung offen » :
//  un avertissement, PAS une exclusion — regeln.js:32 reste tel quel, seul `genehmigt` exclut (isAbsent,
//  abwesenheitAm, la porte de planification ne changent pas).
//  Seulement le FAIT : aucun motif, aucune pièce, aucun diagnostic. Seulement typ « krank » : une Krankmeldung que
//  le serveur masque en « abwesend » (qui ne lit pas la santé, 075-2) ne se marque pas — la marque dirait la santé.
//  Le jour : la clé du plan (isoDay du jour de la cellule, comme isAbsent) dans [von, bis || von] ; le nom :
//  namensSchluessel, comme l'index de buildAbsences.
//
//  INTERRUPTEUR `plan:krank_offen_hinweis_1130`, AUS : AUS (défaut, clé absente, autre valeur, erreur) = rien.
//  Interrupteur CLIENT : fiche docs/schalter/plan-krank-offen-hinweis-1130.md. Banc src/__tests__/l5/krank-offen-hinweis.test.js
//  LE CÂBLAGE DANS LE PLAN vit dans App.jsx (la cellule du Wochenplan, l.10845) : il n'est PAS posé ici. Il est livré
//  en patch (une ligne d'import, une ligne de cellule) à poser par la coordination avec sa couche _patchStand.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { namensSchluessel } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";
import { abwesenheitUnentschieden } from "./logic.js";

export const KRANK_OFFEN_HINWEIS = "plan:krank_offen_hinweis_1130";
export const KRANK_OFFEN_TEXT = "Krankmeldung offen";
const TAG = /^\d{4}-\d{2}-\d{2}$/;

/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function krankOffenHinweisAn() {
  try { return schalterAn(KRANK_OFFEN_HINWEIS) === true; } catch { return false; }
}

const INDEX = new WeakMap();
/** Les Krankmeldungen non tranchées, par clé de nom : [{ von, bis }]. Une liste par tableau d'Anträge (mémo). */
function index(antraege) {
  if (!Array.isArray(antraege)) return null;
  let m = INDEX.get(antraege);
  if (m) return m;
  m = new Map();
  for (const a of antraege) {
    if (!a || a.typ !== "krank" || !abwesenheitUnentschieden(a.status) || a.deletedAt) continue;
    const von = String(a.von || "").slice(0, 10), bis = String(a.bis || a.von || "").slice(0, 10);
    const k = namensSchluessel(a.name);
    if (!k || !TAG.test(von) || !TAG.test(bis)) continue;
    if (!m.has(k)) m.set(k, []);
    m.get(k).push({ von, bis });
  }
  INDEX.set(antraege, m);
  return m;
}

/** Ce jour (Date de la cellule, ou « AAAA-MM-JJ ») porte-t-il une Krankmeldung non tranchée de cette personne ? */
export function krankOffenAm(antraege, name, tag, an = krankOffenHinweisAn()) {
  if (an !== true) return false;
  const t = tag instanceof Date ? isoDay(tag) : String(tag || "").slice(0, 10);
  if (!TAG.test(t)) return false;
  const m = index(antraege);
  const l = m && m.get(namensSchluessel(name));
  return !!(l && l.some((z) => z.von <= t && t <= z.bis));
}

/** Le mot de la marque, ou null. Une absence accordée (déjà marquée par le plan) n'en reçoit pas une seconde. */
export function krankOffenHinweis(antraege, name, tag, { abwesend = null, an } = {}) {
  if (abwesend) return null;
  return krankOffenAm(antraege, name, tag, an === undefined ? krankOffenHinweisAn() : an) ? KRANK_OFFEN_TEXT : null;
}
