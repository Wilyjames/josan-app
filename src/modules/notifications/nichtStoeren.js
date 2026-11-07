// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (g) — « Nicht stören außerhalb meiner
//  Schichten » : la lecture et l'écriture du client.
//   · nichtStoerenLesen() : RPC nicht_stoeren_lesen (20261108208000) →
//     { an, moeglich, filterAktiv } ; null en démo, en panne ou sans migration :
//     alors le client ne montre RIEN (jamais un réglage qui ne ferait rien).
//     GARDE-FOU (A rxdk) : filterAktiv = la version de push-dispatch qui filtre
//     a tourné il y a moins d'1 h ; sinon le réglage reste caché.
//   · nichtStoerenSetzen(an) : RPC nicht_stoeren_setzen — n'écrit que la
//     ligne du compte connecté (le serveur prend auth.uid(), aucun id passé).
//  Le filtre est côté serveur (push-dispatch, bloc <nichtstoeren>) : l'avis
//  retenu reste à la cloche.
// ============================================================
import { DEMO } from "../../lib/storage.js";

export const NICHT_STOEREN_AUSNAHMEN =
  "Kommt trotzdem sofort: Notfall, Änderungen an deiner Schicht von heute oder morgen, als „Dringend“ markierte Nachrichten";

export async function nichtStoerenLesen() {
  if (DEMO) return null;
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("nicht_stoeren_lesen");
    if (error || !data || typeof data !== "object") return null;
    return { an: data.an === true, moeglich: data.moeglich === true, filterAktiv: data.filter_aktiv === true };
  } catch { return null; }
}

export async function nichtStoerenSetzen(an) {
  if (DEMO) return { ok: false };
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("nicht_stoeren_setzen", { p_an: an === true });
    if (error || !data) return { ok: false };
    return { ok: true, an: data.an === true };
  } catch { return { ok: false }; }
}

/** Le réglage se montre-t-il ? Seulement s'il ferait quelque chose. */
export const nichtStoerenZeigen = (st) => !!st && st.moeglich === true && st.filterAktiv === true;

export const nichtStoerenToast = (an) => (an ? "🌙 Nicht stören außer Dienst: an" : "Nicht stören: aus");
