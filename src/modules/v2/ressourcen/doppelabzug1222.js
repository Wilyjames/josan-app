// ============================================================
//  V2 · RESSOURCEN · doppelabzug1222.js (C2-KONZEPT-RESTE, 22.12.2026) — ÉVITER LE DOUBLE RETRAIT (concept 7.8 l. 558).
//  « Une réservation réelle rapprochée d'une ligne simulée devient sa preuve. Elle ne consomme pas une deuxième fois le lit, la
//  place ou l'article. En cas d'identité ambiguë, demander le rapprochement. » Clé fix:v2_material_doppelabzug_1222 (AUS).
//  Le défaut : le stock du Lager (`imLager`) ne contient déjà plus les pièces SORTIES (`jeBaustelle`). Une ligne du plan pour la
//  Baustelle A, dont les pièces sont déjà sorties sur A, était pourtant retirée du Lager une deuxième fois : 4 pièces, 2 déjà sur A
//  et prévues pour A, B en demande 2 → « 0 frei » au lieu de 2.
//  La règle : une réservation prend d'abord ce qui est DÉJÀ sur sa Baustelle (la sortie en est la preuve), le reste seulement au
//  Lager. Une réservation sans Baustelle lisible, alors que des pièces sont dehors, ne se rapproche pas en silence : elle reste
//  comptée au Lager (prudent) et sa quantité est rendue dans `offen` → « Abgleich nötig ».
//  Fiche : docs/schalter/fix-v2-material-doppelabzug-1222.md. PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_DOPPELABZUG_1222 = "fix:v2_material_doppelabzug_1222";
export const doppelabzugAn = () => { try { return schalterAn(V2_DOPPELABZUG_1222) === true; } catch { return false; } };
export const ABGLEICH_TEXT = "Abgleich nötig — eine geplante Ausgabe hat keine Baustelle, Stücke sind aber schon draußen";

const text = (s) => String(s == null ? "" : s).trim();
const norm = (s) => text(s).toLowerCase().replace(/\s+/g, " ");
const R2 = (x) => Math.round(x * 100) / 100;
const menge = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
/** Le module Material écrit « — » quand la Baustelle d'un mouvement n'est pas dite. */
const ohneOrt = (b) => { const k = norm(b); return !k || k === "—" || k === "-"; };

/**
 * @param lager         pièces au Lager (déjà sans les pièces sorties)
 * @param vorOrt        Map(Baustelle normalisée → pièces sorties là) — modifiée : ce que la réservation y prend n'est plus libre
 * @param reservierungen les réservations d'AUTRES engagements actives sur ce morceau de temps
 * @returns { lager, offen } — `offen` : quantité retirée du Lager sans rapprochement possible (Baustelle illisible, pièces dehors)
 */
export function reservierungenAbziehen({ lager = 0, vorOrt = new Map(), reservierungen = [] } = {}) {
  let frei = Number(lager) || 0, offen = 0;
  for (const r of reservierungen) {
    const m = menge(r && r.menge);
    if (!m) continue;
    const draussen = [...vorOrt.values()].some((n) => n > 0);
    if (ohneOrt(r.baustelle)) { frei -= m; if (draussen) offen += m; continue; }
    const k = norm(r.baustelle);
    const hier = Math.min(m, Math.max(0, vorOrt.get(k) || 0));
    if (hier) vorOrt.set(k, R2(vorOrt.get(k) - hier));
    frei -= m - hier;
  }
  return { lager: Math.max(0, R2(frei)), offen: R2(offen) };
}
