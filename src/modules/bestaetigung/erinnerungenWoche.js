// ============================================================
//  LAUF 4 · ma-erreichbarkeit · lot suivant (06.11.2026) — « LETZTE
//  ERINNERUNG GESENDET AM … » DANS LA LISTE DE L'ÉCRAN WHATSAPP.
//
//  La Dispo voyait « offen » sans savoir si le serveur avait déjà rappelé la
//  personne (D4, bestaetigung_erinnern). La fonction SECURITY DEFINER
//  `bestaetigung_erinnerungen_woche(p_tag)` (20261106150200) rend SEULEMENT
//  {ma_id, stufe, am} de la dernière cloche par personne, à un appelant Dispo ;
//  sinon 42501. Une lecture refusée ou tombée n'affiche rien (aucune
//  affirmation sans donnée).
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { gleicherName } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";

const sb = async () => (await import("../../supabase.js")).supabase;

/** Map maId → { stufe, am } ; `null` si la lecture n'a pas eu lieu. */
export async function erinnerungenWocheLesen(tag, { rpc = null } = {}) {
  if (!tag) return new Map();
  try {
    const aufruf = rpc || (async (p) => (await sb()).rpc("bestaetigung_erinnerungen_woche", p));
    const { data, error } = await aufruf({ p_tag: String(tag) });
    if (error || !Array.isArray(data)) return null;
    const m = new Map();
    for (const r of data) {
      const id = r && String(r.ma_id || "").trim();
      const am = r && r.am ? new Date(r.am) : null;
      if (!id || !am || Number.isNaN(am.getTime())) continue;
      m.set(id, { stufe: Number(r.stufe) || 0, am });
    }
    return m;
  } catch { return null; }
}

export function useErinnerungenWoche(tag) {
  const q = useQuery({ queryKey: ["bestaetigung", "erinnerungen", String(tag || "")],
    queryFn: () => erinnerungenWocheLesen(tag), enabled: !!tag, staleTime: 60000 });
  return q.data || null;
}

/** La dernière cloche d'un destinataire de la liste : par les maId de SES cellules,
 *  et — tour 7 (m10), comme le SQL (bestaetigung_offen : mitarbeiter par
 *  namens_schluessel) — par la fiche au NOM d'une cellule sans maId. */
export function erinnerungFuer(karte, eins, name, stammdaten = null) {
  if (!karte || !karte.size) return null;
  let best = null;
  const ihre = (eins || []).filter((e) => e && gleicherName(e.name, name));
  const ids = new Set(ihre.filter((e) => e.maId).map((e) => String(e.maId).trim()));
  for (const e of ihre) {
    if (e.maId) continue;
    const f = maByName(stammdaten, e.zellName || e.name);
    if (f && f.id) ids.add(String(f.id).trim());
  }
  for (const id of ids) { const x = karte.get(id); if (x && (!best || x.am > best.am)) best = x; }
  return best;
}

const BERLIN = { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" };
/** « Letzte Erinnerung gesendet am 06.11., 08:23 » (Stufe 2) ; « Erinnerung gesendet am … » (Stufe 1). */
export function erinnerungText(x, tt = (s) => s) {
  if (!x || !(x.am instanceof Date)) return "";
  const d = new Intl.DateTimeFormat("de-DE", BERLIN).format(x.am);
  return `${x.stufe >= 2 ? tt("Letzte Erinnerung gesendet am") : tt("Erinnerung gesendet am")} ${d}`;
}
