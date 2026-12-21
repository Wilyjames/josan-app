// ============================================================
//  V2 · K-BESTAND-NULL (compte 3, 19.12.2026) · ungelesenArtikel.js — la ligne « stock inconnu » de la vue commune (R48).
//  Clé unique fix:bestand_ungelesen_1219 (ungelesen.js, même fichier que le hotfix prod) ; lu par bestandGemeinsam.js seulement,
//  et seulement quand la clé est AN (lagerZahl rend null). PUR.
// ============================================================
import { BESTAND_NICHT_GELESEN } from "./ungelesen.js";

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
