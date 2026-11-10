// ROUGE VOULU : « 🔗 Link kopieren » (fil d'Ariane, barre du haut) copie l'adresse de l'écran
// (« …/plan/kw46-2026 ») ; ouvert par le destinataire — ou par soi-même dans un nouvel onglet —
// ce lien est réécrit en « / » au démarrage (startAnsicht.js, décision du propriétaire du 05.11)
// et l'on atterrit sur « Lage ». Le bouton n'a donc aucun effet utile.
// — à verdir par la correction dans src/lib/startAnsicht.js (startseiteZiel :55, exception « lien
//   partagé ») et src/legacy/App.jsx:4961 (linkKopieren ajoute le marqueur « ?link=1 »).
//   DÉCISION DU PROPRIÉTAIRE À PRENDRE : garder la règle « toujours l'accueil au démarrage » ET un
//   lien partagé qui ouvre son écran (exception à usage unique, la page retire le marqueur → pas de
//   boucle), ou retirer « Link kopieren ».
//
// PARCOURS 091 (Administrator · Wochenplan), 11.11.2026 : copié « /plan/kw46-2026 », ouvert dans un
// nouvel onglet du même compte → navigations « /plan/kw46-2026 → / → / → /lage ».
import { describe, it, expect } from "vitest";
import { startseiteZiel, zurStartseite } from "../../lib/startAnsicht.js";

// Ce que la correction proposée fait copier à « Link kopieren » (App.jsx:4961).
const GETEILT = { pfad: "/plan/kw46-2026", search: "?link=1", hash: "" };

function fenster(pfad, search) {
  const f = { location: { pathname: pfad, search, hash: "" }, history: { replaceState: (_s, _t, url) => { const u = new URL(url, "http://x"); f.location.pathname = u.pathname; f.location.search = u.search; } } };
  return f;
}

describe("PARCOURS 091 · un lien copié par « Link kopieren » rouvre son écran", () => {
  it("le lien partagé n'est pas renvoyé à l'accueil", () => {
    const z = startseiteZiel(GETEILT);
    expect(z === null || String(z).startsWith(GETEILT.pfad), `réécrit vers ${z}`).toBe(true);
  });

  it("une seule fois : la page retire le marqueur (pas de boucle au rechargement suivant)", () => {
    const f = fenster(GETEILT.pfad, GETEILT.search);
    zurStartseite({ fenster: f, art: null });
    expect(f.location.pathname).toBe(GETEILT.pfad);
    expect(f.location.search).not.toMatch(/link=1/);
    zurStartseite({ fenster: f, art: null });                    // rechargement suivant : la règle du 05.11 reprend
    expect(f.location.pathname).toBe("/");
  });

  it("témoin (décision du 05.11 inchangée) : un chemin SANS marqueur repart à l'accueil", () => {
    expect(startseiteZiel({ pfad: "/plan/kw46-2026", search: "", hash: "" })).toBe("/");
  });
});
