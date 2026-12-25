// ============================================================
//  Z1 · AUTO-PLAN lot 2 (14.12.2026) — « TAUSCH JETZT IM PLAN EINTRAGEN » SANS SECOND CLIC.
//  Sous autopilot:plan_1214 + zwilling:autopilot_1214 : dès qu'un Schichttausch est GENEHMIGT par la Disposition
//  (sa décision reste humaine, c'est elle qui accorde), l'échange s'inscrit seul au plan — par le même chemin que le
//  bouton (`sa.tauschUmsetzen` → `tauschAnwenden` de l'hôte), donc avec TOUS ses garde-fous d'hier : jour annulé
//  (schichtTor), case qui ne porte plus le demandeur, Schicht déjà décomptée (abgerechnet), doublon du repreneur.
//  Prudence de l'autopilote, en plus : seulement une Schicht DATÉE et pas passée (jour de Berlin) — une Schicht passée
//  ou sans date reste au clic humain (elle peut toucher des heures déjà faites). Une tentative par Antrag et par
//  session ; un refus ne sonne rien (le bouton et son motif restent à l'écran, comme hier).
//  Trace : une ligne « automatisch » dans autopilot_planung_spur (RPC autopilot_planung_melden, 20261214130100).
//  AUS : aucun effet, aucun appel — l'écran d'hier.
//  ÉTEINT EN PLUS (décision DOK 14.12) : `TAUSCH_AUTO_FREIGEGEBEN = false` — la propriétaire a choisi « Vorschlag puis
//  confirmation » le 11.08 ; tant qu'elle n'a pas dit autre chose, même l'autopilote allumé laisse le bouton d'hier.
// ============================================================
import { useEffect } from "react";
import { heuteIso } from "../../lib/dates.js";
import { tt } from "../../i18n.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { nurVorschlagAn } from "../../lib/vernetzung/nurVorschlag1225.js";   // 25.12. (ordre du Chef) : clé planung:nur_einsatzleitung_1225 AN → le plan ne change jamais seul, le bouton reste
import { autopilotPlanungAn, AUTOPILOT_REGEL } from "./schalter.js";
import { queryClient } from "../../data/queryClient.js";   // K-ROUGES-C (n°39) : la carte « Heute automatisch erledigt » relit la trace qu'on vient d'écrire

/** Décision de la propriétaire attendue : false = jamais automatique, même sous l'autopilote. */
export const TAUSCH_AUTO_FREIGEGEBEN = false;
/** fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-2, 21.12) : AN → le Tausch genehmigt s'inscrit seul au niveau ≥ 4 (garde-fous du bouton gardés). */
export const OHNE_DECKEL_SCHLUESSEL = "fix:autonomie_ohne_deckel_1221";
const ohneDeckelAn = () => { try { return schalterAn(OHNE_DECKEL_SCHLUESSEL) === true; } catch { return false; } };

const VERSUCHT = new Set();
const sb = async () => (await import("../../supabase.js")).supabase;

/** Règle pure : l'autopilote peut-il inscrire ce Tausch ? (bancs) */
export function tauschAutoBereit({ a, darf, anwenden, fehler, heute }) {
  const x = a || {};
  if (x.typ !== "tausch" || x.status !== "genehmigt" || !x.id) return false;
  if (!darf || !anwenden || fehler) return false;
  const d = String((x.schichtRef && x.schichtRef.datum) || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !/^\d{4}-\d{2}-\d{2}$/.test(String(heute || ""))) return false;
  return d >= heute;
}

/** La trace « automatisch » ; jamais bloquante (une trace refusée ne défait rien). */
export async function tauschAutoMelden(id, { rpc = null } = {}) {
  try {
    const aufruf = rpc || (async (p) => (await sb()).rpc("autopilot_planung_melden", p));
    await aufruf({ p_art: "tausch_umgesetzt", p_objekt: String(id) });
  } catch { /* trace seulement */ }
}

/** Une tentative, sans bruit en cas de refus ; `an` / `heute` / `melden` : bancs. */
export async function tauschAutoUmsetzen({ a, sa, drole, tauschAnwenden, toast = null, melden = tauschAutoMelden }) {
  if (VERSUCHT.has(a.id)) return false;
  VERSUCHT.add(a.id);
  try {
    await sa.tauschUmsetzen({ id: a.id, umgesetztVon: drole, anwenden: async (x) => tauschAnwenden(x) });
  } catch { return false; }
  await melden(a.id);
  try { queryClient.invalidateQueries({ queryKey: ["autopilot-planung-heute"] }); } catch { /* hors React */ }
  if (toast) toast("✓ " + tt("Tausch automatisch im Plan eingetragen"));
  return true;
}

export function useTauschAutoUmsetzen({ a, sa, drole, tauschAnwenden, darf, fehler, toast, an = undefined, heute = undefined }) {
  const ein = an === undefined ? (TAUSCH_AUTO_FREIGEGEBEN || ohneDeckelAn()) && !nurVorschlagAn() && autopilotPlanungAn({ noetig: AUTOPILOT_REGEL.ALLEIN }) : !!an;
  const bereit = ein && tauschAutoBereit({ a, darf, anwenden: tauschAnwenden, fehler, heute: heute === undefined ? heuteIso() : heute });
  const id = a && a.id;
  useEffect(() => {
    if (bereit) tauschAutoUmsetzen({ a, sa, drole, tauschAnwenden, toast });
  }, [bereit, id]);   // eslint-disable-line react-hooks/exhaustive-deps
}

export const _fuerBank = { zuruecksetzen: () => VERSUCHT.clear() };
