// ============================================================
//  V2 · RESSOURCEN · kette1223.js (relevé de COORD2 sur la lecture du 23.12.2026) — UN VÉHICULE SERT UN ENGAGEMENT PAR INSTANT.
//  Clé fix:v2_fahrzeug_kette_1223 (AUS : le résultat d'avant, à l'octet). Dans la page du Planspiel la règle vaut toujours (direkt/kern/lesen-seite.js).
//  Fiche : docs/schalter/fix-v2-fahrzeug-kette-1223.md. PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ueberlappt } from "./kernBruecke.js";

export const V2_FAHRZEUG_KETTE_1223 = "fix:v2_fahrzeug_kette_1223";
export const ketteAn = () => { try { return schalterAn(V2_FAHRZEUG_KETTE_1223) === true; } catch { return false; } };

/**
 * Un groupe se tient par CHAÎNE (jour, soir, nuit, jour …) : une semaine tenue jour et nuit n'en forme qu'un seul, et le couplage n'y donne
 * chaque véhicule qu'une fois. Or un véhicule sert un engagement PAR INSTANT, pas un seul de toute la semaine. Qui est resté sans véhicule en
 * prend donc un qui est libre à SON heure ; sinon ceux qui le tiennent à cette heure changent de véhicule, tous ou aucun. Un besoin protégé
 * passe, en dernier recours, devant un besoin qui ne l'est pas. Qui est déjà servi garde un véhicule : rien d'autre ne bouge.
 * `ordnung` : les besoins par priorité ; `zug` : Map(besoin → { f, sicher }), changée sur place ; `eignung` : Map(besoin → [{ f, e }]).
 * Qui tient quoi est rangé PAR VÉHICULE et un essai manqué se défait pas à pas : relire toute la semaine à chaque essai coûtait 47 s sur 420 Schichten.
 */
export function nachruecken(ordnung, zug, eignung) {
  const warten = []; ordnung.forEach((b, i) => { if (!zug.has(b)) warten.push(i); });
  if (!warten.length) return;
  const passend = ordnung.map((b) => { const l = eignung.get(b).filter((x) => x.e.ok); return [...l.filter((x) => x.e.sicher), ...l.filter((x) => !x.e.sicher)]; });
  const hat = ordnung.map((b) => (zug.has(b) ? { f: zug.get(b).f, sicher: zug.get(b).sicher } : null)), bei = new Map();   // hat : besoin → ce qu'il tient ; bei : véhicule → besoins
  const liste = (f) => { let l = bei.get(f); if (!l) bei.set(f, l = []); return l; };
  hat.forEach((h, i) => { if (h) liste(h.f).push(i); });
  const spur = [];   // chaque changement, pour le défaire
  const setzen = (i, h) => { const v = hat[i]; if (v) { const l = liste(v.f); l.splice(l.indexOf(i), 1); } if (h) liste(h.f).push(i); hat[i] = h; };
  const aendern = (i, h) => { spur.push([i, hat[i]]); setzen(i, h); };
  const zurueck = (n) => { while (spur.length > n) { const [i, h] = spur.pop(); setzen(i, h); } };
  const halten = (f, i) => liste(f).filter((j) => j !== i && ueberlappt(ordnung[j].segment, ordnung[i].segment)).sort((a, c) => a - c);
  const nimm = (i, x) => { aendern(i, { f: x.f, sicher: x.e.sicher }); return true; };
  // déjà essayé = CE besoin avec CE véhicule : le même véhicule peut servir quelqu'un d'autre à une autre heure
  const versuch = (i, besucht) => {
    const neu = (x) => !besucht[i] || !besucht[i].has(x.f), l = passend[i].filter(neu), frei = l.find((x) => !halten(x.f, i).length);
    if (frei) return nimm(i, frei);
    for (const x of l) {
      if (!neu(x)) continue;
      (besucht[i] || (besucht[i] = new Set())).add(x.f);
      const im = halten(x.f, i), n = spur.length;
      for (const j of im) aendern(j, null);
      nimm(i, x);
      if (im.every((j) => versuch(j, besucht))) return true;
      zurueck(n);
    }
    return false;
  };
  let besucht = [];   // un essai manqué n'a rien changé : ce qu'il a écarté le reste, jusqu'au prochain changement
  while (warten.length) {
    const i = warten.shift();
    if (versuch(i, besucht)) { besucht = []; continue; }
    if (ordnung[i].geschuetzt !== true) continue;
    const x = passend[i].map((y) => ({ ...y, im: halten(y.f, i) })).filter((y) => y.im.every((j) => ordnung[j].geschuetzt !== true)).sort((a, c) => a.im.length - c.im.length)[0];
    if (!x) continue;
    for (const j of x.im) aendern(j, null);
    nimm(i, x); besucht = []; warten.push(...x.im);
  }
  ordnung.forEach((b, i) => { if (!hat[i]) zug.delete(b); else if (!zug.has(b) || zug.get(b).f !== hat[i].f) zug.set(b, hat[i]); });
}
