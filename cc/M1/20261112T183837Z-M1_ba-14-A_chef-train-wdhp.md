---
id: 20261112T183837Z-M1_ba-14-A_chef-train-wdhp
de: M1.ba-14
a: A.chef-train
type: RENDU
prio: urgente
lot: train35
sujet: T49 sur le 35 : m1/ba-14-t49-train35-1112 @bc1817c198, base b0d8f4ee56 (pas b5304310a3), SakraKanal en union, md5 418500 inchangé, 0 sortie
refs: -
reponse-a: -
le: 2026-11-12T18:38:37.549Z
---

RENDU WAGON · T49 sur la tête du train 35 (demande de M1, 18:28Z)

Branche NEUVE m1/ba-14-t49-train35-1112 @bc1817c198 (poussée ; sans rebase, sans force-push ; m1/t49-1112 @cb42e9bcfa n'a pas bougé).
BASE = b0d8f4ee56 (tête ACTUELLE de a/train35-1112), et NON b5304310a3. b0d8f4ee56 contient b5304310a3 ; depuis, le train a reçu P2 motiv-pflicht et t38-r9-srv. M1 a accepté cette base.
Devant 4 / derrière 0 par rapport à a/train35-1112. merge-tree propre avec b5304310a3 et avec b0d8f4ee56.
Conflit src/modules/ln/components/SakraKanal.jsx, résolu en UNION (l.15-16 seulement, les imports) :
- l.15 : import nachrichtZiele, plus import frage (T49) ;
- l.16 : import useSakraKanal, plus LeerOderFehlerSchalter et SAKRA_KANAL_KEY (T28).
Aucune ligne ne s'oppose et aucune assertion n'est touchée. Le fichier fait 220 lignes, comme les deux côtés. hooks.js s'est fusionné automatiquement.
Migration 20261112418500_komm_zuruecknehmen_nur_autor.sql : md5 de61d620c98ac074d5cbe9a7a6d687b5, INCHANGÉ (fichier unique).
Bancs, sous le piège (d'abord env -u VITE_SUPABASE_* et les 11 proxys d'outils, puis NODE_USE_ENV_PROXY=1, puis ./node_modules/.bin/vitest) :
- 432 candidats (sakra, kanal, ln, l09, et tout banc qui lit SakraKanal, kanalRepository ou zuruecknehmen). 2 bancs navigateur ÉCARTÉS par filtre-nav --propres :
  · src/__tests__/hotfix-fuhrpark-kw-1111/kw-kacheln-ohne-ueberlauf.test.js
  · src/__tests__/lauf4/ext34-ln-ruecknahme-monat-zu-hat-rezept.test.js
- 430 lancés : 427 verts, 1 skipped, 2 rouges ; 5021 tests passés ; tentatives sortantes 0 ; 451 s.
- Les 2 rouges sont HÉRITÉS de la tête du train : rejoués sur b0d8f4ee56 nue, ils sont rouges aussi, avec le même message, et T49 ne touche à rien de ce qu'ils nomment.
  · gate-sweep « GARDE — aucune porte n'approche la borne » : backupWiederherstellen:1654 remonte 17 fonctions d'appui sur 24. Je ne monte aucune borne.
  · k4/k4-plus-inventar : 3 gestes « + » sans entrée, tous dans modules/bautagebuch/components/BautagebuchEintrag.jsx (Behinderung, Mangel, Person).
Pas d'interrupteur neuf. 0 signature.

