# zwilling:stundenkette_1213

**Clé** : `read_from["zwilling:stundenkette_1213"] = "an"` (AUS par défaut). Z1, étape 3 du Josan Zwilling (concept ch. 3, 4, 12).

**AN**
- En tête de la Lage de la Geschäftsführung et de l'Administrator (le Leitstand) : « Kette der Stunde » — les 7 maillons de
  la semaine en cours et de la précédente, jours échus seulement, par chantier ; Lücke, Engpass, fraîcheur ; un clic sur un
  maillon ouvre ses pertes par chantier et son Soll.
- L'Ist n'est jamais saisi : `src/modules/zwillingRegler/stundenKette.js` le mesure depuis le Wochenplan (Schichten,
  Bestätigung, Durchführung) et le magasin des LN. Un maillon que l'app ne mesure pas encore est dit « nicht gemessen ».
- L'écart = Σ des pertes par maillon, sans double compte (chaque maillon borné par le précédent ; banc de preuve).
- Les 8 conditions : en heures bloquées quand le fait de la file se relie à une Schicht (sid, ou chantier + jour), sinon
  en « Fälle » (condition de gestion).
- Le Soll : 6 sources dans l'ordre (Leitung, Vertrag, Fristen, Gesamt-Soll, Historie, Startwert), origine affichée ; la
  Leitung « übernimmt » ou « ersetzt » en un geste, ou revient au Soll déduit (`20261213060000_zwilling_soll.sql`).

**Non mesuré dans cette étape** (dit à l'écran) : maillon 6 « Freigegeben » (aucune source hors donnée de paie
individuelle), maillon 7 « Bilanz » (vitesse projet/mois) ; un besoin encore sans personne n'est pas une ligne du plan.

**AUS** : à l'octet comme avant (rien lu, rien rendu ; le serveur répond 55000).

**Bancs** : `src/modules/zwillingRegler/__tests__/stundenkette-1213.test.js` (chaîne, preuve sans double compte, Soll,
fraîcheur, mesure, conditions), `…-pglite.test.js` (serveur sur l'arbre entier), `…-schirm.test.jsx` (écran, AUS).

**Retour** : `read_from` sans la clé ; inverse serveur (ferme les portes, n'efface rien) :
`supabase/rollback/20261213060000_zwilling_soll_inverse.sql`.

## Correctif du 13.12.2026 (audit A, 1) — part en prod avec la clé allumée
- Les conditions se mesurent sur le plan d'aujourd'hui aux 4 semaines à venir (`bedingungsEinsaetze`, `stundenKette.js`), séparément de la chaîne (qui ne compte que le passé). Le chargement lit la semaine précédente, la semaine en cours et les 4 suivantes.
- La condition « System » n'a aucune règle : elle affiche « nicht gemessen », jamais « in Ordnung ».
- Bancs : `stundenkette-1213.test.js`, `stundenkette-1213-schirm.test.jsx`.
