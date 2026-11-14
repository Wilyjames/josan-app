// ============================================================
//  A.l-perf · C1b · 11.11.2026 — LE PRÉCHARGEMENT DU LEITSTAND KRAFTSTOFF
//  N'ENTRE PLUS DANS LE DÉMARRAGE.
//
//  MESURÉ (scripts/l-perf/mesures, profil Lohn, 1440, RTT 150 ms, 1,5 Mo/s,
//  démarrage froid) : le chunk `KraftstoffLeitstand` partait à 4400 ms, alors
//  que l'écran n'était utilisable qu'à 4486 ms. Et il ne vient pas seul : il
//  importe statiquement `geteilt-spaet` (380 Ko gz) et `vendor` (20 Ko gz).
//  Cause : App.jsx:4352 passe un délai de 4 s à `requestIdleCallback`, qui
//  force l'appel sans le moindre instant de repos — « nach bedienbar », ce que
//  l'en-tête de kraftstoffVorladen.js promet depuis le 28.10, n'était pas tenu.
//
//  Ce banc tient la RÈGLE : tant que le document charge, et tant que le
//  navigateur n'a pas eu un VRAI repos, rien ne part. Aucune borne de durée.
//  Le gain est mesuré à part (scripts/l-perf/demarrage-mesure.mjs).
//
//  Pas de DOM dans cette suite (aucun jsdom installé) : on pose un `window` et
//  un `document` de banc, comme les autres bancs de lib (k4/…, l-revue-d/…).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { kraftstoffLeitstandVorladen, _kraftstoffVergessen } from "../../lib/kraftstoffVorladen.js";
import { perfStartLeserSetzen } from "../../lib/imLeerlauf.js";

// PERF, train 41 (14.11) : le décalage est un comportement NEUF, donc derrière l'interrupteur
// `perf:start_nach_laden`, AUS par défaut. Cette suite décrit l'état EIN : elle pose donc le
// lecteur. L'état AUS (la ligne d'avant, mot pour mot) a sa propre suite :
// src/__tests__/perf-h4-1114/h4-interrupteur-aus.test.js. Aucune assertion n'a été retirée.

const tick = () => new Promise((r) => setTimeout(r, 0));
let urWindow, urDocument, lauscher;

/** Un navigateur de banc : `readyState`, l'écoute de `load`, et requestIdleCallback au choix. */
function navigator({ bereit, ruhe }) {
  lauscher = [];
  globalThis.window = { addEventListener: (n, cb) => lauscher.push([n, cb]) };
  if (ruhe) globalThis.window.requestIdleCallback = ruhe;
  globalThis.document = { readyState: bereit };
}
const laden = () => { for (const [n, cb] of lauscher) if (n === "load") cb(); };

beforeEach(() => { urWindow = globalThis.window; urDocument = globalThis.document; _kraftstoffVergessen(); perfStartLeserSetzen(() => true); });
afterEach(() => { globalThis.window = urWindow; globalThis.document = urDocument; perfStartLeserSetzen(null); });

describe("C1b · le préchargement attend la fin du démarrage (interrupteur EIN)", () => {
  it("① document en cours de chargement : rien ne part, même après plusieurs tours de boucle", async () => {
    navigator({ bereit: "loading", ruhe: (cb) => { cb(); return 1; } });
    const lade = vi.fn(() => Promise.resolve({ default: () => null }));
    expect(kraftstoffLeitstandVorladen(lade)).toBe(true);
    await tick(); await tick();
    expect(lade, "pendant le chargement du document, aucun préchargement").not.toHaveBeenCalled();
    laden();
    await tick();
    expect(lade, "après « load » et un repos, le préchargement part").toHaveBeenCalledTimes(1);
  });

  it("② le repos n'est JAMAIS forcé par un délai (aucune option passée à requestIdleCallback)", async () => {
    const rufe = vi.fn(() => 1);   // on ne rappelle pas : le navigateur n'a pas eu de repos
    navigator({ bereit: "complete", ruhe: rufe });
    const lade = vi.fn(() => Promise.resolve({ default: () => null }));
    expect(kraftstoffLeitstandVorladen(lade)).toBe(true);
    await tick();
    expect(rufe).toHaveBeenCalledTimes(1);
    expect(rufe.mock.calls[0][1], "aucune option de délai : un repos forcé retarderait le démarrage").toBeUndefined();
    expect(lade, "sans repos, rien ne part").not.toHaveBeenCalled();
    rufe.mock.calls[0][0]();   // le repos arrive
    await tick();
    expect(lade).toHaveBeenCalledTimes(1);
  });

  it("③ une seule fois, et une erreur de chunk reste muette", async () => {
    navigator({ bereit: "complete", ruhe: (cb) => { cb(); return 1; } });
    const lade = vi.fn(() => Promise.reject(new Error("chunk")));
    expect(kraftstoffLeitstandVorladen(lade)).toBe(true);
    expect(kraftstoffLeitstandVorladen(lade)).toBe(false);
    await tick();
    expect(lade).toHaveBeenCalledTimes(1);
  });
});
