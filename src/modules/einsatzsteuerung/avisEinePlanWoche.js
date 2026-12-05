// ============================================================
//  04.12.2026 · M10-B1 — UNE MISE À JOUR DE « PLAN SENDEN » REMPLACE LA
//  CLOCHE « BITTE BESTÄTIGEN » DE LA MÊME SEMAINE.
//
//  Mesuré (audit B1) : la cloche groupée d'un homme prend l'id de sa PREMIÈRE
//  Schicht (planStille.js `zuweisungAvise`). 1er envoi : mardi + jeudi →
//  `schicht-zuweisung:M7:<semaine>:0:1` ; lundi ajouté et renvoi → `…:0:0`.
//  L'ancienne restait ouverte : deux cloches pour la même semaine, et si mardi
//  était retiré, l'ancienne ne se soldait jamais.
//  Décision (propriétaire, déléguée à M10, 04.12) : une seule cloche par homme
//  et par semaine.
//
//  APRÈS un envoi réussi, pour chaque homme servi : ses AUTRES cloches
//  `schicht_zuweisung` de cette semaine sont retirées. Lecture bornée (4 s) ;
//  illisible = rien retiré. Tâche de fond : l'envoi ne l'attend pas.
//
//  INTERRUPTEUR : `read_from["einsatzsteuerung:avis_eine_pro_woche_1204"] =
//  "an"`. AUS (défaut, carte illisible comprise) = l'app d'hier : rien lu,
//  rien retiré. Fiche : docs/schalter/einsatzsteuerung-avis-eine-pro-woche-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { notificationsRepository } from "../notifications/repository.js";

export const AVIS_EINE_PRO_WOCHE_SCHALTER = "einsatzsteuerung:avis_eine_pro_woche_1204";
export const AVIS_LESEN_FRIST_MS = 4000;
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function avisEineProWocheAn() {
  if (forciert.has(AVIS_EINE_PRO_WOCHE_SCHALTER)) return forciert.get(AVIS_EINE_PRO_WOCHE_SCHALTER);
  try { return schalterAn(AVIS_EINE_PRO_WOCHE_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function avisEineProWocheSetzen(an) {
  if (an == null) forciert.delete(AVIS_EINE_PRO_WOCHE_SCHALTER); else forciert.set(AVIS_EINE_PRO_WOCHE_SCHALTER, !!an);
}

async function lesenBegrenzt(repo) {
  let uhr = null;
  try {
    const r = await Promise.race([
      Promise.resolve().then(() => repo.meldungenVomTyp(["schicht_zuweisung"])).catch(() => null),
      new Promise((res) => { uhr = setTimeout(() => res(null), AVIS_LESEN_FRIST_MS); }),
    ]);
    return Array.isArray(r) ? r : null;
  } catch { return null; } finally { if (uhr) clearTimeout(uhr); }
}

/** Retire, pour chaque homme d'`avise` (les cloches qui viennent de partir),
 *  ses autres cloches « bitte bestätigen » de la semaine `weekTag`.
 *  AUS : `{ ids: [] }`, rien lu. Ne lève jamais. */
export async function alteAviseZurueckziehen({ weekTag, avise } = {}, repo = notificationsRepository) {
  if (!avisEineProWocheAn() || !weekTag || !Array.isArray(avise) || !avise.length) return { ids: [] };
  const neu = new Map();
  for (const a of avise) {
    if (!a || !a.an || !a.id) continue;
    if (!neu.has(a.an)) neu.set(a.an, new Set());
    neu.get(a.an).add(String(a.id));
  }
  if (!neu.size) return { ids: [] };
  const alte = await lesenBegrenzt(repo);
  if (!alte) return { ids: [] };
  const ids = alte.filter((n) => n && n.typ === "schicht_zuweisung" && !n.zurueckgezogen_am && n.id
    && neu.has(n.an) && n.ziel && String(n.ziel.weekTag) === String(weekTag) && !neu.get(n.an).has(String(n.id)))
    .map((n) => String(n.id));
  if (!ids.length) return { ids: [] };
  try { await repo.zurueckziehenAlle(ids); } catch (e) { console.warn("[plan] alte Bestätigungs-Glocke blieb stehen", e); return { ids: [] }; }
  return { ids };
}
