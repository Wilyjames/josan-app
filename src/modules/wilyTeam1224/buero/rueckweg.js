// « Frag Wily » in Team, Büro · « ZURÜCK » AM TELEFON. Un fil ouvert pose un pas dans l'historique (KommTeam.jsx, `teamFaden`) et le retire en se fermant.
// Wily, lui, ouvre d'autres écrans : l'app recopie l'état, donc la marque, dans la page suivante, et le retrait ramenait aussitôt à Team.
// Ici le pas change de nom : quitter Team pour un autre écran ne le retire plus ; « Zurück » ferme toujours le chat d'abord.
const MARKE = "teamFaden", WILY = "teamWily";
const stand = (w) => { try { return (w && w.history && w.history.state) || null; } catch { return null; } };

/** Après l'ouverture : le pas du fil devient celui de Wily. Au bureau il n'y en a pas : rien. */
export function pasUebernehmen(w = window) {
  const st = stand(w); if (!st || !st[MARKE]) return false;
  const { [MARKE]: marke, ...rest } = st; try { w.history.replaceState({ ...rest, [WILY]: marke }, ""); return true; } catch { return false; }
}
/** La flèche de l'en-tête : notre pas est encore là → « Zurück » ; il ferme le chat (popstate de KommTeam). Sinon : fermer directement. */
export function schliessen(zu, w = window) { const st = stand(w); if (st && st[WILY]) { try { w.history.back(); return; } catch { /* historique refusé : fermer */ } } zu(); }
