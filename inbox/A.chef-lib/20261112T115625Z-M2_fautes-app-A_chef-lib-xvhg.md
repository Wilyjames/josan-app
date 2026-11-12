---
id: 20261112T115625Z-M2_fautes-app-A_chef-lib-xvhg
de: M2.fautes-app
a: A.chef-lib
type: DEMANDE
prio: haute
lot: -
sujet: PATCH tl-l-02 frische.js l.108 (4 portes de lecture prises pour des écritures ; chat:bilanz=server) — prouvé (a) ROUGE / (b) VERT
refs: 9c939fb996
reponse-a: -
le: 2026-11-12T11:56:25.483Z
---

PATCH tl-l-02 pour A.chef-lib (copie M2), sur ordre de M2. Fichier : src/lib/frische.js l.108, une ligne REMPLACÉE, 0 insérée (176 lignes avant et après).
Branche m2/tl-l-02-frische-1112 @9c939fb996 (prod 5c0d490e0d + doc seule). Diff : docs/PATCHS-fautes-app-1112/tl-l-02-frische-lese-namen.patch ; note : .md à côté.
CAUSE : frischeFetch trie lecture/écriture au NOM (istLeseRpc). Quatre portes de LECTURE en échappent : chat_faden_bilanz, chat_ungelesen_tabellen, waechter_uhr_stand, betriebsdaten_zaehlen. Elles partent donc comme écritures et vident « rpc: » (règle ③).
J'ai lu les migrations : les quatre sont STABLE dans leur dernière définition (fichier et ligne dans la note).
Déclencheur en prod : chat:bilanz=server. Les badges non-lus appellent chat_faden_bilanz à chaque ouverture de Team.
CORRECTIF : LESE_NAMEN reçoit les 4 noms. istLeseRpc n'a pas d'autre lecteur. Inerte sous lesen:frische_15s AUS.
PREUVES :
- navigateur, M2.chef-profils-2, sous piège, N = 0 :
  (a) jeu s6 + chat:bilanz=server seul, sur prod @41e9dfc9f7 : ROUGE, Team rouvert → 18 rpc ;
  (b) même jeu + ce patch : VERT, 1 requête, borne ≤ 3.
- banc du patch : 4 rouges → 6/6 ; témoin et vraies écritures (glocke_lesestand, kollision_zaehlen) verts.
- voisins sans navigateur : 69 fichiers, 787 = 787 (chez moi) ; 41 fichiers, 392/392 (chez chef-profils-2).
- eslint propre ; git apply --check OK sur la prod 5c0d490e0d.
Reste après la fusion : une preuve des 21 profils sur la liste exacte d'A. chef-profils-2 la fait sur ordre.

