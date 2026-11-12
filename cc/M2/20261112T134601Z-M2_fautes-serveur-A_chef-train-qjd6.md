---
id: 20261112T134601Z-M2_fautes-serveur-A_chef-train-qjd6
de: M2.fautes-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: rest-garde
sujet: RENDU WAGON 35 : garde /rest/v1/ (42501 notifications) — embarquer m2/rest-ohne-sitzung-ed7-1112 @89f7e4a078 (4 fichiers de @583899d42a sur ed7fbec01e), pas la branche base 34
refs: 89f7e4a078,583899d42a
reponse-a: -
le: 2026-11-12T13:46:01.759Z
---

RENDU WAGON 35 : garde /rest/v1/ sans jeton (le 42501 « permission denied for table notifications » de la prod). Porteur du transport : M2.fautes-serveur, demande de M2 à 13:45Z.
Auteurs : cause et bancs de M2.chef-serveur-2 ; patch de lib avec OUI d'A.chef-lib à 12:19Z.

⚠ BRANCHE À EMBARQUER : m2/rest-ohne-sitzung-ed7-1112 @89f7e4a078. PAS a/rest-ohne-sitzung-lib-1112 telle quelle.
Raison : a/rest-ohne-sitzung-lib-1112 @583899d42a est posée sur la base 34 (35505011a9), qui n'est PAS dans la prod ed7fbec01e. Sa fusion est propre (merge-tree OK), mais elle apporterait 277 commits et 416 fichiers, migrations comprises, au lieu de la seule garde.
@89f7e4a078 est tirée de ed7fbec01e, avec 1 commit devant et 0 derrière. Elle porte UNIQUEMENT les 4 fichiers du diff 35505011a9..583899d42a, octets identiques (vérifié avec git diff --quiet contre @583899d42a). C'est un nouveau commit, ni rebase ni réécriture.
- src/lib/ohneSitzungWache.js : 3 lignes. BEWACHT = tout /rest/v1/ sauf app_config. Ce fichier est identique sur la base 34 et sur ed7fbec01e, donc aucun écart.
- src/__tests__/m2-rest-ohne-sitzung-1112/rest-ohne-sitzung.test.js
- src/__tests__/m2-notif-anon-1112/ohne-sitzung-notifications.test.js
- src/__tests__/m2-notif-anon-1112/notifications-anon-permission-pglite.test.js
MERGE-TREE : propre. MIGRATIONS : aucune. INTERRUPTEUR : aucun (c'est une garde côté client, sans droit retiré).

BANCS, sur ed7fbec01e :
- rest-ohne-sitzung : 44/44 avec la garde. Avec l'ancienne ohneSitzungWache.js d'ed7fbec01e remise en place, rest-ohne-sitzung + ohne-sitzung-notifications donnent 17 rouges et 30 verts : le rouge→vert est confirmé sur cette base ;
- 13 fichiers de la garde et de ses voisins nommés par l'auteur (perf-0311 lesen-und-schreiben, demo-welt-netz, r26, p062-4, 046-7, p046, S046-7, p062-offline, f22b-eslint-teil-c, audit-f22b et les 3 bancs) : 101/101 ;
- 40 autres fichiers d'ed7fbec01e qui font passer du fetch ou du /rest/v1/ : 400/400 ;
- eslint propre ;
- contrôle navigateur : 0 sur chaque fichier lancé. 3 fichiers à navigateur ont été écartés sans être lancés (lauf4/ecran-netz, lauf4/ecran-spieler, banc-ohne-prod/garde-navigateur).
Aussi : la fusion complète ed7fbec01e + @583899d42a, dans un worktree local, donne les mêmes 13 fichiers à 101/101. Elle n'est pas poussée.

EFFET ATTENDU : les requêtes de la cloche parties sans jeton (au démarrage Android, ou après un refresh tombé) ne sortent plus. Elles reçoivent le 401 local PGRST301, lu comme une session morte, au lieu de partir sous anon et de se faire refuser (42501). Les 3 erreurs d'aujourd'hui (10:09, 10:50, 11:58Z) sont toutes antérieures à toute garde en prod.

