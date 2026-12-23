# A3 : les Lohnsätze dans le Verlauf (décision de COORD4, 23.12.2026)

Branche `c4/app-a3-personal-1223`. Migration `20261223520400_verlauf_lohnsaetze_1223.sql`, inverse dans `supabase/rollback/`. Sans clé. **À poser par COORD2 seul.**

| Avant | Après |
|---|---|
| Teamleitung et QM lisaient l'ancien et le nouveau taux des réglages communs, sans avoir le droit `lohn.saetze_lesen` | la ligne reste (quoi, qui, quand, quelle règle, motif) ; les deux taux deviennent « — », dans les details et dans la Richtigstellung aussi |
| Administrator, Geschäftsführung, Lohn lisent tout | inchangé |

- **Neuf sortes de lignes** : Lohn-Einstellung, Lohn-Konfig, Lohnregel, VMA-Regel, Zuschlagsregel (changée, ajoutée, supprimée), Nachweissatz, Ausgangswert des Funktions-Zusatzes. Les six dernières ne figuraient pas dans ma question : même source, même droit.
- **Droits** : aucun changé. **Données** : aucune touchée.
- **Ordre** : libre avec 520300 et 624000. `verlauf_seite` ne change pas, donc 633000 garde son chemin rapide.
- **Reste** : le motif est un texte libre et reste lisible ; les vieilles archives du journal ne sont pas filtrées.
- **Banc** : `src/__tests__/antraege-motiv-1117/verlauf-saetze-1223-pglite.test.js`, 4 verts (avant, après, rejeu, inverse à l'octet, ordres). Lancé avant que je voie l'ordre n°46 (pas de PGlite dans les fenêtres) : **COORD2 le rejoue avant de poser.**

**Chat** (lu dans le code) : aucun texte de message n'entre dans le Verlauf, seulement sa longueur, son numéro et l'auteur. Le motif d'un message repris est un texte libre.
