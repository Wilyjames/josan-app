// ============================================================
//  NUIT 30.11 · L3 vague 2 (C10-LN, étape 6a) — LN ACCEPTÉ → LA FACTURE.
//
//  LE MANQUE (base eab71a3d38) : l'acceptation posait la croix LN et
//  s'arrêtait là ; aucune cloche ne disait « ce chantier est abrechenbar ».
//  Le coordinateur a tranché (30.11) : la personne qui facture est le
//  LN-Management. La liste « Ohne RE » existe, mais rien ne l'appelait.
//
//  LE GESTE, sous read_from["ln:abrechenbar_glocke_1130"] = "an" (AUS : rien) :
//   · acceptation d'un jour (`akzeptieren`), réception papier (`alsErhalten`)
//     ou d'un Leistungszeitraum (`boxAkzeptieren`) d'un Kasten SANS RE →
//     `ln_abrechenbar` à `dispo:lnb`, id stable `ln-abrechenbar:<clé>` ;
//   · la RE posée (« RE setzen », Rechnung zugeordnet), le refus ou la reprise
//     de l'acceptation la retirent.
//  Best-effort : une cloche muette n'annule jamais une décision.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { notificationsRepository } from "../notifications/repository.js";

export const LN_ABRECHENBAR_SCHALTER = "ln:abrechenbar_glocke_1130";

export function lnAbrechenbarGlockeAn() {
  try { return schalterAn(LN_ABRECHENBAR_SCHALTER) === true; } catch { return false; }
}

export const abrechenbarId = (key) => `ln-abrechenbar:${key}`;
const txt = (v) => String(v == null ? "" : v).trim();

/** La cloche « abrechenbar » d'une entrée de la liste LN-Management (jour ou box), ou null. */
export function abrechenbarGlocke(e, { weekTag = "", datum = "" } = {}) {
  if (!lnAbrechenbarGlockeAn() || !e || e.reFlag || !txt(e.key)) return null;
  return {
    id: abrechenbarId(e.key), an: "dispo:lnb", typ: "ln_abrechenbar", prioritaet: "wichtig",   // Z1 audit-fix 13.12 (audit business HAUT 7) : une LN abrechenbar attend une facture — pas « normal »
    titel: "LN akzeptiert — abrechenbar",
    text: [txt(e.title) || "Baustelle", txt(datum), "Rechnung zuordnen"].filter(Boolean).join(" · "),
    ziel: { view: "ln", weekTag, bi: e.bi, ...(e.d != null ? { tag: e.d } : {}), lnKey: e.key },
  };
}

export async function lnAbrechenbarMelden(e, opt) {
  const g = abrechenbarGlocke(e, opt);
  if (!g) return null;
  try { await notificationsRepository.sende(g); } catch (err) { console.warn("[ln] abrechenbar", err); }
  return g;
}

/** Retire les cloches « abrechenbar » des clés données (AUS : rien). */
export async function lnAbrechenbarErledigt(keys = []) {
  if (!lnAbrechenbarGlockeAn()) return;
  for (const k of [...new Set((keys || []).map(txt).filter(Boolean))]) {
    try { await notificationsRepository.zurueckziehen(abrechenbarId(k)); } catch (err) { console.warn("[ln] abrechenbar zurück", err); }
  }
}
