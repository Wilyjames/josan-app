// ROUGE VOULU : « 🔗 Link kopieren » donne un lien qui ouvre TOUJOURS la Lage (jamais l'écran copié) — à verdir par la correction dans src/lib/navigation/adresse.js (+ App.jsx:4961 linkKopieren et la relecture au montage App.jsx:4947-4948, fenêtre autorisée seulement)
//
// PARCOURS 100 (11.11.2026, Administrator, navigation). Mesuré au navigateur
// local : ouvrir /verlauf, /konto, /stamm, /dokumente ou /plan atterrit sur
// /lage ; `history.replaceState("/")` est écrit à 122 ms par
// `startseiteBeimStart` (main.jsx:100, lib/startAnsicht.js), avant la
// relecture de l'adresse par la coque. C'est la DÉCISION du propriétaire du
// 05.11 (« force toujours la première ouverture de l'application à
// l'accueil ») — ce banc ne la conteste pas : la garde efface le CHEMIN et
// garde la query (`?notif=`, `?mat=` …). Mais le bouton « Link kopieren »
// (lot N1, sur CHAQUE écran, App.jsx:4961) copie `origin + ortPfad` : un
// chemin. Le lien envoyé à un collègue ouvre donc la Lage, jamais l'écran.
// Deux promesses du propriétaire se contredisent ; la voie qui tient les
// deux : le lien PARTAGÉ porte sa cible dans la query (`/?ziel=/verlauf`),
// que la garde garde, et la coque l'ouvre une fois puis l'efface.
import { describe, it, expect } from "vitest";
import * as adresse from "../../lib/navigation/adresse.js";
import { zurStartseite } from "../../lib/startAnsicht.js";

/** Un faux onglet (même forme que src/__tests__/startAnsicht.test.js). */
function onglet(url) {
  const u = new URL(url);
  const t = { pfad: u.pathname, search: u.search, hash: u.hash };
  t.location = { get pathname() { return t.pfad; }, get search() { return t.search; }, get hash() { return t.hash; } };
  t.history = { replaceState(_s, _t, z) { const v = new URL(z, u.origin); t.pfad = v.pathname; t.search = v.search; t.hash = v.hash; } };
  return t;
}
/** Le lien que copie le bouton : la porte de lib si elle existe, sinon la formule d'App.jsx:4961 d'aujourd'hui. */
const kopierterLink = (origin, ortPfad) => (typeof adresse.teilLink === "function" ? adresse.teilLink(origin, ortPfad) : origin + ortPfad);
/** Ce que la coque peut relire après la garde : le chemin, ou la cible portée par la query. */
function geoeffnet(t) {
  if (typeof adresse.teilLinkZiel === "function") { const z = adresse.teilLinkZiel(t.location.search); if (z) return adresse.adresseLesen(z); }
  return adresse.adresseLesen(t.location.pathname);
}

describe("P100-01 · un lien copié ouvre l'écran copié, même après la garde de démarrage", () => {
  for (const [view, objekt] of [["verlauf", null], ["konto", null], ["stamm", null], ["dokumente", null]]) {
    it(`/${view} : copié, ouvert dans un onglet neuf → ${view}`, () => {
      const ortPfad = adresse.adresseBauen({ view, objekt });
      const t = onglet(kopierterLink("https://josan.test", ortPfad));
      zurStartseite({ fenster: t, art: null });   // ① démarrage de la page (main.jsx:100)
      const a = geoeffnet(t);
      expect(a && a.view).toBe(view);
    });
  }
  it("la règle du 05.11 tient toujours : un CHEMIN nu (rechargement) revient à l'accueil", () => {
    const t = onglet("https://josan.test/verlauf");
    zurStartseite({ fenster: t, art: null });
    expect(t.location.pathname).toBe("/");
  });
});
