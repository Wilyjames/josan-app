# `zwilling:ziel_nachweise_1226` : « Ein Ziel, drei Pläne » tient compte des Nachweise

**Clé** : `read_from["zwilling:ziel_nachweise_1226"] = "an"`. Livrée AUS (ZWILLING-SMART-4, 26.12.2026). Ne vaut que là où `zwilling:ziel_drei_plaene_1224` montre déjà des plans.
**Retour / Rückweg** : clé absente ou autre valeur → les mêmes plans qu'avant, mot pour mot. Aucune migration, aucune écriture.

- **Le défaut** (trouvé par ZWILLING-SMART-2) : une personne dont un Nachweis exigé est échu était placée quand même, aussi pour la Chefin. Sans titre au registre, sa fonction venait du plan lu, et son dossier n'était jamais consulté.
- **AN** : le verdict de la maison (`maPlanbar`, avec ses réglages) et la liste du serveur (`plan.sperre_serveur`) ferment la personne pour les jours et les fonctions concernés. Échu au milieu de la semaine : elle reste possible jusque-là. Aucune règle neuve.
- **Qui ne lit pas la part médicale** : le oui / non du serveur, s'il a le droit de le demander (même porte que « Der beste Plan »). Sinon cette part reste dehors, et l'écran dit « Medizinische Nachweise sind nicht geprüft. »
- **Ce qui est dit** : une phrase sous les plans et dans la réponse de Wily, avec un nombre. Ni nom, ni pièce, ni motif. Pièces pas lues : « Ohne Nachweise gerechnet … », personne n'est écarté.
- **Pas changé** : les droits, le plan déjà écrit, la porte qui écrit après « Ja » (elle garde ses propres contrôles).

**Essais** : `src/modules/zielPlan1224/__tests__/nachweise-1226.test.js` ; le Worker et les profils : `hintergrund-1224.test.js`.
