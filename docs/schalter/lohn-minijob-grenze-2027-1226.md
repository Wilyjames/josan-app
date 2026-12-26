# `lohn:minijob_grenze_2027_1226` : la limite Minijob passe à 633 € en janvier 2027

**Clé** : `read_from["lohn:minijob_grenze_2027_1226"] = "an"`. Livrée AUS. Pas de migration, aucun droit changé.

- **Avant** : l'app plafonne un Minijob à 603 € par mois, la valeur de 2026, aussi en 2027. Ce qui dépasse va au compte d'heures (AZK).
- **AN** : 603 € jusqu'à décembre 2026, 633 € dès janvier 2027 (Mindestlohn 14,60 €, source : Minijob-Zentrale). Exemple inventé : 42 heures à 15 € font 630 €. En janvier, la personne reçoit 630 € au lieu de 603 €.
- **Un montant réglé par le Lohn passe toujours devant** : Lohn › Einstellungen › « Minijob-Grenze (je Monat) », avec sa date.
- Un mois de 2026 ne change pas.

**À allumer avant la paie de janvier 2027.** **Retour** : clé sur « aus ». **Essais** : `src/modules/lohn/__tests__/minijob-grenze-2027-1226.test.js`.
