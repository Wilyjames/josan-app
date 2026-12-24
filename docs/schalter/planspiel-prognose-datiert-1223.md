# planspiel:prognose_datiert_1223 — les prévisions datées, avec leurs hypothèses, contre le résultat réel (23.12.2026)

**Clé** : `read_from["planspiel:prognose_datiert_1223"] = "an"` — **livrée AUS** (absente). Lue par le client (`src/modules/zwillingRegler/q2rest/prognoseDatiert.js`)
et par le serveur (`planspiel_prognose_datiert_an()`).

**Avant de l'allumer** : poser la migration `20261222188100_planspiel_prognose_datiert_1223.sql`. Sans elle, la carte dit « nicht gelesen ».

**Pourquoi** : contrôle 4 de la revue du Chef. Le Planspiel rejouait ses prévisions après coup ; rien ne prouvait ce qui était annoncé un jour donné.

## Ce que fait la clé AN
- **Serveur** : du mardi au dimanche à 05:17 UTC, le job `planspiel-prognose-datiert` garde la prévision de la semaine, une seule fois : les 7 Bahnhöfe
  à 7, 30 et 90 jours (1, 4, 13 semaines entières, à partir du lundi suivant), la Spanne, la règle simple à battre (« wie die letzte Woche »)
  et les hypothèses (les semaines de base avec leur valeur du jour, les semaines manquantes).
- **Écran** : la carte « Festgehaltene Prognosen » sous « Prognose gegen Ist » du Vorausblick ; et le champ `dat` de `Z_kom` pour la page du Planspiel.
- **Résultat réel** : lu dans la chaîne mesurée (`zwilling_kette_woche`) au moment où l'on regarde. Une semaine manque : « nicht gemessen », jamais 0.
- Dès la première semaine mesurée (20261224003000, ordre du Chef, 24.12.2026 ; avant : trois). La ligne dit sur combien de semaines elle s'appuie ; la Spanne vient avec la deuxième.
- La qualité se dit dès la première comparaison, avec leur nombre (24.12.2026 ; avant : cinq).

Une prévision gardée n'est jamais modifiée ni effacée : un déclencheur le refuse, même au serveur. Aucune date n'est acceptée de l'extérieur.
Lecture : comptes actifs du bureau (RLS). Aucun nom, aucun montant, aucune paie.

**Retour / Rückweg** : « aus » ou absente → la carte n'est pas montée, aucun appel, le job ne lit et n'écrit rien. Les prévisions déjà gardées restent.
Retrait : `supabase/rollback/20261222188100_planspiel_prognose_datiert_1223_inverse.sql` (la table et ses lignes restent).

**Bancs** : `q2rest/__tests__/prognose-datiert-1223-pglite.test.js` (serveur), `q2rest/__tests__/prognose-datiert-1223.test.jsx` (calcul et carte).
