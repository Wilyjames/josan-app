// ============================================================
//  FIX-VITESSE 1216 (audit 3 D3, point 8) — l'aperçu d'impact du Wochenplan recalculait la semaine dans CHAQUE case.
//  Clé client `perf:wochenplan_impakt_1216`. Seul « an » allume ; toute erreur = AUS : le code d'hier, au caractère près.
//
//  legacy/App.jsx monte ImpaktVorschau et WirkungVorab sous chaque « + Mitarbeiter » (Baustellen × 7 = 100 à 200 cases).
//  Mesuré dans le code (16.12) :
//   · WirkungVorab : par case, stundenWirkung(week, neu) = weekAuslastung ×2 + weekEinsaetze ×2 sur la semaine ENTIÈRE ;
//   · ImpaktVorschau : par case, entscheidungenFuerOhneVeroeffentlichung(profil, welt) — la même file, N fois ;
//   · chaque case injecte son propre <style>.
//  AN, mêmes chiffres :
//   · ce qui ne dépend que de la semaine (la charge de chaque personne, les clés de noms) : UNE fois par objet semaine ;
//   · par case, seule la personne « comme si » est calculée, sur son seul Kasten (weekEinsaetze ne lit, pour une
//     personne, que week.tag, week.monday, son Kasten et ses indices bi/d/pi — woche.js l. 835-939) ; si un nom de la
//     semaine a déjà la clé de la personne « comme si », le calcul d'hier est repris tel quel ;
//   · la file de décisions : une fois par (monde, profil), gardée 2 s au plus ;
//   · pas de debounce : essayé (useDeferredValue), il cassait le banc mod-1111 (React simulé sans ce crochet) et aurait
//     montré un aperçu en retard ; mesuré, le chemin court ramène toutes les cases à ≈ 24 ms (1 581 ms avant), il ne sert plus ;
//   · le <style> en un seul exemplaire (React 19 : href + precedence, dédoublonné).
//  Fiche : docs/schalter/perf-wochenplan-impakt-1216.md · Banc : src/__tests__/fix-vitesse-1216/wochenplan-impakt.test.jsx
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { weekEinsaetze, weekAuslastung, geplanteSchicht } from "../../../lib/woche.js";
import { namensSchluessel } from "../../../lib/format.js";

export const WOCHENPLAN_IMPAKT_1216 = "perf:wochenplan_impakt_1216";
export const wochenplanImpakt1216An = () => { try { return schalterAn(WOCHENPLAN_IMPAKT_1216) === true; } catch { return false; } };

const sicher = (f, ersatz) => { try { return f(); } catch { return ersatz; } };

/** Ce qui ne dépend que de la semaine : la charge par clé de nom (weekAuslastung) et les clés de noms présentes. */
const BASIS = new WeakMap();
export function wochenBasis(week) {
  if (!week || typeof week !== "object") return { auslastung: {}, schluessel: new Set() };
  let b = BASIS.get(week);
  if (!b) {
    const auslastung = sicher(() => weekAuslastung(week), {});
    const schluessel = new Set();
    for (const e of sicher(() => weekEinsaetze(week), [])) if (e && e.name) schluessel.add(namensSchluessel(e.name));
    b = { auslastung, schluessel };
    BASIS.set(week, b);
  }
  return b;
}

/**
 * L'entrée de stundenWirkung(week, neu) pour la personne `name` ajoutée au Kasten `bi` de `neu` — la même que la ligne
 * `.find((x) => x.name === name)` d'hier — ou `undefined` (rien ne change pour elle), ou `null` : le chemin court ne
 * s'applique pas (un nom de la semaine porte déjà sa clé), l'appelant reprend le calcul d'hier.
 */
export function personWirkungSchnell(week, neu, bi, name) {
  const k = namensSchluessel(name);
  const basis = wochenBasis(week);
  if (basis.schluessel.has(k)) return null;
  const blocks = []; blocks[bi] = neu && neu.blocks ? neu.blocks[bi] : undefined;   // tableau creux : weekEinsaetze (forEach) garde l'indice bi
  const nur = { ...neu, blocks };
  let nach = 0; let gesehen = false; let nameNach = null;
  for (const e of sicher(() => weekEinsaetze(nur), [])) {
    if (!e || !e.name || namensSchluessel(e.name) !== k) continue;
    nameNach = e.name;
    if (geplanteSchicht(e)) { nach += e.net; gesehen = true; }
  }
  const vor = Math.round(basis.auslastung[k] || 0); nach = Math.round(gesehen ? nach : 0);
  if (vor === nach || (nameNach || k) !== name) return undefined;
  return { schluessel: k, name, vorMin: vor, nachMin: nach, deltaMin: nach - vor };
}

/** La file de décisions par (monde, profil, droit), gardée 2 s au plus : une seule fois pour toutes les cases d'un rendu. */
const FILE = new WeakMap();
export const FILE_MS = 2000;
export function fileGemerkt(welt, profil, rechnen, extra = "", jetzt = Date.now()) {
  if (!welt || typeof welt !== "object") return rechnen();
  let m = FILE.get(welt); if (!m) { m = new Map(); FILE.set(welt, m); }
  const schl = `${profil}|${extra}`; const g = m.get(schl);
  if (g && jetzt - g.am < FILE_MS) return g.wert;
  const wert = rechnen(); m.set(schl, { am: jetzt, wert });
  return wert;
}
