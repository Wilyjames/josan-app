// VERT (était rouge voulu) : hors ligne, « Neu laden » du FaulerBildschirm efface le cache SW et tue l'app — verdi par la correction dans src/lib/hartNeuLaden.js
// ============================================================
//  PARCOURS 070 (Geschäftsführung · hors ligne / PWA), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR (build de prod local, SW actif, monde de banc) :
//  connexion GF en ligne, 15 s de repos (55 fichiers au cache
//  josan-cockpit-v2), réseau coupé, menu → « Verlauf » (jamais ouvert en
//  ligne). L'écran dit « Neue Version verfügbar — dieser Bereich muss neu
//  geladen werden … Nichts ist verloren » avec un bouton « Neu laden ».
//  Tap : `hartNeuLaden()` efface TOUS les caches josan-cockpit-* puis
//  recharge → « This site can't be reached » ; un nouvel onglet aussi.
//  L'app est morte sur l'appareil jusqu'au retour du réseau, et le Vorrat
//  hors ligne du MA (ma-vorrat) est perdu avec.
//
//  Le chemin automatique (lib/neuladung.js) est déjà gardé (banc
//  lenteur-0611/l1c-neuladung-hors-ligne) ; le BOUTON ne l'est pas. La garde
//  juste est dans hartNeuLaden lui-même : `navigator.onLine === false` →
//  aucun cache n'est effacé (un `undefined` n'accuse jamais le câble, comme
//  NetzBand). Le banc hotfix-0311 (onLine absent) reste vert.
// ============================================================
import { describe, it, expect } from "vitest";
import { hartNeuLaden } from "../../lib/hartNeuLaden.js";

function fenster(onLine) {
  const log = { geloescht: [], reload: 0, update: 0 };
  return { log, f: {
    location: { reload: () => { log.reload++; } },
    setTimeout: () => 1,
    navigator: { onLine, serviceWorker: { getRegistrations: async () => [{ update: async () => { log.update++; } }] } },
    caches: { keys: async () => ["josan-cockpit-v2", "fremd"], delete: async (k) => { log.geloescht.push(k); return true; } },
  } };
}
const ruhe = () => new Promise((r) => setTimeout(r, 15));

describe("P070-01 · hors ligne, « Neu laden » ne vide pas le cache du service worker", () => {
  it("navigator.onLine === false : aucun cache josan-cockpit-* n'est effacé", async () => {
    const { f, log } = fenster(false);
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(log.geloescht, "hors ligne, le cache est la seule copie de l'app sur l'appareil").toEqual([]);
    expect(log.reload, "au plus un rechargement (le SW sert alors la coquille du cache)").toBeLessThanOrEqual(1);
  });
  it("en ligne : inchangé — le cache est vidé, puis un rechargement", async () => {
    const { f, log } = fenster(true);
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(log.geloescht).toEqual(["josan-cockpit-v2"]);
    expect(log.reload).toBe(1);
  });
});
