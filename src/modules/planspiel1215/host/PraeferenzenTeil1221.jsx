// ============================================================
//  L14 P-V2-PRAEFERENZEN · 21.12.2026 — la partie « Vorlieben (nur bei Gleichstand) » du bloc « Team, Posten, Ressourcen » sous
//  « Quartiere » (clé planspiel:v2_praeferenzen_1221 AN seulement ; AUS : jamais rendue).
//  CORRECTIF K-PS-QUART2 (21.12) : BLOQUÉ. Lire, ajouter et retirer une préférence passent par les fonctions serveur du lot 22
//  (v2_praeferenzen_lesen, v2_praeferenz_setzen, v2_praeferenz_loeschen). Deux gardes ferment toute voie :
//   · garde zeit V2_HOSTS (liste inchangée, COORD2 n°146) : la porte V2 de ces appels (kern/appTor, ansicht/inverse) n'a pas d'hôte ;
//   · garde planspiel-1215 H4 ③ (garde-serveur) : le Planspiel n'appelle aucune fonction serveur absente du relevé 6346443653
//     et n'écrit rien — ces trois fonctions n'y sont pas.
//  La partie dit donc « Hier nicht verfügbar. » ; aucun appel serveur, aucune écriture. Projekt : refusé (domaine manuel).
//  Rem et var(--fs-*), 1px seulement ; aucune liste déroulante.
// ============================================================

export const TEXT = Object.freeze({
  titel: "Vorlieben (nur bei Gleichstand)",
  was: "Was das Büro bevorzugt: ein Fahrzeug, ein Material oder eine Person für einen Posten. Der Zwilling nimmt die Vorliebe nur, wenn zwei Lösungen sonst gleich gut sind. Ohne Vorliebe ändert sich nichts.",
  nichtVerfuegbar: "Hier nicht verfügbar.",
  verweigert: "Nicht freigegeben: dein Profil sieht den Wochenplan nicht.",
});

/** `m` : modell.team1221.praeferenzen (./praeferenzen1221.js praeferenzenModell, droit Plan du profil). */
export function PraeferenzenTeil({ m = null }) {
  if (m && m.verweigert) return <p className="pq-aus" role="note">{TEXT.verweigert}</p>;
  return (
    <>
      <p>{TEXT.was}</p>
      <p className="pq-aus" role="note" data-nicht-verfuegbar="praeferenzen">{TEXT.nichtVerfuegbar}</p>
    </>
  );
}
