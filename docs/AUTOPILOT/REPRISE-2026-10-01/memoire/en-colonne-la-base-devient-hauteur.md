---
name: en-colonne-la-base-devient-hauteur
description: "30.09 revue premium : une ligne flex mise en colonne au téléphone garde les flex-basis de LARGEUR de ses enfants, qui deviennent des HAUTEURS (champ de 160 px, titre de 280 px) ; mesurer basis contre hauteur"
metadata:
  node_type: memory
  type: reference
  originSessionId: 59825252-f399-4bbe-b0b6-8d4f3a41edfb
  modified: 2026-09-30T18:47:39.165Z
---

Deux fois dans la revue du 30.09, à 375 px :
- Schicht-Detail : `.sd-neu` passe en colonne, mais `.sd-neu .inp{flex:1 1 160px}` et `.sd-kat{flex:0 1 180px}` restent. Résultat : un choix de 180 px et des champs de 160 px de haut.
- Patron d'écran P0 : `.schirm-kopf` passe en colonne, et `.ze-kopf-t{flex:1 1 280px}` donne un titre de 280 px pour 45 px de texte, soit 268 px de vide sous « Zeiterfassung ».

**Pourquoi :** en colonne, `flex-basis` porte sur la hauteur. Une base pensée pour une ligne devient une hauteur dès que la ligne se replie.

**Comment chercher :** dans la page, lister les éléments dont le parent est `display:flex` + `flex-direction:column` et dont `flex-basis` dépasse 50 px, puis comparer à leur hauteur réelle.

**Comment corriger :** là où la ligne passe en colonne, rendre `flex-basis:auto` aux enfants (`.sd-telefon .sd-neu>*{flex:0 0 auto}`). Contre des règles de module écrites plus loin dans la feuille, donner le poids d'une classe de plus (`.schirm-kopf>:not(.schirm-akt){flex-basis:auto}`).

Banc : src/__tests__/revue-premium-30-09-mesures.test.js ① et ⑥. Voir [[sticky-colle-au-contenu-du-defileur]], [[banc-nest-pas-navigateur]].
