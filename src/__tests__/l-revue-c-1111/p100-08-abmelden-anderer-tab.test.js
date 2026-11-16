// l-revue-c 11.11 : repris de a/parcours-100-1111 @c76cecc12 (+ abmeldungAnderswoGewollt). ROUGE VOULU : « Abmelden » dans un onglet fait afficher « Deine Sitzung ist abgelaufen » dans l'AUTRE onglet ouvert — à verdir par la correction dans src/lib/profil-laden.js:143 (abmeldungAnzeige) et src/AuthGate.jsx:891/980 (marquer le départ voulu dans le stockage partagé)
//
// PARCOURS 100 (11.11.2026, Administrator, deux onglets, navigation/profil).
// Mesuré au navigateur local : onglet A et onglet B connectés ; « Abmelden »
// dans A → A revient au formulaire sans phrase (juste) ; B reçoit
// `SIGNED_OUT` par la synchronisation du stockage et affiche « Deine Sitzung
// ist abgelaufen. Bitte melde dich erneut an. » — FAUX : rien n'a expiré, la
// personne est partie elle-même. Cause : le drapeau `abmeldungGewollt`
// (AuthGate.jsx:891) vit dans la page qui a cliqué ; l'autre page ne le voit
// pas, et `abmeldungAnzeige` (profil-laden.js:143) n'a aucun moyen de savoir
// qu'un départ VOULU a eu lieu ailleurs. Proposition : au clic « Abmelden »,
// poser un horodatage partagé (localStorage, p. ex. `josan:abmeldung-gewollt`)
// et le passer à la règle (`anderswoGewollt`) ; l'écran se tait alors aussi
// dans les autres onglets.
import { describe, it, expect } from "vitest";
import { abmeldungAnzeige, abmeldungAnderswoGewollt } from "../../lib/profil-laden.js";

describe("P100-08 · un départ voulu dans un autre onglet n'est pas une expiration", () => {
  it("l'autre onglet : session présente, départ voulu ailleurs → rien à annoncer", () => {
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: true, anderswoGewollt: true })).toBe("nichts");
  });
  it("la règle n°338 tient : départ subi (aucun clic nulle part) → « abgelaufen »", () => {
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: true })).toBe("abgelaufen");
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: true, anderswoGewollt: false })).toBe("abgelaufen");
  });
  it("et l'onglet qui a cliqué se tait toujours", () => {
    expect(abmeldungAnzeige({ gewollt: true, sitzungWarDa: true })).toBe("nichts");
  });
});

describe("P100-08 · l'horodatage partagé du départ voulu", () => {
  const T = Date.parse("2026-11-11T12:00:00Z");
  it("récent (< 10 s) → voulu ; vieux, futur, vide ou illisible → non", () => {
    expect(abmeldungAnderswoGewollt(String(T - 3000), T)).toBe(true);
    expect(abmeldungAnderswoGewollt(new Date(T - 3000).toISOString(), T)).toBe(true);
    expect(abmeldungAnderswoGewollt(String(T - 11000), T)).toBe(false);
    expect(abmeldungAnderswoGewollt(String(T + 60000), T)).toBe(false);
    expect(abmeldungAnderswoGewollt(null, T)).toBe(false);
    expect(abmeldungAnderswoGewollt("", T)).toBe(false);
    expect(abmeldungAnderswoGewollt("x", T)).toBe(false);
  });
});
