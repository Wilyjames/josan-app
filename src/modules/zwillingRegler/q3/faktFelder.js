// ============================================================
//  Z1 · Q3 (13.12.2026) — A7 : la file garde `stunden`, `betroffen` et le titulaire (`verantwortlich`) d'un fait (clé zwilling:q3_konzept_1213 ; AUS :
//  rien). Fichier à part, sans autre import que la clé : zustand.js l'appelle sans cycle.
// ============================================================
import { q3An } from "./schalter.js";

export const BETROFFEN_MAX = 50;

/** `d` : les données du fait ; `f` : le fait (son titulaire `inhaber`, un profil de l'app, devient `verantwortlich`). */
export function q3FaktFelder(d, f = null) {
  if (!q3An() || !d || typeof d !== "object") return {};
  const aus = {};
  const inh = f && Array.isArray(f.inhaber) ? f.inhaber.find((x) => typeof x === "string" && /^[a-z_]{2,40}$/.test(x)) : null;
  if (inh) aus.verantwortlich = inh;
  if (typeof d.stunden === "number" && Number.isFinite(d.stunden) && d.stunden >= 0) aus.stunden = d.stunden;
  if (Array.isArray(d.betroffen) && d.betroffen.length) aus.betroffen = d.betroffen.slice(0, BETROFFEN_MAX).filter((b) => b && typeof b === "object").map((b) => ({ sid: b.sid || null, tag: b.tag || null, baustelle: b.baustelle || null }));
  return aus;
}
