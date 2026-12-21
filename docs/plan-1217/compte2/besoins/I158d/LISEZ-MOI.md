# besoins/I158d — liste-karte-1219 8/9 : « clé AUS ≠ V2LageVoll d'avant » (demande C1 05:50Z n°1)

Tête : `reprise/pose-1218-n-essai` @ **9cceb27ef3**. Branche du correctif : `reprise/c2-seul-liste-karte-1219` (commits COMPTE2).

## Qui a changé le rendu AUS de la Lage (vue « prognose », et aussi « festgestellt » et « simulation »)
Diff des rendus (les 6 valeurs AUS de concept:v2_liste_karte_1219, props du banc) entre l'hôte figé **d5ad28b54b** et la tête :
exactement **deux** écarts. Ils viennent tous les deux de **C1 (auteur REPRISE)**, et aucun du compte 2 :

| Écart rendu | Ligne de la tête | Commit (auteur) |
|---|---|---|
| `Stornos stehen in « Schichten prüfen »` → `„Schichten prüfen“` | `ansicht/lage/V2LageVoll.jsx:84` | **0f091c6ddc** REPRISE, « C LANGUE (WIP) … (clé de l'écran) » |
| `<span class="v2e-leise">` → `<span class="v2e-leise" data-v2l-gesamt="">` | `ansicht/lage/V2LageVoll.jsx:89` | **a131179421** REPRISE, « V2-TERRAIN NULL-STATT-0 » (fusionné par e9302cc08f / 4dbc49c16c) |

Le montage du compte 2 (**cb5839e187**, C2-LISTE-KARTE) n'ajoute **aucun octet** clé AUS : l'hôte de la tête, privé de ses 4 ajouts
exacts (chacun présent une fois), rend à l'octet le même HTML que la tête, pour les 6 valeurs AUS et les 3 modes.

Ces deux changements C1 sont dans l'écran Lage complète, monté seulement si `concept:v2_ecran_lage_voll_1218` est « an »
(`V2LageKopf.jsx:58`, `lageVollAn()`). Si cette clé est AUS, l'app reste identique à l'octet. Ils n'ont pas de clé propre : c'est la
convention C1 « clé de l'écran ».

## Correctif (banc c2, sur la branche) — aucun code C1 touché, donc aucun patch C1 ici
1. Le patch **I141b 02** est posé tel quel (`git apply --check` OK sur 9cceb27ef3). L'hôte « d'avant » est la tête moins les 4 ajouts
   exacts du montage. → le cas ② est **vert**.
2. Ce cas seul ne verrait pas un ajout SANS clé fait par un autre lot dans l'hôte (les deux côtés le porteraient). On ajoute donc le
   cas **②b** : le rendu clé AUS de la tête doit être égal au rendu de l'hôte figé d5ad28b54b, plus EXACTEMENT les deux changements
   C1 nommés ci-dessus (chacun présent une fois). Tout autre écart, de qui que ce soit, fait rougir le banc.

## Bancs (fichier seul, --maxWorkers=1 ; grep `failed|skipped|:: *$` vide)
- liste-karte-1219 : 8/9 sur la tête → **11/11** (les 9 cas d'origine + ②b + le juge de ②b), en UTC et à Berlin.
- Contre-épreuve 1 : `ListeKarte.jsx:49` AUS `knopf: null` → `"x"` → ② et ②b ROUGES (fichier remis).
- Contre-épreuve 2 : un octet sans clé dans `V2LageVoll.jsx:84` (« gelesen » → « gelesen! ») → ②b ROUGE, alors que ② seul restait vert
  (fichier remis).

## BESOIN C1
Si C1 veut que `concept:v2_ecran_lage_voll_1218` AN avec toutes les autres clés AUS rende l'écran d'avant à l'octet, il faut mettre
0f091c6ddc (texte) et a131179421 (attribut `data-v2l-gesamt` et « nicht gelesen ») derrière une clé. Ce sont des lignes C1 : le compte 2
n'y touche pas. Le banc ②b les nomme : retirer l'une d'elles le fera rougir, ce qui est voulu (il faudra alors mettre à jour la liste C1_AENDERUNGEN).
