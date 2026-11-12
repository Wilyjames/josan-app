// ============================================================
//  SMART CH4 · 12.11.2026 — LE RELAIS VISIBLE DANS LA LAGE DU PROFIL COMPÉTENT
//  (PLAN-SMART-1112 §2 CH4 ; V5 §7.3).
//
//  Le relais (`lib/assistent/staffelstab.js`) part comme une notification et
//  revient comme une notification : c'est inchangé. En plus, quand
//  l'interrupteur est EIN, la question est rangée côté serveur
//  (`smart_relais_stellen`, migration 20261112420300) ; la Lage du profil
//  cible la montre « wartet auf dich » jusqu'à la réponse
//  (`smart_relais_beantworten`, posée par la cloche), et la Lage du
//  demandeur montre la réponse revenue.
//
//  INTERRUPTEUR `read_from["smart.staffelstab_lage"]` (AUS par défaut) :
//  AUS → aucun appel, aucune carte, au bit près comme hier.
//  Trois états : `undefined` = rien à montrer ; `null` = pas lu ; objet = lu.
// ============================================================
import { useEffect, useState } from "react";
import { readFromKarte } from "../../data/backendFlag.js";

export const RELAIS_SCHALTER = "smart.staffelstab_lage";

export function relaisLageAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[RELAIS_SCHALTER] === "ein"; } catch { return false; }
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
const txt = (v) => (v == null ? "" : String(v)).trim();

/** La question relayée vient de partir (la notification est passée) : on la
 *  range pour la Lage. AUS : rien (`undefined`). Un refus du serveur ne
 *  défait rien : la notification est partie, la cloche reste la porte. */
export async function relaisStellen(meldung, { rpc = echtesRpc, karte = null } = {}) {
  if (!relaisLageAn(karte)) return undefined;
  const m = meldung && typeof meldung === "object" ? meldung : {};
  const an = txt(m.an).startsWith("dispo:") ? txt(m.an).slice("dispo:".length) : "";
  if (!txt(m.id) || !an || !txt(m.text)) return null;
  try { return await rpc("smart_relais_stellen", { p_id: txt(m.id), p_an_profil: an, p_frage: txt(m.text) }); } catch { return null; }
}

/** La réponse est partie depuis la cloche : la question se ferme dans la Lage. */
export async function relaisBeantworten(meldung, antwort, { rpc = echtesRpc, karte = null } = {}) {
  if (!relaisLageAn(karte)) return undefined;
  const id = txt(meldung && meldung.id);
  if (!id || !txt(antwort)) return null;
  try { return await rpc("smart_relais_beantworten", { p_id: id, p_antwort: txt(antwort) }); } catch { return null; }
}

export async function relaisLageLesen({ rpc = echtesRpc } = {}) {
  try {
    const r = await rpc("smart_relais_lage", {});
    return r && Array.isArray(r.wartet) && Array.isArray(r.meine) ? r : null;
  } catch { return null; }
}

/** La Lage : `undefined` si AUS ; `null` tant que rien n'est lu ; sinon
 *  `{ wartet, meine }`. */
export function useRelaisLage({ laden = relaisLageLesen, karte = null } = {}) {
  const zeigen = relaisLageAn(karte);
  const [stand, setStand] = useState(undefined);
  const [lesen] = useState(() => laden);
  useEffect(() => {
    if (!zeigen) return undefined;
    let lebt = true;
    Promise.resolve(lesen()).then((r) => { if (lebt) setStand(r && typeof r === "object" ? r : null); }, () => { if (lebt) setStand(null); });
    return () => { lebt = false; };
  }, [zeigen, lesen]);
  return zeigen ? (stand === undefined ? null : stand) : undefined;
}
