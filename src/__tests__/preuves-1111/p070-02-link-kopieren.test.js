// RÉÉCRITURE DÉCLARÉE (M2.chef-preuves, 12.11.2026, ordre de M2 08:41Z) : renommé sans « .rouge » (un banc .rouge n'entre pas dans un train) ; contenu et nombre d'expect inchangés.
// RÉÉCRITURE DÉCLARÉE (M2.chef-preuves, 12.11.2026, FEU de M2 07:29Z, ZÉRO ROUGE) : la décision du propriétaire
//  est tombée (bus …a6t4) — le lien copié porte la marque `/?ort=<chemin>` (App.jsx:4961, = linkAdresse de
//  src/lib/navigation/adresse.js), que la coque lit UNE fois au montage puis retire (App.jsx:4948, = ortAusAdresse).
//  Le banc copiait encore l'ancien lien nu (`adresseBauen`) : il copie maintenant le lien marqué, et relit l'arrivée
//  par ortAusAdresse. Une assertion ajoutée : la coque construit bien ce lien. La décision du 05.11 (rechargement
//  nu → accueil) reste vérifiée. Avant : 2 appels à expect ; après : 3.
// ROUGE VOULU : « 🔗 Link kopieren » donne un lien qui ouvre toujours l'accueil (/lage), jamais l'écran copié — à verdir par la correction dans src/lib/startAnsicht.js (+ linkKopieren, src/legacy/App.jsx:4961) — DÉCISION DU PROPRIÉTAIRE REQUISE
// ============================================================
//  PARCOURS 070 (Geschäftsführung · navigation), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR : GF sur « Verlauf », fil d'Ariane → « 🔗 Link
//  kopieren » → toast « Link kopiert », presse-papiers
//  `…/verlauf`. Ce lien ouvert dans un onglet neuf (ou envoyé à un
//  collègue) atterrit sur `/lage`. Même chose pour `/fzliste`, et pour
//  tout rechargement.
//
//  CAUSE : décision du 05.11.2026 (lib/startAnsicht.js ①) — « au démarrage
//  de la page, le chemin redevient l'accueil ». Elle est voulue et ses bancs
//  (startAnsicht.test.js) la tiennent ; mais le bouton « Link kopieren »
//  (lot N1) est resté, et il promet le contraire. Les deux ne peuvent pas
//  être vrais ensemble. La sortie qui garde la décision : la règle garde déjà
//  la query (`?notif=`, `?mat=`) — un lien COPIÉ porte une marque explicite
//  (p. ex. `/?ort=/verlauf`), que la coque relit UNE fois après connexion
//  (`go` juge les droits). Un rechargement nu reste sur l'accueil.
//
//  Ce banc joue la chaîne réelle : l'adresse que la coque copie
//  (`adresseBauen`, comme App.jsx:4961), un démarrage de page
//  (`startWaechter().beimStart`), puis ce que la coque relit au montage
//  (`adresseLesen(location.pathname)` — App.jsx:4948) PLUS la marque, s'il y
//  en a une. Il exige que l'écran copié soit celui qui s'ouvre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { adresseBauen, linkAdresse, ortAusAdresse } from "../../lib/navigation/adresse.js";
import { startWaechter } from "../../lib/startAnsicht.js";

function seite(url) {
  const u = new URL(url);
  const location = { pathname: u.pathname, search: u.search, hash: u.hash };
  return { location, history: { replaceState: (_s, _t, ziel) => { const n = new URL(ziel, u.origin); location.pathname = n.pathname; location.search = n.search; location.hash = n.hash; } } };
}
/** Ce que la coque ouvre après un démarrage de page sur `url` (App.jsx:4948 : la marque ?ort=, sinon le chemin). */
function geoeffnet(url) {
  const f = seite(url);
  startWaechter().beimStart({ fenster: f, art: null });
  const a = ortAusAdresse(f.location);
  return a && a.view ? a.view : "(accueil)";
}
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("P070-02 · un lien copié ouvre l'écran copié", () => {
  for (const view of ["verlauf", "fzliste", "dokumente"]) {
    it(`« Link kopieren » sur ${view} → l'onglet neuf ouvre ${view}`, () => {
      const kopiert = "https://app.example" + linkAdresse(adresseBauen({ view }));   // = window.location.origin + "/?ort=" + encodeURIComponent(ortPfad)
      expect(geoeffnet(kopiert)).toBe(view);
    });
  }
  it("la coque copie le lien marqué ?ort= (App.jsx, linkKopieren)", () => {
    expect(APP).toContain('window.location.origin+"/?ort="+encodeURIComponent(ortPfad)');
  });
  it("la décision du 05.11 tient toujours : un rechargement nu repart de l'accueil", () => {
    expect(geoeffnet("https://app.example/verlauf")).not.toBe("verlauf");
  });
});
