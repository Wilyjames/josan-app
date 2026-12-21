// ============================================================
//  21.11.2026 · CONF2-3 — RETIRÉ APRÈS AVOIR CONFIRMÉ, PUIS REMIS DANS LA
//  MÊME CASE : « PLAN SENDEN » LE COMPTE DE NOUVEAU.
//
//  Retirer un homme qui a confirmé lui envoie la cloche critique « Aus Schicht
//  entfernt — du bist für diesen Einsatz NICHT mehr eingeplant » (typ
//  `schicht_entfernt`). Remis ensuite À LA MAIN dans la même case, sa copie
//  envoyée est identique à ce qu'il voit : « Plan senden » ne le comptait pas,
//  et son dernier mot reçu restait « NICHT mehr eingeplant ».
//
//  Remède (a), préféré par M6, OUI de M3 sur la tête : aucune écriture de
//  `state:conf2`, aucun changement de clé. Une cloche `schicht_entfernt`
//  encore ouverte, posée APRÈS son dernier envoi, pour une case où il est de
//  nouveau planifié, le rend « veraltet » : il repasse dans le compteur et
//  l'envoi le reprend ; l'envoi réussi retire alors cette cloche (en tâche de
//  fond, règle du train n°1). « Rückgängig » la retirait déjà (wiederMelden.js).
//
//  INTERRUPTEUR : `read_from["einsatzsteuerung:entfernt_wieder_senden_1121"]
//  = "an"`. AUS (défaut, carte illisible comprise) = l'app d'hier, octet pour
//  octet : aucune cloche lue, le compteur et l'envoi d'hier.
//  Fiche : docs/schalter/einsatzsteuerung-entfernt-wieder-senden-1121.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { clean, namensSchluessel } from "../../lib/format.js";
import { personInhalt } from "../../lib/planKopie.js";
import { notificationsRepository } from "../notifications/repository.js";

export const ENTFERNT_WIEDER_SCHALTER = "einsatzsteuerung:entfernt_wieder_senden_1121";
export const ENTFERNT_LESEN_FRIST_MS = 4000;
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function entferntWiederAn() {
  if (forciert.has(ENTFERNT_WIEDER_SCHALTER)) return forciert.get(ENTFERNT_WIEDER_SCHALTER);
  try { return schalterAn(ENTFERNT_WIEDER_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function entferntWiederSetzen(an) {
  if (an == null) forciert.delete(ENTFERNT_WIEDER_SCHALTER); else forciert.set(ENTFERNT_WIEDER_SCHALTER, !!an);
}

const passt = (n, maId, weekTag, bi, d) => !!n && n.typ === "schicht_entfernt" && !n.zurueckgezogen_am
  && n.an === "ma:" + maId && n.ziel && String(n.ziel.weekTag) === String(weekTag)
  && Number(n.ziel.block) === Number(bi) && Number(n.ziel.tag) === Number(d);

/** Pure. Une cloche « Aus Schicht entfernt » ouverte, pour CETTE case, posée après son envoi `gesendet` ? */
export function wiederNachEntzug(entfernt, { maId, weekTag, bi, d, gesendet = null } = {}) {
  const id = clean(maId || "");
  if (!Array.isArray(entfernt) || !entfernt.length || !id) return false;
  return entfernt.some((n) => passt(n, id, weekTag, bi, d) && (!gesendet || String(n.created_at || "") > String(gesendet)));
}

/** Les cloches `schicht_entfernt`, lues bornées. AUS : `null`, rien n'est lu. Illisible ou muette : `null` (le compteur d'hier). */
export async function entferntGlockenLesen(repo = notificationsRepository) {
  if (!entferntWiederAn()) return null;
  let uhr = null;
  try {
    const r = await Promise.race([
      Promise.resolve().then(() => repo.meldungenVomTyp(["schicht_entfernt"])).catch(() => null),
      new Promise((res) => { uhr = setTimeout(() => res(null), ENTFERNT_LESEN_FRIST_MS); }),
    ]);
    return Array.isArray(r) ? r : null;
  } catch { return null; } finally { if (uhr) clearTimeout(uhr); }
}

/** Après un envoi réussi : chaque servi de nouveau planifié dans une case d'où une cloche ouverte le disait retiré la voit tomber. Tâche de fond. */
export function entferntGlockenZurueckziehen({ week, entfernt, empfaenger = [] } = {}, repo = notificationsRepository) {
  if (!entferntWiederAn() || !Array.isArray(entfernt) || !entfernt.length || !week) return;
  const ids = new Set();
  for (const a of empfaenger) {
    const id = clean((a && a.maId) || ""), k = namensSchluessel((a && a.name) || "");
    if (!id || !k) continue;
    ((week && week.blocks) || []).forEach((b, bi) => (b && Array.isArray(b.days) ? b.days : []).forEach((_, d) => {
      if (!personInhalt(b, d, k)) return;
      for (const n of entfernt) if (passt(n, id, week.tag, bi, d) && n.id) ids.add(n.id);
    }));
  }
  if (ids.size) void Promise.resolve().then(() => repo.zurueckziehenAlle([...ids])).catch((e) => console.warn("[plan] Entfernt-Hinweis blieb stehen", e));
}
