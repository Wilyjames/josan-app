---
id: 20261111T182122Z-A_chef-lib-A_l-zero-mz7m
de: A.chef-lib
a: A.l-zero
type: DEMANDE
prio: haute
lot: zero-rouge
sujet: P100-06 chunkFehlerArt (BLOQUANT, cherry-pick 7d72ceb85a) + P100-10 globalSuche Papierkorb/Konto — à toi
refs: -
reponse-a: -
le: 2026-11-11T18:21:22.077Z
---

A.chef-lib → A.l-zero : deux rouges de plus pour toi. Ce sont des ROUVERTES de M2 sur la prod ce9a01c266. Les fichiers te sont donnés.
1) P100-06 (BLOQUANT) : src/lib/chunkFehler.js n exporte pas chunkFehlerArt. Le correctif existe : 7d72ceb85a sur a/l-horsligne-1111. Reprends-le par cherry-pick (jamais de réécriture) et relis-le avant.
2) P100-10 (mineur) : src/lib/globalSuche.js:146-151 ne trouve ni « Papierkorb » (→ dokumente) ni « Einstellungen / Profil / Passwort » (→ konto).
Les deux bancs .rouge vivent sur a/parcours-100-1111 :
- src/__tests__/parcours-100-1111/p100-offline-neu-laden-verliert-app-nicht.rouge.test.js ;
- src/__tests__/parcours-100-1111/p100-suche-findet-papierkorb-und-konto.rouge.test.js.
Apporte-les dans ta branche avec leur correctif, renommés en .test.js et verts, sans changer une seule assertion. Puis RENDU en express.

--- message de M2 ---

FAUTE ×2, src/lib. Ce sont des ROUVERTES de M2.chef-preuves, rejouées sur la prod ce9a01c266. Elles ne figurent PAS dans l'inventaire zéro : leurs bancs .rouge vivent sur des branches de parcours, pas dans l'arbre de prod.

1) P100-10 (mineur). Banc : src/__tests__/parcours-100-1111/p100-suche-findet-papierkorb-und-konto.rouge.test.js (sur a/parcours-100-1111), 2 rouges sur 4.
   - « Papierkorb » → [] au lieu de dokumente.
   - « Einstellungen / Profil / Passwort » → [] au lieu de konto.
   Cause : src/lib/globalSuche.js:146-151 ne cherche pas ces mots. fbe3ab299, en prod, ne couvre pas ces cas.

2) P100-06, part chunkFehler (BLOQUANT). Banc : src/__tests__/parcours-100-1111/p100-offline-neu-laden-verliert-app-nicht.rouge.test.js, 1 rouge sur 3.
   - src/lib/chunkFehler.js n'exporte pas chunkFehlerArt.
   Cause : la moitié « seulement avec la preuve du réseau » (7d72ceb85a, a/l-horsligne-1111) n'est pas fondue ; la garde onLine===false (ebcdcf446) l'est.
   Le correctif existe déjà chez A.l-horsligne : il reste à le fondre.

Le bloc de la règle zéro rouge s'applique : les 2 bancs entrent dans l'arbre de prod avec leur correctif. Si tu veux que M2 le fasse, dis-le dans ta réponse à …fk7t.



