// (vert depuis A.l-zero 11.11.2026, ex-.rouge) hors ligne, un écran pas encore en cache dit « Neue Version verfügbar … Die App wurde soeben aktualisiert » et son bouton « Neu laden » EFFACE les caches du service worker puis recharge → page d'erreur du navigateur, l'app est perdue jusqu'au retour du réseau — à verdir par la correction dans src/lib/hartNeuLaden.js et src/components/FaulerBildschirm.jsx:117-125 (texte selon `navigator.onLine`, via une règle pure de src/lib/chunkFehler.js)
//
// PARCOURS 100 (11.11.2026, Administrator, hors ligne / PWA). Mesuré au
// navigateur local, service worker actif, 38 entrées en cache : réseau coupé,
// clic sur « Personal » (chunk VerwaltungBereich jamais ouvert, donc pas en
// cache) → `TypeError: Failed to fetch dynamically imported module` → la
// Grenze affiche « Neue Version verfügbar — dieser Bereich muss neu geladen
// werden. Die App wurde soeben aktualisiert, während dieses Fenster offen
// war. » (FAUX : aucune version neue, le réseau manque). Clic sur « Neu
// laden » → `hartNeuLaden()` supprime tous les caches `josan-cockpit-*`
// puis `location.reload()` → « This site can't be reached » (ERR_FAILED).
// La Grenze sait déjà attendre le réseau (`planeNachholen`, événement
// `online`) ; son bouton et son texte, non.
import { describe, it, expect, vi } from "vitest";
import { hartNeuLaden } from "../../lib/hartNeuLaden.js";
import * as chunkFehler from "../../lib/chunkFehler.js";

function fenster({ online }) {
  const geloescht = [];
  const f = {
    navigator: { onLine: online, serviceWorker: { getRegistrations: async () => [{ update: async () => {} }] } },
    caches: { keys: async () => ["josan-cockpit-abc", "josan-cockpit-abc-daten", "fremd"], delete: async (k) => { geloescht.push(k); return true; } },
    location: { reload: vi.fn() },
    setTimeout: (fn, ms) => setTimeout(fn, ms),
  };
  return { f, geloescht };
}
const ruhe = () => new Promise((r) => setTimeout(r, 50));

describe("P100-06 · hors ligne, « Neu laden » ne détruit pas l'app", () => {
  it("HORS LIGNE : aucun cache du service worker n'est supprimé", async () => {
    const { f, geloescht } = fenster({ online: false });
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(geloescht).toEqual([]);
  });
  it("EN LIGNE : la règle du 03.11 tient (caches josan-cockpit-* vidés, rechargement)", async () => {
    const { f, geloescht } = fenster({ online: true });
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(geloescht.sort()).toEqual(["josan-cockpit-abc", "josan-cockpit-abc-daten"]);
    expect(f.location.reload).toHaveBeenCalledTimes(1);
  });
});

describe("P100-06 · le texte dit la vraie cause : le réseau, pas une mise à jour", () => {
  const fehler = new TypeError("Failed to fetch dynamically imported module: http://x/assets/VerwaltungBereich-wfIeoZDi.js");
  it("une règle pure classe l'échec selon le réseau", () => {
    expect(typeof chunkFehler.chunkFehlerArt, "src/lib/chunkFehler.js#chunkFehlerArt").toBe("function");
    expect(chunkFehler.chunkFehlerArt(fehler, { online: false })).toBe("offline");
    expect(chunkFehler.chunkFehlerArt(fehler, { online: true })).toBe("veraltet");
    expect(chunkFehler.chunkFehlerArt(new Error("x is undefined"), { online: true })).toBe("fehler");
  });
});
