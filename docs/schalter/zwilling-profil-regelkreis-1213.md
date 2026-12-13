# zwilling:profil_regelkreis_1213

**Clé** : `read_from["zwilling:profil_regelkreis_1213"] = "an"` (AUS par défaut). Z1, étape 4 du Josan Zwilling (concept ch. 3, 11, 15).

**AN** — en tête de l'accueil (Lage) de chacun des 15 profils, « Mein Regelkreis » :
- le maillon de la chaîne de l'heure ou la condition que le profil tient (Projektmanager 1 et 7, Einsatzleitung 2–4,
  LN-Management 5, Lohnbuchhaltung 6, Statistiker 7 ; conditions Verwaltung, QM, Fuhrpark, Fahrgemeinschaft, Unterkunft,
  Material, Kraftstoff, Administrator ; Geschäftsführung = Regler ; Teamleiter = Organisation) ;
- ses objectifs = les valeurs de départ du chapitre 11 (`src/modules/zwillingRegler/etape4/profilRegelkreis.js`), état lu
  dans SA file de décisions (aucune saisie) : erreicht / Abweichung / nicht gemessen (source muette) / noch nicht messbar
  (aucune règle ne le mesure encore — jamais affiché « erreicht ») ;
- l'écart en heures (une Schicht ≈ 8 h, marqué « geschätzt ») ou en Fälle quand la condition ne se traduit pas en heures ;
  chaque fait compté une fois ;
- trois actions au plus, triées par heures débloquées ; « Alles erledigt » seulement si la file est lue, vide, sans source muette.
Aucune donnée de paie lue (seuls le code de règle et le compte d'un fait). Aucun appel serveur, aucune migration.

**AUS** : rien n'est rendu ; la Lage d'hier au caractère près (banc).

**Banc** : `src/modules/zwillingRegler/__tests__/profil-regelkreis-1213.test.jsx`. Scène : `…/__tests__/browser/regelkreis.html`.

**Retour** : `read_from` sans la clé (ou ≠ "an") ; relu dans les 5 minutes.
