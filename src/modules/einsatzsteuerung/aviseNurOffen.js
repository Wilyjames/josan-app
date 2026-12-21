// ============================================================
//  28.11.2026 · AUDIT APP (lot BEST) — LA CLOCHE « BITTE BESTÄTIGEN » NE
//  DEMANDE PLUS CE QUI EST DÉJÀ CONFIRMÉ.
//
//  CONSTAT (prod, lecture seule, 28.11) : « Plan senden » (planSenden.js,
//  `zuweisungAvise`) pose à chaque homme servi une cloche
//  « N Schichten, bitte bestätigen » qui porte TOUTES ses Schichten de la
//  semaine — y compris celles qu'il a déjà confirmées et qui n'ont pas bougé.
//  Les refus en sont déjà sortis (AUD-D05-G2-008, `abgelehntLeser`) ; les
//  confirmations, non. Or cette cloche ne tombe qu'au geste de réponse
//  (schichtenGlockenErledigen → sammelGlockenPruefen) : quand tout ce qu'elle
//  porte est déjà « bestätigt », l'homme n'a plus aucun bouton à toucher et
//  elle reste ouverte pour toujours. En prod : KW47 11 cloches ouvertes sur
//  12, KW48 6 sur 7 — toutes répondues AVANT leur création.
//
//  LE GESTE : sous l'interrupteur, une Schicht dont le statut RÉSOLU est
//  « bestaetigt » (empreinte valide — l'heure changée seule comprise, ordre
//  du 22.10) ne part plus dans la cloche. « geaendert » (à reconfirmer),
//  « offen » et « pendeln » (un bouton reste) partent comme avant. La
//  Mitteilung, state:wa et la copie d'envoi ne changent pas : seul le
//  contenu de la cloche est trié ; un homme dont tout est confirmé reçoit son
//  plan sans cloche « bitte bestätigen ».
//  Lecture ratée → personne n'est retiré (la cloche d'hier).
//
//  INTERRUPTEUR : `read_from["einsatzsteuerung:avis_nur_offen_1128"] = "an"`.
//  AUS (défaut, carte illisible comprise) = l'app d'hier, octet pour octet :
//  rien n'est lu, la cloche porte toutes les Schichten.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { wochenStatus } from "../bestaetigung/logic.js";
import { maeClientAn } from "../bestaetigung/maeClient.js";
import { sitzungsLesung } from "../verwaltung/urlaubFreigabenLesen.js";

export const AVIS_NUR_OFFEN_SCHALTER = "einsatzsteuerung:avis_nur_offen_1128";
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function aviseNurOffenAn() {
  if (forciert.has(AVIS_NUR_OFFEN_SCHALTER)) return forciert.get(AVIS_NUR_OFFEN_SCHALTER);
  try { return schalterAn(AVIS_NUR_OFFEN_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function aviseNurOffenSetzen(an) {
  if (an == null) forciert.delete(AVIS_NUR_OFFEN_SCHALTER); else forciert.set(AVIS_NUR_OFFEN_SCHALTER, !!an);
}

/** Prédicat « cette Schicht entre dans la cloche ». AUS : toujours vrai, sans
 *  lecture. AN : faux pour une Schicht au statut résolu « bestaetigt »
 *  (`statusMap` du Wochenplan, sinon relu comme `abgelehntLeser`). */
export async function aviseNurOffenLeser({ week, statusMap = undefined, lesen = null } = {}) {
  if (!aviseNurOffenAn()) return () => true;
  let m = statusMap;
  if (m === undefined) {
    try {
      const l = lesen || (async (tag) => (await import("../bestaetigung/repository.js")).bestaetigungRepository.list(tag));
      const d = week && week.tag ? await (maeClientAn() ? sitzungsLesung("state:conf2", () => l(week.tag)) : l(week.tag)) : null;
      m = d ? wochenStatus(week, d.conf || {}, d.conf2 || {}) : null;
    } catch { m = null; }
  }
  return (e) => !(m && e && typeof m.get === "function" && (m.get(e.id) || {}).st === "bestaetigt");
}
