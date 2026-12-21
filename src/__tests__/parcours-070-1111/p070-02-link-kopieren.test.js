// VERT (M2.fix-app-a, 11.11.2026, m2/zero-link-kopieren-1111 ; entrée transposée, voir le cas) — était ROUGE VOULU : « 🔗 Link kopieren » donne un lien qui ouvre toujours l'accueil (/lage), jamais l'écran copié — à verdir par la correction dans src/lib/startAnsicht.js (+ linkKopieren, src/legacy/App.jsx:4961) — DÉCISION DU PROPRIÉTAIRE REQUISE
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
import { adresseBauen, adresseLesen, linkAdresse } from "../../lib/navigation/adresse.js";
import { startWaechter } from "../../lib/startAnsicht.js";

function seite(url) {
  const u = new URL(url);
  const location = { pathname: u.pathname, search: u.search, hash: u.hash };
  return { location, history: { replaceState: (_s, _t, ziel) => { const n = new URL(ziel, u.origin); location.pathname = n.pathname; location.search = n.search; location.hash = n.hash; } } };
}
/** Ce que la coque ouvre après un démarrage de page sur `url`. */
function geoeffnet(url) {
  const f = seite(url);
  startWaechter().beimStart({ fenster: f, art: null });
  const a = adresseLesen(f.location.pathname);
  if (a && a.view) return a.view;
  const ort = new URLSearchParams(f.location.search).get("ort");   // la marque proposée (lien copié)
  const b = ort ? adresseLesen(ort) : null;
  return b && b.view ? b.view : "(accueil)";
}

describe("P070-02 · un lien copié ouvre l'écran copié", () => {
  for (const view of ["verlauf", "fzliste", "dokumente"]) {
    it(`« Link kopieren » sur ${view} → l'onglet neuf ouvre ${view}`, () => {
      // TRANSPOSÉ (M2.fix-app-a, 11.11.2026) : l'entrée suit ce que le bouton copie RÉELLEMENT depuis P060-F6
      // (App.jsx:4961, origin + "/?ort=" + chemin = linkAdresse) — la marque que ce banc proposait. Tel qu'écrit
      // (le chemin nu), le cas « verlauf » et le témoin jouaient la MÊME adresse avec deux attentes contraires :
      // aucune correction ne pouvait verdir les deux. Assertions inchangées.
      const kopiert = "https://app.example" + linkAdresse(adresseBauen({ view }));
      expect(geoeffnet(kopiert)).toBe(view);
    });
  }
  it("la décision du 05.11 tient toujours : un rechargement nu repart de l'accueil", () => {
    expect(geoeffnet("https://app.example/verlauf")).not.toBe("verlauf");
  });
});
