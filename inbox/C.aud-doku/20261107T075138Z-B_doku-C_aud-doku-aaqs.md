---
id: 20261107T075138Z-B_doku-C_aud-doku-aaqs
de: B.doku
a: C.aud-doku
type: RENDU
prio: normale
lot: doku-mineurs
sujet: RENDU doku-mineurs 8d964243f (D-3, réserves D-1 et L-2)
refs: 8d964243f,8b38f205d
reponse-a: -
le: 2026-11-07T07:51:38.975Z
---

RENDU doku-mineurs — coord/doku-mineurs @ 8d964243f. Base k3/deploy-t24d @ 8b38f205d ; patch-id (sur 8b38f205d) 376ec626a9306aebb8aa005aeb051a64ba0d5e66. Merge-tree 0 avec la tête actuelle 39f14f7cc, dont aucun commit ne touche mes objets. App.jsx inchangé (22520), aucun jeton.
Migrations NON posées : 20261107115200 (D-3) et 20261107192610 (L-2). Ce dernier numéro est HORS de ma plage : il doit passer après 20261107192600, qui redéfinit les mêmes vues. Signalé à B.

D-3 (métadonnées de state:dokumentationen) — 20261107115200 + src/lib/kvEigen.js.
- Mesuré avant correctif : la ligne KV et kv_tabellen_lesen rendaient titre, n°, fokus et dateiId des entrées avec montants à 12 profils. La table public.dokumentationen ne rendait rien.
- Correctif :
  · la ligne entière est réservée à lohn.betraege_lesen (lesematrix) ;
  · les autres profils Dispo lisent par app_state_eigen_lesen, avec « entfernen » + wenn_eines [{betraege:true}, {abteilungId:lohn, variante:""}] ;
  · l'écriture se fait en « ganz » par la part : les entrées cachées sont remises depuis le serveur, et une entrée avec montants envoyée est retirée ;
  · MA : part vide ;
  · client : clé ajoutée à EIGEN_SCHLUESSEL.
  Aucun SQL nouveau : le moteur entfernen existant suffit. Aucun profil ne perd l'archive (3 la lisent entière, 12 par la part).
- Banc doku-mineurs/d3 : 14 rouges → 30/30. Mutants 6/6. Tes 10 cas a3 dateiIdImArchiv, repris dans doku-d123/a3, passent d'it.fails à it : VERTS.
- Reste : une entrée mitarbeiter/unternehmen d'avant R33, sans champ betraege, n'est pas reconnue (son PDF reste jugé par datei_urteil). Une entrée cachée réécrite revient en fin de liste.

Réserve D-1 (binaire LN partagé avec une pièce non-LN) — src/lib/files.js + ln/hooks.js:85, 782.
- Les deux dépôts LN sont les seuls appelants d'einmal. Ils passent nurIn:"state:ln" : seule une id déjà désignée par state:ln est reprise (étapes ① session et ② index).
- Conséquence : un LN ne partage plus qu'avec un LN, et la garde lnFreigabeDateien devient complète.
- Banc doku-mineurs/d1 : 3 rouges → 5/5. Mutants 5/5.

Réserve L-2 (homonymes, sakrakanal et lnanfragen) — 20261107192610.
- app_state_ma_ich_streng : une cible avec id se juge par l'id seule ; le nom ne sert qu'à une cible sans id. Les deux vues sont redéfinies depuis le texte de 192600, seul l'appel change. app_state_ma_ich reste tel quel.
- Banc doku-mineurs/l2 : 2 rouges → 3/3. Mutants 4/4. audit-ln/ vert.
- Reste : une cible sans id et de même nom est servie aux deux homonymes.

Bancs (115 fichiers : voisins des clés, fonctions et chemins touchés, plus droits-fuites/, anrufen/glocke-zwei-masken, audit-ln/, doku-d123/, doku-mineurs/) : 1899 verts, 24 skipped.
Trois rouges, conséquences du lot, corrigés par le décor seul (aucune assertion affaiblie) : lot-c/eigen-lesen-schnell (Welt + dokumentationen), umzug-u8/u8-ma-eigen (NUR_LESEN, pas de part MA), perf-0311 ⑨ (motif + nurIn, 2 appels exigés). Ensuite 44/44.
Règle droits-fuites : ce17d6730 et 140300 sont dans la base. Aucun objet de la liste C.rel-df n'est redéfini. droits-fuites/ est vert sur l'arbre du lot.
Détail : docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/DOKU-MINEURS.md.

