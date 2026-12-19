// ============================================================
//  V2 · K-BESTAND-NULL (compte 3, 19.12.2026) · ungelesen.js — UN STOCK INCONNU RESTE INCONNU (concept §6.2 l.394 « Inconnue :
//  tiret, motif » ; §7.3 l.498 « une donnée obligatoire absente empêche prêt » ; R48). Clé concept:v2_bestand_ungelesen_1219 (AUS).
//  Fiche : docs/schalter/concept-v2-bestand-ungelesen-1219.md.
//   · AUS (absente, illisible, ≠ « an ») : `lagerZahl(v)` = `Number(v) || 0` (le défaut d'avant, à l'octet) ;
//   · AN : une quantité absente ou illisible rend `null` → « Bestand nicht gelesen », jamais 0 ; la ligne n'est jamais « bereit ».
//  Lu par ressourcen/lesen/materialLesen.js, ressourcen/material.js et bestand1219/bestandGemeinsam.js (lignes complétées).
//  PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_BESTAND_UNGELESEN_1219 = "concept:v2_bestand_ungelesen_1219";
export const ungelesenAn = () => { try { return schalterAn(V2_BESTAND_UNGELESEN_1219) === true; } catch { return false; } };
export const BESTAND_NICHT_GELESEN = "Bestand nicht gelesen";

/** Une quantité lue : un nombre fini (0 compris, s'il est LU), sinon null. */
export function gelesenZahl(v) {
  if (v == null || v === "" || typeof v === "boolean") return null;
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Le stock d'un lieu. AUS : `Number(v) || 0` (comme avant). AN : la quantité lue, ou null (inconnue). */
export function lagerZahl(v, an = ungelesenAn()) {
  return an ? gelesenZahl(v) : Number(v) || 0;
}

/** AN, stock inconnu : la demande cumulée de l'article (max sur le temps), sans manque calculé. Pour la vue commune. */
export function ungelesenArtikel(name, zeilen, ueberlappt) {
  const grenzen = [...new Set(zeilen.flatMap((z) => [z.b.segment.von, z.b.segment.bis]))].sort((a, b) => a - b);
  let bedarfMax = 0;
  for (let i = 0; i + 1 < grenzen.length; i += 1) {
    const st = { von: grenzen[i], bis: grenzen[i + 1] };
    const s = zeilen.filter((z) => ueberlappt(z.b.segment, st)).reduce((n, z) => n + z.menge, 0);
    bedarfMax = Math.max(bedarfMax, Math.round(s * 100) / 100);
  }
  return { name, bestand: null, bedarfMax, fehltMax: 0, draussen: null, stuecke: [], ungelesen: true,
    satz: `${name}: Bedarf aller Baustellen ${bedarfMax}, ${BESTAND_NICHT_GELESEN} — Fehlmenge unbekannt` };
}
