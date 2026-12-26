# `planung:plan_ungeprueft_1226` : le meilleur plan dit quand il n'a pas pu vérifier les Nachweise

**Clé** : `read_from["planung:plan_ungeprueft_1226"] = "an"`. Livrée AUS (ZWILLING-SMART-2, 26.12.2026). Seulement là où `planung:bester_plan_vor_senden_1224` montre déjà un plan.
**Retour / Rückweg** : clé absente ou autre valeur → les cartes d'avant, sans la phrase.

- **Pourquoi** : pour la même semaine, le Fuhrpark lisait « 157,5 Std. bleiben offen » et l'Einsatzleitung « 225 Std. ». Le Fuhrpark n'a pas le droit de voir les documents des Mitarbeiter ; sans eux, le calcul tient pour besetzt une Schicht à qui il manque un Nachweis. Rien ne le disait.
- **AN** : si les Nachweise n'ont pas été lus, la carte au-dessus de « Plan senden », l'onglet « Smart » et la réponse de Wily ajoutent : « Ohne Nachweise gerechnet. Es können mehr Stunden offen sein. » Qui voit les documents ne lit rien de neuf.
- **Pas changé** : le calcul, les nombres et les droits. Le Fuhrpark ne voit toujours aucun document.
- **Pas fait** : le même nombre pour tous. Il faudrait que le serveur réponde par oui ou non, sans montrer le document (comme pour l'aptitude médicale) ; c'est une migration, à décider.

**Essais** : `src/modules/einsatzsteuerung/besterPlan/__tests__/ungeprueft-1226.test.jsx`.
