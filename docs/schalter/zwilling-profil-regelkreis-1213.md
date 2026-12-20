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

## Correctif du 13.12.2026 (audit B, ch. 11 et 15) — part en prod avec la clé allumée
- Depuis l'étape 8, un profil peut ne plus recevoir le fait qui mesure son objectif (7 cas : GF « LV im Takt », « Alle Regelkreise grün », Schichttausch ; Teamleiter « Ablaufschritt verspätet » ; Einsatzleitung « Nachweis » ; Verwaltung « Stammdaten » ; Kraftstoff « Anfrage blockiert »). Un tel objectif n'est plus « erreicht » par une file vide : il se mesure sur la file ENTIÈRE en lecture (`regelkreisLesen`, `src/lib/entscheidungen.js` : un compte et des heures, aucun texte, aucun nom ; droits du profil réel ; paie et absence jamais comptées hors de leur écran), marqué « Gemessen auf der gesamten Liste – der Fall liegt bei einem anderen Profil. » ; à défaut (source muette, règle éteinte, pas le droit) : « nicht gemessen ».
- « Alles erledigt » (la boucle, et la Lage : « Alles erledigt » / « Alles im grünen Bereich ») n'est vrai que si TOUS les objectifs sont « erreicht » ; un objectif « noch nicht messbar » suffit à le taire.
- Aucune ligne du catalogue n'est touchée : les destinataires restent le choix de la propriétaire (écran Verteilung).
- Bancs : `src/modules/zwillingRegler/__tests__/profil-regelkreis-fremd-1213.test.jsx` (profil par profil), `profil-regelkreis-1213.test.jsx`.
