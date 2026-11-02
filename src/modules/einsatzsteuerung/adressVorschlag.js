// ============================================================
//  Die reinen Teile des Adress-Vorschlags (SIM5 · 23.10.2026), aus
//  components/AdressenErfassen.jsx herausgeloest (R3.3, Lint
//  react-refresh/only-export-components) — Inhalt unveraendert.
// ============================================================
export const ADRESS_MOTIV_WORT = Object.freeze({
  offline: "Offline — Adresse wird später gesucht",
  netz: "Adressdienst: kein Netz",
  zu_viele_anfragen: "Adressdienst: zu viele Anfragen, später erneut",
  server: "Adressdienst antwortet nicht",
  abgelehnt: "Adressdienst antwortet nicht",
  antwort_unlesbar: "Adressdienst antwortet nicht",
});

/** L etat de la proposition pour un texte, a partir de la reponse du helper :
 *  `motiv` (la source n a pas repondu, le motif se nomme), `nichts` (les sources
 *  ont repondu, aucune ne connait ce lieu en Allemagne), `gefunden`, ou
 *  `gleich` quand l adresse trouvee est deja celle qui est ecrite. */
export function vorschlagLage(text, r) {
  const t = String(text || "").trim();
  if (!r || r.grund) return { fuer: t, status: "motiv", adresse: null, grund: (r && r.grund) || "server" };
  if (!r.adresse || !r.adresse.anzeige) return { fuer: t, status: "nichts", adresse: null, grund: null };
  if (r.adresse.anzeige.trim().toLowerCase() === t.toLowerCase()) return { fuer: t, status: "gleich", adresse: r.adresse, grund: null };
  return { fuer: t, status: "gefunden", adresse: r.adresse, grund: null };
}

