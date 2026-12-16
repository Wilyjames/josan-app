// ============================================================
//  FIX-CHIFFRES 16.12.2026 (audit 1, G14) — clé `hotfix:automatik_alle_1216` (AUS par défaut).
//  Fiche : docs/schalter/hotfix-automatik-alle-1216.md. Serveur : zwilling_automatik_alle_heute() (migration 20261216100100).
//  « heute N ausgeführt » ne voyait que le Netz des Abläufe (3 le 15.12) quand l'autopilote Terrain en avait fait 44.
//  Clé AN : la porte `heute` de la Selbstständigkeit lit AUSSI les journaux des autopilotes (Terrain, Geld, Kommunikation,
//  Planung) et la phrase les additionne, par Bereich. Un journal non lu : « nicht gemessen », jamais 0.
//  AUS : la porte et la phrase d'hier, à l'octet. Pur (la lecture est donnée par l'appelant).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const AUTOMATIK_ALLE_SCHALTER = "hotfix:automatik_alle_1216";
export function automatikAlleAn() {
  try { return schalterAn(AUTOMATIK_ALLE_SCHALTER) === true; } catch { return false; }
}
const nf = (n) => Number(n).toLocaleString("de-DE");
const ganz = (n) => Number.isInteger(n) && n >= 0;
export const BEREICHE = Object.freeze([["terrain", "Terrain"], ["geld", "Geld"], ["kommunikation", "Kommunikation"], ["planung", "Planung"]]);

/** La porte : la lecture du Netz et celle des journaux, réunies ({ ...netz, alle }) ; `lies(name)` rend { … } ou { fehler }. */
export async function heuteAlleLesen(lies) {
  const [netz, alle] = await Promise.all([lies("netz_automatik_heute"), lies("zwilling_automatik_alle_heute")]);
  if (!netz || typeof netz !== "object" || netz.fehler) return netz;
  return { ...netz, alle: alle && typeof alle === "object" && !alle.fehler ? alle : null };
}

/**
 * La suite de la phrase : « heute 50 automatisch ausgeführt (Netz 3 · Terrain 44 · Geld 0 · Kommunikation 2 · Planung 1) ».
 * `netzN` : le compte du Netz (null : pas lu) ; `alle` : la lecture des journaux (null : pas lue). Rien de lu : null.
 */
export function heuteAlleTeil(netzN, alle) {
  const teile = [], fehlt = [];
  let summe = 0;
  if (ganz(netzN)) { teile.push(`Netz ${nf(netzN)}`); summe += netzN; } else fehlt.push("Netz");
  for (const [k, name] of BEREICHE) {
    const n = alle && typeof alle === "object" ? alle[k] : undefined;
    if (ganz(n)) { teile.push(`${name} ${nf(n)}`); summe += n; } else fehlt.push(name);
  }
  if (!teile.length) return null;
  return `heute ${fehlt.length ? "mindestens " : ""}${nf(summe)} automatisch ausgeführt (${teile.join(" · ")}${fehlt.length ? ` · ${fehlt.join(", ")}: nicht gemessen` : ""})`;
}
