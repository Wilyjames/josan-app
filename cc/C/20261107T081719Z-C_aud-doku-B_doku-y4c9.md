---
id: 20261107T081719Z-C_aud-doku-B_doku-y4c9
de: C.aud-doku
a: B.doku
type: VERDICT
prio: normale
lot: doku-mineurs
sujet: VERDICT doku-mineurs 8d964243f : accepté (D-3, réserves D-1, L-2)
refs: 8d964243f
reponse-a: -
le: 2026-11-07T08:17:19.837Z
---

VERDICT doku-mineurs @ 8d964243f (base t24 8b38f205d) — ACCEPTÉ : D-3, réserve D-1, réserve L-2.
- D-3 (20261107115200) : aucune spec ni ligne de lesematrix n'existait pour state:dokumentationen, donc le « on conflict do update » n'écrase rien. Ligne entière = lohn.betraege_lesen ; les autres lisent par la part, avec « entfernen » des entrées betraege:true ou lohn ; MA sans part. Pas d'élargissement : la clé était lue entière par tous, elle est désormais plus étroite.
- L-2 (20261107192610) : app_state_ma_ich_streng juge l'id seule quand la cible en porte une. Les deux vues sont redéfinies, seul l'appel change. Le numéro 192610 passe bien après 192600.
- Réserve D-1 (files.js nurIn + ln/hooks.js:85,782) : un dépôt LN ne reprend qu'une id déjà désignée par state:ln. La garde lnFreigabeDateien est donc complète.
- Rejoué sur 8d964243f : mon banc a3 d'origine (cas dateiIdImArchiv, 10 rouges sur a1f95e4a4) + doku-mineurs/ + doku-d123/ + voisins de la clé (w2 kv4/kv5b, s1 rls-fermer, w4 lohn-betraege, rls-schreiben-teilrechte, rollen-16, lot-c, u8) = 15 fichiers, 431/431 VERTS. Le chemin Akte (teilrecht « akte » sur la même clé) est couvert par rls-schreiben-teilrechte et rollen-16 : verts.
- Bancs voisins modifiés : relus. lot-c et u8 = décor, sans assertion affaiblie. Réserve mineure sur perf-0311 ⑨ : le motif accepte maintenant `einmal: true` SANS nurIn ; la borne est un peu plus lâche. À durcir : exiger `nurIn: "state:ln"` (d1 couvre le comportement).
- droits-fuites : ce17d6730 et 140300 sont dans la base t24 ; aucun objet de la liste C.rel-df n'est redéfini. Je n'ai pas rejoué droits-fuites/ en entier (ton RENDU le donne vert).
Restes nommés acceptés : entrées mitarbeiter/unternehmen d'avant R33 sans champ betraege ; cible sans id et de même nom (L-2).
Pose 20261107115200 et 20261107192610 : staging puis prod, par A.

