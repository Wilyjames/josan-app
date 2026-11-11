// Repris du parcours 100 (P100-07), vert par rev-lib 50c7f2a8f7. Avant : ROUGE : ouvrir l'app HORS LIGNE (PWA rouverte, 2e onglet) efface la session au bout de 8 s — et déconnecte aussi l'onglet déjà ouvert (« Deine Sitzung ist abgelaufen ») — à verdir par la correction dans src/lib/startWache.js (startWacheEntscheid) et src/components/StartWache.jsx (lui passer `online`)
//
// PARCOURS 100 (11.11.2026, Administrator, hors ligne / PWA). Mesuré au
// navigateur local, service worker actif : onglet A connecté, réseau coupé,
// onglet B ouvert sur l'app. B entre « par la mémoire de l'appareil »
// (veilleur S57, AuthGate.jsx:585 `notausgangRef.current = true`), l'écran de
// démarrage attend ses lectures ; à +8 s la garde (StartWache.jsx:25 →
// AuthGate.jsx:344 `onZurAnmeldung` → `sitzungOertlichSchliessen()`) efface
// `sb-…-auth-token` du localStorage (pile relevée : onZurAnmeldung, puis
// supabase.sitzungBeenden → signOut). L'onglet A, qui travaillait hors ligne
// sur « Kein Netz — Du siehst zuletzt geladene Daten », tombe sur le
// formulaire avec « Deine Sitzung ist abgelaufen ». Sans réseau, personne ne
// peut se reconnecter : l'administrateur perd l'app jusqu'au retour du réseau.
//
// La garde du 05.11 (startWache.test.js) vise un serveur MUET EN LIGNE ; hors
// ligne, l'attente n'est pas un signe de session morte. La règle juste : sans
// réseau, la garde ne met personne dehors (« hilfe » au plus — le bandeau
// qui OFFRE « Abmelden ») ; en ligne, rien ne change.
import { describe, it, expect } from "vitest";
import { startWacheEntscheid } from "../../lib/startWache.js";

describe("P100-07 · la garde de démarrage ne déconnecte pas un appareil hors ligne", () => {
  it("hors ligne, entrée par la mémoire de l'appareil, écran de démarrage encore là → pas « anmelden »", () => {
    const u = startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, abgelaufen: false, online: false });
    expect(u).not.toBe("anmelden");
  });
  it("hors ligne, même avec un jeton d'accès échu (renouvelable au retour du réseau) → pas « anmelden »", () => {
    const u = startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, abgelaufen: true, online: false });
    expect(u).not.toBe("anmelden");
  });
  it("EN LIGNE, la règle du 05.11 tient : serveur muet + mémoire de l'appareil → « anmelden »", () => {
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, online: true })).toBe("anmelden");
    expect(startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true })).toBe("anmelden");
  });
  it("et l'écran de démarrage parti → « ok », en ligne comme hors ligne", () => {
    expect(startWacheEntscheid({ bootSichtbar: false, durchNotausgang: true, online: false })).toBe("ok");
  });
});
