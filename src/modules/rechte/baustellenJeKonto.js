// ============================================================
//  RECHTE · baustellenJeKonto.js (C2-KONZEPT-RECHTE P1, 22.12.2026) — « Baustellen je Konto » : les lectures, le geste, les mots.
//  Clé concept:v2_baustelle_rechte_1222 (AUS : l'onglet n'existe pas, rien de ce fichier n'est appelé).
//  Départ : chaque compte voit toutes les Baustellen, comme aujourd'hui. Une restriction n'existe que si un humain la pose ici.
//  Le serveur juge (20261222150000 : 42501, 22023, 55000) ; aucun nom de salarié, aucun montant.
// ============================================================
import { baustellenListe } from "../audit/maMeldung.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
export const RPC_LESEN = "v2_baustelle_rechte_lesen_1222";
export const RPC_SETZEN = "v2_baustelle_rechte_setzen_1222";

/** → { jeKonto: Map(compte → [chantiers]), immerOffen: Set(compte) } ; lève l'erreur du serveur. */
export async function baustellenRechteLesen(supabase) {
  const { data, error } = await supabase.rpc(RPC_LESEN);
  if (error) throw Object.assign(new Error(error.message || "Rechte je Baustelle nicht gelesen."), { code: error.code });
  if (!data || !Array.isArray(data.konten)) throw new Error("Rechte je Baustelle nicht gelesen.");
  return { jeKonto: new Map(data.konten.map((k) => [String(k.konto), Array.isArray(k.baustellen) ? k.baustellen.map(txt) : []])),
    immerOffen: new Set((data.immer_offen || []).map(String)) };
}

/** `namen` = null : la restriction est levée. Lève l'erreur du serveur. */
export async function baustellenRechteSetzen(supabase, konto, namen) {
  const { data, error } = await supabase.rpc(RPC_SETZEN, { p_konto: konto, p_baustellen: namen });
  if (error) throw Object.assign(new Error(error.message || "Nicht gespeichert."), { code: error.code });
  return data;
}

/** Un nom par chantier, sans doublon de casse (le filtre compare en minuscules), trié. */
export function namenZusammen(...listen) {
  const m = new Map();
  for (const l of listen) for (const n of Array.isArray(l) ? l : []) { const t = txt(n); if (t && !m.has(t.toLowerCase())) m.set(t.toLowerCase(), t); }
  return [...m.values()].sort((a, b) => a.localeCompare(b, "de"));
}

/** Les chantiers que l'app connaît : le carnet des Stammdaten et le plan (4 semaines avant, 12 après). null = rien n'a pu être lu. */
export async function baustellenNamenLaden({ sd = null, wochen = null, heute = new Date() } = {}) {
  const lesenSd = sd || (async () => (await import("../../lib/storage.js")).sGet("app:stammdaten", null));
  const lesenWochen = wochen || (async () => {
    const { wochenImFenster, montagVon } = await import("../zwillingRegler/stundenKetteLaden.js");
    const { berlinTag } = await import("../../lib/dates.js");
    const tag = (n) => montagVon(berlinTag(new Date(heute.getTime() + n * 864e5)));
    return wochenImFenster(tag(-28), tag(84));
  });
  const [s, w] = await Promise.all([lesenSd().catch(() => null), lesenWochen().catch(() => null)]);
  if (!s && !Array.isArray(w)) return null;
  const buch = s ? [...Object.keys(s.baustellenAdr || {}), ...Object.keys(s.baustellenAdrFelder || {})] : [];
  return { namen: namenZusammen(baustellenListe(w), buch), planGelesen: Array.isArray(w), buchGelesen: !!s };
}

/** La phrase d'état d'un compte. */
export function standSatz(liste) {
  if (!liste) return "Sieht alle Baustellen.";
  return liste.length === 1 ? "Sieht nur 1 Baustelle." : `Sieht nur ${liste.length} Baustellen.`;
}
