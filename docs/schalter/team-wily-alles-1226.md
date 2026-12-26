# `team:wily_alles_1226` : tout Wily et tout Smart dans « Frag Wily », sans quitter Team

**Clé** : `read_from["team:wily_alles_1226"] = "an"`. Livrée AUS (ZWILLING-SMART-2, 26.12.2026). Seulement avec `team:wily_buero_1225`.
**Retour / Rückweg** : clé absente ou autre valeur → « Frag Wily » d'hier. Aucune migration.

- **Ordre du Chef (25.12.2026)** : « Tout ce que Smart et Willy peuvent faire, il faut également l'intégrer dans Team. »
- **AN** : au-dessus du chat, les onglets de l'écran « Wily » qui manquaient : « Heute » (la liste du jour, les Daueraufträge à changer), « Verlauf » (les questions d'avant), « Favoriten », et l'étoile à côté d'une question. « Heute im Blick » ouvre la table de travail. « Alle anzeigen » et « Im Reiter „Heute“ ändern » restent dans Team ; avant, ils ouvraient l'écran « Wily ».
- **La liste du jour** : dans Team, dans le tiroir « W » et derrière la ville, Wily reçoit la même liste du jour et les mêmes « später » que sur son écran. Avant : « Heute » vide, une Entscheidung « nicht gelesen ». Dans Team aussi les trois portes « Sag mir, wenn … », chaîne de remplacement, Unterkunft.
- **Rien de neuf dedans** : les mêmes pièces, les mêmes portes, les mêmes droits ; « Verlauf » et « Favoriten » sont ceux de l'appareil, les mêmes que sur l'écran « Wily ».
- **Zurück aus der Stadt** : wer von Smart in Team « Im Zwilling » öffnet, kommt mit « Zurück » wieder in « Frag Wily » an, nicht auf dem Schirm « Wily ».
- **Karte « Ersatzplan für … »** : elle se posait sur le bouton « Fragen » et bloquait la question suivante. Dans Team elle prend la colonne de droite (téléphone : au-dessus du champ). L'absence retirée, la carte se ferme toute seule, sur chaque écran.
- **Mitarbeiter** : rien ne change dans son chat.

**Essais** : `src/modules/wilyTeam1224/__tests__/wily-alles-1226.test.jsx` ; dans l'app construite, 434 ordres depuis Team : `scripts/wily-team-1226/`.
- **26.12., au téléphone** : tant que la carte « Ersatzplan für … » est là, le fil remonte plus haut : « Ja, rückgängig machen » restait caché dessous. Essai : `scripts/wily-team-1226/ersatzplan-frei.mjs` ; clé éteinte : `scripts/wily-team-1226/aus.mjs`.
