// VERT (M2.fix-app-a, 11.11.2026, m2/zero-link-kopieren-1111 : adresse.js porte linkAdresse/ortAusAdresse) — était ROUGE : « 🔗 Link kopieren » (fil d'Ariane, src/modules/navigation/NavFaden.jsx:47-51 ; dossier,
// src/legacy/App.jsx:5656) copie l'adresse de l'écran (`window.location.origin + ortPfad`, App.jsx:4961), mais
// depuis le 05.11.2026 la garde de démarrage (src/lib/startAnsicht.js, `startseiteBeimStart` appelée par
// src/main.jsx:100, puis `startseiteBeiAnmeldung`, src/AuthGate.jsx:1108) réécrit TOUT chemin en « / » avant le
// premier rendu : le lien copié ouvre toujours l'accueil (« Lage »), jamais l'écran — à verdir par la
// correction dans src/lib/startAnsicht.js + App.jsx:4961 (voir docs/PARCOURS-1111/020.md, faute F1 : le lien
// porte l'endroit dans la query, `/?ort=<pfad>`, que la garde garde déjà, et la coque le relit une fois
// par `go`, qui juge). Si le propriétaire préfère RETIRER le bouton, ce banc part avec lui.
//
// PARCOURS 020 (Teamleiter, 11.11.2026), monde de banc local, téléphone ET bureau : Verlauf → 🔗 → nouvel
// onglet sur le lien → /lage. Même chose pour /finanzen, /msgs, /bestaetigungen, /datencenter, /konto.
import { describe, it, expect } from "vitest";
import * as A from "../../lib/navigation/adresse.js";
// Les deux portes que la correction ajoute à adresse.js (pures, testables) ; tant qu'elles manquent, le banc
// joue EXACTEMENT ce que la maison fait aujourd'hui : le lien = le chemin (App.jsx:4961), la coque relit le
// chemin seul (App.jsx:4947-4948).
const linkAdresse = A.linkAdresse || ((pfad) => pfad);
const ortAusAdresse = A.ortAusAdresse || ((loc) => A.adresseLesen(loc.pathname));
import { startWaechter } from "../../lib/startAnsicht.js";

/** Une fenêtre minimale : l'adresse, et l'historique qui la réécrit. */
function fenster(url) {
  const u = new URL(url);
  const f = { location: { pathname: u.pathname, search: u.search, hash: u.hash },
    history: { replaceState: (_s, _t, ziel) => { const n = new URL(ziel, u.origin); f.location = { pathname: n.pathname, search: n.search, hash: n.hash }; } } };
  return f;
}
/** Ce que la coque rouvre au montage, après les deux gardes (démarrage, connexion). */
function geoeffnet(link) {
  const f = fenster(link);
  const w = startWaechter();
  w.beimStart({ fenster: f, art: null });
  w.beiAnmeldung("konto-p020", { fenster: f, art: null });
  const a = ortAusAdresse(f.location);
  return a && a.view;
}

describe("PARCOURS 020 · un lien copié rouvre l'écran qu'il nomme", () => {
  for (const view of ["verlauf", "konto", "finanzen"]) {
    it(`Link kopieren sur « ${view} » → l'onglet neuf ouvre « ${view} »`, () => {
      const link = "https://app.example.test" + linkAdresse(A.adresseBauen({ view }));
      expect(geoeffnet(link)).toBe(view);
    });
  }
  it("témoin (décision du 05.11) : un rechargement nu revient à l'accueil", () => {
    expect(geoeffnet("https://app.example.test/") ?? null).toBe(null);
  });
});
