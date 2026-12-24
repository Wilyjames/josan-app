// ============================================================
//  MA-TELEFON 23.12.2026 (vu par MA-RECETTE) — « NICHT STÖREN » ET LA PHOTO DE PROFIL SANS RÉSEAU. Le bouton disait « Speichern
//  fehlgeschlagen », le bandeau au même moment « Deine Eingaben werden gespeichert ». Les deux attendent maintenant sur
//  l'appareil (lib/warteliste.js). Un seul geste par sorte : le dernier choix remplace celui qui attend ; le rejouer ne change rien.
// ============================================================
import { warteliste } from "../../lib/warteliste.js";
import { sSet } from "../../lib/storage.js"; import { rpcFehler } from "../../lib/netzAusfall.js";

export const profilWarten = warteliste({
  vor: "josan:profil:warten:",
  senden: async (e) => {
    if (e.id === "foto") { await sSet("foto:" + e.maId, e.bild || null); return { ok: true }; }
    const { supabase } = await import("../../supabase.js");
    const r = await supabase.rpc("nicht_stoeren_setzen", { p_an: e.an === true }), data = r.data;
    if (r.error) throw rpcFehler(r, "Speichern fehlgeschlagen");
    return data ? { ok: true, an: data.an === true } : { ok: false };
  },
});
/** `bild` null = la photo est retirée. Rend { ok } ou { wartet: true } ; un refus du serveur lève. */
export const profilFotoSetzen = (maId, bild) => profilWarten.sendenOderWarten({ id: "foto", maId, bild });
/** `tuer` : la porte de toujours (nichtStoerenSetzen), qui ne dit pas POURQUOI elle échoue ; après un échec, on essaie une fois de
 *  plus par la liste, qui garde le choix si c'est le réseau. Rend { ok, an } ou { wartet: true, an } ; un refus : { ok: false }. */
export async function nichtStoerenOderWarten(an, tuer = null) {
  const erst = tuer ? await Promise.resolve().then(() => tuer(an)).catch(() => null) : null;
  if (erst && erst.ok) { profilWarten.verwerfen("nicht-stoeren").catch(() => {}); return erst; }
  try { const r = await profilWarten.sendenOderWarten({ id: "nicht-stoeren", an }); return r.wartet ? { wartet: true, an } : r; } catch { return { ok: false }; }
}
