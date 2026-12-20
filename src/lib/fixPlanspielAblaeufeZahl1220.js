// ============================================================
//  P-INNEN-BAU-LESEN · C · 20.12.2026 (ordre COORD2 n°99) — LE COMPTE DES ABLÄUFE D'UN INTÉRIEUR (clé fix:planspiel_innen_ablaeufe_zahl_1220,
//  AUS ; fiche docs/schalter/fix-planspiel-innen-ablaeufe-zahl-1220.md).
//  Avant : l'en-tête « N Abläufe laufen » compte les Abläufe EN COURS (laufend > 0), la ligne « Abläufe » compte ceux du CATALOGUE de
//  l'intérieur (lecteur : ablaeufeBauen) — sur la même Baustelle « 0 » contre « 2 », sans dire que ce n'est pas la même chose.
//  Clé AN : chacun dit ce qu'il compte. L'en-tête ne change pas (« Abläufe laufen » dit déjà ce qu'il compte) ; la ligne « Abläufe »
//  porte « <n> laufen · <m> im Katalog » (en-tête non lu : « laufen: nicht gelesen · <m> im Katalog »). Un catalogue vide garde « 0 » (les deux disent déjà 0).
//  AUS (ou clé illisible) : le nombre reçu, tel quel → rendu identique à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const ABLAEUFE_ZAHL_1220_SCHALTER = "fix:planspiel_innen_ablaeufe_zahl_1220";

/** n = le nombre de lignes du catalogue ; kopf = ce que montre l'en-tête « Abläufe laufen » (un nombre écrit, ou « nicht gelesen »). */
export function ablaeufeZahl1220(n, kopf, { schalter = schalterAn } = {}) {
  let an = false; try { an = schalter(ABLAEUFE_ZAHL_1220_SCHALTER) === true; } catch { an = false; }
  if (!an || typeof n !== "number" || !Number.isFinite(n) || n <= 0 || kopf == null || String(kopf).trim() === "") return n;
  const k = String(kopf).trim(), kat = `${n.toLocaleString("de-DE")} im Katalog`;
  return /^\d[\d.]*$/.test(k) ? `${k} laufen · ${kat}` : `laufen: ${k} · ${kat}`;   // « nicht gelesen » : « laufen: nicht gelesen · 2 im Katalog »
}
