// ============================================================
//  RESTE-NON-FAIT-1112 · B6 — PREUVE (M2.reste-partiel, 12.11.2026).
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md, ~l.3275-3297), mot pour mot :
//    « Sur le téléphone d'un Mitarbeiter : couper le réseau. Confirmer une
//      Schicht. Vérifier : offline banner / action conservée. Rétablir réseau.
//      Attendu : UNE confirmation synchronisée. Pas deux. Le fonctionnement
//      offline prévu repose précisément sur une file locale transmise au
//      retour réseau. »
//  Le banc joue la clause avec le VRAI magasin de confirmation
//  (bestaetigungRepository.antwort) sur le VRAI storage.js, contre un serveur
//  en mémoire (doublure h2/_fusion-welt.js) :
//    ① réseau coupé, la Schicht est confirmée : l'action est conservée dans la
//      file locale (et rien n'est écrit au serveur) ;
//    ② retour réseau, rechargement de la page, puis DEUX déclencheurs de
//      rejeu (démarrage + événement « online ») : le serveur reçoit UNE
//      écriture de state:conf2, la Schicht y est « bestaetigt » UNE fois, la
//      file est vide ;
//    ③ même chose quand le Mitarbeiter, hors ligne, tape DEUX fois : UNE
//      écriture au serveur, UNE confirmation.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { welt, platte, NETZ } from "../../../__tests__/h2/_fusion-welt.js";

const K = "state:conf2";
const TAG = "05.10";
const NAME = "Mira Beispiel";
const SK = "b2:t1:p0";
const SNAP = { b: "BS-Erfunden", d: 1, von: "07:00", bis: "15:30" };

let verlaufZeilen = [];
async function lade(W, P) {
  vi.stubGlobal("window", { storage: W.teamSpeicher, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true });
  vi.stubGlobal("localStorage", P.ls);
  vi.resetModules();
  vi.doMock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()),
    logEreignis: async (e) => { verlaufZeilen.push(e); }, ohneWarten: async (p) => p }));
  vi.doMock("../../notifications/repository.js", async (orig) => ({ ...(await orig()),
    notificationsRepository: { sende: async () => {} } }));
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  window.storage = W.teamSpeicher;
  const R = await import("../repository.js");
  return { S, R };
}
const serverSchreibungen = (W) => W.lager.get(K).version - 1;   // legeAn = version 1

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); verlaufZeilen = []; });

async function offlineBestaetigen(W, S, R, mal = 1) {
  await S.sGet(K, {});                       // l'écran a lu la semaine
  W.wirf(NETZ());                            // réseau coupé
  for (let i = 0; i < mal; i++)
    await R.bestaetigungRepository.antwort({ tag: TAG, name: NAME, schichtKey: SK, status: "bestaetigt", snap: SNAP })
      .catch(() => {});
}

describe("B6 — hors ligne : UNE confirmation synchronisée, pas deux", () => {
  for (const mal of [1, 2]) {
    it(`${mal === 1 ? "un tap" : "deux taps"} hors ligne → retour réseau, rechargement, deux rejeux → une seule confirmation au serveur`, async () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      vi.spyOn(console, "info").mockImplementation(() => {});
      vi.spyOn(console, "log").mockImplementation(() => {});
      const W = welt(); const P = platte();
      W.legeAn(K, {});
      const erst = await lade(W, P); let S = erst.S; const R = erst.R;
      await offlineBestaetigen(W, S, R, mal);
      // ① action conservée, rien au serveur
      expect(serverSchreibungen(W)).toBe(0);
      expect(S.ausstehendeSchreibungen().map((x) => x.key)).toContain(K);
      // ① offline banner : le bandeau dit « Kein Netz » et qu'une saisie attend.
      vi.stubGlobal("navigator", { onLine: false });
      const { createElement } = await import("react");
      const { renderToString } = await import("react-dom/server");
      const { default: Leiste, wartetText } = await import("../../../components/OfflineLeiste.jsx");
      const html = renderToString(createElement(Leiste)).replace(/<!-- -->/g, "");
      expect(html).toContain("Kein Netz");
      // le compteur du bandeau (posé après le rendu, par son effet) dit la saisie qui attend.
      expect(wartetText(S.ausstehendeSchreibungen().length, false)).toMatch(/^1 Änderung wartet/);
      vi.stubGlobal("navigator", { onLine: true });
      // ② retour réseau + rechargement + deux déclencheurs de rejeu
      W.heile();
      ({ S } = await lade(W, P));   // rechargement de la page : storage.js et le magasin à neuf
      await S.ausstandBeimStart();
      await S.ausstandSenden();
      expect(serverSchreibungen(W)).toBe(1);
      const wert = W.wert(K);
      const eintraege = Object.entries(wert).filter(([k]) => k.startsWith(TAG + "_"));
      expect(eintraege.length).toBe(1);
      const schichten = eintraege[0][1].schichten;
      expect(Object.keys(schichten)).toEqual([SK]);
      expect(schichten[SK].st).toBe("bestaetigt");
      expect(S.ausstehendeSchreibungen()).toEqual([]);
      // et UNE ligne de Verlauf « schicht_bestaetigt », pas deux.
      expect(verlaufZeilen.filter((e) => e.aktion === "schicht_bestaetigt").length).toBe(1);
    });
  }
});
