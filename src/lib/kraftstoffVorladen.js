// R3.5.5 · EXT-27 · H7 — der Kraftstoff-Leitstand-Chunk im Leerlauf nach « bedienbar »
// (Rollen mit der Ansicht `fuel`, App.jsx). Dasselbe Modul wie App.jsx (faul) : derselbe
// Chunk, `faul()` findet ihn geladen. Nur Code. Banc : src/__tests__/r355-kraftstoff-vorladen.test.js
// C1b · 14.11.2026 (PERF, train 41, reprise de A.l-perf @3fadf21efd) — MESURÉ, et c'était faux :
// « nach bedienbar » n'était pas tenu. App.jsx:4352 appelle `imLeerlauf(() => kraftstoffLeitstandVorladen(), 4000)` :
// le délai de 4 s de `requestIdleCallback` FORCE l'appel même si le navigateur n'a pas eu un instant de repos.
// Relevé du profil Lohn (scripts/l-perf/mesures, 1440, RTT 150 ms, 1,5 Mo/s, CPU froid) : le chunk partait à
// 4400 ms alors que l'écran n'était utilisable qu'à 4486 ms — et il ne vient pas seul : `KraftstoffLeitstand`
// (34 Ko gz) importe statiquement `geteilt-spaet` (380 Ko gz) et `vendor` (20 Ko gz). Le préchargement prenait
// donc la ligne AU démarrage qu'il devait aider.
//
// SOUS EIN, le départ attend DEUX choses, toutes deux ici (App.jsx n'est pas touché) :
//   ① que le document ait fini de charger (`load`) ;
//   ② un vrai repos du navigateur (`requestIdleCallback` SANS délai forcé).
// Si le repos ne vient jamais, le préchargement n'a pas lieu : l'écran se charge à l'ouverture, comme avant la
// H7. Un préchargement qui retarde le démarrage coûte plus qu'il ne rend.
//
// SOUS AUS (défaut) : la ligne d'avant, mot pour mot. Interrupteur `perf:start_nach_laden`
// (src/lib/imLeerlauf.js, fiche docs/schalter/perf-start-nach-laden.md).
import { ladenNachDerLage, lageKommt } from "./nachDerLage.js"; import { nachDemStart, perfStartAn } from "./imLeerlauf.js"; import { startSchlankAn, nachDerWelle } from "./startSchlank.jsx";   // VITESSE 3 (perf:start_schlank_1218)

let gestartet = false;
export function kraftstoffLeitstandVorladen(lade = () => import("../modules/kraftstoff/components/KraftstoffLeitstand.jsx")) {
  if (gestartet) return false;
  gestartet = true;
  if (!perfStartAn() && startSchlankAn()) { nachDerWelle(() => { Promise.resolve(lageKommt() ? ladenNachDerLage(lade) : lade()).catch(() => {}); }); return true; }   // VITESSE 3 : après le démarrage (perf:start_nach_laden AN garde son chemin)
  if (!perfStartAn()) { Promise.resolve().then(lade).catch(() => {}); return true; }   // AUS : mot pour mot comme avant
  nachDemStart(() => { try { ladenNachDerLage(lade).catch(() => {}); } catch { /* un préchargement ne casse jamais l'app */ } });
  return true;
}
/** Pour les bancs. */
export function _kraftstoffVergessen() { gestartet = false; }
