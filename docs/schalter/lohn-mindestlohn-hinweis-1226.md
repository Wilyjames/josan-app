# `lohn:mindestlohn_hinweis_1226` : le Mindestlohn se règle et avertit à côté du Stundensatz

**Clé** : `read_from["lohn:mindestlohn_hinweis_1226"] = "an"`. Livrée AUS. Pas de migration, aucun droit changé.

- **Avant** : Lohn › Einstellungen montre « Gesetzlicher Mindestlohn » avec « Anbindung folgt ». On ne peut pas le changer, et rien n'avertit.
- **AN** : 13,90 € en 2026, 14,60 € dès le 01.01.2027 (§ 1 MiLoV5). Le Lohn peut mettre un autre montant avec sa date, son motif et l'aperçu. Dans « Stundenlöhne », un taux trop bas porte la phrase « unter Mindestlohn (13,90 €) » ou, un mois avant, « ab 01.01.2027 unter Mindestlohn (14,60 €) ». Une hausse déjà enregistrée avec sa date enlève la phrase.
- **Rien d'autre** : aucun salaire ne change, rien n'est bloqué. Un 0 comme montant éteint l'avertissement.
- « Wie hoch ist der Mindestlohn? » reçoit les deux montants.

**Retour** : clé sur « aus ». **Essais** : `src/modules/lohn/__tests__/mindestlohn-hinweis-1226.test.jsx`.
