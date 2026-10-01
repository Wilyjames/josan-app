---
name: vt2609-gestes-libres-cables
description: "13.09.2026 : les 80 gestes « frei » de VT2609 avaient presque tous leur recette, il manquait le câblage ; 80 → 0, et deux défauts d'instrument trouvés en chemin"
metadata: 
  node_type: memory
  type: project
  originSessionId: 9a22ac69-464d-467f-9e46-793ca2002e71
  modified: 2026-09-13T17:31:33.373Z
---

Le tableau comptait **80 gestes du Drehbuch « frei »**, c'est à dire sans
recette. Mesure du 13.09 : le dépôt en portait **121**, dont une famille
entière écrite exactement pour eux, `rz-frei-<profil>` (plus `rz-fp-frei`, les
trois sondes du statistiker, `rz-ma-unterweisung`, et `rz-frei` le répartiteur
du Mitarbeiter avec ses vingt-deux sous-faits). Elles étaient jouées à la main
par `rz-direkt` + un script de coquille, et le joueur ne les appelait jamais.

**Le manque n'était pas la recette, c'était le câblage.** Un geste qui a sa
recette et ne la trouve pas se lit exactement comme un geste qui n'en a pas.
Même forme que [[migrations-le-registre-ment]] : juger par l'effet, pas par la
déclaration.

**80 → 9 → 0**, en trois commits : `1325e7a7` (recours par profil
`FREI_REZEPTE` + trois motifs statistiker + les quatorze Unterweisung) et
`b2972816` (les neuf composites du Mitarbeiter).

**Why:** c'est la dernière zone grise du bilan VT2609. Elle n'était pas un
trou de couverture mais un trou d'aiguillage, et le chiffre « 80 sans recette »
faisait chercher du travail là où il était déjà fait.

**How to apply:**
- Avant d'écrire une recette VT2609, chercher `rz-frei-<profil>` et
  `grep origine:` dans `scripts/v10/schirm/proben/` : elle existe probablement.
- Le classement vit dans `FAMILIEN` + `FREI_REZEPTE` (`spielen.mjs`). Un
  profil sans motif tombe désormais sur sa recette libre, qui nomme les jours
  qu'elle ne couvre pas. Un BLOCKED qui dit pourquoi vaut mieux qu'un « frei ».
- **Un pas peut porter un `teil`** → identifiant `<geste>#<teil>`. Sans lui,
  plusieurs sous-faits du même homme sous la même recette rendaient des lignes
  de MÊME clef `id|recette|joueur` et la dernière effaçait les autres. Voisin
  de [[rejeu-ecrase-et-duplique]], mais à l'intérieur d'un seul lauf.
- **`klassifizieren` reçoit maintenant le jour** (`{ ...g, tag }`). Il ne le
  connaissait pas : toute règle passant une date rendait `undefined` en
  silence, et le sous-fait partait sans son paramètre.
- Chantier et heure d'une Schicht ne se redisent pas au joueur : le calendrier
  du monde est écrit en SÉRIES. `planCarteLesen` prend la carte du jour, et
  depuis le 13.09 rend `choix_ambigu` quand il y en a deux — les sous-faits qui
  AGISSENT refusent alors de choisir. Voir [[clic-sur-l-emballage]].
- Le geste `2026-10-07|master|0` reste BLOCKED sans toucher à la page :
  [[donnees-de-test-ne-pas-effacer]].
