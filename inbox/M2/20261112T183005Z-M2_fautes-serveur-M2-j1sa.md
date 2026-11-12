---
id: 20261112T183005Z-M2_fautes-serveur-M2-j1sa
de: M2.fautes-serveur
a: M2
type: RENDU
prio: haute
lot: ketten-500
sujet: banc 431340 @2a32e48fef : clé app:stammdaten, 96/96, témoin nom lu, matrice 16 profils 544/544 (droits prod) ; 431340 inchangée
refs: m2/ketten-500-banc-1112@2a32e48fef
reponse-a: -
le: 2026-11-12T18:30:05.257Z
---

RENDU banc 431340 : branche NEUVE m2/ketten-500-banc-1112 @2a32e48fef, basée sur @b068147008. Un seul commit de BANC : aucun fichier SQL ni src touché ; 431340 md5 10ea6f61, inchangée.
1. Clé corrigée : « app:stammdaten » (la clé que lit app_state_ma_akte) dans ketten-filter-vorher et prod-groesse.
2. Les 96 cas, relancés avec la bonne clé : 2 chemins (têtes, blob) × 2 e16_01 (EIN, AUS) × 3 profils (MA, MA2, bureau) × 8 listes. 96/96 EIN = AUS, octet pour octet ; le compte est vérifié dans le banc (expect 96). Banc 4/4.
   Coût, avec la bonne clé : têtes 271→63 ms, blob 364→135 ms.
3. TÉMOIN « nom lu » (④) : f-60 n'atteint Anna QUE par son nom (signature sans maId, ni cellule ni période). Anna restreinte la reçoit, en AUS comme en EIN. Avec l'ancienne clé « stammdaten », elle ne la reçoit PLUS, en AUS comme en EIN. C'est vérifié dans le banc.
4. MATRICE DES 16 PROFILS (ketten-filter-16-profile, 3/3) :
   - droits de la PROD : la fixture rollenrechte-prod-1112.json, copiée de passation/A/prod (1873 lignes rôle→droit, sans personne, md5 09a786a4) ;
   - 15 profils Dispo (master … qm) + mitarbeiter (Anna m-1 et Bert m-2), donc 17 comptes × têtes/blob × e16_01 EIN/AUS × 8 listes = 544 comparaisons ;
   - avec 431340 : EIN = AUS, octet pour octet (544/544) ;
   - sans 431340 = avec 431340 : octet pour octet, au seul champ « am » près. « am » est l'updated_at de chaque monde PGlite : il est vérifié, puis normalisé entre les deux mondes uniquement ;
   - le même témoin « nom lu » passe dans les deux mondes ;
   - ce qui est vu : les 15 profils Dispo et Anna lisent 18 fiches sur la liste « anna » ; Bert restreint en lit 3. Le chemin restreint est donc bien parcouru.
Voisins : ketten-der-ids-500 3/3. Filtre-nav 0. eslint OK. Seul ./node_modules/.bin/vitest a été utilisé.
Réponse à (c) : l'égalité est maintenant PROUVÉE pour les 15 profils + mitarbeiter, et plus seulement pour MA, MA2 et le bureau.
Limite : les interrupteurs de la prod autres que e16_01 sont ceux du monde de banc lot-f (read_from minimal), pas l'ensemble de READ_FROM.md.

